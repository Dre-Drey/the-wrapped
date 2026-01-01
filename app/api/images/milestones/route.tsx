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
  const title = "My milestones";
  const subtitle = "Each step is a great step!";
  const footer = "Wrapped 2025";

  const months = [
    "JANUARY",
    "FEBRUARY",
    "MARCH",
    "APRIL",
    "MAY",
    "JUNE",
    "JULY",
    "AUGUST",
    "SEPTEMBER",
    "OCTOBER",
    "NOVEMBER",
    "DECEMBER",
  ];

  try {
    const searchParams = request.nextUrl.searchParams;
    const dataParam = searchParams.get("data");

    if (!dataParam) {
      throw new Error("Missing data parameter");
    }

    const milestones: Array<{ date: string; description: string }> = JSON.parse(
      decodeURIComponent(dataParam)
    );

    const allText =
      title +
      subtitle +
      footer +
      milestones.map((m) => m.date + m.description).join(" ");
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
            backgroundImage:
              `url(${process.env.NEXTAUTH_URL}/images/07_milestones.png)`,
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
            {/* header */}
            <h1
              style={{
                fontSize: "50px",
                fontWeight: 900,
                fontFamily: "Kavoon, sans-serif",
                color: "black",
                margin: 0,
              }}
            >
              {title}
            </h1>
            <h2
              style={{
                fontSize: "32px",
                fontWeight: 900,
                fontFamily: "Lato, sans-serif",
                color: "black",
                margin: 0,
              }}
            >
              {subtitle}
            </h2>
          </div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              position: "relative",
              gap: "50px",
              flex: 1,
            }}
          >
            {milestones.map((milestone, index) => (
              <div
                key={index}
                style={{
                  position: "absolute",
                  left: `${-280 + index * 480}px`,
                  top: "550px",
                  display: "flex",
                  flexDirection: "column",
                  gap: "15px",
                  alignItems: "stretch",
                  width: "400px",
                  maxWidth: "400px",
                  backgroundColor: "rgba(255, 255, 255, 0.95)",
                  padding: "12px 20px",
                  borderRadius: "12px",
                  boxShadow: "0 4px 12px rgba(0, 0, 0, 0.15)",
                  boxSizing: "border-box",
                }}
              >
                {/* Date badge */}
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "12px",
                  }}
                >
                  {/* Date */}
                  <div
                    style={{
                      display: "flex",
                    }}
                  >
                    <p
                      style={{
                        fontSize: "28px",
                        fontWeight: "bold",
                        fontFamily: "Kavoon, sans-serif",
                        color: "black",
                        margin: 0,
                        textTransform: "uppercase",
                      }}
                    >
                      {months[parseInt(milestone.date)]} 2025 :
                    </p>
                  </div>
                </div>
                {/* Description */}
                <p
                  style={{
                    fontSize: "26px",
                    fontFamily: "Lato, sans-serif",
                    color: "black",
                    margin: 0,
                    lineHeight: 1.3,
                    whiteSpace: "normal",
                    wordBreak: "break-word",
                    backgroundColor: "white",
                  }}
                >
                  {milestone.description}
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
              {footer}{" "}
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
