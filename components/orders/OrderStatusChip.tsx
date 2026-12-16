import { ORDER_STATUS_LABELS, type OrderStatus } from "@/lib/order-validation";

const styles: Record<OrderStatus, string> = {
  PENDING: "bg-gold text-navy",
  FULFILLED: "bg-forest text-ivory",
  CANCELLED: "border border-navy/15 bg-ivory-200 text-navy/70",
};

export function OrderStatusChip({ status, className = "" }: { status: OrderStatus; className?: string }) {
  return (
    <span className={`inline-flex items-center px-2.5 py-1 text-xs font-semibold uppercase tracking-wide ${styles[status]} ${className}`}>
      {ORDER_STATUS_LABELS[status]}
    </span>
  );
}
