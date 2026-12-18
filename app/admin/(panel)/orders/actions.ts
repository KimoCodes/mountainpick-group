"use server";

import { withAdminActionLog } from "@/lib/admin-action-log";

import { revalidatePath } from "next/cache";
import { requireStaff } from "@/lib/admin-auth";
import { db } from "@/lib/db";
import { canTransitionOrder, type OrderStatus } from "@/lib/order-validation";
import { saveUpload, collectFiles } from "@/lib/uploads";
import { notifyStaffMembers } from "@/lib/service-requests";
import { createNotification } from "@/lib/notifications";
import { sendCommunicationEmail, sendOrderFulfilledEmail } from "@/lib/email";

export type OrderFormState = {
  status: "idle" | "error";
  message?: string;
  values?: { licenseKey?: string; staffNote?: string };
};

function clean(value: FormDataEntryValue | null, max = 300): string {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

/**
 * PENDING → FULFILLED: attach license key / download / note, then deliver.
 * Requires at least a license key or a download file (new or already stored).
 */
export async function fulfilOrder(_prev: OrderFormState, form: FormData): Promise<OrderFormState> {
  return withAdminActionLog("fulfilOrder", async () => {
  await requireStaff();

  const id = clean(form.get("id"), 64);
  if (!id) return { status: "error", message: "Order not found." };

  const order = await db.order.findFirst({
    where: { id },
    select: { id: true, reference: true, status: true, licenseKey: true, staffNote: true, downloadUrl: true, amount: true, currency: true, tierName: true, buyerId: true, buyerName: true, buyerEmail: true, listing: { select: { title: true } } },
  });
  if (!order) return { status: "error", message: "Order not found." };
  if (!canTransitionOrder(order.status as OrderStatus, "FULFILLED")) {
    return { status: "error", message: `This order is already ${order.status.toLowerCase()} and cannot be fulfilled again.` };
  }

  const licenseKey = clean(form.get("licenseKey"));
  const staffNote = clean(form.get("staffNote"), 2000);

  let downloadUrl: string | null = order.downloadUrl;
  const [file] = collectFiles(form, "download");
  if (file) {
    const saved = await saveUpload(file, "document", "orders");
    if (!saved.ok) return { status: "error", message: saved.error, values: { licenseKey, staffNote } };
    downloadUrl = saved.url;
  }

  const finalKey = licenseKey || order.licenseKey;
  if (!finalKey && !downloadUrl) {
    return {
      status: "error",
      message: "Add a license key or upload a download file before fulfilling this order.",
      values: { licenseKey, staffNote },
    };
  }

  try {
    await db.order.update({
      where: { id: order.id },
      data: { status: "FULFILLED", licenseKey: finalKey, staffNote: staffNote || order.staffNote || null, downloadUrl, fulfilledAt: new Date() },
    });
  } catch {
    return { status: "error", message: "The order could not be updated. Please try again." };
  }

  await createNotification({
    userId: order.buyerId ?? "",
    type: "order",
    title: `Order delivered: ${order.listing.title}`,
    body: `Your order ${order.reference} is fulfilled — open it to copy the license key and download the product.`,
    href: `/dashboard/orders/${order.id}`,
  });

  void sendOrderFulfilledEmail({
    reference: order.reference,
    title: order.listing.title,
    buyerName: order.buyerName,
    buyerEmail: order.buyerEmail,
    licenseKey: finalKey,
  }).catch(() => undefined);

  revalidatePath("/admin/orders");
  revalidatePath(`/admin/orders/${order.id}`);
  revalidatePath("/dashboard/orders");
  return { status: "idle" };

  });
}

/** Post-fulfil corrections: license key and staff note (no re-notification). */
export async function updateDelivery(_prev: OrderFormState, form: FormData): Promise<OrderFormState> {
  return withAdminActionLog("updateDelivery", async () => {
  await requireStaff();

  const id = clean(form.get("id"), 64);
  if (!id) return { status: "error", message: "Order not found." };

  const order = await db.order.findFirst({
    where: { id },
    select: {
      id: true,
      reference: true,
      status: true,
      buyerName: true,
      buyerEmail: true,
      listing: { select: { title: true } },
    },
  });
  if (!order) return { status: "error", message: "Order not found." };
  if (order.status !== "FULFILLED") return { status: "error", message: "Only fulfilled orders have delivery details to edit." };

  const licenseKey = clean(form.get("licenseKey"));
  const staffNote = clean(form.get("staffNote"), 2000);

  try {
    await db.order.update({ where: { id: order.id }, data: { licenseKey, staffNote: staffNote || null } });
  } catch {
    return { status: "error", message: "The order could not be updated. Please try again." };
  }

  void sendCommunicationEmail({
    to: order.buyerEmail,
    name: order.buyerName,
    subject: `Order delivery updated: ${order.listing.title}`,
    eyebrow: "Order update",
    messageLabel: "Delivery details",
    message: `Your delivery details for order ${order.reference} were updated.${licenseKey ? `\n\nLicense key: ${licenseKey}` : ""}${staffNote ? `\n\nStaff note: ${staffNote}` : ""}`,
    reference: order.reference,
    trackUrl: `${process.env.BETTER_AUTH_URL || "https://tensorafrica.com"}/dashboard/orders/${order.id}`,
    trackLabel: "View your order",
    eventType: "order_delivery_update",
    sourceId: order.id,
  }).catch(() => console.warn("orders: delivery update email failed"));

  revalidatePath("/admin/orders");
  revalidatePath(`/admin/orders/${order.id}`);
  return { status: "idle" };

  });
}

/** Replace the download file on a fulfilled order. */
export async function uploadDownload(_prev: OrderFormState, form: FormData): Promise<OrderFormState> {
  return withAdminActionLog("uploadDownload", async () => {
  await requireStaff();

  const id = clean(form.get("id"), 64);
  if (!id) return { status: "error", message: "Order not found." };

  const order = await db.order.findFirst({
    where: { id },
    select: {
      id: true,
      reference: true,
      status: true,
      buyerName: true,
      buyerEmail: true,
      listing: { select: { title: true } },
    },
  });
  if (!order) return { status: "error", message: "Order not found." };
  if (order.status !== "FULFILLED") return { status: "error", message: "Fulfil the order before uploading a download." };

  const [file] = collectFiles(form, "download");
  if (!file) return { status: "error", message: "Choose a file to upload." };

  const saved = await saveUpload(file, "document", "orders");
  if (!saved.ok) return { status: "error", message: saved.error };

  try {
    await db.order.update({ where: { id: order.id }, data: { downloadUrl: saved.url } });
  } catch {
    return { status: "error", message: "The download could not be saved. Please try again." };
  }

  void sendCommunicationEmail({
    to: order.buyerEmail,
    name: order.buyerName,
    subject: `Download updated: ${order.listing.title}`,
    eyebrow: "Order update",
    messageLabel: "Download",
    message: `A new download was added to order ${order.reference}.`,
    reference: order.reference,
    trackUrl: `${process.env.BETTER_AUTH_URL || "https://tensorafrica.com"}/dashboard/orders/${order.id}`,
    trackLabel: "View your order",
    eventType: "order_download_updated",
    sourceId: order.id,
  }).catch(() => console.warn("orders: download email failed"));

  revalidatePath("/admin/orders");
  revalidatePath(`/admin/orders/${order.id}`);
  revalidatePath("/dashboard/orders");
  return { status: "idle" };

  });
}

/** Remove the download file from a fulfilled order. */
export async function removeDownload(form: FormData): Promise<void> {
  return withAdminActionLog("removeDownload", async () => {
  await requireStaff();

  const id = clean(form.get("id"), 64);
  if (!id) return;
  const order = await db.order.findFirst({
    where: { id },
    select: {
      id: true,
      reference: true,
      status: true,
      buyerName: true,
      buyerEmail: true,
      listing: { select: { title: true } },
    },
  });
  if (!order || order.status !== "FULFILLED") return;

  await db.order.update({ where: { id: order.id }, data: { downloadUrl: null } });

  void sendCommunicationEmail({
    to: order.buyerEmail,
    name: order.buyerName,
    subject: `Download removed: ${order.listing.title}`,
    eyebrow: "Order update",
    messageLabel: "Download",
    message: `The download for order ${order.reference} was removed by the Tensorafrica team.`,
    reference: order.reference,
    trackUrl: `${process.env.BETTER_AUTH_URL || "https://tensorafrica.com"}/dashboard/orders/${order.id}`,
    trackLabel: "View your order",
    eventType: "order_download_removed",
    sourceId: order.id,
  }).catch(() => console.warn("orders: download removal email failed"));
  revalidatePath("/admin/orders");
  revalidatePath(`/admin/orders/${order.id}`);
  revalidatePath("/dashboard/orders");

  });
}

/** PENDING → CANCELLED, or CANCELLED → PENDING (reopen). Buyer is notified either way. */
export async function setOrderStatus(form: FormData): Promise<void> {
  return withAdminActionLog("setOrderStatus", async () => {
  const session = await requireStaff();

  const id = clean(form.get("id"), 64);
  const status = clean(form.get("status"), 20);
  if (!id || (status !== "CANCELLED" && status !== "PENDING")) return;

  const order = await db.order.findFirst({
    where: { id },
    select: {
      id: true,
      reference: true,
      status: true,
      buyerId: true,
      buyerName: true,
      buyerEmail: true,
      listing: { select: { title: true } },
    },
  });
  if (!order) return;
  if (!canTransitionOrder(order.status as OrderStatus, status as OrderStatus)) return;

  await db.order.update({ where: { id: order.id }, data: { status, ...(status === "CANCELLED" ? { fulfilledAt: null } : {}) } });

  const closing = status === "CANCELLED";
  await createNotification({
    userId: order.buyerId ?? "",
    type: "order",
    title: closing ? `Order cancelled: ${order.listing.title}` : `Order reopened: ${order.listing.title}`,
    body: closing
      ? `Order ${order.reference} was cancelled. Contact support if this was a mistake.`
      : `Order ${order.reference} is active again and awaiting fulfilment.`,
    href: `/dashboard/orders/${order.id}`,
  });

  void sendCommunicationEmail({
    to: order.buyerEmail,
    name: order.buyerName,
    subject: closing ? `Order cancelled: ${order.listing.title}` : `Order reopened: ${order.listing.title}`,
    eyebrow: "Order update",
    messageLabel: "Status",
    message: closing
      ? `Order ${order.reference} was cancelled. Contact support if this was a mistake.`
      : `Order ${order.reference} is active again and awaiting fulfilment.`,
    reference: order.reference,
    trackUrl: `${process.env.BETTER_AUTH_URL || "https://tensorafrica.com"}/dashboard/orders/${order.id}`,
    trackLabel: "View your order",
    eventType: "order_status",
    sourceId: order.id,
  }).catch(() => console.warn("orders: status email failed"));

  void notifyStaffMembers({
    type: "order",
    title: closing ? `Order cancelled: ${order.reference}` : `Order reopened: ${order.reference}`,
    body: `${order.listing.title} — status set to ${status} by ${session.user.email}.`,
    href: `/admin/orders/${order.id}`,
  });

  revalidatePath("/admin/orders");
  revalidatePath(`/admin/orders/${order.id}`);
  revalidatePath("/dashboard/orders");
  revalidatePath(`/dashboard/orders/${order.id}`);

  });
}

/** Delete a cancelled order (cleanup only). */
export async function deleteOrder(form: FormData): Promise<void> {
  return withAdminActionLog("deleteOrder", async () => {
  await requireStaff();

  const id = clean(form.get("id"), 64);
  if (!id) return;
  const order = await db.order.findFirst({ where: { id }, select: { id: true, status: true } });
  if (!order || order.status !== "CANCELLED") return;

  await db.order.delete({ where: { id: order.id } });
  revalidatePath("/admin/orders");
  revalidatePath("/dashboard/orders");

  });
}
