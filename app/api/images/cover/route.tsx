import { ImageResponse } from "next/og";

export const runtime = "edge";

export async function GET() {
  return new ImageResponse(
    (
      <div
        style={{
          height: "100%",
          width: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background:
            "linear-gradient(180deg,rgba(255, 246, 185, 1) 0%, rgba(190, 45, 16, 1) 42%, rgba(8, 144, 115, 1) 75%)",
          fontFamily: "system-ui, -apple-system, sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: "40px",
          }}
        >
          <h1
            style={{
              fontSize: "80px",
              fontWeight: 900,
              color: "white",
              margin: 0,
              textAlign: "center",
              letterSpacing: "-2px",
            }}
          >
            My
          </h1>
          <div
            style={{
              fontSize: "120px",
              fontWeight: 900,
              color: "white",
              margin: 0,
              padding: "20px 80px",
              borderRadius: "30px",
            }}
          >
            2025
          </div>
          <h1
            style={{
              fontSize: "80px",
              fontWeight: 900,
              color: "white",
              margin: 0,
              textAlign: "center",
              letterSpacing: "-2px",
            }}
          >
            Wrapped
          </h1>
        </div>
      </div>
    ),
    {
      width: 1080,
      height: 1080,
    }
  );
}
