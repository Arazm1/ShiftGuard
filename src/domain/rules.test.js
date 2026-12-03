import { describe, expect, it } from "vitest";
import { seed, t } from "../data/data";
import { checkCleaner, findCandidates, travelMinutes, findSlots } from "./rules";

// Same change as markUnavailable in Page.jsx
const markOff = (data, cleanerId) => ({
  ...data,
  cleaners: data.cleaners.map((c) => (c.id === cleanerId ? { ...c, off: true } : c)),
  shifts: data.shifts.map((s) => (s.cleaner === cleanerId ? { ...s, cleaner: null } : s)),
});

const assign = (data, shiftId, cleanerId) => ({
  ...data,
  shifts: data.shifts.map((s) => (s.id === shiftId ? { ...s, cleaner: cleanerId } : s)),
});

const shiftById = (data, id) => data.shifts.find((s) => s.id === id);
const suitableNames = (data, shiftId) =>
  findCandidates(data, shiftById(data, shiftId))
    .filter((r) => r.ok)
    .map((r) => r.cleaner.name);

describe("travelMinutes", () => {
  it("is 0 within the same area, 20 to a nearby area and 40 otherwise", () => {
    expect(travelMinutes("Haaga", "Haaga")).toBe(0);
    expect(travelMinutes("Haaga", "Kaarela")).toBe(20);
    expect(travelMinutes("Haaga", "Leppävaara")).toBe(40);
  });
});

describe("demo scenario: Aino is sick", () => {
  const sick = markOff(seed(), 1);

  it("Omar is the only replacement for shift A (08–11)", () => {
    expect(suitableNames(sick, 1)).toEqual(["Omar Hassan"]);
  });

  it("nobody fits shift B (12–15) after Omar takes A", () => {
    const afterA = assign(sick, 1, 4);
    expect(suitableNames(afterA, 2)).toEqual([]);
  });

  it("every rejected cleaner gets at least one reason", () => {
    const results = findCandidates(sick, shiftById(sick, 2));
    for (const r of results.filter((r) => !r.ok)) {
      expect(r.reasons.length).toBeGreaterThan(0);
    }
  });

    it("shift B can be covered by Sara if moved to 12:30", () => {
      const afterA = assign(sick, 1, 4);
      const slots = findSlots(afterA, shiftById(afterA, 2));
      expect(slots.map((s) => s.start)).toEqual([t("12:30"), t("12:45"), t("13:00")]);
      expect(slots[0].names).toEqual(["Sara Heikkinen"]);
    });
});

describe("checkCleaner rules", () => {
  const data = seed();
  const cleaner = (id) => data.cleaners.find((c) => c.id === id);
  const shift = (over) => ({ id: 99, start: t("08:00"), end: t("10:00"), cust: "Testi", area: "Haaga", type: "koti", cleaner: null, ...over });

  it("rejects a cleaner who is off", () => {
    const r = checkCleaner(data, shift({}), { ...cleaner(6), off: true });
    expect(r.reasons).toContain("Poissa tänään");
  });

  it("rejects a missing skill", () => {
    const r = checkCleaner(data, shift({ type: "ikkuna", start: t("12:00"), end: t("13:00") }), cleaner(6));
    expect(r.reasons.some((x) => x.startsWith("Ei osaamista"))).toBe(true);
  });

  it("rejects a shift outside working hours", () => {
    const r = checkCleaner(data, shift({ start: t("07:00"), end: t("09:00") }), cleaner(3)); // Sara from 08:00
    expect(r.reasons.some((x) => x.startsWith("Työaika"))).toBe(true);
  });

  it("rejects overlapping shifts", () => {
    const r = checkCleaner(data, shift({ start: t("10:00"), end: t("11:00") }), cleaner(3)); // Sara 09–12
    expect(r.reasons.some((x) => x.startsWith("Päällekkäin"))).toBe(true);
  });

  it("allows back-to-back shifts in the same area", () => {
    // Aino: 12–15 Haaga, so 15–16 in Haaga needs no travel time
    const r = checkCleaner(data, shift({ start: t("15:00"), end: t("16:00"), area: "Haaga" }), cleaner(1));
    expect(r.ok).toBe(true);
  });

  it("rejects back-to-back shifts when travel time is missing", () => {
    // Aino: 08–11 Pitäjänmäki -> Leppävaara needs 40 min
    const r = checkCleaner(data, shift({ start: t("11:00"), end: t("11:30"), area: "Leppävaara" }), cleaner(1));
    expect(r.reasons.some((x) => x.startsWith("Siirtymä"))).toBe(true);
  });

  it("rejects when weekly hours would exceed the maximum", () => {
    // Elina: 36 h + 3 h today + 2 h = 41 > 40
    const r = checkCleaner(data, shift({ start: t("14:00"), end: t("16:00"), area: "Munkkiniemi" }), cleaner(5));
    expect(r.reasons).toContain("Viikkotunnit ylittyvät: 41/40 h");
  });
});
