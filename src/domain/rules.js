// Replacement rules. Plain functions, no React, so they can be tested on their own.
import { NEAR, TYPES } from "../data/data";
import { fmt } from "../utils/time";

/**
 * Travel time between two areas in minutes.
 * Same area 0, nearby area (see NEAR in data.js) 20, otherwise 40.
 * @param {string} from  area the cleaner travels from
 * @param {string} to    area the cleaner travels to
 * @returns {number} minutes
 */
const travelMinutes = (from, to) => {
  if (from === to) return 0;
  return NEAR[from]?.includes(to) ? 20 : 40;
};

const overlaps = (a, b) => a.start < b.end && b.start < a.end;
const hours = (minutes) => Math.round((minutes / 60) * 10) / 10;


/**
 * Checks whether one cleaner can take the shift.
 * @param {{ cleaners: object[], shifts: object[] }} data  current state
 * @param {object} shift    the shift that needs a cleaner
 * @param {object} cleaner  the cleaner being checked
 * @returns {{ cleaner: object, ok: boolean, reasons: string[], weekHours: number, travel: number }}
 */

const checkCleaner = (data, shift, cleaner) => {

  const reasons = [];

  if (cleaner.off) reasons.push("Poissa tänään");

  if (!cleaner.skills.includes(shift.type)) {
    reasons.push(`Ei osaamista: ${TYPES[shift.type]}`);
  }

  if (shift.start < cleaner.from || shift.end > cleaner.to) {
    reasons.push(`Työaika ${fmt(cleaner.from)}–${fmt(cleaner.to)}`);
  }

  // The cleaner's other shifts today (moved shifts have no cleaner)
  const ownShifts = data.shifts.filter((s) => s.cleaner === cleaner.id && s.id !== shift.id);

  for (const other of ownShifts) {
    if (overlaps(shift, other)) {
      reasons.push(`Päällekkäin: ${fmt(other.start)}-${fmt(other.end)} ${other.cust}`);
      continue;
    }
    // Is there enough time to travel between the shifts?
    const before = other.end <= shift.start;
    const gap = before ? shift.start - other.end : other.start - shift.end;
    const need = before ? travelMinutes(other.area, shift.area) : travelMinutes(shift.area, other.area);
    if (gap < need) {
      const route = before ? `${other.area} → ${shift.area}` : `${shift.area} → ${other.area}`;
      reasons.push(`Siirtymä ${route} vaatii ${need} min, aikaa ${gap} min`);
    }
  }

  // base = hours already booked this week, not counting today's shifts
  const todayMinutes = ownShifts.reduce((sum, s) => sum + (s.end - s.start), 0);
  const weekHours = cleaner.base + hours(todayMinutes + shift.end - shift.start);
  if (weekHours > cleaner.max) {
    reasons.push(`Viikkotunnit ylittyvät: ${weekHours}/${cleaner.max} h`);
  }

  return {
    cleaner,
    ok: reasons.length === 0,
    reasons,
    weekHours,
    travel: travelMinutes(cleaner.area, shift.area),
  };
}



/**
 * All cleaners for one shift. Suitable ones first, ordered by
 * shortest travel and then fewest weekly hours (spreads the workload).
 * 
 * @param {*} data 
 * @param {*} shift 
 * @returns 
 */
const findCandidates = (data, shift) => {
  return data.cleaners
    .map((c) => checkCleaner(data, shift, c))
    .sort((a, b) => b.ok - a.ok || a.travel - b.travel || a.weekHours - b.weekHours);
};

export {
  travelMinutes,
  findCandidates,
  checkCleaner,
};
