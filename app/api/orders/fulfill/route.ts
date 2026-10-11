import { isAdminAuthorized } from "@/lib/license/adminAuth";
import {
  ProviderNotImplementedError,
  UnknownProviderError,
} from "@/lib/order/errors";
import { getOrderFulfillment } from "@/lib/order/server";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  if (!isAdminAuthorized(request)) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const body = (await request.json().catch(() => ({}))) as {
    provider?: unknown;
    externalOrderId?: unknown;
    payload?: unknown;
  };
  const provider = typeof body.provider === "string" ? body.provider.trim() : "";
  const externalOrderId =
    typeof body.externalOrderId === "string" ? body.externalOrderId : "";

  try {
    const result = await getOrderFulfillment().fulfill(
      {
        provider,
        externalOrderId,
        payload: body.payload,
      },
      new URL(request.url).origin,
    );

    if (!result.ok) {
      const status = result.reason === "missing_order_id" ? 400 : 409;
      return NextResponse.json(result, { status });
    }

    return NextResponse.json(result, {
      status: result.alreadyFulfilled ? 200 : 201,
    });
  } catch (error) {
    if (error instanceof UnknownProviderError) {
      return NextResponse.json(
        { error: "unknown_provider", provider: error.provider },
        { status: 400 },
      );
    }
    if (error instanceof ProviderNotImplementedError) {
      return NextResponse.json(
        { error: "not_implemented", provider: error.provider },
        { status: 501 },
      );
    }
    throw error;
  }
}
