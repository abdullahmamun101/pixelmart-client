"use client";
/* eslint-disable react-hooks/set-state-in-effect, react-hooks/exhaustive-deps */
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { ShoppingBag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DownloadButton } from "@/components/orders/download-button";
import {
  DetailList,
  Dialog,
  EmptyState,
  PageHeader,
  Pagination,
  StatusBadge,
  TBody,
  THead,
  Table,
  TableSkeleton,
  Td,
  Th,
  Tr,
} from "@/components/dashboard/ui";

type Order = {
  id: string;
  date: string;
  products: Array<{ productId: string; name: string; fileType?: string }>;
  total: number;
  paymentStatus: string;
  orderStatus: string;
};
type Detail = Order & {
  transaction: {
    paymentStatus: string;
    paidAt: string | null;
    stripeSessionId: string | null;
    paymentIntentId: string | null;
    currency: string;
  };
};

async function read(response: Response) {
  const body = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(body.message || "Something went wrong.");
  return body;
}

export default function BuyerPurchasesPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [selected, setSelected] = useState<Detail | null>(null);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const body = await read(
        await fetch(`/api/buyer/orders?page=${page}&pageSize=10`, { credentials: "include" })
      );
      setOrders(body.orders || []);
      setTotalPages(body.totalPages || 1);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Unable to load purchases.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, [page]);

  const showDetails = async (id: string) => {
    try {
      setSelected(
        (await read(await fetch(`/api/buyer/orders/${id}`, { credentials: "include" }))).order
      );
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Unable to load order details.");
    }
  };

  return (
    <section>
      <PageHeader description="Your paid and pending orders." />

      {loading ? (
        <TableSkeleton />
      ) : orders.length ? (
        <Table minWidth="min-w-[820px]">
          <THead>
            <Th>Order</Th>
            <Th>Date</Th>
            <Th>Products</Th>
            <Th>Total</Th>
            <Th>Payment</Th>
            <Th>Status</Th>
            <Th />
          </THead>
          <TBody>
            {orders.map((order) => (
              <Tr key={order.id}>
                <Td>
                  <span className="font-mono text-xs">#{order.id.slice(-8)}</span>
                </Td>
                <Td className="text-muted-foreground">
                  {new Date(order.date).toLocaleDateString()}
                </Td>
                <Td>
                  <div className="space-y-2">
                    {order.products.map((product) => (
                      <div
                        key={product.productId}
                        className="flex items-center justify-between gap-3"
                      >
                        <span className="font-medium">{product.name}</span>
                        {order.orderStatus === "paid" ? (
                          <DownloadButton
                            orderId={order.id}
                            productId={product.productId}
                            productName={product.name}
                            fileType={product.fileType}
                          />
                        ) : null}
                      </div>
                    ))}
                  </div>
                </Td>
                <Td className="font-display font-bold">${order.total.toFixed(2)}</Td>
                <Td>
                  <StatusBadge status={order.paymentStatus} />
                </Td>
                <Td>
                  <StatusBadge status={order.orderStatus} />
                </Td>
                <Td>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => void showDetails(order.id)}
                  >
                    Details
                  </Button>
                </Td>
              </Tr>
            ))}
          </TBody>
        </Table>
      ) : (
        <EmptyState
          icon={ShoppingBag}
          title="No purchases found"
          text="Products you buy will appear here."
        />
      )}

      <Pagination page={page} totalPages={totalPages} onPage={setPage} />

      <Dialog open={Boolean(selected)} onClose={() => setSelected(null)} title="Order details">
        {selected ? (
          <DetailList
            items={[
              ["Order ID", <span key="id" className="font-mono text-xs">{selected.id}</span>],
              ["Payment", <StatusBadge key="payment" status={selected.transaction.paymentStatus} />],
              ["Order status", <StatusBadge key="status" status={selected.orderStatus} />],
              ["Currency", selected.transaction.currency.toUpperCase()],
              ["Total", `$${selected.total.toFixed(2)}`],
              [
                "Paid",
                selected.transaction.paidAt
                  ? new Date(selected.transaction.paidAt).toLocaleString()
                  : "Not paid",
              ],
            ]}
          />
        ) : null}
      </Dialog>
    </section>
  );
}
