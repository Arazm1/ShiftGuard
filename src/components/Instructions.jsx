import { useEffect, useState } from "react";

const Instructions = () => {
  const [isOpen, setIsOpen] = useState(true);

  // Close with Esc.
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e) => {
      if (e.key === "Escape") setIsOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen]);

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        className="rounded border px-3 py-1 hover:bg-gray-100"
      >
        Ohjeet
      </button>

      {isOpen && (
        // Backdrop: clicking it closes the modal
        <div
          onClick={() => setIsOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="instructions-title"
            onClick={(e) => e.stopPropagation()} // clicks inside the box don't close it
            className="w-full max-w-lg space-y-4 rounded-lg bg-white p-6 shadow-xl"
          >
            <h2 id="instructions-title" className="text-lg font-semibold">
              Kokeile sovellusta näin
            </h2>

            <p className="text-sm text-gray-700">
              ShiftGuard auttaa työnjohtoa, kun siivooja sairastuu kesken päivän: se
              ehdottaa sopivat sijaiset ja perustelee, miksi muut eivät käy. Jos ketään
              ei löydy, vuoro siirretään ja asiakkaalle laaditaan viesti.
            </p>

            <ol className="list-decimal space-y-2 pl-5 text-sm">
              <li>
                Ilmoita <strong>Aino Virtanen</strong> sairaaksi. Kaksi vuoroa jää ilman tekijää.
              </li>
              <li>
                Klikkaa aikajanalta <strong>08-11</strong>-vuoroa ja valitse suositeltu sijainen.
              </li>
              <li>
                Klikkaa <strong>12–15</strong>-vuoroa. Klo 12 ei ole sijaista: valitse vapaa aika
                (esim. 12:30) ja sitten ehdotettu sijainen.
              </li>
              <li>
                <strong>"Palauta demo"</strong>-painike aloittaa alusta.
              </li>
            </ol>

            <p className="text-xs text-gray-500">
              Kaikki nimet, asiakkaat ja osoitteet ovat kuvitteellisia.
            </p>

            <div className="flex justify-end">
              <button
                onClick={() => setIsOpen(false)}
                autoFocus
                className="rounded bg-blue-700 px-4 py-2 text-sm font-medium text-white hover:bg-blue-800"
              >
                Aloita
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Instructions;