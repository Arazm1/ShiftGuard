const pad = (n) => String(n).padStart(2, "0");

// Minutes since midnight -> "HH:MM", e.g. 480 -> "08:00"
export const fmt = (m) => `${pad(Math.floor(m / 60))}:${pad(m % 60)}`;

// Tomorrow as "YYYY-MM-DD" (the format the date input uses)
export const tomorrowIso = () => {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

// "2026-12-03" -> "3.12.2026"
export const fmtDate = (iso) => {
  const [y, m, d] = iso.split("-");
  return `${Number(d)}.${Number(m)}.${y}`;
};