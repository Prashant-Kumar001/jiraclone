"use client";

import {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
} from "@/components/ui/accordion";

export default function AccordionSection() {
  return (
    <section className="py-16 px-6 w-full max-w-6xl mx-auto">
      <div className="text-center mb-10">
        <h2 className="text-3xl font-bold">Frequently Asked Questions</h2>
        <p className="text-muted-foreground mt-2">
          Everything you need to know about JiraClone
        </p>
      </div>

      <Accordion type="single" collapsible className="w-full">
        <AccordionItem value="item-1">
          <AccordionTrigger>What is JiraClone?</AccordionTrigger>
          <AccordionContent>
            JiraClone is a project management tool that helps teams track
            issues, manage sprints, and collaborate efficiently.
          </AccordionContent>
        </AccordionItem>

        <AccordionItem value="item-2">
          <AccordionTrigger>Is it free to use?</AccordionTrigger>
          <AccordionContent>
            Yes, you can start for free and upgrade later as your team grows.
          </AccordionContent>
        </AccordionItem>

        <AccordionItem value="item-3">
          <AccordionTrigger>Can I manage multiple projects?</AccordionTrigger>
          <AccordionContent>
            Absolutely. You can create and manage multiple projects under
            different organizations.
          </AccordionContent>
        </AccordionItem>

        <AccordionItem value="item-4">
          <AccordionTrigger>Does it support sprints?</AccordionTrigger>
          <AccordionContent>
            Yes, you can create sprints, assign issues, and track progress
            easily.
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </section>
  );
}
