import { useState } from "react";

import { seed } from "../data/data";
import DayTimeline from "../components/DayTimeline";
import Instructions from "../components/Instructions";


import ReplacementPanel from "./ReplacementPanel";
import { fmt, fmtDate } from "../utils/time";

import { findCandidates, findSlots } from "../domain/rules";



const now = () =>
  new Date().toLocaleTimeString("fi-FI", {
    hour: "2-digit",
    minute: "2-digit",
  });

const Page = () => {
  const [data, setData] = useState(seed);
  const [selectedId, setSelectedId] = useState(null);

  // Derived values (calculated, not stored)
  const selected = data.shifts.find((s) => s.id === selectedId);
  const uncovered = data.shifts.filter(
    (s) => s.cleaner === null && !data.moved[s.id],
  );
  const movedCount = Object.keys(data.moved).length;
  const nameOf = (id) => data.cleaners.find((c) => c.id === id)?.name;

  const addLog = (log, text) => [
    { id: log.length + 1, time: now(), text },
    ...log,
  ];

  const assignShift = (shiftId, cleanerId) => {
    const shift = data.shifts.find((s) => s.id === shiftId);
    setData({
      ...data,
      shifts: data.shifts.map((s) =>
        s.id === shiftId ? { ...s, cleaner: cleanerId } : s,
      ),
      log: addLog(
        data.log,
        `${shift.cust} ${fmt(shift.start)} → ${nameOf(cleanerId)}`,
      ),
    });

    setSelectedId(null);
  };


  const rescheduleShift = (shiftId, start) => {
    const shift = data.shifts.find((s) => s.id === shiftId);
    const end = start + (shift.end - shift.start);

    setData({
        ...data,
        shifts: data.shifts.map((s) =>
        s.id === shiftId ? { ...s, start, end, origStart: s.origStart ?? s.start } : s,
        ),
        log: addLog(
        data.log,
        `${shift.cust}: aika muutettu ${fmt(shift.start)} → ${fmt(start)}, ilmoita asiakkaalle`,
        ),
    });
  };



  const moveShift = (shiftId, move) => {
    const shift = data.shifts.find((s) => s.id === shiftId);
    const newEnd = move.start + (shift.end - shift.start);
    setData({
        ...data,
        moved: { ...data.moved, [shiftId]: move },
        log: addLog(
        data.log,
        `${shift.cust} siirretty: ${fmtDate(move.date)} klo ${fmt(move.start)}–${fmt(newEnd)}, asiakkaalle viesti`,
        ),
    });
    setSelectedId(null);
    };

  const markUnavailable = (cleanerId) => {
    const freed = data.shifts.filter((s) => s.cleaner === cleanerId);
    setData({
      ...data,
      cleaners: data.cleaners.map((c) =>
        c.id === cleanerId ? { ...c, off: true } : c,
      ),
      shifts: data.shifts.map((s) =>
        s.cleaner === cleanerId ? { ...s, cleaner: null } : s,
      ),
      log: addLog(
        data.log,
        `${nameOf(cleanerId)} sairastui – ${freed.length} vuoroa ilman tekijää`,
      ),
    });
  };

  const reset = () => {
    setData(seed());
    setSelectedId(null);
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-6 py-6">
      <section className="flex flex-wrap items-center justify-between gap-4 rounded border p-4">
        <p>
          {data.shifts.length} vuoroa ·{" "}
          <strong>{uncovered.length} kattamatta</strong> · {movedCount}{" "}
          siirretty
        </p>
        <div className="flex gap-2">
        <Instructions />
            <button onClick={reset} className="rounded border px-3 py-1 hover:bg-gray-100">
                Palauta demo
            </button>
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-[18rem_1fr]">
        <section>
          <h2 className="mb-2 font-semibold">Siivoojat</h2>
          <ul className="space-y-2">
            {data.cleaners.map((c) => (
              <li key={c.id} className="rounded border p-3">
                <p className="font-medium">{c.name}</p>
                <p className="text-sm text-gray-600">
                  {c.area} · {fmt(c.from)}–{fmt(c.to)}
                </p>
                {c.off ? (
                  <span className="text-sm font-medium text-red-700">
                    Sairaana
                  </span>
                ) : (
                  <button
                    onClick={() => markUnavailable(c.id)}
                    className="text-sm text-blue-700 underline"
                  >
                    Ilmoita sairaaksi
                  </button>
                )}
              </li>
            ))}
          </ul>
        </section>

        <div className="min-w-0">
          <DayTimeline
            cleaners={data.cleaners}
            shifts={data.shifts}
            moved={data.moved}
            onSelect={setSelectedId}
          />
        </div>
      </div>

      {selected && (
        <ReplacementPanel
            key={`${selected.id}-${selected.start}`}
            shift={selected}
            candidates={findCandidates(data, selected)}
            slots={findSlots(data, selected)}
            onAssign={(cleanerId) => assignShift(selected.id, cleanerId)}
            onReschedule={(start) => rescheduleShift(selected.id, start)}
            onMove={(move) => moveShift(selected.id, move)}
            onClose={() => setSelectedId(null)}
        />
        )}

        {movedCount > 0 && (
        <section>
            <h2 className="mb-2 font-semibold">Siirretyt vuorot</h2>
            <ul className="space-y-2">
            {data.shifts
                .filter((s) => data.moved[s.id])
                .map((s) => {
                const m = data.moved[s.id];
                return (
                    <li key={s.id} className="rounded border p-3 text-sm">
                    <p>
                        <span className="font-medium">{s.cust}</span>{" "}
                        <span className="text-gray-500 line-through">tänään {fmt(s.start)}–{fmt(s.end)}</span>{" "}
                        → <strong>{fmtDate(m.date)} klo {fmt(m.start)}–{fmt(m.start + s.end - s.start)}</strong>
                    </p>
                    <details className="mt-1">
                        <summary className="cursor-pointer text-gray-600">Asiakasviesti</summary>
                        <p className="mt-1 whitespace-pre-line rounded bg-gray-50 p-2">{m.message}</p>
                    </details>
                    </li>
                );
                })}
            </ul>
        </section>
        )}

      <section>
        <h2 className="mb-2 font-semibold">Tapahtumaloki</h2>
        {data.log.length === 0 ? (
          <p className="text-sm text-gray-500">Ei tapahtumia vielä.</p>
        ) : (
          <ol className="space-y-1 text-sm">
            {data.log.map((e) => (
              <li key={e.id}>
                <span className="text-gray-500">{e.time}</span> {e.text}
              </li>
            ))}
          </ol>
        )}
      </section>
    </div>
  );
};

export default Page;
