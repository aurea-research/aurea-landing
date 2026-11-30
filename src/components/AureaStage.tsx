"use client";

import { useEffect, useRef, useState } from "react";
import { detectLocale, getLocalizedContent, type Locale } from "@/lib/i18n";
import { initStageEngine } from "@/lib/stageEngine";
import { FaqSection } from "./FaqSection";
import { FooterSection } from "./FooterSection";
import { MethodSection } from "./MethodSection";
import { FamiliesSection } from "./FamiliesSection";
import { OverlaySection } from "./OverlaySection";

export function AureaStage() {
  const rootRef = useRef<HTMLElement>(null);
  const [locale, setLocale] = useState<Locale | null>(null);

  useEffect(() => {
    setLocale(detectLocale());
  }, []);

  useEffect(() => {
    if (!locale) return;
    const root = rootRef.current;
    if (!root) return;
    document.documentElement.lang = locale;
    return initStageEngine(root);
  }, [locale]);

  const {
    beats,
    chapters,
    faqItems,
    footerMeta,
    formFields,
    formLead,
    plateGroups,
    termsSpreads,
    ui,
  } = getLocalizedContent(locale ?? "en");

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
            {ui.filmLoading}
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

          <FaqSection
            signA={ui.signA}
            signB={ui.signB}
            faqItems={faqItems}
          />

          <canvas className="fly" aria-hidden="true" />
          <div className="fly-w" aria-hidden="true" />

          <FooterSection
            footerMeta={footerMeta}
            formLead={formLead}
            formFields={formFields}
          />

          <MethodSection spreads={termsSpreads} />

          <FamiliesSection groups={plateGroups} />

          <OverlaySection
            chapters={chapters}
            beats={beats}
            navRequestAccess={ui.navRequestAccess}
          />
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
