"use client";

import { useEffect, useRef } from "react";
import {
  BEATS,
  CHAPTERS,
  FAQ_ITEMS,
  FOOTER_META,
  FORM_FIELDS,
  FORM_LEAD,
  PLATE_GROUPS,
  TERMS_SPREADS,
} from "@/lib/content";
import { initStageEngine } from "@/lib/stageEngine";

const STAR_PATH =
  "M12 0Q13.1 10.9 24 12Q13.1 13.1 12 24Q10.9 13.1 0 12Q10.9 10.9 12 0Z";

function StarIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d={STAR_PATH} />
    </svg>
  );
}

function Rule({
  vertical = false,
  right = false,
  out,
  style,
  delay,
}: {
  vertical?: boolean;
  right?: boolean;
  out: string;
  style: React.CSSProperties;
  delay: string;
}) {
  return (
    <span
      className={vertical ? (right ? "gv gv--r" : "gv") : "gh"}
      data-out={out}
      style={style}
    >
      <i style={{ animationDelay: delay }} />
      <svg className="wob" aria-hidden="true">
        <path />
      </svg>
    </span>
  );
}

function CornerStar({
  lock = false,
  out,
  style,
  delay,
}: {
  lock?: boolean;
  out: string;
  style: React.CSSProperties;
  delay?: string;
}) {
  return (
    <i className={lock ? "gx gx--lock" : "gx"} data-out={out} style={style}>
      <span style={delay ? { animationDelay: delay } : undefined}>
        <StarIcon />
      </span>
    </i>
  );
}

