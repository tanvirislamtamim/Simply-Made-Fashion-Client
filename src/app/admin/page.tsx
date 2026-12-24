"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { bdtToPaisa, formatBdtFromPaisa } from "@/lib/shared";
import { Plus, Trash2, Upload } from "lucide-react";
import { API_URL, apiRequest, getIdToken } from "@/lib/api";
import { useAuthStore } from "@/stores/auth-store";

type Tab = "analytics" | "products" | "orders" | "coupons" | "reviews" | "users";

interface AnalyticsData {
  totalOrders: number;
  pendingOrders: number;
  totalCustomers: number;
  totalProducts: number;
  lowStockVariants: number;
  paidRevenuePaisa: number;
  recentOrders: Array<{
    id: string;
    orderNumber: string;
    shippingName: string;
    orderStatus: string;
    paymentStatus: string;
    paymentMethod: string;
    totalPaisa: number;
    createdAt: string;
  }>;
}

interface AdminCategory {
  id: string;
  name: string;
  slug: string;
}

interface AdminProduct {
  id: string;
  name: string;
  slug: string;
  basePricePaisa: number;
  discountPricePaisa: number | null;
  isActive: boolean;
  category: { id: string; name: string };
  variants: Array<{
    id: string;
    sku: string;
    size: string;
    color: string;
    stockQuantity: number;
  }>;
}

interface AdminOrder {
  id: string;
  orderNumber: string;
  shippingName: string;
  orderStatus: string;
  paymentStatus: string;
  paymentMethod: string;
  totalPaisa: number;
}

interface AdminCoupon {
  id: string;
  code: string;
  description: string | null;
  discountType: "PERCENTAGE" | "FIXED_PAISA";
  discountValue: number;
  minOrderAmountPaisa: number;
  maxDiscountPaisa: number | null;
  usedCount: number;
  isActive: boolean;
}

interface AdminReview {
  id: string;
  rating: number;
  title: string | null;
  comment: string;
  status: "PENDING" | "APPROVED" | "REJECTED";
  isVerified: boolean;
  createdAt: string;
  user: { fullName: string | null; email: string };
  product: { name: string; slug: string };
}

interface AdminUser {
  id: string;
  email: string;
  fullName: string | null;
  phone: string | null;
  role: "CUSTOMER" | "STAFF" | "ADMIN" | "SUPER_ADMIN";
  emailVerified: boolean;
  createdAt: string;
  _count: { orders: number };
}

function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

const ORDER_STATUSES = [
  "PENDING",
  "CONFIRMED",
  "PROCESSING",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED",
  "RETURNED",
];

const PAYMENT_STATUSES = ["PENDING", "AUTHORIZED", "PAID", "FAILED", "REFUNDED", "CANCELLED"];

interface DraftVariant {
  size: string;
  color: string;
  stockQuantity: string;
  sku: string;
}

const DEFAULT_VARIANTS: DraftVariant[] = [
  { size: "S", color: "Black", stockQuantity: "10", sku: "" },
  { size: "M", color: "Black", stockQuantity: "15", sku: "" },
  { size: "L", color: "Black", stockQuantity: "15", sku: "" },
  { size: "XL", color: "Black", stockQuantity: "10", sku: "" },
];

