import type { FOOTER_META, FORM_FIELDS, FORM_LEAD } from "@/lib/content";
import { FloodButton } from "./FloodButton";
import { StarIcon } from "./StarIcon";

interface FooterSectionProps {
  footerMeta: typeof FOOTER_META;
  formLead: typeof FORM_LEAD;
  formFields: typeof FORM_FIELDS;
}

export function FooterSection({
  footerMeta,
  formLead,
  formFields,
}: FooterSectionProps) {
  return (
    <>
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
            {footerMeta.taglineLines.map((line) => (
              <span key={line} className="ln">
                <i>{line}</i>
              </span>
            ))}
          </p>
          <p className="ft-meta l">{footerMeta.left}</p>
          <p className="ft-meta r">
            <a href={footerMeta.rightHref}>{footerMeta.rightLabel}</a>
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
          <b>{formLead.badge}</b>
          <p>{formLead.body}</p>
        </div>
        <div className="cf-in">
          {formFields.map((field) => (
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
          <FloodButton
            className="cf-cta"
            label={formLead.cta}
            showArrow={false}
            style={{ left: 452, top: 486, width: 262, height: 40 }}
          />
        </div>
      </div>
    </>
  );
}
