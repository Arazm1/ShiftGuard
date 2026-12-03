import { useState } from "react";
import { TYPES, t } from "../data/data";
import { fmt, fmtDate, tomorrowIso } from "../utils/time";



const draftMessage = (shift, date, time) =>
  `Hei,\n\nvalitettavasti tänään klo ${fmt(shift.start)}-${fmt(shift.end)} sovittu ` +
  `${TYPES[shift.type].toLowerCase()} joudutaan siirtämään työntekijän sairastumisen vuoksi. ` +
  `Ehdotamme uudeksi ajaksi ${fmtDate(date)} klo ${time}-${fmt(t(time) + shift.end - shift.start)}. ` +
  `Vahvistattehan, sopiiko tämä.\n\nPahoittelemme häiriötä.\nShiftGuard Siivous`;


const ReplacementPanel = ({ shift, candidates, slots, onAssign, onReschedule, onMove, onClose }) => {
  const suitable = candidates.filter((r) => r.ok);
  const rejected = candidates.filter((r) => !r.ok);
  const nobodyFits = suitable.length === 0;

  const duration = shift.end - shift.start;
  const minDate = tomorrowIso();
  const latestStart = fmt(18 * 60 - duration); // the shift must end by 18:00

  const [date, setDate] = useState(minDate);
  const [time, setTime] = useState(fmt(shift.start));
  const [message, setMessage] = useState(() =>
    draftMessage(shift, minDate, fmt(shift.start)),
  );

  const timeValid = time >= "07:00" && time <= latestStart;
  const canMove = date >= minDate && timeValid && message.trim() !== "";

  // Changing the date or time writes a new draft (replaces manual edits)
  const changeDate = (value) => {
    setDate(value);
    if (value && timeValid) setMessage(draftMessage(shift, value, time));
  };
  const changeTime = (value) => {
    setTime(value);
    if (value >= "07:00" && value <= latestStart)
      setMessage(draftMessage(shift, date, value));
  };


  return (
    <section
      aria-labelledby="panel-title"
      className="space-y-4 rounded border-2 border-amber-300 bg-white p-4"
    >
      {/* Title */}
        <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
            <h2 id="panel-title" className="font-semibold">
            Sijainen: {fmt(shift.start)}–{fmt(shift.end)} {shift.cust}
            </h2>
            <p className="text-sm text-gray-600">
            {TYPES[shift.type]} · {shift.area}
            </p>
            {shift.origStart !== undefined && (
            <p className="text-sm text-amber-800">Alkuperäinen aika klo {fmt(shift.origStart)}</p>
            )}
        </div>
        <button onClick={onClose} className="text-sm underline">
            Sulje
        </button>
      </div>

      {/* Suitable cleaners */}
      {nobodyFits ? (
        <div className="space-y-3">
            <p role="alert" className="rounded bg-red-50 p-3 text-sm font-medium text-red-800">
            ⚠ Ei sopivaa sijaista klo {fmt(shift.start)}.
            {slots.length > 0 ? " Siirrä vuoro vapaaseen aikaan:" : " Tänään ei ole vapaita aikoja."}
            </p>

            {slots.length > 0 && (
            <ul className="flex flex-wrap gap-2">
                {slots.slice(0, 6).map((slot) => (
                <li key={slot.start}>
                    <button
                    onClick={() => onReschedule(slot.start)}
                    className="rounded border border-blue-300 bg-blue-50 px-3 py-1 text-sm hover:bg-blue-100"
                    >
                    <strong>{fmt(slot.start)}–{fmt(slot.end)}</strong> · {slot.names.join(", ")}
                    </button>
                </li>
                ))}
            </ul>
            )}
        </div>
        ) : (
        <div>
          <h3 className="mb-2 text-sm font-semibold">
            Sopivat sijaiset ({suitable.length})
          </h3>
          <ul className="space-y-2">
            {suitable.map((r, i) => (
              <li
                key={r.cleaner.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded border border-green-300 bg-green-50 p-3"
              >
                <div>
                  <p className="font-medium">
                    {r.cleaner.name}
                    {i === 0 && (
                      <span className="ml-2 rounded bg-green-600 px-1.5 py-0.5 text-xs text-white">
                        Suositus
                      </span>
                    )}
                  </p>
                  <p className="text-sm text-gray-600">
                    {r.cleaner.area} · siirtymä {r.travel} min · viikko{" "}
                    {r.weekHours}/{r.cleaner.max} h
                  </p>
                </div>
                <button
                  onClick={() => onAssign(r.cleaner.id)}
                  className="rounded bg-green-700 px-3 py-1 text-sm font-medium text-white hover:bg-green-800"
                >
                  Valitse
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Rejected cleaners and reasons */}
      {rejected.length > 0 && (
        <details>
          <summary className="cursor-pointer text-sm font-semibold">
            Ei sopivat ({rejected.length})
          </summary>
          <ul className="mt-2 space-y-1 text-sm">
            {rejected.map((r) => (
              <li key={r.cleaner.id}>
                <span className="font-medium">{r.cleaner.name}:</span>{" "}
                <span className="text-gray-600">{r.reasons.join(" · ")}</span>
              </li>
            ))}
          </ul>
        </details>
      )}

      {/* Moving the shift (the exception path) */}
      <div className={`space-y-3 ${nobodyFits ? "" : "border-t pt-4"}`}>
        <h3 className="text-sm font-semibold">
            {slots.length > 0 ? "Tai siirrä toiselle päivälle" : "Siirrä toiselle päivälle"}
        </h3>

        <div className="flex flex-wrap gap-4">
            <div>
            <label htmlFor="move-date" className="block text-sm">Uusi päivä</label>
            <input
                id="move-date"
                type="date"
                min={minDate}
                value={date}
                onChange={(e) => changeDate(e.target.value)}
                className="rounded border px-2 py-1 text-sm"
            />
            </div>
            <div>
            <label htmlFor="move-time" className="block text-sm">Alkaa</label>
            <input
                id="move-time"
                type="time"
                min="07:00"
                max={latestStart}
                step={900}
                value={time}
                onChange={(e) => changeTime(e.target.value)}
                className="rounded border px-2 py-1 text-sm"
            />
            </div>
            <p className="self-end text-sm text-gray-600">
            Kesto {duration / 60} h{timeValid && <> · päättyy {fmt(t(time) + duration)}</>}
            </p>
        </div>

        {!timeValid && (
            <p className="text-sm text-red-700">Aloitusajan pitää olla välillä 07:00-{latestStart}.</p>
        )}

        <div>
            <label htmlFor="customer-message" className="mb-1 block text-sm font-semibold">
            Viesti asiakkaalle
            </label>
            <textarea
            id="customer-message"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            rows={6}
            className="w-full rounded border p-2 text-sm"
            />
        </div>

        <button
            onClick={() => onMove({ date, start: t(time), message })}
            disabled={!canMove}
            className={
            nobodyFits
                ? "rounded bg-amber-600 px-3 py-1 text-sm font-medium text-white hover:bg-amber-700 disabled:opacity-50"
                : "rounded border px-3 py-1 text-sm hover:bg-gray-100 disabled:opacity-50"
            }
        >
            Siirrä vuoro
        </button>
      </div>
    </section>
  );
};

export default ReplacementPanel;
