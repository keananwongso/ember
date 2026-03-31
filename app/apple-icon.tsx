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
          display: "flex",
          height: "100%",
          width: "100%",
          alignItems: "center",
          justifyContent: "center",
          background:
            "radial-gradient(circle at top, rgba(200,169,110,0.28), transparent 38%), linear-gradient(180deg, #1a1712 0%, #111009 100%)",
          color: "#f0ebe3",
          fontSize: 74,
          fontStyle: "italic",
          letterSpacing: "-0.06em",
        }}
      >
        <div
          style={{
            display: "flex",
            height: 132,
            width: 132,
            alignItems: "center",
            justifyContent: "center",
            border: "1px solid rgba(200,169,110,0.45)",
            borderRadius: 38,
            boxShadow: "inset 0 1px 0 rgba(240,235,227,0.08)",
          }}
        >
          e
        </div>
      </div>
    ),
    size,
  );
}
