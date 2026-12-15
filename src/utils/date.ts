/**
 * 将 Date 格式化为 UTC 的 YYYY-MM-DD。
 *
 * 空值或 Invalid Date 返回 "--"，避免把无效日期渲染成 NaN。
 */
export function formatDate(input: Date | null | undefined): string {
  if (!input || Number.isNaN(input.getTime())) {
    return "--";
  }

  const year = String(input.getUTCFullYear()).padStart(4, "0");
  const month = String(input.getUTCMonth() + 1).padStart(2, "0");
  const day = String(input.getUTCDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}
