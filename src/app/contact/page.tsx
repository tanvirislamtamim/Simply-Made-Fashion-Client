export default function ContactPage() {
  return (
    <main className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8 space-y-8">
      <div className="space-y-3 border-b border-border pb-6">
        <p className="text-[11px] uppercase tracking-[0.22em] text-muted-foreground">Get in Touch</p>
        <h1 className="font-serif text-4xl font-medium">Contact Us</h1>
      </div>
      <div className="grid gap-8 md:grid-cols-2">
        <div className="border border-border bg-card p-6 space-y-3 text-sm">
          <h2 className="text-xs font-medium uppercase tracking-[0.18em]">Studio & Support</h2>
          <p className="text-muted-foreground">Dhaka, Bangladesh</p>
          <p className="text-muted-foreground">Hours: Saturday – Thursday, 10:00 AM – 7:00 PM</p>
          <p className="text-muted-foreground">For orders and exchanges, share your order number.</p>
        </div>
        <div className="border border-border bg-card p-6 space-y-3 text-sm">
          <h2 className="text-xs font-medium uppercase tracking-[0.18em]">Customer Care</h2>
          <p className="text-muted-foreground">
            Delivery inside Dhaka: 1–2 business days. Outside Dhaka: 3–5 business days.
          </p>
          <p className="text-muted-foreground">
            Supported payment methods: Cash on Delivery (live), bKash & SSLCommerz (sandbox).
          </p>
        </div>
      </div>
    </main>
  );
}
