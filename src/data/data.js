// Esimerkkidata (keksitty). Muoto vastaa docs/schema.sql:n tauluja yksinkertaistettuna:
// cleaners + cleaner_skills + availability -> cleaners; customers + shifts -> shifts.
export const t = (s) => { const [a, b] = s.split(":"); return +a * 60 + +b; };

export const TYPES = { koti: "Kotisiivous", ikkuna: "Ikkunanpesu", muutto: "Muuttosiivous" };
export const NEAR = {
  Pitäjänmäki: ["Haaga", "Kaarela", "Munkkiniemi"],
  Haaga: ["Pitäjänmäki", "Kaarela", "Munkkiniemi"],
  Kaarela: ["Pitäjänmäki", "Haaga", "Leppävaara"],
  Munkkiniemi: ["Pitäjänmäki", "Haaga", "Leppävaara"],
  Leppävaara: ["Kaarela", "Munkkiniemi"],
};

export function seed() {
  return {
    cleaners: [
      { id: 1, name: "Aino Virtanen", area: "Pitäjänmäki", skills: ["koti", "ikkuna"], from: t("07:00"), to: t("16:00"), base: 24, max: 40, off: false },
      { id: 2, name: "Mikko Laine", area: "Haaga", skills: ["koti", "muutto"], from: t("08:00"), to: t("17:00"), base: 32, max: 40, off: false },
      { id: 3, name: "Sara Heikkinen", area: "Kaarela", skills: ["koti"], from: t("08:00"), to: t("14:00"), base: 12, max: 30, off: false },
      { id: 4, name: "Omar Hassan", area: "Pitäjänmäki", skills: ["koti", "ikkuna", "muutto"], from: t("07:00"), to: t("18:00"), base: 20, max: 40, off: false },
      { id: 5, name: "Elina Koski", area: "Munkkiniemi", skills: ["koti", "ikkuna"], from: t("09:00"), to: t("17:00"), base: 36, max: 40, off: false },
      { id: 6, name: "Joonas Mäki", area: "Leppävaara", skills: ["koti"], from: t("12:00"), to: t("18:00"), base: 8, max: 25, off: false },
    ],
    shifts: [
      { id: 1, start: t("08:00"), end: t("11:00"), cust: "Asiakas A, Kuusitie", area: "Pitäjänmäki", type: "koti", cleaner: 1 },
      { id: 2, start: t("12:00"), end: t("15:00"), cust: "Asiakas B, Ratakatu", area: "Haaga", type: "koti", cleaner: 1 },
      { id: 3, start: t("08:00"), end: t("12:00"), cust: "Asiakas C, Lehtikuja", area: "Munkkiniemi", type: "muutto", cleaner: 2 },
      { id: 4, start: t("13:00"), end: t("16:00"), cust: "Asiakas D, Mäkitie", area: "Kaarela", type: "koti", cleaner: 2 },
      { id: 5, start: t("09:00"), end: t("12:00"), cust: "Asiakas E, Puistotie", area: "Munkkiniemi", type: "ikkuna", cleaner: 5 },
      { id: 6, start: t("09:00"), end: t("12:00"), cust: "Asiakas F, Koivukuja", area: "Kaarela", type: "koti", cleaner: 3 },
      { id: 7, start: t("12:30"), end: t("16:30"), cust: "Asiakas G, Sepäntie", area: "Pitäjänmäki", type: "muutto", cleaner: 4 },
      { id: 8, start: t("13:00"), end: t("17:00"), cust: "Asiakas H, Kirkkotie", area: "Leppävaara", type: "koti", cleaner: 6 },
    ],
    //vuoron id -> { date: "YYYY-MM-DD", start: minuutit, message }
    moved: {},
    log: [],
  };
}
