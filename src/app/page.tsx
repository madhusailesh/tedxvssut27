import GlyphHero from "@/components/GlyphHero";
import HomeLanding from "@/components/HomeLanding";

export default function Home() {
  return (
    <main className="min-h-screen w-full bg-black text-white">
      <GlyphHero
        venueImage="/hero/venue.jpg"
        audienceImage="/hero/audience.jpg"
        dateLabel="30 JAN 2027"
        venueLabel="BIJU PATTNAIK E-LEARNING CENTER, VSSUT"
        cityLabel="VSSUT, BURLA"
        ctaHref="/about"
        ctaLabel="EXPLORE THE IDEA"
      />
      <HomeLanding />
    </main>
  );
}