import Hero from "@/components/home/hero";
import Partners from "@/components/home/partner";
import Features from "@/components/home/features";
import Testimonials from "@/components/home/testimonials";
import CTA from "@/components/home/CTA";
import AccordionSection from "@/components/home/accordion";

export default function Home() {
  return (
    <main className="flex flex-col gap-20">
      <Hero />
      <Partners />
      <Features />
      <Testimonials />
      <AccordionSection />
      <CTA />
    </main>
  );
}
