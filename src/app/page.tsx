import GlyphHero from "@/components/GlyphHero";
import HomeLanding from "@/components/HomeLanding";

export default function Home() {
  return (
    <main className="min-h-screen w-full bg-black text-white">
      <GlyphHero />
      <HomeLanding />
    </main>
  );
}