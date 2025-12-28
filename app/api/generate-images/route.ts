import { NextRequest, NextResponse } from "next/server";
import { ImageResponse } from "next/og";

type GenerateImagesPayload = {
  achievements: string[];
  softSkills: {
    formations: number;
    talks: number;
    events: number;
    newsletters: number;
    articles: number;
  };
  milestones: Array<{ date: string; description: string }>;
  objectives2026: string[];
};

export async function POST(request: NextRequest) {
  try {
    const data: GenerateImagesPayload = await request.json();

    // todo: Validate required fields
    if (!data.achievements || data.achievements.length === 0) {
      return NextResponse.json(
        { error: "Au moins une réussite est requise" },
        { status: 400 }
      );
    }
    const baseUrl = request.nextUrl.origin;

    const images = [
      {
        id: 1,
        name: "cover.png",
        url: `${baseUrl}/api/images/cover`,
      },
      {
        id: 3,
        name: "achievements.png",
        url: `${baseUrl}/api/images/achievements?data=${encodeURIComponent(
          JSON.stringify(data.achievements)
        )}`,
      },
      {
        id: 4,
        name: "softskills.png",
        url: `${baseUrl}/api/images/softskills?data=${encodeURIComponent(
          JSON.stringify(data.softSkills)
        )}`,
      },
      {
        id: 6,
        name: "milestones.png",
        url: `${baseUrl}/api/images/milestones?data=${encodeURIComponent(
          JSON.stringify(data.milestones)
        )}`,
      },
      {
        id: 7,
        name: "bingo-2026.png",
        url: `${baseUrl}/api/images/bingo?data=${encodeURIComponent(
          JSON.stringify(data.objectives2026)
        )}`,
      },
    ];

    return NextResponse.json({ images });
  } catch (error) {
    console.error("Error generating images:", error);
    return NextResponse.json(
      { error: "Erreur lors de la génération des images" },
      { status: 500 }
    );
  }
}
