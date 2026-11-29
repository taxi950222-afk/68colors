# 人格色谱 · Phase 12 全链路 QA

> `public-site` 分支已取消专属链接与 License。下文中的授权、Admin、订单、Supabase 描述仅适用于 `master` 原版。

日期：2026-10-11  
仓库：`personality-chroma`  
本机验证：`vitest` 57 通过 · `tsc --noEmit` 通过 · `eslint` 通过  
当前 `.env.local`：`NEXT_PUBLIC_DEV_UNLOCK=true`（开发开门，不是授权）

分类：

- **IMPLEMENTED**：已交付并可在本机验收
- **TODO**：架构写了但尚未做，上线前应补或明确放弃
- **限制**：已知边界，不是 bug，不要当成物理锁或诊断工具

---

## 总览

| Phase | 交付 | 判定 |
| --- | --- | --- |
| 1 基础 | Next + Tailwind + 首页 | IMPLEMENTED |
| 2 题目 | 21 题 / 7 页 / 草稿 | IMPLEMENTED |
| 3 评分 | `scoring.ts` + 单测 | IMPLEMENTED |
| 4 颜色 | OKLCH `colorEngine.ts` + 单测 | IMPLEMENTED |
| 5 动画 | 约 2.5s；reduced-motion 缩短 | IMPLEMENTED |
| 6 结果 | 色名 / 突出 HEX / 横条 / 主题 | IMPLEMENTED |
| 7 分享 | PNG + Web Share / 下载回退 | IMPLEMENTED |
| 8 License | 哈希验票、过期、禁用 | IMPLEMENTED |
| 9 设备 | A 绑定、B 拒绝、admin reset | IMPLEMENTED |
| 10 Admin | `/admin` 发码 / 禁用 / 重置 | IMPLEMENTED |
| 11 订单 | Mock 履约 → 一次性 URL | IMPLEMENTED |
| 12 QA | 本报告 | IMPLEMENTED |

产品主路径可用：买票（mock/admin）→ `/t/{token}` → 21 题 → 生成色 → 「你的颜色是 …」+ HEX → 分享。客户端不算票、不定「红色人格」。

---

## IMPLEMENTED

### 体验

- 首页语：「人格不是标签，而是一种颜色。」娱乐免责声明。
- Mobile-first：`min-h-dvh`、`env(safe-area-inset-*)`、`overflow-x: clip`、触控 `min-h-11`（44px）、口令/订单输入 `text-base`。
- 21 题，R/G/B 打散，每维 7 题、2 道反向；7 页 × 3 题；草稿 `chroma.quiz.draft.v1`，刷新不丢。
- 选项 很像我 / 有些像 / 不像我 → 正向 2/1/0、反向 0/1/2；`raw/14*100` 夹到 0–100；分档 0–33 / 34–66 / 67–100 只作文案。
- 颜色走 OKLCH（禁止 score×2.55 RGB）；0/0/0 有有限色度；出 gamut 降 chroma；7 组样例 HEX 合法。
- 结果：「你的颜色是」+ 色名 + 大号 HEX + 横条；文案无类型标签、无诊断口吻。
- 生成动画约 2.8s，`prefers-reduced-motion` 约 0.5s。
- 分享：html-to-image PNG；Web Share 可用则分享，否则下载。

### 授权与后台

- 明文 token 只出现在 URL / 发码响应一次；库内 HMAC-SHA256。
- `/t/{token}` → `POST /api/license/activate` → HttpOnly license + device cookie → `/quiz`。
- 无效 / 禁用 / 过期 / 设备不匹配：服务端拒绝页。
- 设备 UUID 客户端生成；服务端只存 hash；B 设备文案：「此测试链接已经在其他设备上激活。」
- Admin 独立 cookie；Service Role 仅 `server-only`；列表不返回 token / hash。
- Mock 履约：`paid` 发码；同单不二次吐明文；`pending`/`refunded` 不发码；`xiaohongshu` 501 占位，无假 API。

### 安全已做部分

- 客户端不决定票是否有效。
- 授权不信任 localStorage（清草稿过不了 cookie 绑定）。
- RLS deny-by-default（licenses / audit / orders 迁移已 `ENABLE ROW LEVEL SECURITY`）。
- 生产未配 pepper / session secret / Supabase 会直接抛错。

