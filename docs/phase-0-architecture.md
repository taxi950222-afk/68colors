# 人格色谱 · Phase 0 架构

产品名：《人格色谱》  
仓库：`personality-chroma`  
核心语：「人格不是标签，而是一种颜色。」

本阶段不实现业务功能。下文是后续 Phase 的约束。已确认：

- 开发期 `DEV_UNLOCK`：无购买 token 也可走测验（Phase 8 再关门）
- 结果页三维视觉：横向条
- 目录名：`personality-chroma`

---

## 1. 技术架构

单一 Next.js App Router 应用。页面默认 React Server Components；需要浏览器状态的测验草稿、动画、分享卡片用 Client Components。授权判定只发生在服务端。

| 层 | 位置 | 职责 | 禁止 |
| --- | --- | --- | --- |
| UI | `app/` `components/` | 渲染、动效、本地草稿 | 不算分、不定色、不判 License |
| Domain | `lib/scoring` `lib/color` `lib/copy` | 纯函数：分数、OKLCH、色名、文案 | 不读 DB / cookie |
| Access | `lib/license` `lib/device` | token hash、状态机、设备绑定 | 明文 token 不入库 |
| Data | Supabase Postgres | licenses / orders / test_results | 不存非必要 PII |
| Commerce | `lib/order` | `OrderProvider` + Mock | 不虚构小红书 API |

**解耦：** License 只回答「这张票是否有效、是否过期、是否绑定本设备、对应哪个 `product_id`」。Quiz 只回答「草稿、分数、颜色、文案」。二者用 `product_id = chroma` 连接，未来可挂其他测试产品。

技术栈：Next.js App Router、TypeScript `strict`、Tailwind CSS、Framer Motion（Phase 5）、Supabase（Phase 8）、html-to-image（Phase 7）。

---

## 2. 文件结构

```
personality-chroma/
  app/
    layout.tsx
    page.tsx                          # 首页
    quiz/page.tsx                     # Phase 1–7 开发入口（DEV_UNLOCK）
    t/[token]/page.tsx                # Phase 8：授权入口
    t/[token]/quiz/page.tsx
    t/[token]/generating/page.tsx
    t/[token]/result/page.tsx
    admin/(protected)/
    api/license/
    api/admin/
    api/orders/
    api/results/
  components/
    home/
    quiz/
    result/
    share/
    admin/
  lib/
    scoring/
    color/
    copy/
    license/
    order/
    device/
    theme/
    routes.ts
    env.ts
  types/
  tests/
  supabase/migrations/
  docs/
```

页面不堆算法。`page.tsx` 只组 UI；算法在 `lib/*` 单测。

---

## 3. 数据库 Schema

PostgreSQL（Supabase）。anon 默认 RLS deny。服务端 service role 仅在 server 模块。

```sql
-- 预留多产品
create table products (
  id text primary key,          -- 'chroma'
  slug text unique not null,
  title text not null,
  created_at timestamptz not null default now()
);

create type license_status as enum (
  'UNUSED', 'ACTIVATED', 'COMPLETED', 'DISABLED', 'EXPIRED'
);

create table licenses (
  id uuid primary key default gen_random_uuid(),
  product_id text not null references products(id),
  token_hash text unique not null,
  status license_status not null default 'UNUSED',
  device_id_hash text,
  first_activated_at timestamptz,
  last_seen_at timestamptz,
  created_at timestamptz not null default now(),
  expires_at timestamptz,
  max_devices int not null default 1 check (max_devices = 1)
);

create table orders (
  id uuid primary key default gen_random_uuid(),
  provider text not null,
  external_order_id text not null,
  license_id uuid references licenses(id),
  status text not null,
  created_at timestamptz not null default now(),
  unique (provider, external_order_id)
);

create table test_results (
  id uuid primary key default gen_random_uuid(),
  license_id uuid not null references licenses(id),
  red_score int not null check (red_score between 0 and 100),
  green_score int not null check (green_score between 0 and 100),
  blue_score int not null check (blue_score between 0 and 100),
  hex_color text not null,
  color_name text not null,
  created_at timestamptz not null default now()
);

create table admin_audit_log (
  id uuid primary key default gen_random_uuid(),
  action text not null,
  license_id uuid,
  created_at timestamptz not null default now()
);
```

过期：查询时若 `expires_at < now()` 视为 EXPIRED，写路径可惰性更新。不保存明文 token。不保存作答原文（除非日后明确需要复测）。

---

## 4. API 设计

| 方法 | 路径 | 调用方 | 行为 |
| --- | --- | --- | --- |
| POST | `/api/license/activate` | `/t/[token]` | 哈希比对、绑设备、发 HttpOnly cookie |
| GET | `/api/license/session` | 测验页 | 只认 cookie，返回状态 |
| POST | `/api/results` | 生成页 | **服务端重算**分数与颜色后落库 |
| POST | `/api/admin/licenses` | Admin | 发码；明文 token **只返回一次** |
| POST | `/api/admin/licenses/:id/disable` | Admin | DISABLED |
| POST | `/api/admin/licenses/:id/reset-device` | Admin | 清空 `device_id_hash` |
| POST | `/api/orders/fulfill` | Mock / 内部 | `verifyOrder` → 发 License |

后续请求不把 URL token 当长期凭证。Admin session 与 License cookie 分离。

---

## 5. 评分算法

21 题 = 3 维 × 7 题。7 页 × 每页 3 题。维度打散，禁止连续同一维。

选项：很像我 / 有些像 / 不像我。

- 正向：2 / 1 / 0
- 反向：0 / 1 / 2

`raw ∈ [0, 14]`  
`score = clamp(round(raw / 14 * 100), 0, 100)`

分档只用于文案，UI 不强调好坏：

