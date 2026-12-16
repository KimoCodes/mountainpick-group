"use server";

import { revalidatePath } from "next/cache";
import { getSession } from "@/lib/admin-auth";
import { db } from "@/lib/db";
import { notifyStaffMembers } from "@/lib/service-requests";

/** The buyer cancels their own order while it is still awaiting fulfilment. */
export async function cancelOrder(form: FormData): Promise<void> {
  const session = await getSession();
  if (!session) return;

  const id = String(form.get("id") ?? "");
  if (!id) return;

  const order = await db.order.findFirst({ where: { id, buyerId: session.user.id }, select: { id: true, reference: true, status: true, listing: { select: { title: true } } } });
  if (!order || order.status !== "PENDING") return;

  await db.order.update({ where: { id: order.id }, data: { status: "CANCELLED" } });

  await notifyStaffMembers({
    type: "order",
    title: `Order cancelled: ${order.listing.title}`,
    body: `${session.user.name} cancelled order ${order.reference}.`,
    href: "/admin/orders",
  });

  revalidatePath("/dashboard/orders");
  revalidatePath(`/dashboard/orders/${order.id}`);
  revalidatePath("/admin/orders");
}
