/** "09:00" -> "9:00 AM". */
export function formatSlotLabel(t: string): string {
  const [h, m] = t.split(':').map(Number);
  const ap = h < 12 ? 'AM' : 'PM';
  const hh = h % 12 || 12;
  return `${hh}:${m < 10 ? '0' + m : m} ${ap}`;
}

/** "₹800" style INR formatting. */
export function formatINR(n: number): string {
  return '₹' + Number(n).toLocaleString('en-IN');
}
