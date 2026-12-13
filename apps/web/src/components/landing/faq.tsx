import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { FAQS } from '@/lib/landing';

import { ColumnGrid, Kicker } from './column-grid';

/** Plain questions, plain answers. */
export function Faq() {
  return (
    <section id="faq" className="relative scroll-mt-20 border-t border-white/[0.06] py-24 md:py-32">
      <ColumnGrid />
      <div className="relative mx-auto grid max-w-7xl gap-12 px-6 lg:grid-cols-[1fr_1.6fr] lg:px-10">
        <div>
          <Kicker>Questions</Kicker>
          <h2 className="mt-6 text-[clamp(2rem,4vw,3.4rem)] leading-[1.05] font-semibold tracking-[-0.03em] text-white">
            Fair <span className="font-serif font-normal italic text-white/70">questions.</span>
          </h2>
        </div>
        <Accordion type="single" collapsible defaultValue="faq-0">
          {FAQS.map((faq, index) => (
            <AccordionItem key={faq.q} value={`faq-${index}`} className="border-white/10">
              <AccordionTrigger className="py-5 text-base text-white hover:no-underline md:text-lg">
                {faq.q}
              </AccordionTrigger>
              <AccordionContent>
                <p className="pb-5 text-base leading-relaxed text-white/65">{faq.a}</p>
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  );
}
