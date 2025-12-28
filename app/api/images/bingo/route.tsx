import { ImageResponse } from "next/og";
import { NextRequest } from "next/server";

export const runtime = "edge";

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const dataParam = searchParams.get("data");

    if (!dataParam) {
      throw new Error("Missing data parameter");
    }

    const bingoGoals: string[] = JSON.parse(decodeURIComponent(dataParam));

    return new ImageResponse(
      (
        <div
          style={{
            height: "100%",
            width: "100%",
            display: "flex",
            flexDirection: "column",
            backgroundImage: "url(http://localhost:3000/images/07_bingo.png)",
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
                color: "white",
                margin: 0,
              }}
            >
              What's coming?{" "}
            </h1>
            <h2
              style={{
                fontSize: "32px",
                fontWeight: 900,
                color: "white",
                margin: 0,
              }}
            >
              My 2026 bingo card to play all year long!
            </h2>
          </div>
          {/* Bingo Goals List */}
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              justifyContent: "space-around",
              gap: "30px",
              flex: 1,
            }}
          >
            {bingoGoals.map((goal, index) => (
              <p
                key={index}
                style={{
                  fontSize: "32px",
                  color: "white",
                  margin: 0,
                  lineHeight: 1.4,
                }}
              >
                {goal}
              </p>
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
              Wrapped 2025
            </p>
          </div>
        </div>
      ),
      {
        width: 1080,
        height: 1080,
      }
    );
  } catch (error) {
    console.error("Error generating achievements image:", error);
    return new Response("Error generating image", { status: 500 });
  }
}
