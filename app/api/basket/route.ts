import { NextResponse } from "next/server";
import { quoteBasket, readBasketRequest } from "@/lib/data/basket";

// Mock endpoint: items and totals for the ids in a basket. A POST, because a
// visitor's basket lives in their browser, not on the server.
export async function POST(request: Request) {
  const body = await readBasketRequest(request);

  // Artificial latency in development so loading states are visible.
  if (process.env.NODE_ENV === "development") {
    await new Promise((resolve) => setTimeout(resolve, 400));
  }

  if (!body) {
    return NextResponse.json({ message: "invalid_request" }, { status: 400 });
  }
  return NextResponse.json(quoteBasket(body));
}
