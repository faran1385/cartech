import { NextResponse } from "next/server";
import { quoteBasket, readBasketRequest } from "@/lib/data/basket";
import mock from "@/mocks/basket.json";

// Mock endpoint: the payment always succeeds. The payment provider is not
// chosen yet; a real one will probably answer with an address to redirect to.
export async function POST(request: Request) {
  const body = await readBasketRequest(request);

  if (process.env.NODE_ENV === "development") {
    await new Promise((resolve) => setTimeout(resolve, 600));
  }

  if (!body || quoteBasket(body).items.length === 0) {
    return NextResponse.json({ message: "empty_basket" }, { status: 400 });
  }
  return NextResponse.json(mock.order);
}
