import { ImageResponse } from "next/og";

export const alt = "Aurea — Small LLMs & Code Autocomplete Models";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px 72px",
          backgroundColor: "#0c0c0c",
          color: "#f2ede4",
          backgroundImage:
            "radial-gradient(circle at 82% 20%, rgba(200, 169, 110, 0.16) 0%, rgba(12, 12, 12, 0) 55%)",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            fontSize: 20,
            letterSpacing: "0.18em",
            textTransform: "uppercase",
            color: "#c8a96e",
          }}
        >
          <span>AUREA RESEARCH</span>
          <span style={{ color: "#8c877e" }}>DIGITAL CLASSICISM</span>
        </div>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 20,
            maxWidth: 960,
          }}
        >
          <div
            style={{
              fontSize: 68,
              lineHeight: 1.06,
              fontWeight: 500,
              letterSpacing: "-0.02em",
              color: "#f2ede4",
            }}
          >
            Small LLMs &amp; Code Autocomplete Models.
          </div>
          <div
            style={{
              fontSize: 28,
              lineHeight: 1.4,
              color: "#b8b2a6",
              maxWidth: 860,
            }}
          >
            Distilled Fill-in-the-Middle (FIM) models for real codebases.
            Reproducible methods, open weights, explicit limits.
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderTop: "1px solid rgba(242, 237, 228, 0.16)",
            paddingTop: 24,
            fontSize: 20,
            color: "#8c877e",
          }}
        >
          <span>aurearesearch.org</span>
          <span>EN / PT-BR</span>
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
