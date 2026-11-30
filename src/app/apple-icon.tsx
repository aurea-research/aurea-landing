import { ImageResponse } from "next/og";

export const size = {
  width: 180,
  height: 180,
};
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#0c0c0c",
          color: "#f2ede4",
          fontSize: 96,
          fontWeight: 600,
          letterSpacing: "-0.04em",
          borderRadius: 36,
        }}
      >
        A
      </div>
    ),
    {
      ...size,
    }
  );
}
