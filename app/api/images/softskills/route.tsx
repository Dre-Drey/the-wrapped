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

type SoftSkills = {
  formations: number;
  talks: number;
  events: number;
  newsletters: number;
  articles: number;
};

export async function GET(request: NextRequest) {
  const title = "I completed some side quests";
  const footer = "Wrapped 2025";
  const noData = "Ok, not this year... but next year for sure!";

  try {
    const searchParams = request.nextUrl.searchParams;
    const dataParam = searchParams.get("data");

    if (!dataParam) {
      throw new Error("Missing data parameter");
    }

    const softskills: SoftSkills = JSON.parse(decodeURIComponent(dataParam));

    // Config for soft skills entries
    const softskillsConfig = [
      {
        key: "formations",
        value: softskills.formations,
        template: (count: number) => ({
          before: "I completed",
          highlight: count.toString(),
          after: "course(s) or tutorial(s).",
        }),
      },
      {
        key: "talks",
        value: softskills.talks,
        template: (count: number) => ({
          before: "I gave",
          highlight: count.toString(),
          after: "talk(s) or presentation(s).",
        }),
      },
      {
        key: "events",
        value: softskills.events,
        template: (count: number) => ({
          before: "I attended",
          highlight: count.toString(),
          after: "professional event(s).",
        }),
      },
      {
        key: "newsletters",
        value: softskills.newsletters,
        template: (count: number) => ({
          before: "I sent",
          highlight: count.toString(),
          after: "newsletter(s).",
        }),
      },
      {
        key: "articles",
        value: softskills.articles,
        template: (count: number) => ({
          before: "I wrote",
          highlight: count.toString(),
          after: "article(s) or blog post(s).",
        }),
      },
    ].filter((item) => item.value > 0);

    // Get all sentences for font loading optimization
    const allText = [
      title,
      footer,
      noData,
      ...softskillsConfig.flatMap((item) => {
        const parts = item.template(item.value);
        return [parts.before, parts.highlight, parts.after];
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
            justifyContent: "center",
            alignItems: "center",
            backgroundImage:
              `url(${process.env.NEXTAUTH_URL}/images/04_softskills.png)`,
            padding: "80px",
            fontFamily: "system-ui, -apple-system, sans-serif",
          }}
        >
          <h1
            style={{
              fontSize: "50px",
              fontWeight: 900,
              color: "black",
              marginTop: "120px",
              marginBottom: 0,
              width: "500px",
              textAlign: "center",
            }}
          >
            {title}
          </h1>
          {/* Soft Skills List */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              alignItems: "center",
              flex: 1,
            }}
          >
            {softskillsConfig.length > 0 &&
              softskillsConfig.map((item, index) => {
                const parts = item.template(item.value);
                return (
                  <div
                    key={index}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "10px",
                    }}
                  >
                    <p
                      style={{
                        fontSize: "32px",
                        fontFamily: "Lato, sans-serif",
                        color: "black",
                        margin: 0,
                        lineHeight: 1.4,
                      }}
                    >
                      {parts.before}
                    </p>
                    <p
                      style={{
                        fontSize: "80px",
                        fontFamily: "Kavoon, sans-serif",
                        color: "black",
                        margin: 0,
                        lineHeight: 1.4,
                      }}
                    >
                      {parts.highlight}
                    </p>
                    <p
                      style={{
                        fontSize: "32px",
                        fontFamily: "Lato, sans-serif",
                        color: "black",
                        margin: 0,
                        lineHeight: 1.4,
                      }}
                    >
                      {parts.after}
                    </p>
                  </div>
                );
              })}
            {softskillsConfig.length === 0 && (
              <p
                style={{
                  fontSize: "32px",
                  fontFamily: "Lato, sans-serif",
                  color: "black",
                  margin: 0,
                  lineHeight: 1.4,
                }}
              >
                {noData}
              </p>
            )}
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
                fontFamily: "Lato, sans-serif",
                color: "black",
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
