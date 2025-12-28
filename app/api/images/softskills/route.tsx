import { ImageResponse } from "next/og";
import { NextRequest } from "next/server";

export const runtime = "edge";

type SoftSkills = {
  formations: number;
  talks: number;
  events: number;
  newsletters: number;
  articles: number;
};

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const dataParam = searchParams.get("data");

    if (!dataParam) {
      throw new Error("Missing data parameter");
    }

    const softskills: SoftSkills = JSON.parse(decodeURIComponent(dataParam));
    console.log("Softskills data:", softskills);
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
              "url(http://localhost:3000/images/04_softskills.png)",
            padding: "80px",
            fontFamily: "system-ui, -apple-system, sans-serif",
          }}
        >
          {/* Soft Skills List */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              alignItems: "center",
              gap: "30px",
              flex: 1,
            }}
          >
            {softskills.formations > 0 && (
              <p
                style={{
                  fontSize: "32px",
                  color: "black",
                  margin: 0,
                  lineHeight: 1.4,
                }}
              >
                You completed{" "}
                <span style={{ fontWeight: "bold", fontSize: "32px" }}>
                  {softskills.formations}
                </span>{" "}
                course or tutorial.
              </p>
            )}
            {softskills.talks > 0 && (
              <p
                style={{
                  fontSize: "32px",
                  color: "black",
                  margin: 0,
                  lineHeight: 1.4,
                }}
              >
                You gave {softskills.talks} talk or presentation.
              </p>
            )}
            {softskills.events > 0 && (
              <p
                style={{
                  fontSize: "32px",
                  color: "black",
                  margin: 0,
                  lineHeight: 1.4,
                }}
              >
                You attended {softskills.events} professional event(s).
              </p>
            )}
            {softskills.newsletters > 0 && (
              <p
                style={{
                  fontSize: "32px",
                  color: "black",
                  margin: 0,
                  lineHeight: 1.4,
                }}
              >
                You sent {softskills.newsletters} newsletter(s).
              </p>
            )}
            {softskills.articles > 0 && (
              <p
                style={{
                  fontSize: "32px",
                  color: "black",
                  margin: 0,
                  lineHeight: 1.4,
                }}
              >
                You wrote {softskills.articles} article(s) or blog post(s).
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
                color: "black",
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
