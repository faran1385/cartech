import { api } from "@/lib/api";
import type {
  BasketRequest,
  BasketResponse,
  CheckoutRequest,
  CheckoutResponse,
} from "@/types/basket";

// Client-side service. Components call this, never axios directly.
export async function fetchBasket(
  body: BasketRequest,
  signal?: AbortSignal,
): Promise<BasketResponse> {
  const { data } = await api.post<BasketResponse>("/basket", body, { signal });
  return data;
}

export async function checkout(
  body: CheckoutRequest,
): Promise<CheckoutResponse> {
  const { data } = await api.post<CheckoutResponse>("/basket/checkout", body);
  return data;
}
