/** 合并连续空白字符，并去除首尾空白。 */
export function normalizeWhitespace(input: string): string {
  return input.trim().replace(/\s+/g, " ");
}

/** 超长文本截断，默认追加一个省略号。 */
export function truncate(
  input: string,
  maxLength: number,
  ellipsis = "…",
): string {
  if (maxLength <= 0) {
    return "";
  }
  if (input.length <= maxLength) {
    return input;
  }
  if (ellipsis.length >= maxLength) {
    return ellipsis.slice(0, maxLength);
  }
  return `${input.slice(0, maxLength - ellipsis.length)}${ellipsis}`;
}
