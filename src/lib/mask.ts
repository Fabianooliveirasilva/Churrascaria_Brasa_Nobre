export function maskPhone(digits: string): string {
  const hidden = "*".repeat(Math.max(digits.length - 6, 0));
  return `(${digits.slice(0, 2)}) ${hidden}-${digits.slice(-4)}`;
}
