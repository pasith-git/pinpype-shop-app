export function decodeUnicodeEscape(str: string) {
  return str.replace(/\\\\U([0-9a-fA-F]{8})/g, (_, hex) => String.fromCodePoint(parseInt(hex, 16)));
}
