import type { CSSProperties } from "react";
import type { PlateGroup } from "@/lib/content";

interface FamiliesSectionProps {
  groups: PlateGroup[];
}

export function FamiliesSection({ groups }: FamiliesSectionProps) {
  return (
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
        {groups.map((group) => (
          <div
            key={group.id}
            className="pf-g pf-g--fix"
            data-g={group.id}
            style={
              {
                width: "100%",
                maxWidth: Math.max(group.boxWidth, 440),
                "--gap": `${group.gap}px`,
              } as CSSProperties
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
  );
}
