import { Navbar } from "@/components/landing/navbar";
import { Hero } from "@/components/landing/hero";
import { Features } from "@/components/landing/features";
import { Workflow } from "@/components/landing/workflow";
import { ProductPreview } from "@/components/landing/product-preview";

import { Trust } from "@/components/landing/trust";
import { CTA } from "@/components/landing/cta";
import { Footer } from "@/components/landing/footer";

export default function Home() {
  return (
    <main className="relative min-h-screen bg-[#07080A] text-white antialiased">
      <Navbar />
      <Hero />
      <Features />
      <Workflow />
      <ProductPreview />
    
      <Trust />
      <CTA />
      <Footer />
    </main>
  );
}
