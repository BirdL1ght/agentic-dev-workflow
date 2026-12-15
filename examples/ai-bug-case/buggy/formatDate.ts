/**
 * AI 生成的初版实现（保留在仓库中作为案例）：
 * 1. 不处理 Invalid Date，输出 NaN-NaN-NaN；
 * 2. 不补零，2025-1-2 不符合 YYYY-MM-DD 约定。
 */
export function formatDate(input: Date | null | undefined): string {
  if (!input) {
    return "--";
  }

  const year = input.getUTCFullYear();
  const month = input.getUTCMonth() + 1;
  const day = input.getUTCDate();
  return `${year}-${month}-${day}`;
}
