import type { LicenseDenial } from "@/types/license";

export function licenseDenialMessage(reason: LicenseDenial | "MISSING"): string {
  switch (reason) {
    case "DISABLED":
      return "此测试链接已被禁用。";
    case "EXPIRED":
      return "此测试链接已过期。";
    case "DEVICE_MISMATCH":
      return "此测试链接已经在其他设备上激活。";
    case "MISSING":
      return "正式测验需要购买后获得的唯一链接。";
    default:
      return "无效的测试链接。";
  }
}
