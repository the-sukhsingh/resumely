import { ConvexHttpClient } from "convex/browser";
import { api } from "../../../../../convex/_generated/api";

const convex = new ConvexHttpClient(process.env.NEXT_PUBLIC_CONVEX_URL!);

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    if (!id) {
      return Response.json(
        { success: false, error: "Resume ID is required" },
        { status: 400 }
      );
    }

    const resume = await convex.query(api.resumeVersions.getPublicResumeVersion, {
      resumeId: id,
    });

    if (!resume) {
      return Response.json(
        { success: false, error: "Resume not found" },
        { status: 404 }
      );
    }

    return Response.json(
      {
        success: true,
        resume,
      },
      {
        status: 200,
        headers: {
          "Access-Control-Allow-Origin": "*",
          "Access-Control-Allow-Methods": "GET, OPTIONS",
          "Access-Control-Allow-Headers": "Content-Type",
          "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
        },
      }
    );
  } catch (error: any) {
    console.error("Error in GET /api/resume/[id]:", error);
    return Response.json(
      { success: false, error: error.message || "Failed to fetch resume" },
      { status: 500 }
    );
  }
}

export async function OPTIONS() {
  return new Response(null, {
    status: 204,
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    },
  });
}
