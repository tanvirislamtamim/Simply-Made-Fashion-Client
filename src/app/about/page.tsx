export default function AboutPage() {
  return (
    <main className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8 space-y-8">
      <div className="space-y-3 border-b border-border pb-6">
        <p className="text-[11px] uppercase tracking-[0.22em] text-muted-foreground">Our Story</p>
        <h1 className="font-serif text-4xl sm:text-5xl font-medium">Simply Made Fashion</h1>
      </div>
      <div className="space-y-5 text-sm sm:text-base text-muted-foreground leading-relaxed">
        <p>
          Founded in Dhaka, Simply Made Fashion is built around a quiet belief: great clothing
          should never shout. We craft versatile minimalist essentials with breathable fabrics,
          considered cuts, and neutral palettes suited for everyday life in Bangladesh.
        </p>
        <p>
          Every garment is released in small, thoughtful batches with attention to drape, stitch
          durability, and timeless color harmony across black, ivory, sand, and stone.
        </p>
      </div>
    </main>
  );
}
