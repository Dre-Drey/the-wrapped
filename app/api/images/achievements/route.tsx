import { ImageResponse } from "next/og";
import { NextRequest } from "next/server";
import { Award, Crown, Trophy } from "lucide-react";

export const runtime = "edge";

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const dataParam = searchParams.get("data");

    if (!dataParam) {
      throw new Error("Missing data parameter");
    }

    const achievements: string[] = JSON.parse(decodeURIComponent(dataParam));
    console.log("Achievements data:", achievements);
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
              "url(http://localhost:3000/images/03_achievements.png)",
            padding: "80px",
            fontFamily: "system-ui, -apple-system, sans-serif",
          }}
        >
          {/* Header */}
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
              My 3 greatest achievements
            </h1>
            <h2
              style={{
                fontSize: "32px",
                fontWeight: 900,
                color: "white",
                margin: 0,
              }}
            >
              Who let the dogs out?
            </h2>
          </div>

          {/* Achievements List */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: "30px",
              flex: 1,
            }}
          >
            {achievements.map((achievement, index) => (
              <div
                key={index}
                style={{
                  display: "flex",
                  alignItems: "flex-start",
                  gap: "30px",
                  background: "black",
                  padding: "35px",
                  borderRadius: "20px",
                }}
              >
                <Crown size={60} color="white" />
                <p
                  style={{
                    fontSize: "32px",
                    color: "white",
                    margin: 0,
                    lineHeight: 1.4,
                  }}
                >
                  {achievement}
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
              Dev Wrapped 2025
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
