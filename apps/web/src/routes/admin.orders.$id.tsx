import { env } from "@ghn/env/web";
import { Button } from "@ghn/ui/components/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@ghn/ui/components/card";
import { Input } from "@ghn/ui/components/input";
import { Label } from "@ghn/ui/components/label";
import { Skeleton } from "@ghn/ui/components/skeleton";
import { useParams, createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowLeft,
  Download,
  Drill,
  Scale,
  Printer,
  CheckCircle,
  Package,
  MapPin,
  RefreshCw,
} from "lucide-react";
import * as React from "react";
import { toast } from "sonner";
import { FontLoader } from "three/addons/loaders/FontLoader.js";
import type { Font } from "three/addons/loaders/FontLoader.js";

import {
  buildTemplateModel,
  generateTemplatePdf,
  generateTemplateSvgs,
} from "../lib/drilling-template";
import { productSummary } from "../lib/product-summary";
import { FONTS } from "../lib/store";
import type { FontId, SizeId } from "../lib/store";

interface OrderItem {
  id: string;
  quantity: number;
  unitPrice: number;
  digits: string;
  size: string;
  color: string;
  font: string;
  type: string;
  line: string;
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

interface ShippoRate {
  object_id: string;
  provider: string;
  servicelevel: {
    name: string;
    token: string;
  };
  amount: string;
  currency: string;
  duration_terms: string;
}

const triggerBlobDownload = (blob: Blob, filename: string) => {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};

const parseAddress = (address: string) => {
  // Try to parse shippingAddress
  let addrObj = {
    city: "",
    country: "US",
    name: "",
    state: "",
    street1: "",
    zip: "",
  };
  try {
    addrObj = JSON.parse(address);
  } catch {
    const parts = address.split(",").map((p: string) => p.trim());
    addrObj.name = parts[0] || "";
    addrObj.street1 = parts[1] || "";
    addrObj.city = parts[2] || "";
    addrObj.state = parts[3] || "";
    addrObj.zip = parts[4] || "";
  }

  return addrObj;
};
const AdminOrderDetailComponent = () => {
  const { id } = useParams({ from: "/admin/orders/$id" });
  const [order, setOrder] = React.useState<Order | null>(null);
  const [loading, setLoading] = React.useState(true);

  // Fulfillment form states
  const [name, setName] = React.useState("");
  const [street1, setStreet1] = React.useState("");
  const [city, setCity] = React.useState("");
  const [state, setState] = React.useState("");
  const [zip, setZip] = React.useState("");
  const [country, setCountry] = React.useState("US");

  // oz (from scale)
  const [weight, setWeight] = React.useState("8");
  // in
  const [length, setLength] = React.useState("6");
  // in
  const [width, setWidth] = React.useState("6");
  // in
  const [height, setHeight] = React.useState("2");

  const [rates, setRates] = React.useState<ShippoRate[]>([]);
  const [fetchingRates, setFetchingRates] = React.useState(false);
  const [selectedRateId, setSelectedRateId] = React.useState("");
  const [purchasingLabel, setPurchasingLabel] = React.useState(false);

  // Label URL if already purchased
  const [purchasedLabelUrl, setPurchasedLabelUrl] = React.useState<
    string | null
  >(null);
  const [downloadingTemplateKey, setDownloadingTemplateKey] = React.useState<
    string | null
  >(null);
  const fontCacheRef = React.useRef<Map<string, Font>>(new Map());

  const handleDownloadTemplate = async (
    item: OrderItem,
    format: "pdf" | "svg"
  ) => {
    const fontKey = item.font as FontId;
    const sizeKey = item.size as SizeId;
    const fontMeta = FONTS[fontKey];
    if (!fontMeta) {
      toast.error(`Unsupported font "${item.font}" for drilling template`);
      return;
    }
    if (sizeKey !== "small" && sizeKey !== "medium" && sizeKey !== "large") {
      toast.error(`Unsupported size "${item.size}" for drilling template`);
      return;
    }

    const activeKey = `${item.id}-${format}`;
    try {
      setDownloadingTemplateKey(activeKey);
      let font = fontCacheRef.current.get(fontKey);
      if (!font) {
        const res = await fetch(fontMeta.file);
        if (!res.ok) {
          throw new Error(`Failed to load font ${fontMeta.name}`);
        }
        const fontJson = await res.json();
        font = new FontLoader().parse(fontJson);
        fontCacheRef.current.set(fontKey, font);
      }

      const model = buildTemplateModel(font, {
        color: item.color,
        digits: item.digits,
        font: fontKey,
        orderId: order?.id ?? id,
        size: sizeKey,
      });

      const safeOrderId = (order?.id ?? id).replaceAll(/[^a-zA-Z0-9_-]/gu, "-");
      const safeDigits = item.digits.replaceAll(/[^a-zA-Z0-9_-]/gu, "-");
      const baseName = `${safeOrderId}-${safeDigits}-${item.size}-${item.font}-template`;

      if (format === "pdf") {
        const pdfBytes = generateTemplatePdf(model);
        triggerBlobDownload(
          new Blob([new Uint8Array(pdfBytes)], { type: "application/pdf" }),
          `${baseName}.pdf`
        );
      } else {
        const svgs = generateTemplateSvgs(model);
        for (const [idx, svg] of svgs.entries()) {
          const suffix = svgs.length > 1 ? `-p${idx + 1}` : "";
          const filename = `${baseName}${suffix}.svg`;
          const blob = new Blob([svg], { type: "image/svg+xml;charset=utf-8" });
          if (idx === 0) {
            triggerBlobDownload(blob, filename);
          } else {
            setTimeout(() => triggerBlobDownload(blob, filename), idx * 150);
          }
        }
      }
      const pageNote =
        model.pages.length > 1 ? ` (${model.pages.length} pages)` : "";
      toast.success(
        `Downloaded 1:1 ${format.toUpperCase()} drilling template${pageNote}`
      );
    } catch (error: unknown) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to generate drilling template"
      );
    } finally {
      setDownloadingTemplateKey(null);
    }
  };

  const fetchOrder = React.useCallback(async () => {
    try {
      setLoading(true);
      const res = await fetch(
        `${env.VITE_SERVER_URL}/api/admin/orders?id=${id}`,
        {
          credentials: "include",
        }
      );
      if (!res.ok) {
        throw new Error("Failed to fetch orders from queue");
      }
      const data = await res.json();
      const foundOrder = (data.orders || []).find((o: Order) => o.id === id);

      if (!foundOrder) {
        toast.error("Order not found");
        return;
      }
      setOrder(foundOrder);

      const addrObj = parseAddress(foundOrder.shippingAddress);
      setName(addrObj.name || "");
      setStreet1(addrObj.street1 || "");
      setCity(addrObj.city || "");
      setState(addrObj.state || "");
      setZip(addrObj.zip || "");
      setCountry(addrObj.country || "US");

      // Check if already fulfilled
      if (foundOrder.shippoLabelId) {
        try {
          const parsedLabelInfo = JSON.parse(foundOrder.shippoLabelId);
          setPurchasedLabelUrl(parsedLabelInfo.labelUrl || null);
        } catch {
          // If not JSON, it could be a raw label URL or ID
          if (foundOrder.shippoLabelId.startsWith("http")) {
            setPurchasedLabelUrl(foundOrder.shippoLabelId);
          }
        }
      }
    } catch (error: unknown) {
      console.error(error);
      toast.error(
        error instanceof Error ? error.message : "Failed to load order details"
      );
    } finally {
      setLoading(false);
    }
  }, [id]);

  React.useEffect(() => {
    fetchOrder();
  }, [fetchOrder]);

  const handleGetRates = async () => {
    try {
      setFetchingRates(true);
      setRates([]);
      setSelectedRateId("");

      const response = await fetch(
        `${env.VITE_SERVER_URL}/api/admin/orders/${id}/rates`,
        {
          body: JSON.stringify({
            address_to: { city, country, name, state, street1, zip },
            dimensions: { height, length, width },
            weight,
          }),
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          method: "POST",
        }
      );

      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.error || "Failed to query rates from Shippo");
      }

      const data = await response.json();
      setRates(data.rates || []);
      if (data.rates && data.rates.length > 0) {
        setSelectedRateId(data.rates[0].object_id);
        toast.success(`Retrieved ${data.rates.length} shipping carrier rates!`);
      } else {
        toast.error("No shipping rates returned for this address");
      }
    } catch (error: unknown) {
      console.error(error);
      toast.error(
        error instanceof Error ? error.message : "Failed to retrieve rates"
      );
    } finally {
      setFetchingRates(false);
    }
  };

  const handleFulfillOrder = async () => {
    if (!selectedRateId) {
      toast.error("Please select a shipping rate option");
      return;
    }

    try {
      setPurchasingLabel(true);
      const response = await fetch(
        `${env.VITE_SERVER_URL}/api/admin/orders/${id}/fulfill`,
        {
          body: JSON.stringify({
            rate_id: selectedRateId,
          }),
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          method: "POST",
        }
      );

      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.error || "Failed to purchase label");
      }

      const data = await response.json();
      setPurchasedLabelUrl(data.labelUrl);
      toast.success("Order fulfilled successfully! Label purchased.");
      // Reload fresh state
      fetchOrder();
    } catch (error: unknown) {
      console.error(error);
      toast.error(
        error instanceof Error ? error.message : "Failed to purchase label"
      );
    } finally {
      setPurchasingLabel(false);
    }
  };

  const handlePrintLabel = () => {
    if (purchasedLabelUrl) {
      window.open(purchasedLabelUrl, "_blank");
    }
  };

  if (loading) {
    return (
      <div className="space-y-8 select-none p-6 md:p-10">
        <Skeleton className="h-6 w-32" />
        <Skeleton className="h-12 w-64" />
        <div className="grid gap-6 md:grid-cols-3">
          <Skeleton className="h-96 w-full rounded-2xl md:col-span-2" />
          <Skeleton className="h-96 w-full rounded-2xl" />
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-[50vh] flex flex-col items-center justify-center gap-4 select-none">
        <p className="text-neutral-500 font-bold">
          Order was not found in the database.
        </p>
        <Link to="/admin">
          <Button className="rounded-full bg-white text-black font-bold">
            Back to Queue
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-8 select-none pb-24">
      {/* Title bar */}
      <div className="flex items-center gap-4">
        <Link to="/admin">
          <Button
            variant="ghost"
            size="icon"
            className="rounded-full border border-neutral-800 hover:bg-neutral-900 text-neutral-400 hover:text-white shrink-0"
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <div>
          <h1 className="text-2xl font-black tracking-tight text-white flex items-center gap-3">
            Fulfill Order
            <span className="font-mono text-neutral-500 text-sm">
              {order.id}
            </span>
          </h1>
          <p className="text-xs text-neutral-400 font-semibold uppercase tracking-wider">
            Review custom character specifications & purchase shipping label
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-4">
        Status · {order.status}
        {(order.status === "pending" || order.status === "shipped") && (
          <Button
            onClick={async () => {
              try {
                const response = await fetch(
                  `${env.VITE_SERVER_URL}/api/admin/orders/${id}/status`,
                  {
                    body: JSON.stringify({
                      status:
                        order.status === "pending" ? "printing" : "completed",
                    }),
                    credentials: "include",
                    headers: { "Content-Type": "application/json" },
                    method: "PUT",
                  }
                );
                if (!response.ok) {
                  throw new Error("Request failed");
                }
                await fetchOrder();
              } catch {
                toast.error("Could not change order status");
              }
            }}
          >
            {order.status === "pending" ? "Start printing" : "Mark complete"}
          </Button>
        )}
        <a
          download={`${order.id}.json`}
          href={`data:application/json;charset=utf-8,${encodeURIComponent(
            JSON.stringify({ items: order.items, orderId: order.id }, null, 2)
          )}`}
          className="underline"
        >
          Download print specifications
        </a>
      </div>
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Left column: Order items & specs */}
        <div className="lg:col-span-2 space-y-6">
          {/* Items card */}
          <Card className="bg-neutral-900/30 border-neutral-800 rounded-2xl shadow-2xl overflow-hidden">
            <CardHeader className="bg-neutral-900/50 border-b border-neutral-800/80">
              <CardTitle className="text-sm font-bold uppercase tracking-widest text-neutral-400 flex items-center gap-2">
                <Package className="h-4 w-4 text-white" />
                Custom Prints Specifications
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6 divide-y divide-neutral-800/60">
              {order.items.map((item) => (
                <div
                  key={item.id}
                  className="py-6 first:pt-0 last:pb-0 flex flex-col md:flex-row justify-between gap-6"
                >
                  {/* Spec */}
                  <div className="space-y-3">
                    <div className="flex items-center gap-3">
                      <div className="px-3 py-1 rounded-lg bg-white/10 text-white font-mono font-black text-lg">
                        {item.digits}
                      </div>
                      <div>
                        <h4 className="font-extrabold text-sm text-white capitalize">
                          {productSummary(item)}
                        </h4>
                        <p className="text-[10px] text-neutral-500 font-bold uppercase tracking-wider">
                          Quantity: {item.quantity} units
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2 pt-1">
                      {/* Font */}
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-neutral-800/80 text-[10px] font-black uppercase text-neutral-400 tracking-wider">
                        <Drill className="h-3 w-3" />
                        Typeface: {item.font} · Size: {item.size} · Color:{" "}
                        {item.color}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        disabled={downloadingTemplateKey !== null}
                        onClick={() => handleDownloadTemplate(item, "pdf")}
                        className="h-8 rounded-lg border-neutral-700 bg-neutral-900 text-xs font-bold text-white hover:bg-neutral-800"
                      >
                        <Download className="h-3.5 w-3.5 mr-1.5" />
                        {downloadingTemplateKey === `${item.id}-pdf`
                          ? "Generating PDF..."
                          : "1:1 Drilling Template (PDF)"}
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        disabled={downloadingTemplateKey !== null}
                        onClick={() => handleDownloadTemplate(item, "svg")}
                        className="h-8 rounded-lg border border-neutral-800 text-xs font-bold text-neutral-300 hover:bg-neutral-800 hover:text-white"
                      >
                        <Download className="h-3.5 w-3.5 mr-1.5" />
                        {downloadingTemplateKey === `${item.id}-svg`
                          ? "Generating SVG..."
                          : "SVG"}
                      </Button>
                    </div>
                  </div>

                  {/* Pricing */}
                  <div className="md:text-right flex flex-row md:flex-col justify-between md:justify-center items-center md:items-end gap-1 border-t md:border-t-0 pt-4 md:pt-0 border-neutral-800/40">
                    <span className="text-[10px] text-neutral-500 font-bold uppercase tracking-widest">
                      Price breakdown
                    </span>
                    <span className="text-lg font-black text-white">
                      ${item.unitPrice.toFixed(2)} ea
                    </span>
                    <span className="text-xs text-neutral-400 font-bold">
                      Subtotal: ${(item.unitPrice * item.quantity).toFixed(2)}
                    </span>
                  </div>
                </div>
              ))}
            </CardContent>
            <CardFooter className="bg-neutral-900/50 border-t border-neutral-800/80 p-6 flex items-center justify-between">
              <div>
                <span className="text-[10px] text-neutral-500 font-bold uppercase tracking-widest block">
                  Shipping Fee
                </span>
                <span className="font-extrabold text-sm text-white">
                  ${order.shippingCost.toFixed(2)}
                </span>
              </div>
              <div className="text-right">
                <span className="text-[10px] text-neutral-500 font-bold uppercase tracking-widest block">
                  Grand Total Paid
                </span>
                <span className="font-black text-xl text-emerald-400">
                  ${order.totalPrice.toFixed(2)}
                </span>
              </div>
            </CardFooter>
          </Card>

          {/* Fulfillment details - Scale & Printer Interface */}
          <Card className="bg-neutral-900/30 border-neutral-800 rounded-2xl shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-blue-500/0 via-blue-500/40 to-blue-500/0" />
            <CardHeader>
              <CardTitle className="text-sm font-bold uppercase tracking-widest text-neutral-400 flex items-center gap-2">
                <Scale className="h-4 w-4 text-white" />
                Shipping Scale & Dimensions Input
              </CardTitle>
              <CardDescription className="text-xs text-neutral-500">
                Weigh the completed prints package & input dimensions for
                carrier rate calculations
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid gap-6 md:grid-cols-4">
                {/* Weight from scale */}
                <div className="space-y-2">
                  <Label
                    htmlFor="weight"
                    className="text-xs font-bold uppercase text-neutral-400 tracking-wider"
                  >
                    Weight (Ounces)
                  </Label>
                  <div className="relative">
                    <Input
                      id="weight"
                      type="number"
                      value={weight}
                      onChange={(e) => setWeight(e.target.value)}
                      className="bg-neutral-950 border-neutral-800 rounded-xl pr-10 text-white font-extrabold font-mono"
                      disabled={!!purchasedLabelUrl}
                    />
                    <span className="absolute right-3 top-2.5 text-xs text-neutral-500 font-bold">
                      oz
                    </span>
                  </div>
                </div>

                {/* Length */}
                <div className="space-y-2">
                  <Label
                    htmlFor="length"
                    className="text-xs font-bold uppercase text-neutral-400 tracking-wider"
                  >
                    Length (Inches)
                  </Label>
                  <div className="relative">
                    <Input
                      id="length"
                      type="number"
                      value={length}
                      onChange={(e) => setLength(e.target.value)}
                      className="bg-neutral-950 border-neutral-800 rounded-xl pr-10 text-white font-extrabold font-mono"
                      disabled={!!purchasedLabelUrl}
                    />
                    <span className="absolute right-3 top-2.5 text-xs text-neutral-500 font-bold">
                      in
                    </span>
                  </div>
                </div>

                {/* Width */}
                <div className="space-y-2">
                  <Label
                    htmlFor="width"
                    className="text-xs font-bold uppercase text-neutral-400 tracking-wider"
                  >
                    Width (Inches)
                  </Label>
                  <div className="relative">
                    <Input
                      id="width"
                      type="number"
                      value={width}
                      onChange={(e) => setWidth(e.target.value)}
                      className="bg-neutral-950 border-neutral-800 rounded-xl pr-10 text-white font-extrabold font-mono"
                      disabled={!!purchasedLabelUrl}
                    />
                    <span className="absolute right-3 top-2.5 text-xs text-neutral-500 font-bold">
                      in
                    </span>
                  </div>
                </div>

                {/* Height */}
                <div className="space-y-2">
                  <Label
                    htmlFor="height"
                    className="text-xs font-bold uppercase text-neutral-400 tracking-wider"
                  >
                    Height (Inches)
                  </Label>
                  <div className="relative">
                    <Input
                      id="height"
                      type="number"
                      value={height}
                      onChange={(e) => setHeight(e.target.value)}
                      className="bg-neutral-950 border-neutral-800 rounded-xl pr-10 text-white font-extrabold font-mono"
                      disabled={!!purchasedLabelUrl}
                    />
                    <span className="absolute right-3 top-2.5 text-xs text-neutral-500 font-bold">
                      in
                    </span>
                  </div>
                </div>
              </div>

              {!purchasedLabelUrl && (
                <div className="pt-2">
                  <Button
                    onClick={handleGetRates}
                    disabled={fetchingRates || !weight}
                    className="w-full rounded-xl bg-white hover:bg-neutral-200 text-black font-extrabold uppercase tracking-widest text-xs py-3 flex items-center justify-center gap-2"
                  >
                    {fetchingRates ? (
                      <>
                        <RefreshCw className="h-4 w-4 animate-spin" />
                        Fetching Carrier Rates...
                      </>
                    ) : (
                      "Calculate Live Rates"
                    )}
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Rates List Selector */}
          {rates.length > 0 && !purchasedLabelUrl && (
            <Card className="bg-neutral-900/30 border-neutral-800 rounded-2xl shadow-2xl overflow-hidden animate-fade-in">
              <CardHeader className="bg-neutral-900/50 border-b border-neutral-800/80">
                <CardTitle className="text-sm font-bold uppercase tracking-widest text-neutral-400">
                  Select Carrier Shipping Option
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                <div className="grid gap-4">
                  {rates.map((rate) => (
                    <button
                      aria-label={`${rate.provider} ${rate.servicelevel.name}`}
                      type="button"
                      aria-pressed={selectedRateId === rate.object_id}
                      key={rate.object_id}
                      onClick={() => setSelectedRateId(rate.object_id)}
                      className={`p-4 rounded-xl border cursor-pointer transition-all flex items-center justify-between gap-4 ${
                        selectedRateId === rate.object_id
                          ? "bg-white/10 border-white text-white shadow-lg"
                          : "bg-neutral-950/40 border-neutral-800/80 text-neutral-400 hover:border-neutral-700"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                            selectedRateId === rate.object_id
                              ? "border-white"
                              : "border-neutral-600"
                          }`}
                        >
                          {selectedRateId === rate.object_id && (
                            <div className="w-2.5 h-2.5 rounded-full bg-white" />
                          )}
                        </div>
                        <div>
                          <h4
                            className={`font-black text-sm ${selectedRateId === rate.object_id ? "text-white" : "text-neutral-300"}`}
                          >
                            {rate.provider} {rate.servicelevel.name}
                          </h4>
                          <p className="text-[10px] text-neutral-500 font-bold uppercase tracking-wider">
                            Transit Terms:{" "}
                            {rate.duration_terms || "Not specified"}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <span
                          className={`font-black text-base ${selectedRateId === rate.object_id ? "text-emerald-400" : "text-white"}`}
                        >
                          ${Number(rate.amount).toFixed(2)}
                        </span>
                      </div>
                    </button>
                  ))}
                </div>
              </CardContent>
              <CardFooter className="bg-neutral-900/50 border-t border-neutral-800/80 p-6">
                <Button
                  onClick={handleFulfillOrder}
                  disabled={
                    order.status !== "printing" ||
                    !!order.shippoLabelId ||
                    purchasingLabel ||
                    !selectedRateId
                  }
                  className="w-full rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-extrabold uppercase tracking-widest text-xs py-3 flex items-center justify-center gap-2"
                >
                  {purchasingLabel ? (
                    <>
                      <RefreshCw className="h-4 w-4 animate-spin" />
                      Purchasing Shipping Label...
                    </>
                  ) : (
                    <>
                      <Printer className="h-4 w-4" />
                      Purchase & Print Shipping Label
                    </>
                  )}
                </Button>
              </CardFooter>
            </Card>
          )}

          {/* Already shipped success block */}
          {purchasedLabelUrl && (
            <Card className="bg-emerald-950/20 border-emerald-800/30 rounded-2xl p-6 flex flex-col md:flex-row items-center justify-between gap-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-emerald-500/10 text-emerald-400 flex items-center justify-center shrink-0">
                  <CheckCircle className="h-6 w-6" />
                </div>
                <div>
                  <h3 className="font-extrabold text-white text-base">
                    Order Fully Fulfilled & Shipped
                  </h3>
                  <p className="text-xs text-neutral-400 mt-1">
                    Label has been successfully generated via Shippo SDK.
                    Tracking:{" "}
                    <span className="font-mono text-emerald-400 font-black">
                      {order.trackingNumber}
                    </span>
                  </p>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto shrink-0">
                <Button
                  onClick={handlePrintLabel}
                  className="rounded-xl bg-white hover:bg-neutral-200 text-black font-extrabold uppercase tracking-widest text-xs py-2.5 px-6 flex items-center justify-center gap-2"
                >
                  <Printer className="h-4 w-4" />
                  Print Label (PDF)
                </Button>
              </div>
            </Card>
          )}
        </div>

        {/* Right column: Shipping Address & verification */}
        <div className="space-y-6">
          {/* Address card */}
          <Card className="bg-neutral-900/30 border-neutral-800 rounded-2xl shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-emerald-500/0 via-emerald-500/40 to-emerald-500/0" />
            <CardHeader>
              <CardTitle className="text-sm font-bold uppercase tracking-widest text-neutral-400 flex items-center gap-2">
                <MapPin className="h-4 w-4 text-white" />
                Delivery Address Validation
              </CardTitle>
              <CardDescription className="text-xs text-neutral-500">
                Verify and correct address fields from Stripe checkout before
                label generation
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Name */}
              <div className="space-y-2">
                <Label
                  htmlFor="name"
                  className="text-xs font-bold uppercase text-neutral-400 tracking-wider"
                >
                  Full Name
                </Label>
                <Input
                  id="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="bg-neutral-950 border-neutral-800 rounded-xl text-white font-medium"
                  disabled={!!purchasedLabelUrl}
                />
              </div>

              {/* Street Address */}
              <div className="space-y-2">
                <Label
                  htmlFor="street"
                  className="text-xs font-bold uppercase text-neutral-400 tracking-wider"
                >
                  Street Address
                </Label>
                <Input
                  id="street"
                  value={street1}
                  onChange={(e) => setStreet1(e.target.value)}
                  className="bg-neutral-950 border-neutral-800 rounded-xl text-white font-medium"
                  disabled={!!purchasedLabelUrl}
                />
              </div>

              {/* City */}
              <div className="space-y-2">
                <Label
                  htmlFor="city"
                  className="text-xs font-bold uppercase text-neutral-400 tracking-wider"
                >
                  City
                </Label>
                <Input
                  id="city"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="bg-neutral-950 border-neutral-800 rounded-xl text-white font-medium"
                  disabled={!!purchasedLabelUrl}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                {/* State */}
                <div className="space-y-2">
                  <Label
                    htmlFor="state"
                    className="text-xs font-bold uppercase text-neutral-400 tracking-wider"
                  >
                    State / Province
                  </Label>
                  <Input
                    id="state"
                    value={state}
                    onChange={(e) => setState(e.target.value)}
                    className="bg-neutral-950 border-neutral-800 rounded-xl text-white font-medium"
                    disabled={!!purchasedLabelUrl}
                  />
                </div>

                {/* ZIP */}
                <div className="space-y-2">
                  <Label
                    htmlFor="zip"
                    className="text-xs font-bold uppercase text-neutral-400 tracking-wider"
                  >
                    Postal Code
                  </Label>
                  <Input
                    id="zip"
                    value={zip}
                    onChange={(e) => setZip(e.target.value)}
                    className="bg-neutral-950 border-neutral-800 rounded-xl text-white font-medium font-mono"
                    disabled={!!purchasedLabelUrl}
                  />
                </div>
              </div>

              {/* Country */}
              <div className="space-y-2">
                <Label
                  htmlFor="country"
                  className="text-xs font-bold uppercase text-neutral-400 tracking-wider"
                >
                  Country
                </Label>
                <Input
                  id="country"
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  className="bg-neutral-950 border-neutral-800 rounded-xl text-white font-medium"
                  disabled={!!purchasedLabelUrl}
                />
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export const Route = createFileRoute("/admin/orders/$id")({
  component: AdminOrderDetailComponent,
});
