import { Nav } from "@/components/landing/Nav";
import { Hero } from "@/components/landing/Hero";
import { WhatYouGet } from "@/components/landing/WhatYouGet";
import { Methodology } from "@/components/landing/Methodology";
import { Timeline } from "@/components/landing/Timeline";
import { Testimonials } from "@/components/landing/Testimonials";
import { FAQ } from "@/components/landing/FAQ";
import { Footer } from "@/components/landing/Footer";

export function LandingPage() {
  return (
    <>
      <Nav />
      <main>
        <Hero />
        <WhatYouGet />
        <Methodology />
        <Timeline />
        <Testimonials />
        <FAQ />
      </main>
      <Footer />
    </>
  );
}