---

## TODO（上线前）

| 项 | 架构位置 | 现状 | 建议 |
| --- | --- | --- | --- |
| `POST /api/results` | 服务端重算后落库 | 分数与颜色只在浏览器由草稿算出 | 补接口 + `test_results` 表，再标 COMPLETED |
| License `COMPLETED` | UNUSED→ACTIVATED→COMPLETED | 类型有，从未写入 | 与落库结果一起做 |
| `GET /api/license/session` | 测验页只认 cookie | 由 RSC `getQuizAccess` 代替 | 可保持现状，或补 JSON 给客户端 UI |
| `products` 表 | 预留多产品 | 未建，写死 `chroma` | 有第二产品时再建 |
| Admin / activate 限流 | 爆破、枚举 token | 无 | 登录与 `/api/license/activate` 加速率限制 |
| 关闭 DEV_UNLOCK | 生产禁止当授权 | `.env.local` 仍为 true | 生产必须 `NEXT_PUBLIC_DEV_UNLOCK=false` |
| 生产密钥 | pepper / session / admin | 本地用非生产占位 | 配 `ADMIN_SECRET`、`LICENSE_PEPPER`、`LICENSE_SESSION_SECRET` |
| 接上 Supabase | 生产禁止内存库 | 本机无 `SUPABASE_*` | 跑 001–003 迁移，配 URL + service role |
| HTTPS | Secure cookie | 仅 `NODE_ENV=production` 时 Secure | 部署在 HTTPS |
| 小红书履约 | 官方接口确认后再做 | 501 占位 | 有合规文档再实现，禁止猜 endpoint |
| Token 日志 | URL 即用票不进分析 | 未接第三方分析；Next 访问日志可能含 `/t/…` | 访问日志脱敏 |

未做这些不影响「本地把测验走通」，但 **不能把分享 HEX / 落库分数当成防篡改**，也不能把当前环境当生产。

---

## 限制（接受，不要过度承诺）

1. **单设备不是物理锁。** Cookie + localStorage UUID。双清后可能像新设备，只能 Admin reset。不用 IP / UA。
2. **DEV_UNLOCK 不是授权。** 打开时 `/quiz` 无票可进。
3. **无 Supabase 时内存库。** 进程重启丢票和订单。
4. **结果可被本机草稿改写。** 未做服务端重算落库前，改 localStorage 能改展示与分享图。
5. **分享 PNG 始终可伪造。** 即使用户未改草稿，导出图也在客户端。
6. **Admin 登录无限流。** 口令靠环境变量；暴露在公网需限流 + 强口令。
7. **开发占位口令。** 未配 `ADMIN_SECRET` 时非生产可登录；禁止用于生产。
8. **娱乐产品。** 免责声明已写；禁止当心理测评或诊断。
9. **路由形态。** 架构草图里的 `/t/[token]/quiz` 改为激活后 cookie + `/quiz`，后续请求不以 URL token 当长期凭证。这是有意实现，不是漏页。

---

## 本机已跑过的路径

- 首页、七页测验、刷新草稿、生成动画、结果 HEX / 横条
- 无效 token → 拒绝页
- 设备不匹配文案
- Admin 登录 / 发码 / 禁用
- Mock 履约 → 一次性 `/t/{token}`；同单再履约不吐链接
- `xiaohongshu` fulfill → 501
- 未授权 admin / fulfill → 401

未在真机 360–430 宽度用物理设备逐档截图；布局按该范围写的阅读栏，桌面是居中栏不是把手机栅格拉满。

---

## 上线检查清单

- [ ] `NEXT_PUBLIC_DEV_UNLOCK=false`
- [ ] 设置 `ADMIN_SECRET`、`LICENSE_PEPPER`、`LICENSE_SESSION_SECRET`
- [ ] Supabase + 迁移 001 / 002 / 003
- [ ] Service role 只在服务端
- [ ] HTTPS
- [ ] 决定是否补 `POST /api/results`（建议补）
- [ ] Admin 与 activate 限流
- [ ] 日志不要打印明文 token
- [ ] 小红书：无官方文档则保持 501
