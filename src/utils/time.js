// Minutes since midnight -> "HH:MM", e.g. 480 -> "08:00"
export const fmt = (m) =>
  `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
