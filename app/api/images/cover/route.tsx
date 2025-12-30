import { ImageResponse } from "next/og";

async function loadGoogleFont(font: string, text: string) {
  const url = `https://fonts.googleapis.com/css2?family=${font}&text=${encodeURIComponent(
    text
  )}`;
  const css = await (await fetch(url)).text();
  const resource = css.match(
    /src: url\((.+)\) format\('(opentype|truetype)'\)/
  );

  if (resource) {
    const response = await fetch(resource[1]);
    if (response.status == 200) {
      return await response.arrayBuffer();
    }
  }

  throw new Error("failed to load font data");
}

export async function GET() {
  const text = "2025";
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
            gap: "20px",
          }}
        >
          <h1
            style={{
              fontSize: "60px",
              fontWeight: 900,
              color: "white",
              margin: 0,
              textAlign: "center",
              letterSpacing: "-2px",
            }}
          >
            My
          </h1>
          <p
            style={{
              fontSize: "160px",
              fontWeight: 900,
              color: "white",
              margin: 0,
            }}
          >
            {text}
          </p>
          <h1
            style={{
              fontSize: "60px",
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
      fonts: [
        {
          name: "Kavoon",
          data: await loadGoogleFont("Kavoon", text),
          style: "normal",
        },
      ],
    }
  );
}
