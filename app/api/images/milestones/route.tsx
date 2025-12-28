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

    const milestones: Array<{ date: string; description: string }> = JSON.parse(
      decodeURIComponent(dataParam)
    );
    console.log("Milestones data:", milestones);
    return new ImageResponse(
      (
        <div
          style={{
            height: "100%",
            width: "100%",
            display: "flex",
            flexDirection: "column",
            backgroundImage:
              "url(http://localhost:3000/images/06_milestones.png)",
            padding: "80px",
            fontFamily: "system-ui, -apple-system, sans-serif",
          }}
        >
          <div
            style={{
              display: "flex",
              gap: "30px",
              flex: 1,
            }}
          >
            {/* Milestones List */}
            <h1
              style={{ writingMode: "vertical-lr", textOrientation: "upright" }}
            >
              My Milestones
            </h1>
            <div
              style={{ display: "flex", flexDirection: "column", gap: "15px" }}
            >
              {milestones.map((milestone, index) => (
                <div
                  key={index}
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "flex-start",
                    fontSize: "22px",
                    color: "black",
                  }}
                >
                  <p>{milestone.date}</p>
                  <p>{milestone.description}</p>
                </div>
              ))}
            </div>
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