export function AureaStage() {
  const rootRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    return initStageEngine(root);
  }, []);

  const faqSchema = JSON.stringify({
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQ_ITEMS.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: { "@type": "Answer", text: item.answer },
    })),
  });

  return (
    <main id="top" ref={rootRef}>
      <section className="stage">
        <div className="pin">
          <div className="nvs" aria-hidden="true" />
          <canvas className="gl" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            className="boot"
            src="/films/hero-poster.jpg"
            fetchPriority="high"
            alt=""
            aria-hidden="true"
          />
          <p className="boot-note" aria-hidden="true">
            The film is loading
            <b />
          </p>

          <svg className="inkdef" aria-hidden="true">
            <defs>
              <filter
                id="inkf"
                x="-18%"
                y="-30%"
                width="136%"
                height="160%"
                colorInterpolationFilters="sRGB"
              >
                <feTurbulence
                  type="fractalNoise"
                  baseFrequency="0.011 0.017"
                  numOctaves={4}
                  seed={9}
                  result="cl"
                />
                <feColorMatrix
                  in="cl"
                  type="matrix"
                  result="clA"
                  values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  1 0 0 0 0"
                />
                <feComponentTransfer in="clA" result="m">
                  <feFuncA type="linear" slope={9} intercept={1} />
                </feComponentTransfer>
                <feDisplacementMap
                  in="SourceGraphic"
                  in2="cl"
                  scale={0}
                  xChannelSelector="R"
                  yChannelSelector="G"
                  result="warp"
                />
                <feComposite in="warp" in2="m" operator="in" />
              </filter>
            </defs>
          </svg>

          <div className="sign" aria-hidden="true">
            <p>
              <span className="sg-a">Asked before </span>
              <em className="sg-b sg-em">building.</em>
            </p>
          </div>

          <div className="faq" aria-hidden="true">
            <script
              type="application/ld+json"
              dangerouslySetInnerHTML={{ __html: faqSchema }}
            />
            {FAQ_ITEMS.map((item) => (
              <div key={item.question} className="fq">
                <span className="fr" />
                <span className="st a">
                  <StarIcon />
                </span>
                <span className="st b">
                  <StarIcon />
                </span>
                <h3>{item.question}</h3>
                <p>{item.answer}</p>
              </div>
            ))}
          </div>

          <canvas className="fly" aria-hidden="true" />
          <div className="fly-w" aria-hidden="true" />

          <div className="ft" aria-hidden="true">
            <div className="ft-in">
              <i className="ft-r h" style={{ top: 125 }} />
              <i className="ft-r h" style={{ top: 982 }} />
              <i className="ft-r v" style={{ left: 675 }} />
              <i className="ft-r v" style={{ left: 1262 }} />
              <svg className="ft-box" viewBox="0 0 587 857" fill="none">
                <rect x="0.5" y="0.5" width="586" height="856" />
              </svg>
              <i className="ft-st" style={{ left: 675, top: 125 }}>
                <StarIcon />
              </i>
              <i className="ft-st" style={{ left: 1262, top: 982 }}>
                <StarIcon />
              </i>
              <div className="ft-mark">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 176 36"
                  fillRule="evenodd"
                  aria-label="Aurea"
                >
                  <g transform="translate(0 2) scale(2)">
                    <path
                      d="M2 3H10V5H8V8H6V11H4V13H2ZM10 6H14V8H10ZM8 11H13V13H8Z"
                      fill="#f5f2ea"
                    />
                    <path d="M8 8h2v2H8z" fill="#c6ab70" />
                  </g>
                  <g transform="translate(44 1)">
                    <path
                      d="M1 30H10V28H7L10 21H21L24 28H20V30H33V28H30L18 2H16L4 28H1ZM11 19 15.5 8 20 19ZM36 8H46V10H44V22Q44 28 49 28Q53 28 55 23V10H52V8H62V10H59V28H62V30H55V26Q52 31 46 31Q39 31 39 23V10H36ZM65 8H73V13Q77 7 82 8V13Q76 11 73 17V28H77V30H65V28H69V10H65ZM105 25Q102 31 95 31Q84 31 84 20Q84 8 95 8Q106 8 106 19H89Q89 28 97 28Q101 28 104 24ZM89 17H101Q100 10 95 10Q90 10 89 17ZM109 13Q112 8 119 8Q128 8 128 16V26Q128 29 131 28V30Q126 32 124 27Q120 31 115 31Q108 31 108 25Q108 19 123 18V16Q123 10 118 10Q114 10 112 15ZM123 20Q113 21 113 25Q113 28 117 28Q121 28 123 25Z"
                      fill="#f5f2ea"
                    />
                  </g>
                </svg>
              </div>
              <p className="ft-tag">
                {FOOTER_META.taglineLines.map((line) => (
                  <span key={line} className="ln">
                    <i>{line}</i>
                  </span>
                ))}
              </p>
              <p className="ft-meta l">{FOOTER_META.left}</p>
              <p className="ft-meta r">
                <a href={FOOTER_META.rightHref}>{FOOTER_META.rightLabel}</a>
              </p>
            </div>
          </div>

          <canvas className="trans" aria-hidden="true" />
          <video
            className="foot"
            src="/films/footer-loop.mp4"
            muted
            loop
            playsInline
            preload="none"
          />
          <canvas className="ftx" aria-hidden="true" />

          <div className="cf" aria-hidden="true" inert>
            <div className="cf-lead">
              <b>{FORM_LEAD.badge}</b>
              <p>{FORM_LEAD.body}</p>
            </div>
            <div className="cf-in">
              {FORM_FIELDS.map((field) => (
                <div
                  key={field.key}
                  className={field.type === "area" ? "cf-f" : "cf-f pill"}
                  style={{
                    left: field.left,
                    top: field.top,
                    width: field.width,
                    height: field.height,
                  }}
                >
                  <span className="rim" />
                  <span className="rim2" />
                  <span className="ic">
                    <svg viewBox="0 0 24 24">
                      <path d={field.iconPath} />
                    </svg>
                  </span>
                  {field.type === "area" ? (
                    <textarea
                      data-k={field.key}
                      rows={4}
                      placeholder={field.placeholder}
                    />
                  ) : (
                    <input
                      data-k={field.key}
                      type={field.type}
                      placeholder={field.placeholder}
                    />
                  )}
                </div>
              ))}
              <button
                className="cf-cta"
                type="button"
                style={{ left: 452, top: 486, width: 262, height: 40 }}
              >
                {FORM_LEAD.cta}
              </button>
            </div>
          </div>

          <div className="fin" aria-hidden="true">
            {TERMS_SPREADS.map((spread) => (
              <div key={spread.id} className="fin-g" data-f={spread.id}>
                <div className="fin-top">
                  <div className="fin-soak">
                    <h2
                      className="fin-h"
                      style={{ maxWidth: spread.headWidth }}
                    >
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
                    <p
                      className="fin-l"
                      style={{ maxWidth: spread.leadWidth }}
                    >
                      {spread.lead}
                    </p>
                    <div className="fin-row">
                      <span className="fin-chip">
                        <b>{spread.chip}</b>
                      </span>
                      <p
                        className="fin-s"
                        style={{ maxWidth: spread.sideWidth }}
                      >
                        {spread.side}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="pf" aria-hidden="true">
            <div className="pf-in">
              <svg className="pf-lines" viewBox="0 0 1328 3515" fill="none">
                <g className="pf-ticks" />
              </svg>
              <i className="pf-head">
                <b />
              </i>
            </div>
            <div className="pf-fix">
              {PLATE_GROUPS.map((group) => (
                <div
                  key={group.id}
                  className="pf-g pf-g--fix"
                  data-g={group.id}
                  style={
                    {
                      width: "100%",
                      maxWidth: Math.max(group.boxWidth, 440),
                      "--gap": `${group.gap}px`,
                    } as React.CSSProperties
                  }
                >
                  <span
                    className="pf-chip"
                    style={{ minWidth: group.chipWidth, paddingInline: 12 }}
                  >
                    <b>{group.chip}</b>
                  </span>
                  <h2
                    className="pf-h"
                    style={{ width: "100%", maxWidth: Math.max(group.headWidth, 420) }}
                  >
                    {group.headLines.map((line) => (
                      <span key={line} className="ln">
                        <i>{line}</i>
                      </span>
                    ))}
                  </h2>
                  <p
                    className="pf-b"
                    style={{
                      width: group.bodyWidth,
                      marginTop: group.marginTop,
                    }}
                  >
                    {group.body}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="nvm" id="nvm" aria-hidden="true">
            {CHAPTERS.map((ch) => (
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
              <a className="apply" href="#top">
                Request Access <span className="arw">→</span>
              </a>
            </nav>
            <nav className="rail" aria-label="Chapters">
              {CHAPTERS.map((ch) => (
                <a key={ch.id} href={`#${ch.id}`} data-at={ch.at.toFixed(3)}>
                  <i />
                  <em>{ch.label}</em>
                </a>
              ))}
            </nav>

            <div className="col-head">
              {BEATS.map((beat) => (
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
                        <a className="cta" href="#top">
                          <span className="face">
                            {beat.ctaLabel} <span className="arw">→</span>
                          </span>
                          <span className="flood" aria-hidden="true">
                            <span className="face">
                              {beat.ctaLabel} <span className="arw">→</span>
                            </span>
                          </span>
                        </a>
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
              {BEATS.map((beat) => (
                <div key={beat.id} className="bk" data-beat={beat.id}>
                  <p className="stand">{beat.stand}</p>
                </div>
              ))}
            </div>

            <span className="tag">{BEATS[0].tag}</span>
          </div>
        </div>
      </section>
      <video
        className="src"
        muted
        loop
        playsInline
        preload="auto"
        autoPlay
        aria-hidden="true"
      />
    </main>
  );
}
