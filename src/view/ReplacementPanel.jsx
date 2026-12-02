import { useState } from "react";
import { TYPES } from "../data/data";
import { fmt } from "../utils/time";

const draftMessage = (shift) =>
  `Hei,\n\nvalitettavasti tänään klo ${fmt(shift.start)}–${fmt(shift.end)} sovittu ` +
  `${TYPES[shift.type].toLowerCase()} joudutaan siirtämään työntekijän sairastumisen vuoksi. ` +
  `Ehdotamme uudeksi ajaksi huomista samaan aikaan. Vahvistattehan, sopiiko tämä.\n\n` +
  `Pahoittelemme häiriötä.\nShiftGuard Siivous`;

const ReplacementPanel = ({ shift, candidates, onAssign, onMove, onClose }) => {
  const suitable = candidates.filter((r) => r.ok);
  const rejected = candidates.filter((r) => !r.ok);
  const nobodyFits = suitable.length === 0;

  const [message, setMessage] = useState(() => draftMessage(shift));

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
        </div>
        <button onClick={onClose} className="text-sm underline">
          Sulje
        </button>
      </div>

      {/* Suitable cleaners */}
      {nobodyFits ? (
        <p role="alert" className="rounded bg-red-50 p-3 text-sm font-medium text-red-800">
          ⚠ Ei sopivaa sijaista. Siirrä vuoro ja ilmoita asiakkaalle.
        </p>
      ) : (
        <div>
          <h3 className="mb-2 text-sm font-semibold">Sopivat sijaiset ({suitable.length})</h3>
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
                    {r.cleaner.area} · siirtymä {r.travel} min · viikko {r.weekHours}/{r.cleaner.max} h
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
      <div className={nobodyFits ? "" : "border-t pt-4"}>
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
        <button
          onClick={() => onMove(message)}
          disabled={message.trim() === ""}
          className={
            nobodyFits
              ? "mt-2 rounded bg-amber-600 px-3 py-1 text-sm font-medium text-white hover:bg-amber-700 disabled:opacity-50"
              : "mt-2 rounded border px-3 py-1 text-sm hover:bg-gray-100 disabled:opacity-50"
          }
        >
          Siirrä vuoro
        </button>
      </div>
    </section>
  );
};

export default ReplacementPanel;