export default function AdminDashboardPage() {
  const qc = useQueryClient();
  const { firebaseUser, profile, initialized } = useAuthStore();
  const [tab, setTab] = useState<Tab>("products");
  const [showAddForm, setShowAddForm] = useState(false);
  const [formMsg, setFormMsg] = useState<string | null>(null);
  const [formErr, setFormErr] = useState<string | null>(null);

  // Add Product form state
  const [name, setName] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [priceBdt, setPriceBdt] = useState("");
  const [discountPriceBdt, setDiscountPriceBdt] = useState("");
  const [description, setDescription] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [uploadingImage, setUploadingImage] = useState(false);
  const [variants, setVariants] = useState<DraftVariant[]>(DEFAULT_VARIANTS);
  const [isFeatured, setIsFeatured] = useState(false);
  const [isNewArrival, setIsNewArrival] = useState(true);

  // Coupon form state
  const [couponCode, setCouponCode] = useState("");
  const [couponDesc, setCouponDesc] = useState("");
  const [couponType, setCouponType] = useState<"PERCENTAGE" | "FIXED_PAISA">("PERCENTAGE");
  const [couponValue, setCouponValue] = useState("10");
  const [couponMinBdt, setCouponMinBdt] = useState("0");
  const [couponMaxBdt, setCouponMaxBdt] = useState("");
  const [adminNotice, setAdminNotice] = useState<string | null>(null);

  const isStaff =
    profile?.role === "STAFF" || profile?.role === "ADMIN" || profile?.role === "SUPER_ADMIN";
  const canManageCatalog = profile?.role === "ADMIN" || profile?.role === "SUPER_ADMIN";

  const analyticsQuery = useQuery({
    queryKey: ["admin-analytics"],
    enabled: Boolean(firebaseUser && isStaff && tab === "analytics"),
    queryFn: () => apiRequest<AnalyticsData>("/api/admin/analytics"),
  });

  const categoriesQuery = useQuery({
    queryKey: ["admin-categories"],
    enabled: Boolean(firebaseUser && isStaff && tab === "products"),
    queryFn: () => apiRequest<AdminCategory[]>("/api/admin/categories"),
  });

  const productsQuery = useQuery({
    queryKey: ["admin-products"],
    enabled: Boolean(firebaseUser && isStaff && tab === "products"),
    queryFn: () => apiRequest<AdminProduct[]>("/api/admin/products"),
  });

  const ordersQuery = useQuery({
    queryKey: ["admin-orders"],
    enabled: Boolean(firebaseUser && isStaff && tab === "orders"),
    queryFn: () => apiRequest<AdminOrder[]>("/api/admin/orders"),
  });

  const couponsQuery = useQuery({
    queryKey: ["admin-coupons"],
    enabled: Boolean(firebaseUser && isStaff && tab === "coupons"),
    queryFn: () => apiRequest<AdminCoupon[]>("/api/admin/coupons"),
  });

  const reviewsQuery = useQuery({
    queryKey: ["admin-reviews"],
    enabled: Boolean(firebaseUser && isStaff && tab === "reviews"),
    queryFn: () => apiRequest<AdminReview[]>("/api/admin/reviews"),
  });

  const usersQuery = useQuery({
    queryKey: ["admin-users"],
    enabled: Boolean(firebaseUser && canManageCatalog && tab === "users"),
    queryFn: () => apiRequest<AdminUser[]>("/api/admin/users"),
  });

  const createCouponMutation = useMutation({
    mutationFn: () =>
      apiRequest("/api/admin/coupons", {
        method: "POST",
        body: JSON.stringify({
          code: couponCode.trim().toUpperCase(),
          description: couponDesc.trim() || undefined,
          discountType: couponType,
          discountValue:
            couponType === "PERCENTAGE"
              ? Math.max(1, Number(couponValue) || 1)
              : bdtToPaisa(Number(couponValue) || 1),
          minOrderAmountPaisa: bdtToPaisa(Number(couponMinBdt) || 0),
          maxDiscountPaisa: couponMaxBdt ? bdtToPaisa(Number(couponMaxBdt)) : null,
          isActive: true,
        }),
      }),
    onSuccess: () => {
      setAdminNotice("Coupon created successfully.");
      setCouponCode("");
      setCouponDesc("");
      setCouponValue("10");
      setCouponMinBdt("0");
      setCouponMaxBdt("");
      void qc.invalidateQueries({ queryKey: ["admin-coupons"] });
    },
    onError: (err) => setAdminNotice(err instanceof Error ? err.message : "Could not create coupon."),
  });

  const updateReviewMutation = useMutation({
    mutationFn: (payload: { id: string; status: "PENDING" | "APPROVED" | "REJECTED" }) =>
      apiRequest(`/api/admin/reviews/${payload.id}`, {
        method: "PATCH",
        body: JSON.stringify({ status: payload.status }),
      }),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["admin-reviews"] });
    },
  });

  const updateRoleMutation = useMutation({
    mutationFn: (payload: { id: string; role: AdminUser["role"] }) =>
      apiRequest(`/api/admin/users/${payload.id}/role`, {
        method: "PATCH",
        body: JSON.stringify({ role: payload.role }),
      }),
    onSuccess: () => {
      setAdminNotice("User role updated.");
      void qc.invalidateQueries({ queryKey: ["admin-users"] });
    },
    onError: (err) => setAdminNotice(err instanceof Error ? err.message : "Could not update role."),
  });

  const createProductMutation = useMutation({
    mutationFn: () => {
      const stamp = Date.now().toString().slice(-4);
      const baseSku = slugify(name).replace(/-/g, "").toUpperCase().slice(0, 6) || "ITEM";
      const preparedVariants = variants
        .filter((v) => v.size.trim() && v.color.trim())
        .map((v, idx) => {
          const sizeToken = v.size.trim().toUpperCase().replace(/[^A-Z0-9]+/g, "");
          const colorToken = v.color.trim().toUpperCase().replace(/[^A-Z0-9]+/g, "").slice(0, 3);
          const autoSku = `SMF-${baseSku}-${colorToken}-${sizeToken}-${stamp}${idx > 0 ? idx : ""}`;
          return {
            sku: (v.sku.trim() || autoSku).toUpperCase(),
            size: v.size.trim(),
            color: v.color.trim(),
            stockQuantity: Math.max(0, Number(v.stockQuantity) || 0),
          };
        });

      return apiRequest("/api/admin/products", {
        method: "POST",
        body: JSON.stringify({
          name: name.trim(),
          slug: `${slugify(name)}-${stamp}`,
          description: description.trim() || name.trim(),
          categoryId: categoryId || categoriesQuery.data?.[0]?.id,
          basePricePaisa: bdtToPaisa(Number(priceBdt)),
          discountPricePaisa: discountPriceBdt ? bdtToPaisa(Number(discountPriceBdt)) : null,
          imageUrl: imageUrl.trim() || undefined,
          isFeatured,
          isNewArrival,
          isActive: true,
          variants: preparedVariants,
        }),
      });
    },
    onSuccess: () => {
      setFormMsg("Product added successfully with all size variants.");
      setFormErr(null);
      setName("");
      setPriceBdt("");
      setDiscountPriceBdt("");
      setDescription("");
      setImageUrl("");
      setVariants(DEFAULT_VARIANTS);
      setShowAddForm(false);
      void qc.invalidateQueries({ queryKey: ["admin-products"] });
      void qc.invalidateQueries({ queryKey: ["products"] });
    },
    onError: (err) => {
      setFormErr(err instanceof Error ? err.message : "Could not add product.");
      setFormMsg(null);
    },
  });

  const deleteProductMutation = useMutation({
    mutationFn: (id: string) =>
      apiRequest(`/api/admin/products/${id}`, { method: "DELETE" }),
    onSuccess: () => {
      setFormMsg("Product removed.");
      void qc.invalidateQueries({ queryKey: ["admin-products"] });
      void qc.invalidateQueries({ queryKey: ["products"] });
    },
    onError: (err) => {
      setFormErr(err instanceof Error ? err.message : "Could not remove product.");
    },
  });

  const updateOrderMutation = useMutation({
    mutationFn: (payload: { id: string; orderStatus?: string; paymentStatus?: string }) =>
      apiRequest(`/api/admin/orders/${payload.id}`, {
        method: "PATCH",
        body: JSON.stringify({
          ...(payload.orderStatus ? { orderStatus: payload.orderStatus } : {}),
          ...(payload.paymentStatus ? { paymentStatus: payload.paymentStatus } : {}),
        }),
      }),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["admin-orders"] });
      void qc.invalidateQueries({ queryKey: ["admin-analytics"] });
    },
  });

  function handleAddSubmit(e: FormEvent) {
    e.preventDefault();
    setFormErr(null);
    setFormMsg(null);
    createProductMutation.mutate();
  }

  async function handleImageFileChange(file: File | undefined) {
    if (!file) return;
    setFormErr(null);
    setFormMsg(null);
    setUploadingImage(true);
    try {
      const token = await getIdToken();
      const formData = new FormData();
      formData.append("image", file);
      const res = await fetch(`${API_URL}/api/admin/upload`, {
        method: "POST",
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
        body: formData,
      });
      const json = (await res.json()) as {
        success?: boolean;
        data?: { url: string };
        error?: { message?: string };
      };
      if (!res.ok || !json.success || !json.data?.url) {
        throw new Error(json.error?.message ?? "Image upload failed.");
      }
      setImageUrl(json.data.url);
      setFormMsg("Image uploaded to imgBB successfully.");
    } catch (err) {
      setFormErr(err instanceof Error ? err.message : "Could not upload image.");
    } finally {
      setUploadingImage(false);
    }
  }

  if (!initialized) {
    return <main className="mx-auto max-w-7xl px-4 py-16 text-sm">Loading dashboard...</main>;
  }

  if (!firebaseUser || !isStaff) {
    return (
      <main className="mx-auto max-w-xl px-4 py-20 text-center space-y-4">
        <h1 className="font-serif text-3xl">Admin Access Required</h1>
        <p className="text-sm text-muted-foreground">
          This area is restricted to verified staff and administrators. Access is always enforced by
          the backend API.
        </p>
        <Link
          href="/login"
          className="inline-block bg-primary px-6 py-3 text-xs uppercase tracking-[0.2em] text-primary-foreground"
        >
          Sign In
        </Link>
      </main>
    );
  }

  const tabs: Array<{ key: Tab; label: string }> = [
    { key: "analytics", label: "Analytics" },
    { key: "products", label: "Products & Stock" },
    { key: "orders", label: "Orders" },
    { key: "coupons", label: "Coupons" },
    { key: "reviews", label: "Reviews" },
    { key: "users", label: "Users & Roles" },
  ];

  return (
    <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-border pb-5">
        <div>
          <p className="text-[11px] uppercase tracking-[0.22em] text-muted-foreground">
            Management • Role: {profile?.role}
          </p>
          <h1 className="font-serif text-4xl font-medium">Admin Dashboard</h1>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 border-b border-border pb-4">
        {tabs.map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setTab(t.key)}
            className={`px-4 py-2 text-xs uppercase tracking-[0.16em] border ${
              tab === t.key
                ? "bg-primary text-primary-foreground border-primary"
                : "border-border hover:border-foreground"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === "analytics" && (
        <div className="space-y-8">
          {analyticsQuery.isLoading ? (
            <p className="text-sm text-muted-foreground">Loading analytics...</p>
          ) : analyticsQuery.data ? (
            <>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
                {[
                  { label: "Paid Revenue", value: formatBdtFromPaisa(analyticsQuery.data.paidRevenuePaisa) },
                  { label: "Total Orders", value: analyticsQuery.data.totalOrders },
                  { label: "Pending Orders", value: analyticsQuery.data.pendingOrders },
                  { label: "Customers", value: analyticsQuery.data.totalCustomers },
                  { label: "Low Stock SKUs", value: analyticsQuery.data.lowStockVariants },
                ].map((stat) => (
                  <div key={stat.label} className="border border-border bg-card p-5 space-y-1">
                    <p className="text-[11px] uppercase tracking-[0.16em] text-muted-foreground">
                      {stat.label}
                    </p>
                    <p className="font-serif text-2xl font-medium">{stat.value}</p>
                  </div>
                ))}
              </div>

              <div className="border border-border bg-card overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-border text-[11px] uppercase tracking-[0.16em] text-muted-foreground">
                    <tr>
                      <th className="p-3">Order</th>
                      <th className="p-3">Customer</th>
                      <th className="p-3">Order Status</th>
                      <th className="p-3">Payment</th>
                      <th className="p-3 text-right">Total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {analyticsQuery.data.recentOrders.map((o) => (
                      <tr key={o.id}>
                        <td className="p-3 font-medium">{o.orderNumber}</td>
                        <td className="p-3">{o.shippingName}</td>
                        <td className="p-3 text-xs">{o.orderStatus}</td>
                        <td className="p-3 text-xs">
                          {o.paymentStatus} ({o.paymentMethod})
                        </td>
                        <td className="p-3 text-right">{formatBdtFromPaisa(o.totalPaisa)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          ) : (
            <p className="text-sm text-muted-foreground">Unable to load analytics.</p>
          )}
        </div>
      )}

      {tab === "products" && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <p className="text-sm text-muted-foreground">
              Add new products, view variant SKUs/stock, or remove products.
            </p>
            {canManageCatalog && (
              <button
                type="button"
                onClick={() => setShowAddForm((v) => !v)}
                className="inline-flex items-center gap-2 bg-primary px-5 py-2.5 text-xs uppercase tracking-[0.18em] text-primary-foreground"
              >
                <Plus className="h-3.5 w-3.5" />
                {showAddForm ? "Close Form" : "Add Product"}
              </button>
            )}
          </div>

          {formMsg && (
            <div className="border border-foreground bg-beige-50 px-4 py-2.5 text-xs">{formMsg}</div>
          )}
          {formErr && (
            <div className="border border-destructive/30 bg-destructive/5 px-4 py-2.5 text-xs text-destructive">
              {formErr}
            </div>
          )}

          {showAddForm && canManageCatalog && (
            <form
              onSubmit={handleAddSubmit}
              className="border border-border bg-card p-6 space-y-5"
            >
              <h2 className="font-serif text-2xl font-medium">New Product</h2>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <div className="space-y-1">
                  <label className="text-xs uppercase tracking-[0.14em]">Product Name</label>
                  <input
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Minimal Linen Shirt"
                    className="w-full border border-input bg-background px-3 py-2 text-sm"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs uppercase tracking-[0.14em]">Category</label>
                  <select
                    value={categoryId || categoriesQuery.data?.[0]?.id || ""}
                    onChange={(e) => setCategoryId(e.target.value)}
                    className="w-full border border-input bg-background px-3 py-2 text-sm"
                  >
                    {(categoriesQuery.data ?? []).map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-xs uppercase tracking-[0.14em]">Price (BDT ৳)</label>
                  <input
                    required
                    type="number"
                    min={1}
                    value={priceBdt}
                    onChange={(e) => setPriceBdt(e.target.value)}
                    placeholder="2500"
                    className="w-full border border-input bg-background px-3 py-2 text-sm"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs uppercase tracking-[0.14em]">
                    Discount Price (৳, optional)
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={discountPriceBdt}
                    onChange={(e) => setDiscountPriceBdt(e.target.value)}
                    placeholder="2200"
                    className="w-full border border-input bg-background px-3 py-2 text-sm"
                  />
                </div>
                <div className="space-y-2 sm:col-span-2">
                  <label className="text-xs uppercase tracking-[0.14em]">
                    Product Image (Upload to imgBB or paste URL)
                  </label>
                  <div className="flex flex-wrap items-center gap-3">
                    <label className="inline-flex cursor-pointer items-center gap-2 border border-foreground px-4 py-2 text-xs uppercase tracking-[0.15em] hover:bg-secondary">
                      <Upload className="h-3.5 w-3.5" />
                      {uploadingImage ? "Uploading..." : "Upload Image"}
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp,image/avif"
                        className="hidden"
                        disabled={uploadingImage}
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          void handleImageFileChange(f);
                          e.target.value = "";
                        }}
                      />
                    </label>
                    <input
                      value={imageUrl}
                      onChange={(e) => setImageUrl(e.target.value)}
                      placeholder="https://i.ibb.co/..."
                      className="flex-1 min-w-[200px] border border-input bg-background px-3 py-2 text-sm"
                    />
                  </div>
                  {imageUrl && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={imageUrl}
                      alt="Product preview"
                      className="h-24 w-20 object-cover border border-border"
                    />
                  )}
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs uppercase tracking-[0.14em]">Description</label>
                <textarea
                  required
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe the fabric, fit, and care details..."
                  className="w-full border border-input bg-background px-3 py-2 text-sm"
                />
              </div>

              <div className="space-y-3 border-t border-border pt-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-xs uppercase tracking-[0.16em] font-medium">
                      Sizes & Colors (Variants)
                    </p>
                    <p className="text-[11px] text-muted-foreground">
                      Add multiple sizes/colors so customers can choose. Leave SKU blank to auto-generate.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setVariants((prev) => [
                        ...prev,
                        { size: "", color: prev[prev.length - 1]?.color ?? "Black", stockQuantity: "10", sku: "" },
                      ])
                    }
                    className="inline-flex items-center gap-1 border border-foreground px-3 py-1.5 text-[11px] uppercase tracking-[0.14em] hover:bg-secondary"
                  >
                    <Plus className="h-3 w-3" /> Add Size / Variant
                  </button>
                </div>

                <div className="space-y-2">
                  {variants.map((v, idx) => (
                    <div
                      key={idx}
                      className="grid gap-2 sm:grid-cols-12 items-end border border-border bg-background/60 p-3"
                    >
                      <div className="sm:col-span-2 space-y-1">
                        <label className="text-[11px] uppercase tracking-[0.12em]">Size</label>
                        <input
                          required
                          value={v.size}
                          onChange={(e) =>
                            setVariants((prev) =>
                              prev.map((row, i) => (i === idx ? { ...row, size: e.target.value } : row)),
                            )
                          }
                          placeholder="M / XL / 32"
                          className="w-full border border-input bg-card px-2.5 py-2 text-sm"
                        />
                      </div>
                      <div className="sm:col-span-3 space-y-1">
                        <label className="text-[11px] uppercase tracking-[0.12em]">Color</label>
                        <input
                          required
                          value={v.color}
                          onChange={(e) =>
                            setVariants((prev) =>
                              prev.map((row, i) => (i === idx ? { ...row, color: e.target.value } : row)),
                            )
                          }
                          placeholder="Black / Ivory"
                          className="w-full border border-input bg-card px-2.5 py-2 text-sm"
                        />
                      </div>
                      <div className="sm:col-span-2 space-y-1">
                        <label className="text-[11px] uppercase tracking-[0.12em]">Stock Qty</label>
                        <input
                          required
                          type="number"
                          min={0}
                          value={v.stockQuantity}
                          onChange={(e) =>
                            setVariants((prev) =>
                              prev.map((row, i) =>
                                i === idx ? { ...row, stockQuantity: e.target.value } : row,
                              ),
                            )
                          }
                          className="w-full border border-input bg-card px-2.5 py-2 text-sm"
                        />
                      </div>
                      <div className="sm:col-span-4 space-y-1">
                        <label className="text-[11px] uppercase tracking-[0.12em]">SKU (optional)</label>
                        <input
                          value={v.sku}
                          onChange={(e) =>
                            setVariants((prev) =>
                              prev.map((row, i) => (i === idx ? { ...row, sku: e.target.value } : row)),
                            )
                          }
                          placeholder="Auto-generated if empty"
                          className="w-full border border-input bg-card px-2.5 py-2 text-sm uppercase"
                        />
                      </div>
                      <div className="sm:col-span-1 flex justify-end">
                        <button
                          type="button"
                          disabled={variants.length <= 1}
                          onClick={() =>
                            setVariants((prev) => prev.filter((_, i) => i !== idx))
                          }
                          aria-label="Remove variant"
                          className="border border-border p-2 text-muted-foreground hover:text-destructive disabled:opacity-30"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-6 text-xs">
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={isFeatured}
                    onChange={(e) => setIsFeatured(e.target.checked)}
                  />
                  Featured Product
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={isNewArrival}
                    onChange={(e) => setIsNewArrival(e.target.checked)}
                  />
                  New Arrival
                </label>
              </div>

              <button
                type="submit"
                disabled={createProductMutation.isPending}
                className="bg-primary px-6 py-3 text-xs uppercase tracking-[0.2em] text-primary-foreground disabled:opacity-50"
              >
                {createProductMutation.isPending ? "Saving..." : "Save Product"}
              </button>
            </form>
          )}

          <div className="border border-border bg-card overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border text-[11px] uppercase tracking-[0.16em] text-muted-foreground">
                <tr>
                  <th className="p-3">Product</th>
                  <th className="p-3">Category</th>
                  <th className="p-3">Price</th>
                  <th className="p-3">Variants / Stock</th>
                  {canManageCatalog && <th className="p-3 text-right">Action</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {(productsQuery.data ?? []).map((p) => (
                  <tr key={p.id}>
                    <td className="p-3 font-medium">
                      <Link href={`/products/${p.slug}`} className="hover:underline">
                        {p.name}
                      </Link>
                    </td>
                    <td className="p-3 text-xs text-muted-foreground">{p.category.name}</td>
                    <td className="p-3">
                      {formatBdtFromPaisa(p.discountPricePaisa ?? p.basePricePaisa)}
                    </td>
                    <td className="p-3 text-xs text-muted-foreground">
                      {p.variants.map((v) => `${v.sku}: ${v.stockQuantity}`).join(" • ")}
                    </td>
                    {canManageCatalog && (
                      <td className="p-3 text-right">
                        <button
                          type="button"
                          onClick={() => {
                            if (window.confirm(`Remove "${p.name}"?`)) {
                              deleteProductMutation.mutate(p.id);
                            }
                          }}
                          className="inline-flex items-center gap-1 border border-destructive/40 px-2.5 py-1 text-xs text-destructive hover:bg-destructive/5"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Remove
                        </button>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === "orders" && (
        <div className="border border-border bg-card overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-border text-[11px] uppercase tracking-[0.16em] text-muted-foreground">
              <tr>
                <th className="p-3">Order #</th>
                <th className="p-3">Customer</th>
                <th className="p-3">Order Status</th>
                <th className="p-3">Payment Status</th>
                <th className="p-3 text-right">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {(ordersQuery.data ?? []).map((o) => (
                <tr key={o.id}>
                  <td className="p-3 font-medium">{o.orderNumber}</td>
                  <td className="p-3">{o.shippingName}</td>
                  <td className="p-3">
                    <select
                      value={o.orderStatus}
                      onChange={(e) =>
                        updateOrderMutation.mutate({ id: o.id, orderStatus: e.target.value })
                      }
                      className="border border-input bg-background px-2 py-1 text-xs"
                    >
                      {ORDER_STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="p-3">
                    <select
                      value={o.paymentStatus}
                      onChange={(e) =>
                        updateOrderMutation.mutate({ id: o.id, paymentStatus: e.target.value })
                      }
                      className="border border-input bg-background px-2 py-1 text-xs"
                    >
                      {PAYMENT_STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>{" "}
                    <span className="text-[11px] text-muted-foreground">({o.paymentMethod})</span>
                  </td>
                  <td className="p-3 text-right">{formatBdtFromPaisa(o.totalPaisa)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === "coupons" && (
        <div className="space-y-6">
          {adminNotice && (
            <div className="border border-foreground bg-beige-50 px-4 py-2.5 text-xs">
              {adminNotice}
            </div>
          )}

          {canManageCatalog && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setAdminNotice(null);
                createCouponMutation.mutate();
              }}
              className="border border-border bg-card p-6 space-y-4"
            >
              <h2 className="font-serif text-2xl font-medium">Create Coupon</h2>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <div className="space-y-1">
                  <label className="text-xs uppercase tracking-[0.14em]">Code</label>
                  <input
                    required
                    value={couponCode}
                    onChange={(e) => setCouponCode(e.target.value)}
                    placeholder="EID20"
                    className="w-full border border-input bg-background px-3 py-2 text-sm uppercase"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs uppercase tracking-[0.14em]">Type</label>
                  <select
                    value={couponType}
                    onChange={(e) =>
                      setCouponType(e.target.value as "PERCENTAGE" | "FIXED_PAISA")
                    }
                    className="w-full border border-input bg-background px-3 py-2 text-sm"
                  >
                    <option value="PERCENTAGE">Percentage (%)</option>
                    <option value="FIXED_PAISA">Fixed Amount (BDT ৳)</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-xs uppercase tracking-[0.14em]">
                    {couponType === "PERCENTAGE" ? "Discount %" : "Discount (৳)"}
                  </label>
                  <input
                    required
                    type="number"
                    min={1}
                    value={couponValue}
                    onChange={(e) => setCouponValue(e.target.value)}
                    className="w-full border border-input bg-background px-3 py-2 text-sm"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs uppercase tracking-[0.14em]">Min Order (৳)</label>
                  <input
                    type="number"
                    min={0}
                    value={couponMinBdt}
                    onChange={(e) => setCouponMinBdt(e.target.value)}
                    className="w-full border border-input bg-background px-3 py-2 text-sm"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs uppercase tracking-[0.14em]">
                    Max Discount (৳, optional)
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={couponMaxBdt}
                    onChange={(e) => setCouponMaxBdt(e.target.value)}
                    className="w-full border border-input bg-background px-3 py-2 text-sm"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs uppercase tracking-[0.14em]">Description</label>
                  <input
                    value={couponDesc}
                    onChange={(e) => setCouponDesc(e.target.value)}
                    placeholder="Optional note"
                    className="w-full border border-input bg-background px-3 py-2 text-sm"
                  />
                </div>
              </div>
              <button
                type="submit"
                disabled={createCouponMutation.isPending}
                className="bg-primary px-6 py-2.5 text-xs uppercase tracking-[0.18em] text-primary-foreground disabled:opacity-50"
              >
                {createCouponMutation.isPending ? "Saving..." : "Add Coupon"}
              </button>
            </form>
          )}

          <div className="border border-border bg-card overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border text-[11px] uppercase tracking-[0.16em] text-muted-foreground">
                <tr>
                  <th className="p-3">Code</th>
                  <th className="p-3">Discount</th>
                  <th className="p-3">Min Order</th>
                  <th className="p-3">Used</th>
                  <th className="p-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {(couponsQuery.data ?? []).map((c) => (
                  <tr key={c.id}>
                    <td className="p-3 font-medium">{c.code}</td>
                    <td className="p-3 text-xs">
                      {c.discountType === "PERCENTAGE"
                        ? `${c.discountValue}%`
                        : formatBdtFromPaisa(c.discountValue)}
                    </td>
                    <td className="p-3 text-xs">{formatBdtFromPaisa(c.minOrderAmountPaisa)}</td>
                    <td className="p-3 text-xs">{c.usedCount}</td>
                    <td className="p-3 text-xs">{c.isActive ? "ACTIVE" : "INACTIVE"}</td>
                  </tr>
                ))}
                {(couponsQuery.data ?? []).length === 0 && !couponsQuery.isLoading && (
                  <tr>
                    <td colSpan={5} className="p-6 text-center text-xs text-muted-foreground">
                      No coupons found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === "reviews" && (
        <div className="border border-border bg-card overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-border text-[11px] uppercase tracking-[0.16em] text-muted-foreground">
              <tr>
                <th className="p-3">Product</th>
                <th className="p-3">Customer</th>
                <th className="p-3">Rating</th>
                <th className="p-3">Comment</th>
                <th className="p-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {(reviewsQuery.data ?? []).map((r) => (
                <tr key={r.id}>
                  <td className="p-3 font-medium">{r.product.name}</td>
                  <td className="p-3 text-xs">{r.user.fullName ?? r.user.email}</td>
                  <td className="p-3 text-xs">{"★".repeat(r.rating)}</td>
                  <td className="p-3 text-xs text-muted-foreground max-w-xs">{r.comment}</td>
                  <td className="p-3">
                    <select
                      value={r.status}
                      onChange={(e) =>
                        updateReviewMutation.mutate({
                          id: r.id,
                          status: e.target.value as AdminReview["status"],
                        })
                      }
                      className="border border-input bg-background px-2 py-1 text-xs"
                    >
                      <option value="PENDING">PENDING</option>
                      <option value="APPROVED">APPROVED</option>
                      <option value="REJECTED">REJECTED</option>
                    </select>
                  </td>
                </tr>
              ))}
              {(reviewsQuery.data ?? []).length === 0 && !reviewsQuery.isLoading && (
                <tr>
                  <td colSpan={5} className="p-6 text-center text-xs text-muted-foreground">
                    No customer reviews yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {tab === "users" && (
        <div className="space-y-4">
          {adminNotice && (
            <div className="border border-foreground bg-beige-50 px-4 py-2.5 text-xs">
              {adminNotice}
            </div>
          )}
          {!canManageCatalog ? (
            <div className="border border-border bg-card p-6 text-sm text-muted-foreground">
              Only ADMIN or SUPER_ADMIN can view and manage user roles.
            </div>
          ) : (
            <div className="border border-border bg-card overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-border text-[11px] uppercase tracking-[0.16em] text-muted-foreground">
                  <tr>
                    <th className="p-3">Name</th>
                    <th className="p-3">Email</th>
                    <th className="p-3">Orders</th>
                    <th className="p-3">Role</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {(usersQuery.data ?? []).map((u) => (
                    <tr key={u.id}>
                      <td className="p-3 font-medium">{u.fullName ?? "—"}</td>
                      <td className="p-3 text-xs">{u.email}</td>
                      <td className="p-3 text-xs">{u._count.orders}</td>
                      <td className="p-3">
                        <select
                          value={u.role}
                          onChange={(e) =>
                            updateRoleMutation.mutate({
                              id: u.id,
                              role: e.target.value as AdminUser["role"],
                            })
                          }
                          className="border border-input bg-background px-2 py-1 text-xs"
                        >
                          <option value="CUSTOMER">CUSTOMER</option>
                          <option value="STAFF">STAFF</option>
                          <option value="ADMIN">ADMIN</option>
                          <option value="SUPER_ADMIN">SUPER_ADMIN</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                  {(usersQuery.data ?? []).length === 0 && !usersQuery.isLoading && (
                    <tr>
                      <td colSpan={4} className="p-6 text-center text-xs text-muted-foreground">
                        No users found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </main>
  );
}
