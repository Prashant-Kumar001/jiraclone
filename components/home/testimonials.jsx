"use client";

import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";

export default function Testimonials() {
  const data = [
    {
      name: "Rahul",
      text: "This app replaced Jira for our startup!",
    },
    {
      name: "Ankit",
      text: "Super fast and easy to use.",
    },
    {
      name: "Priya",
      text: "Our team productivity doubled.",
    },
    {
      name: "Neha",
      text: "Clean UI and powerful features!",
    },
  ];

  return (
    <section className="px-6 text-center">
      <h2 className="text-2xl font-semibold mb-10">What users are saying</h2>

      <div className="max-w-3xl mx-auto relative">
        <Carousel opts={{ loop: true }}>
          <CarouselContent>
            {data.map((t, i) => (
              <CarouselItem key={i}>
                <div className="border rounded-2xl p-8 mx-4">
                  <p className="text-muted-foreground text-lg">{t.text}</p>
                  <p className="mt-6 font-semibold">{t.name}</p>
                </div>
              </CarouselItem>
            ))}
          </CarouselContent>

          {/* Controls */}
          <CarouselPrevious />
          <CarouselNext />
        </Carousel>
      </div>
    </section>
  );
}
