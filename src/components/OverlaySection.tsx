import type { BeatContent, ChapterItem } from "@/lib/content";
import { FloodButton } from "./FloodButton";
import { CornerStar, Rule } from "./StarIcon";

interface OverlaySectionProps {
  chapters: ChapterItem[];
  beats: BeatContent[];
  navRequestAccess: string;
}

export function OverlaySection({
  chapters,
  beats,
  navRequestAccess,
}: OverlaySectionProps) {
  return (
    <>
      <div className="nvm" id="nvm" aria-hidden="true">
        {chapters.map((ch) => (
          <a key={ch.id} href={`#${ch.id}`} data-at={ch.at.toFixed(3)}>
            <b>{ch.code}</b>
            <em>{ch.label}</em>
          </a>
        ))}
      </div>

      <div className="ov">
        <Rule vertical out="l" style={{ left: "var(--v1)" }} delay=".20s" />
        <Rule
          vertical
          right
          out="r"
          style={{ left: "var(--v2)" }}
          delay=".30s"
        />
        <Rule out="u" style={{ top: "var(--h1)" }} delay=".25s" />
        <Rule out="d" style={{ top: "var(--h2)" }} delay=".40s" />
        <span className="fill" data-out="d" aria-hidden="true" />
        <CornerStar
          out="ld"
          style={{ left: "var(--v1)", top: "var(--h2)" }}
          delay="1.05s"
        />
        <CornerStar
          out="rd"
          style={{ left: "var(--v2)", top: "var(--h2)" }}
          delay="1.18s"
        />
        <CornerStar
          lock
          out="lu"
          style={{ left: "var(--v1)", top: "var(--h1)" }}
        />
        <CornerStar
          lock
          out="ru"
          style={{ left: "var(--v2)", top: "var(--h1)" }}
        />
        <canvas className="lines" aria-hidden="true" />
        <a className="mark" href="#top" aria-label="Aurea">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 16 16"
            fillRule="evenodd"
            aria-hidden="true"
          >
            <path
              className="sym-main"
              d="M2 3H10V5H8V8H6V11H4V13H2ZM10 6H14V8H10ZM8 11H13V13H8Z"
            />
            <path className="sym-reg" d="M8 8h2v2H8z" />
          </svg>
        </a>
        <button className="menu" type="button" aria-label="Menu">
          <span />
          <span />
          <span />
          <span />
        </button>
        <nav className="hdr label">
          <FloodButton
            className="apply"
            href="#top"
            label={navRequestAccess}
          />
        </nav>
        <nav className="rail" aria-label="Chapters">
          {chapters.map((ch) => (
            <a key={ch.id} href={`#${ch.id}`} data-at={ch.at.toFixed(3)}>
              <i />
              <em>{ch.label}</em>
            </a>
          ))}
        </nav>

        <div className="col-head">
          {beats.map((beat) => (
            <div key={beat.id} className="bk" data-beat={beat.id}>
              {beat.id === 0 ? (
                <>
                  <h1>
                    {beat.headLines.map((line) => (
                      <span key={line} className="ln">
                        <i>{line}</i>
                      </span>
                    ))}
                  </h1>
                  {beat.subheadLines && (
                    <p className="subhead">
                      {beat.subheadLines.map((line) => (
                        <span key={line} className="ln">
                          <i>{line}</i>
                        </span>
                      ))}
                    </p>
                  )}
                  {beat.ctaLabel && (
                    <FloodButton
                      className="cta"
                      href="#top"
                      label={beat.ctaLabel}
                    />
                  )}
                </>
              ) : (
                <div className="beat">
                  {beat.headLines.map((line) => (
                    <span key={line} className="ln">
                      <i>{line}</i>
                    </span>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>

        <div className="col-stand">
          {beats.map((beat) => (
            <div key={beat.id} className="bk" data-beat={beat.id}>
              <p className="stand">{beat.stand}</p>
            </div>
          ))}
        </div>

        <span className="tag">{beats[0].tag}</span>
      </div>
    </>
  );
}
