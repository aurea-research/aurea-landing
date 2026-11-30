import type { TermsSpread } from "@/lib/content";

interface MethodSectionProps {
  spreads: TermsSpread[];
}

export function MethodSection({ spreads }: MethodSectionProps) {
  return (
    <div className="fin" aria-hidden="true">
      {spreads.map((spread) => (
        <div key={spread.id} className="fin-g" data-f={spread.id}>
          <div className="fin-top">
            <div className="fin-soak">
              <h2 className="fin-h" style={{ maxWidth: spread.headWidth }}>
                {spread.headLines.map((line) => (
                  <span key={line} className="ln">
                    <i>{line}</i>
                  </span>
                ))}
              </h2>
            </div>
          </div>
          <div className="fin-bot">
            <div className="fin-soak">
              <p className="fin-l" style={{ maxWidth: spread.leadWidth }}>
                {spread.lead}
              </p>
              <div className="fin-row">
                <span className="fin-chip">
                  <b>{spread.chip}</b>
                </span>
                <p className="fin-s" style={{ maxWidth: spread.sideWidth }}>
                  {spread.side}
                </p>
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
