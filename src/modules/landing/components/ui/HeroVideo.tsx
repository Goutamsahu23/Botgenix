export function HeroVideo() {
  return (
    <div className="relative w-full max-w-md overflow-hidden rounded-2xl border border-neutral-200/80 bg-surface shadow-[0_24px_48px_-12px_rgb(15_23_42_/_0.18)]">
      <video
        className="aspect-[4/5] w-full object-cover sm:aspect-square lg:aspect-[4/5]"
        src="/video/landing-hero-vdo.mp4"
        autoPlay
        loop
        muted
        playsInline
        aria-label="Botgenix product demo"
      />
    </div>
  );
}
