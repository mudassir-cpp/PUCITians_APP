const TONES = ['#1746A2', '#0F766E', '#B45309', '#9F1239', '#1D4ED8', '#6D28D9'];

export function classTone(id: string): string {
  let hash = 2166136261;
  for (const char of id) {
    hash ^= char.charCodeAt(0);
    hash = Math.imul(hash, 16777619);
  }
  return TONES[(hash >>> 0) % TONES.length];
}

export function studentCountLabel(count: number): string {
  return count === 1 ? '1 student' : `${count} students`;
}

export function formatDue(value: string | null): string {
  if (!value) return 'No due date';
  const date = new Date(value);
  return `Due ${date.toLocaleDateString(undefined, { day: 'numeric', month: 'short' })}`;
}
