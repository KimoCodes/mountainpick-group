"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { getSession } from "@/lib/admin-auth";
import { db } from "@/lib/db";
import { rateLimit } from "@/lib/rate-limit";
import { newReference } from "@/lib/seller-validation";
import { notifyStaffMembers } from "@/lib/service-requests";
import { validateCheckoutForm, isOrderable } from "@/lib/order-validation";
import { LISTING_CATEGORIES } from "@/lib/listing-validation";
import { notifyAdminEvent } from "@/lib/admin-notifications";

export type PlaceOrderState = {
  status: "idle" | "error";
  message?: string;
  errors?: { consent?: string };
};

/**
 * Places a product order for the signed-in buyer. No payment is taken —
 * the order is recorded and staff fulfil it with a license key + download.
 */
export async function placeOrder(_prev: PlaceOrderState, form: FormData): Promise<PlaceOrderState> {
  const session = await getSession();
  if (!session) {
    return { status: "error", message: "Sign in to place an order." };
  }

  const limit = rateLimit(`order:${session.user.id}`, 10, 15 * 60 * 1000);
  if (!limit.ok) {
    const mins = Math.max(1, Math.ceil(limit.retryAfterSec / 60));
    return { status: "error", message: `Too many orders. Please try again in about ${mins} minute${mins === 1 ? "" : "s"}.` };
  }

  const errors = validateCheckoutForm(form);
  if (Object.keys(errors).length > 0) {
    return { status: "error", message: "Please accept the license terms to continue.", errors };
  }

  const slug = String(form.get("slug") ?? "");
  const tierId = String(form.get("tierId") ?? "").trim();

  const listing = await db.listing.findFirst({
    where: { slug, published: true, archived: false, category: { in: [...LISTING_CATEGORIES] } },
    include: { tiers: { orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }] } },
  });
  if (
    !listing ||
    !isOrderable({
      published: listing.published,
      archived: listing.archived,
      status: listing.status,
      kind: listing.kind,
      hasPrice: Boolean(listing.price),
      hasTiers: listing.tiers.length > 0,
    })
  ) {
    return { status: "error", message: "This product is not available for ordering right now." };
  }

  let amount: string;
  let currency: string;
  let orderTierId: string | null = null;
  let tierName: string | null = null;

  if (tierId) {
    const tier = listing.tiers.find((t) => t.id === tierId);
    if (!tier) return { status: "error", message: "That pricing tier is no longer available. Refresh and try again." };
    amount = tier.price.toString();
    currency = tier.currency;
    orderTierId = tier.id;
    tierName = tier.name;
  } else {
    if (!listing.price) {
      return { status: "error", message: "Choose a pricing tier to continue." };
    }
    amount = listing.price.toString();
    currency = listing.currency;
  }

  const reference = newReference();
  let orderId = "";
  try {
    const order = await db.order.create({
      data: {
        reference,
        listingId: listing.id,
        buyerId: session.user.id,
        buyerName: session.user.name,
        buyerEmail: session.user.email,
        tierId: orderTierId,
        tierName,
        amount,
        currency,
        status: "PENDING",
      },
    });
    orderId = order.id;
  } catch {
    return { status: "error", message: "Your order could not be recorded because of a server problem. Please try again shortly." };
  }

  await notifyStaffMembers({
    type: "order",
    title: `New order: ${listing.title}`,
    body: `${session.user.name} placed an order (${reference}) for ${amount} ${currency}.`,
    href: "/admin/orders",
  });

  void notifyAdminEvent({
    type: "order_placed",
    actor: `${session.user.name} <${session.user.email}>`,
    details: {
      Reference: reference,
      Listing: listing.title,
      Amount: `${amount} ${currency}`,
      Tier: tierName || "Base product",
    },
    href: `/admin/orders/${orderId}`,
    sourceId: orderId,
  });

  revalidatePath("/dashboard/orders");
  revalidatePath("/admin/orders");
  redirect(`/dashboard/orders/${orderId}`);
}