- 0–33 低倾向
- 34–66 中
- 67–100 高倾向

组合解释看相对关系。禁止「红色人格 / XX 型」。

---

## 6. OKLCH 颜色算法

禁止 `RGB = score × 2.55`。

1. `r,g,b ∈ [0,1] = score / 100`
2. **Hue**：锚点 25° / 145° / 255° 的圆加权平均（向量 `atan2`）
3. **Chroma**：与权重向量模长、均值相关，夹在约 `0.02–0.22`
4. **Lightness**：随均值上升、随离散度略降，夹在 `0.28–0.72`
5. `0/0/0`：固定暮色中性（有限 C、固定 H），禁止 NaN
6. 转 sRGB 时若出 gamut：**降 Chroma** 直到合法，再输出 HEX / RGB / OKLCH

页面主题从同一色相派生 `background / surface / text / muted / border / accent`，并做对比度检查。用户色作大色块，不作整页底。

色名：Hue × Lightness × Chroma 本地规则表，同输入同名，无外部 AI。

---

## 7. License 架构

- 明文 token：CSPRNG，约 32 字节，URL-safe
- 存储：`SHA-256(token + pepper)`（或 HMAC-SHA-256）
- 比对：恒定时间
- 状态机：`UNUSED → ACTIVATED → COMPLETED`；可 `DISABLED` / `EXPIRED`
- 客户端永不决定「是否有效」
- 创建接口只展示一次明文链接 `/t/{token}`

开发期：`NEXT_PUBLIC_DEV_UNLOCK=true` 允许 `/quiz` 无票进入。生产必须关闭。这不是授权。

---

## 8. 单设备绑定

目标：阻止普通链接转发，**不**声称物理设备 100% 锁定。

- 客户端高熵 `device UUID`
- 服务端只存 `device_id_hash`
- 绑定凭证：HttpOnly + Secure + SameSite 的 session/device cookie
- 不用 IP / UA 作为设备身份

| 场景 | 结果 |
| --- | --- |
| A 首次 | UNUSED→ACTIVATED，写入 hash |
| A 再开 | hash 匹配，更新 last_seen_at |
| B 同票 | 拒绝：「此测试链接已经在其他设备上激活。」 |
| Admin reset | 清空绑定，B 可再激活 |
| 无效/禁用/过期 | 拒绝 |
| 仅清 localStorage | cookie 仍应拦住 |
| cookie + storage 双清 | 已知 Web 限制，可能像新设备 |

---

## 9. Admin 架构

- 路径 `/admin`
- 环境变量管理员口令 → 服务端签发独立 cookie
- 能力：发码、列表、状态、激活时间、是否已绑设备、禁用、重置设备
- 所有 `/api/admin/*` 服务端鉴权
- Service Role Key 禁止进客户端
- 写操作进 `admin_audit_log`

---

## 10. OrderProvider

```ts
interface VerifyOrderInput {
  provider: string;
  externalOrderId: string;
  payload?: unknown;
}

interface VerifiedOrder {
  provider: string;
  externalOrderId: string;
  status: "paid" | "refunded" | "pending" | "invalid";
  productId: string;
  paidAt?: string;
}

interface OrderProvider {
  verifyOrder(input: VerifyOrderInput): Promise<VerifiedOrder>;
}
```

- Phase 11：`MockOrderProvider` 履约 → License → 测试 URL
- `XiaohongshuOrderProvider` 仅占位，确认官方/合规接口后再实现
- 禁止假设小红书 API 形态

---

## 11. 移动端架构

Mobile-first。验收宽度：360 / 375 / 390 / 414 / 430；桌面 1280 / 1440 / 1920 为居中阅读栏，不是把桌面栅格压进手机。

- `min-h-dvh` + `env(safe-area-inset-*)`
- 触控目标 ≥ 44px
- 无 hover-only
- `overflow-x: clip`，禁止横向滚动
- 输入字号 ≥ 16px，避免 iOS 缩放
- 测验草稿可 localStorage；**授权状态不信任它**

---

## 12. 安全风险

| 风险 | 缓解 |
| --- | --- |
| URL token 即用票 | 单设备绑定、HTTPS、不进分析日志 |
| 客户端伪造激活 | 服务端 hash + cookie 会话 |
| 清 cookie 换机 | 接受 Web 限制；仅 Admin 重置 |
| Admin 爆破 | 独立会话、rate limit、审计 |
| Service role 泄漏 | 仅 server；RLS deny-by-default |
| 前端改分数分享 | 服务端重算后落库 |
| 枚举 token | 高熵、activate 限流 |

---

## 13. Phase 1–12

每阶段：实现 → 运行 → `tsc` → ESLint → runtime → 移动端 → AC → 修复 → 验收报告。未通过不得进入下一阶段。

| Phase | 交付 | 验收 |
| --- | --- | --- |
| 1 基础 | Next + Tailwind + 首页 | 六档宽度无横滚 |
| 2 题目 | 21 题 / 7 页 / 草稿 | 刷新不丢 |
| 3 评分 | `scoring.ts` + 单测 | 0/100/33/34/66/67 |
| 4 颜色 | `colorEngine.ts` + 单测 | 7 组样例合法 HEX |
| 5 动画 | Motion 2–3s | reduced-motion |
| 6 结果 | 色名/HEX/横条/主题 | 极端色可读 |
| 7 分享 | PNG + Web Share | 移动导出 |
| 8 License | 发码验票过期禁用 | 服务端判定 |
| 9 设备 | A/B/reset/清存储 | B 拒绝 |
| 10 Admin | 发码/禁用/重置 | 无 client key |
| 11 订单 | Mock 履约 | 无假小红书 API |
| 12 QA | 全链路报告 | IMPLEMENTED / TODO / 限制 |
