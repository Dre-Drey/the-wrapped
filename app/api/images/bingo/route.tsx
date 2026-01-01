import { ImageResponse } from "next/og";
import { NextRequest } from "next/server";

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

export async function GET(request: NextRequest) {
  const title = "What's coming?";
  const footer = "Wrapped 2025";
  const subtitle = "My 2026 bingo card to play all year long!";

  try {
    const searchParams = request.nextUrl.searchParams;
    const dataParam = searchParams.get("data");

    if (!dataParam) {
      throw new Error("Missing data parameter");
    }

    const bingoGoals: string[] = JSON.parse(decodeURIComponent(dataParam));
    const allText = title + subtitle + footer + bingoGoals.join(" ");

    const getGridColumns = (count: number) => {
      if (count <= 3) return 3;
      if (count === 4) return 2;
      if (count <= 6) return 3;
      if (count <= 9) return 3;
      return 4; // 10-12 goals
    };

    const columns = getGridColumns(bingoGoals.length);
    const cardWidth =
      columns === 2 ? "400px" : columns === 3 ? "280px" : "220px";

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
            backgroundImage: `url(${process.env.NEXTAUTH_URL}/images/08_bingo.png)`,
            padding: "80px",
            fontFamily: "system-ui, -apple-system, sans-serif",
          }}
        >
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: "20px",
              marginBottom: "60px",
            }}
          >
            <h1
              style={{
                fontSize: "50px",
                fontWeight: 900,
                fontFamily: "Kavoon, sans-serif",
                color: "white",
                margin: 0,
              }}
            >
              {title}
            </h1>
            <h2
              style={{
                fontSize: "32px",
                fontWeight: 900,
                color: "white",
                fontFamily: "Lato, sans-serif",
                margin: 0,
              }}
            >
              {subtitle}{" "}
            </h2>
          </div>
          {/* Bingo Goals List */}
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              justifyContent: "center",
              alignItems: "center",
              gap: "20px",
              flex: 1,
              maxWidth: "900px",
              alignContent: "center",
            }}
          >
            {bingoGoals.map((goal, index) => (
              <div
                key={index}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  backgroundColor: "white",
                  borderRadius: "10px",
                  width: cardWidth,
                  minHeight: "120px",
                  padding: "20px",
                }}
              >
                <p
                  key={index}
                  style={{
                    fontSize: "32px",
                    color: "black",
                    margin: 0,
                    padding: "20px",
                    lineHeight: 1.2,
                    fontFamily: "Lato, sans-serif",
                    textAlign: "center",
                  }}
                >
                  {goal}
                </p>
              </div>
            ))}
          </div>

          {/* Footer */}
          <div
            style={{
              display: "flex",
              justifyContent: "center",
              marginTop: "40px",
            }}
          >
            <p
              style={{
                fontSize: "24px",
                color: "rgba(255,255,255,0.7)",
                margin: 0,
              }}
            >
              {footer}
            </p>
          </div>
        </div>
      ),
      {
        width: 1080,
        height: 1080,
        fonts: [
          {
            name: "Kavoon",
            data: await loadGoogleFont("Kavoon", allText),
            style: "normal",
          },
          {
            name: "Lato",
            data: await loadGoogleFont("Lato", allText),
            style: "normal",
          },
        ],
      }
    );
  } catch (error) {
    console.error("Error generating achievements image:", error);
    return new Response("Error generating image", { status: 500 });
  }
}
