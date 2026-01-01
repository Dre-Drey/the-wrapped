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

type GithubStats = {
  mergedPRs: number;
  totalComments: number;
  linesAdded: number;
  linesDeleted: number;
  username: string;
};

export async function GET(request: NextRequest) {
  // Load only characters needed for the text of the image for each font to optimize performance
  const title = "My GitHub stats";
  const footer = "Wrapped 2025";

  try {
    const searchParams = request.nextUrl.searchParams;
    const dataParam = searchParams.get("data");

    if (!dataParam) {
      throw new Error("Missing data parameter");
    }
    const githubstats: GithubStats = JSON.parse(decodeURIComponent(dataParam));

    // Config for soft skills entries
    const githubStatsConfig = [
      {
        key: "PRs merged",
        value: githubstats.mergedPRs,
        template: (count: number) => ({
          text: "PRs merged",
          highlight: count.toString(),
        }),
      },
      {
        key: "talks",
        value: githubstats.totalComments,
        template: (count: number) => ({
          text: "comments received",
          highlight: count.toString(),
        }),
      },
      {
        key: "events",
        value: githubstats.linesAdded,
        template: (count: number) => ({
          text: "lines added",
          highlight: count.toString(),
        }),
      },
      {
        key: "newsletters",
        value: githubstats.linesDeleted,
        template: (count: number) => ({
          text: "lines deleted",
          highlight: count.toString(),
        }),
      },
    ];

    const allText = [
      title,
      footer,
      ...githubStatsConfig.flatMap((item) => {
        const parts = item.template(item.value);
        return [parts.text, parts.highlight];
      }),
    ].join("");

    return new ImageResponse(
      (
        <div
          style={{
            height: "100%",
            width: "100%",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            backgroundImage:
              `url(${process.env.NEXTAUTH_URL}/images/06_githubstats.png)`,
            padding: "80px",
            fontFamily: "system-ui, -apple-system, sans-serif",
          }}
        >
          {/* Header - aligné à droite */}
          <div
            style={{
              display: "flex",
              justifyContent: "flex-end",
              width: "100%",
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
          </div>

          {/* Stats List - centré */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: "30px",
            }}
          >
            {githubStatsConfig.length > 0 &&
              githubStatsConfig.map((item, index) => {
                const parts = item.template(item.value);
                return (
                  <div
                    key={index}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "20px",
                    }}
                  >
                    <span
                      style={{
                        fontSize: "56px",
                        fontWeight: 700,
                        fontFamily: "Kavoon, sans-serif",
                        color: "white",
                      }}
                    >
                      {parts.highlight}
                    </span>
                    <span
                      style={{
                        fontSize: "28px",
                        fontFamily: "Lato, sans-serif",
                        color: "white",
                      }}
                    >
                      {parts.text}
                    </span>
                  </div>
                );
              })}
          </div>

          {/* Footer - aligné à gauche */}
          <div
            style={{
              display: "flex",
              justifyContent: "flex-start",
              width: "100%",
            }}
          >
            <p
              style={{
                fontSize: "24px",
                fontFamily: "Lato, sans-serif",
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
