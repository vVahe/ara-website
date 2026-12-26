import { sendBuyerEmail, sendMerchantEmail } from "@/lib/email";
import { readPaidOrder } from "@/lib/mollie";
import { appendOrder } from "@/lib/sheet";

const seen = new Set<string>();
const resendWindowMs = 23 * 60 * 60 * 1000;

function errorMessage(error: unknown) {
  return error instanceof Error ? error.message : "error";
}

export async function POST(request: Request) {
  const form = await request.formData().catch(() => null);
  const id = form?.get("id");
  if (typeof id !== "string" || !/^tr_[A-Za-z0-9]+$/.test(id)) {
    return Response.json({ error: "Missing payment id." }, { status: 400 });
  }

  if (seen.has(id)) return new Response(null, { status: 200 });

  const order = await readPaidOrder(id);
  if (order === "ignore") return new Response(null, { status: 200 });
  if (order === "retry") return new Response(null, { status: 500 });

  let duplicate: boolean;
  try {
    ({ duplicate } = await appendOrder(order));
  } catch (error) {
    console.error("sheet append failed", order.orderId, errorMessage(error));
    return new Response(null, { status: 500 });
  }

  // A retry finds the row already there but may still owe an email. Resend drops
  // repeats by idempotency key for 24 hours, so never resend after that.
  if (!duplicate || Date.now() - Date.parse(order.paidAt) < resendWindowMs) {
    const results = await Promise.allSettled([sendMerchantEmail(order), sendBuyerEmail(order)]);
    const failures = results.filter((result) => result.status === "rejected");
    for (const failure of failures) {
      console.error("order email failed", order.orderId, errorMessage(failure.reason));
    }
    if (failures.length > 0) return new Response(null, { status: 500 });
  }

  seen.add(id);
  return new Response(null, { status: 200 });
}
