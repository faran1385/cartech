import { NextResponse, type NextRequest } from "next/server";
import { queryCertificate } from "@/lib/data/certificate";

// Mock endpoint. Same contract the real backend will expose.
export async function GET(
  request: NextRequest,
  { params }: RouteContext<"/api/certificates/[id]">,
) {
  const { id } = await params;
  const query = request.nextUrl.searchParams;

  if (process.env.NODE_ENV === "development") {
    await new Promise((resolve) => setTimeout(resolve, 400));
  }

  const result = queryCertificate({
    id,
    locale: query.get("locale") ?? undefined,
    demo: query.get("demo") ?? undefined,
  });

  if (!result) {
    return NextResponse.json({ message: "not_found" }, { status: 404 });
  }
  return NextResponse.json(result);
}
