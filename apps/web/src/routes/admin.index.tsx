import { env } from "@ghn/env/web";
import { Button } from "@ghn/ui/components/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@ghn/ui/components/card";
import { Skeleton } from "@ghn/ui/components/skeleton";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ShoppingBag, Users, Clock, Activity } from "lucide-react";
import * as React from "react";
import { toast } from "sonner";

interface OrderItem {
  id: string;
  quantity: number;
  unitPrice: number;
  digits: string;
  size: string;
  color: string;
  font: string;
  type: string;
}

interface Order {
  id: string;
  email: string;
  shippingAddress: string;
  shippingCost: number;
  totalPrice: number;
  status: "pending" | "printing" | "shipped" | "completed";
  trackingNumber: string | null;
  shippoLabelId: string | null;
  createdAt: string;
  items: OrderItem[];
}

interface AbandonedCart {
  id: string;
  email: string | null;
  cartItemsJson: string;
  lastActiveAt: string;
  recovered: boolean;
}

interface AbandonedAnalytics {
  total: number;
  active: number;
  recovered: number;
  recoveryRate: number;
}

const AdminDashboardComponent = () => {
  const [offset, setOffset] = React.useState(0);
  const [orders, setOrders] = React.useState<Order[]>([]);
  const [abandonedCarts, setAbandonedCarts] = React.useState<AbandonedCart[]>(
    []
  );
  const [abandonedAnalytics, setAbandonedAnalytics] =
    React.useState<AbandonedAnalytics | null>(null);
  const [loading, setLoading] = React.useState(true);

  const fetchData = React.useCallback(async () => {
    try {
      setLoading(true);
      // Fetch orders
      const ordersRes = await fetch(
        `${env.VITE_SERVER_URL}/api/admin/orders?offset=${offset}`,
        {
          credentials: "include",
        }
      );
      if (!ordersRes.ok) {
        throw new Error("Failed to fetch orders");
      }
      const ordersData = await ordersRes.json();
      setOrders(ordersData.orders || []);

      // Fetch abandoned carts
      const abandonedRes = await fetch(
        `${env.VITE_SERVER_URL}/api/admin/abandoned`,
        {
          credentials: "include",
        }
      );
      if (!abandonedRes.ok) {
        throw new Error("Failed to fetch abandoned carts");
      }
      const abandonedData = await abandonedRes.json();
      setAbandonedCarts(abandonedData.carts || []);
      setAbandonedAnalytics(abandonedData.analytics || null);
    } catch (error: unknown) {
      console.error(error);
      toast.error(
        error instanceof Error ? error.message : "Failed to load dashboard data"
      );
    } finally {
      setLoading(false);
    }
  }, [offset]);

  React.useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Compute eCommerce Analytics
  const totalRevenue = orders.reduce((acc, order) => acc + order.totalPrice, 0);
  const pendingOrders = orders.filter(
    (o) => o.status === "pending" || o.status === "printing"
  );

  // Extract unique customers
  const customerEmails = [
    ...new Set([
      ...orders.map((o) => o.email),
      ...abandonedCarts.filter((c) => c.email).map((c) => c.email ?? ""),
    ]),
  ];

  if (loading) {
    return (
      <div className="space-y-8 select-none p-6 md:p-10">
        <div className="flex items-center justify-between">
          <Skeleton className="h-10 w-48" />
          <Skeleton className="h-10 w-24" />
        </div>
        <div className="grid gap-6 md:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-28 w-full rounded-2xl" />
          ))}
        </div>
        <Skeleton className="h-96 w-full rounded-2xl" />
      </div>
    );
  }

  return (
    <div className="space-y-8 select-none pb-12">
      {/* Dashboard Title */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black tracking-tight bg-gradient-to-r from-white via-neutral-200 to-neutral-400 bg-clip-text text-transparent">
            Admin Dashboard
          </h1>
          <p className="text-neutral-400 text-xs mt-1 font-semibold uppercase tracking-wider">
            E-Commerce Operations & Shipping Queue
          </p>
        </div>
        <Button
          onClick={fetchData}
          variant="outline"
          className="border-neutral-800 hover:bg-neutral-900 text-xs font-bold uppercase tracking-wider px-5 py-2.5 rounded-full"
        >
          Refresh Queue
        </Button>
      </div>

      <div className="flex items-center gap-4">
        <Button disabled={!offset} onClick={() => setOffset(offset - 75)}>
          Newer
        </Button>
        Page {offset / 75 + 1}
        <Button
          disabled={orders.length < 75}
          onClick={() => setOffset(offset + 75)}
        >
          Older
        </Button>{" "}
        Order totals reflect this page.
      </div>
      <div className="grid gap-6 md:grid-cols-4">
        {/* Revenue */}
        <Card className="bg-neutral-900/40 border-neutral-800 rounded-2xl overflow-hidden shadow-2xl relative">
          <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-emerald-500/0 via-emerald-500/40 to-emerald-500/0" />
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-bold text-neutral-400 uppercase tracking-widest">
              Page Sales
            </CardTitle>
            <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400">
              <ShoppingBag className="h-4 w-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-black text-emerald-400">
              ${totalRevenue.toFixed(2)}
            </div>
            <p className="text-[10px] text-neutral-500 font-bold mt-1">
              From {orders.length} paid orders
            </p>
          </CardContent>
        </Card>

        {/* Pending Orders Queue */}
        <Card className="bg-neutral-900/40 border-neutral-800 rounded-2xl overflow-hidden shadow-2xl relative">
          <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-amber-500/0 via-amber-500/40 to-amber-500/0" />
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-bold text-neutral-400 uppercase tracking-widest">
              Fulfillment Queue
            </CardTitle>
            <div className="p-2 rounded-xl bg-amber-500/10 text-amber-400">
              <Clock className="h-4 w-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-black text-amber-400">
              {pendingOrders.length} Pending
            </div>
            <p className="text-[10px] text-neutral-500 font-bold mt-1">
              Awaiting print & shipping labels
            </p>
          </CardContent>
        </Card>

        {/* Unique Customers */}
        <Card className="bg-neutral-900/40 border-neutral-800 rounded-2xl overflow-hidden shadow-2xl relative">
          <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-blue-500/0 via-blue-500/40 to-blue-500/0" />
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-bold text-neutral-400 uppercase tracking-widest">
              Customers
            </CardTitle>
            <div className="p-2 rounded-xl bg-blue-500/10 text-blue-400">
              <Users className="h-4 w-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-black text-blue-400">
              {customerEmails.length} Clients
            </div>
            <p className="text-[10px] text-neutral-500 font-bold mt-1">
              Unique active email identities
            </p>
          </CardContent>
        </Card>

        {/* Abandoned Cart recovery rates */}
        <Card className="bg-neutral-900/40 border-neutral-800 rounded-2xl overflow-hidden shadow-2xl relative">
          <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-indigo-500/0 via-indigo-500/40 to-indigo-500/0" />
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-bold text-neutral-400 uppercase tracking-widest">
              Cart Recovery
            </CardTitle>
            <div className="p-2 rounded-xl bg-indigo-500/10 text-indigo-400">
              <Activity className="h-4 w-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-black text-indigo-400">
              {abandonedAnalytics
                ? `${abandonedAnalytics.recoveryRate.toFixed(1)}%`
                : "0%"}
            </div>
            <p className="text-[10px] text-neutral-500 font-bold mt-1">
              {abandonedAnalytics
                ? `${abandonedAnalytics.recovered} of ${abandonedAnalytics.total} recovered`
                : "0 recovered"}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Orders Section */}
      <Card className="bg-neutral-900/30 border-neutral-800 rounded-2xl shadow-2xl">
        <CardHeader>
          <CardTitle className="text-lg font-bold">
            Fulfillment & Shipping Queue
          </CardTitle>
          <CardDescription className="text-xs text-neutral-400">
            Select an order to weigh the package, get Shippo rates, and print
            label
          </CardDescription>
        </CardHeader>
        <CardContent className="px-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-neutral-900/50 border-y border-neutral-800 text-xs uppercase tracking-widest text-neutral-400">
                <tr>
                  <th className="px-6 py-4">Order ID</th>
                  <th className="px-6 py-4">Customer Email</th>
                  <th className="px-6 py-4">Total</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4">Tracking</th>
                  <th className="px-6 py-4">Date</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-800/60">
                {orders.length === 0 ? (
                  <tr>
                    <td
                      colSpan={7}
                      className="px-6 py-8 text-center text-neutral-500 font-bold"
                    >
                      No orders currently in queue
                    </td>
                  </tr>
                ) : (
                  orders.map((order) => {
                    const dateString = new Date(
                      order.createdAt
                    ).toLocaleDateString(undefined, {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    });

                    return (
                      <tr
                        key={order.id}
                        className="hover:bg-neutral-900/20 transition-colors"
                      >
                        <td className="px-6 py-4 font-mono font-bold text-xs text-white">
                          {order.id}
                        </td>
                        <td className="px-6 py-4 text-neutral-300 font-medium">
                          {order.email}
                        </td>
                        <td className="px-6 py-4 text-white font-extrabold">
                          ${order.totalPrice.toFixed(2)}
                        </td>
                        <td className="px-6 py-4">
                          <span
                            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${
                              {
                                completed:
                                  "bg-neutral-800 text-neutral-300 border border-neutral-700/30",
                                pending:
                                  "bg-amber-950/40 text-amber-400 border border-amber-800/30",
                                printing:
                                  "bg-blue-950/40 text-blue-400 border border-blue-800/30",
                                shipped:
                                  "bg-emerald-950/40 text-emerald-400 border border-emerald-800/30",
                              }[order.status]
                            }`}
                          >
                            {order.status}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          {order.trackingNumber ? (
                            <span className="font-mono text-xs text-neutral-400 border-b border-dashed border-neutral-600">
                              {order.trackingNumber}
                            </span>
                          ) : (
                            <span className="text-neutral-500 text-xs italic">
                              Awaiting fulfillment
                            </span>
                          )}
                        </td>
                        <td className="px-6 py-4 text-neutral-400 text-xs font-semibold">
                          {dateString}
                        </td>
                        <td className="px-6 py-4 text-right">
                          <Link
                            aria-label={`Open order ${order.id}`}
                            to="/admin/orders/$id"
                            params={{ id: order.id }}
                          >
                            <Button
                              size="sm"
                              variant={
                                order.status === "pending" ||
                                order.status === "printing"
                                  ? "default"
                                  : "outline"
                              }
                              className={`rounded-xl text-xs font-bold uppercase tracking-wider py-1 px-4 ${
                                order.status === "pending" ||
                                order.status === "printing"
                                  ? "bg-white text-black hover:bg-neutral-200"
                                  : "border-neutral-800 text-neutral-400 hover:text-white hover:bg-neutral-900"
                              }`}
                            >
                              {order.status === "pending" ||
                              order.status === "printing"
                                ? "Fulfill"
                                : "View Details"}
                            </Button>
                          </Link>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Abandoned Carts Section */}
      <div className="grid gap-6 md:grid-cols-2">
        {/* Carts table */}
        <Card className="bg-neutral-900/30 border-neutral-800 rounded-2xl shadow-2xl">
          <CardHeader>
            <CardTitle className="text-lg font-bold">
              Abandoned Carts Logger
            </CardTitle>
            <CardDescription className="text-xs text-neutral-400">
              Visitor checkout carts abandoned before payment was processed
            </CardDescription>
          </CardHeader>
          <CardContent className="px-0">
            <div className="overflow-x-auto max-h-[350px]">
              <table className="w-full text-sm text-left">
                <thead className="bg-neutral-900/50 border-y border-neutral-800 text-xs uppercase tracking-widest text-neutral-400">
                  <tr>
                    <th className="px-6 py-3">Client Email</th>
                    <th className="px-6 py-3">Items</th>
                    <th className="px-6 py-3">Recovery Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-800/60">
                  {abandonedCarts.length === 0 ? (
                    <tr>
                      <td
                        colSpan={3}
                        className="px-6 py-6 text-center text-neutral-500 font-bold"
                      >
                        No abandoned carts log records
                      </td>
                    </tr>
                  ) : (
                    abandonedCarts.slice(0, 10).map((cart) => {
                      let itemsCount = 0;
                      try {
                        const items = JSON.parse(cart.cartItemsJson);
                        itemsCount = items.reduce(
                          (acc: number, item: { quantity: number }) =>
                            acc + (item.quantity || 0),
                          0
                        );
                      } catch {
                        /* Ignore invalid or temporarily unavailable data. */
                      }

                      return (
                        <tr
                          key={cart.id}
                          className="hover:bg-neutral-900/20 transition-colors"
                        >
                          <td className="px-6 py-3 font-semibold text-neutral-300">
                            {cart.email || (
                              <span className="text-neutral-600 italic">
                                Guest (Anonymous)
                              </span>
                            )}
                          </td>
                          <td className="px-6 py-3 font-bold text-white">
                            {itemsCount} digits
                          </td>
                          <td className="px-6 py-3">
                            <span
                              className={`inline-flex items-center px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider ${
                                cart.recovered
                                  ? "bg-emerald-950/40 text-emerald-400 border border-emerald-800/30"
                                  : "bg-neutral-800 text-neutral-400 border border-neutral-700/30"
                              }`}
                            >
                              {cart.recovered ? "Recovered" : "Active"}
                            </span>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        {/* Customer Accounts table */}
        <Card className="bg-neutral-900/30 border-neutral-800 rounded-2xl shadow-2xl">
          <CardHeader>
            <CardTitle className="text-lg font-bold">
              Client Identities
            </CardTitle>
            <CardDescription className="text-xs text-neutral-400">
              Registered customers and visitors in checkout
            </CardDescription>
          </CardHeader>
          <CardContent className="px-0">
            <div className="overflow-x-auto max-h-[350px] px-6">
              <ul className="divide-y divide-neutral-800/60">
                {customerEmails.length === 0 ? (
                  <li className="py-6 text-center text-neutral-500 font-bold">
                    No customers cataloged yet
                  </li>
                ) : (
                  customerEmails.slice(0, 10).map((email, idx) => (
                    <li
                      key={idx}
                      className="py-3.5 flex items-center justify-between"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-neutral-800 flex items-center justify-center font-bold text-neutral-400 uppercase text-xs">
                          {email.charAt(0)}
                        </div>
                        <span className="font-semibold text-sm text-neutral-200">
                          {email}
                        </span>
                      </div>
                      <span className="text-[10px] uppercase font-black tracking-widest text-neutral-500">
                        {orders.some((o) => o.email === email)
                          ? "Buyer"
                          : "Lead"}
                      </span>
                    </li>
                  ))
                )}
              </ul>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export const Route = createFileRoute("/admin/")({
  component: AdminDashboardComponent,
});
