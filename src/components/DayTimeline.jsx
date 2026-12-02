import { TYPES } from "../data/data";
import { fmt } from "../utils/time";

const DAY_START = 7 * 60;
const DAY_END = 18 * 60;
const HOURS = Array.from({ length: 12 }, (_, i) => 7 + i); // 7..18
const pct = (m) => ((m - DAY_START) / (DAY_END - DAY_START)) * 100;

// Full class names: Tailwind can't detect classes built from strings like `bg-${color}-100`
const TYPE_STYLE = {
  koti: "bg-sky-100 border-sky-500 text-sky-900",
  ikkuna: "bg-emerald-100 border-emerald-500 text-emerald-900",
  muutto: "bg-violet-100 border-violet-500 text-violet-900",
};

const position = (from, to) => ({
  left: `${pct(from)}%`,
  width: `${pct(to) - pct(from)}%`,
});

const Row = ({ label, sub, children, band, dimmed }) => (
  <div className="flex border-t border-gray-200">
    <div className={`w-36 shrink-0 py-1 pr-2 text-sm ${dimmed ? "text-gray-400" : ""}`}>
      <p className="truncate font-medium">{label}</p>
      {sub && <p className="text-xs">{sub}</p>}
    </div>
    <div className={`relative h-12 flex-1 ${dimmed ? "bg-gray-100" : ""}`}>
      {band && <div className="absolute inset-y-0 bg-gray-50" style={position(band.from, band.to)} />}
      {children}
    </div>
  </div>
);

const Block = ({ shift, variant, onSelect }) => {
  const text = `${fmt(shift.start)}–${fmt(shift.end)} ${shift.cust}`;
  const base = "absolute inset-y-1.5 truncate rounded border-l-4 px-2 text-left text-xs leading-9";

  if (variant === "uncovered") {
    return (
      <button
        onClick={() => onSelect(shift.id)}
        className={`${base} border-amber-500 bg-amber-100 font-semibold text-amber-900 hover:bg-amber-200`}
        style={position(shift.start, shift.end)}
        title={`Kattamatta: ${text}`}
      >
        ⚠ {text}
      </button>
    );
  }
  const cls = variant === "moved"
    ? "border-gray-400 bg-gray-100 text-gray-500 line-through"
    : TYPE_STYLE[shift.type];
  return (
    <div className={`${base} ${cls}`} style={position(shift.start, shift.end)} title={`${text} · ${TYPES[shift.type]}`}>
      {text}
    </div>
  );
};

const DayTimeline = ({ cleaners, shifts, moved, onSelect }) => {
  const unassigned = shifts.filter((s) => s.cleaner === null);

  return (
    <section>
      <h2 className="mb-2 font-semibold">Päivän aikajana</h2>
      <div className="overflow-x-auto">
        <div className="min-w-176">
          {/* Hour labels */}
          <div className="flex">
            <div className="w-36 shrink-0" />
            <div className="relative h-6 flex-1">
              {HOURS.map((h) => (
                <span key={h} className="absolute -translate-x-1/2 text-xs text-gray-500" style={{ left: `${pct(h * 60)}%` }}>
                  {String(h).padStart(2, "0")}
                </span>
              ))}
            </div>
          </div>

          {unassigned.length > 0 && (
            <Row label="Ilman tekijää">
              {unassigned.map((s) => (
                <Block key={s.id} shift={s} variant={moved[s.id] ? "moved" : "uncovered"} onSelect={onSelect} />
              ))}
            </Row>
          )}

          {cleaners.map((c) => (
            <Row key={c.id} label={c.name} sub={c.off ? "Sairaana" : c.area} band={c.off ? null : { from: c.from, to: c.to }} dimmed={c.off}>
              {shifts.filter((s) => s.cleaner === c.id).map((s) => (
                <Block key={s.id} shift={s} variant="normal" />
              ))}
            </Row>
          ))}
        </div>
      </div>

      {/* Legend: the text labels mean color isn't the only cue */}
      <div className="mt-2 flex flex-wrap gap-3 text-xs">
        {Object.entries(TYPES).map(([key, label]) => (
          <span key={key} className={`rounded border-l-4 px-2 py-0.5 ${TYPE_STYLE[key]}`}>{label}</span>
        ))}
        <span className="rounded border-l-4 border-amber-500 bg-amber-100 px-2 py-0.5 text-amber-900">⚠ Kattamatta</span>
        <span className="rounded bg-gray-50 px-2 py-0.5 text-gray-600">Työaika</span>
      </div>
    </section>
  );
};

export default DayTimeline;