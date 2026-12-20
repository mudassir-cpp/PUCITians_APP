const PATTERN = /^B(SE|IT|CS|AI|SAI)F(23|24|25|26)([MA])(\d{1,4})$/i;

export function parseRoll(value) {
  if (!value) return null;
  let text = String(value).trim();
  const at = text.indexOf('@');
  if (at > 0) text = text.slice(0, at);
  const match = PATTERN.exec(text.replace(/\s/g, ''));
  if (!match) return null;
  let program = match[1].toUpperCase();
  if (program === 'SAI') program = 'AI';
  const section = match[3].toUpperCase();
  return {
    program,
    batch: Number(match[2]),
    section,
    number: match[4],
    label: `B${program} F${match[2]} ${section === 'A' ? 'Afternoon' : 'Morning'}`,
  };
}

export function emailForTeacher(name) {
  const slug = String(name || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '.')
    .replace(/^\.+|\.+$/g, '');
  return `${slug}@pucit.edu.pk`;
}

export function cohortLabel(item) {
  const shift = item.section === 'A' ? 'Afternoon' : item.section === 'B' ? 'Morning and afternoon' : 'Morning';
  return `${item.program} F${item.batch} ${shift}`;
}

export function campusNow() {
  return new Date(Date.now() + 5 * 60 * 60 * 1000);
}

export function formatCampus(value) {
  if (!value) return '';
  const date = new Date(value);
  const local = new Date(date.getTime() + 5 * 60 * 60 * 1000);
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const dd = String(local.getUTCDate()).padStart(2, '0');
  const hh = String(local.getUTCHours()).padStart(2, '0');
  const mm = String(local.getUTCMinutes()).padStart(2, '0');
  return `${dd} ${months[local.getUTCMonth()]}, ${hh}:${mm}`;
}
