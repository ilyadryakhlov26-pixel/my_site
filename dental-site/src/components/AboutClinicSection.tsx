import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { ABOUT_CLINIC } from '../data/clinicData';
import { ClinicImage } from './ClinicImage';
import { ScrollReveal } from './ScrollReveal';

export function AboutClinicSection() {
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [mainPhoto, sideTopPhoto, sideBottomPhoto] = ABOUT_CLINIC.photos;
  const [mainFact, ...secondaryFacts] = ABOUT_CLINIC.facts;

  return (
    <section id="about" className="pb-12 pt-16 sm:pt-20 lg:pb-16 lg:pt-24">
      <div className="site-shell">
        {/* Top horizontal editorial header flowing naturally into the clinic photos and team */}
        <ScrollReveal className="grid grid-cols-1 items-end gap-6 pb-2 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-7">
            <p className="section-kicker">Малышева, 42</p>
            <h2 className="mt-2.5 text-[clamp(2rem,3.4vw,3rem)] font-semibold leading-[1.06] tracking-[-0.032em] text-graphite">
              {ABOUT_CLINIC.heading}
            </h2>
          </div>

          <div className="lg:col-span-5">
            <p className="max-w-[42ch] text-[15.5px] leading-[1.66] text-graphite-soft">
              {ABOUT_CLINIC.description}
            </p>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-x-6 gap-y-4">
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[13.5px] font-medium text-graphite-muted tabular-nums">
                <span>3 кабинета</span>
                <span aria-hidden="true" className="text-mint-track">
                  /
                </span>
                <span>09:00–21:00</span>
                <span aria-hidden="true" className="text-mint-track">
                  /
                </span>
                <span>5 мин от метро</span>
              </div>

              <button
                type="button"
                aria-expanded={detailsOpen}
                aria-controls="about-clinic-facts"
                onClick={() => setDetailsOpen((prev) => !prev)}
                className="btn-enamel-light group inline-flex min-h-[42px] cursor-pointer items-center gap-2 whitespace-nowrap rounded-[12px] border border-mint-line bg-mint-subtle px-4.5 text-[13.5px] font-semibold text-graphite hover:border-teal-accent hover:text-teal-accent"
              >
                <span>{detailsOpen ? 'Свернуть факты' : 'Подробнее о клинике'}</span>
                <ChevronDown
                  aria-hidden="true"
                  className={`h-4 w-4 stroke-[1.9] text-teal-accent transition-transform duration-200 ${
                    detailsOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>
            </div>
          </div>
        </ScrollReveal>

        {/* Staggered asymmetric 3-photo gallery with deliberate calm whitespace pocket */}
        <div className="mt-12 grid grid-cols-1 items-start gap-8 lg:mt-16 lg:grid-cols-12 lg:gap-10">
          {mainPhoto && (
            <ScrollReveal className="lg:col-span-5">
              <figure className="group">
                <div className="aspect-[4/5] overflow-hidden rounded-[14px] border border-line-light bg-mint-subtle">
                  <ClinicImage
                    src={mainPhoto.src}
                    alt={mainPhoto.alt}
                    fallbackLabel={mainPhoto.caption}
                    className="h-full w-full object-cover object-center transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03]"
                  />
                </div>
                <figcaption className="mt-3.5 flex items-baseline justify-between gap-4 border-b border-line-light pb-3">
                  <span className="text-[14px] font-medium text-graphite">{mainPhoto.caption}</span>
                  <span className="text-[12.5px] font-medium text-graphite-muted tabular-nums">
                    01
                  </span>
                </figcaption>
              </figure>
            </ScrollReveal>
          )}

          <div className="grid grid-cols-1 gap-8 lg:col-span-7 lg:gap-12">
            {sideTopPhoto && (
              <ScrollReveal delayMs={80}>
                <figure className="group">
                  <div className="aspect-[16/9] overflow-hidden rounded-[14px] border border-line-light bg-mint-subtle">
                    <ClinicImage
                      src={sideTopPhoto.src}
                      alt={sideTopPhoto.alt}
                      fallbackLabel={sideTopPhoto.caption}
                      className="h-full w-full object-cover object-center transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03]"
                    />
                  </div>
                  <figcaption className="mt-3 flex items-baseline justify-between gap-4 border-b border-line-light pb-3">
                    <span className="text-[14px] font-medium text-graphite">
                      {sideTopPhoto.caption}
                    </span>
                    <span className="text-[12.5px] font-medium text-graphite-muted tabular-nums">
                      02
                    </span>
                  </figcaption>
                </figure>
              </ScrollReveal>
            )}

            {sideBottomPhoto && (
              <ScrollReveal delayMs={140} className="sm:ml-auto sm:w-[82%]">
                <figure className="group">
                  <div className="aspect-[16/9.5] overflow-hidden rounded-[14px] border border-line-light bg-mint-subtle">
                    <ClinicImage
                      src={sideBottomPhoto.src}
                      alt={sideBottomPhoto.alt}
                      fallbackLabel={sideBottomPhoto.caption}
                      className="h-full w-full object-cover object-center transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03]"
                    />
                  </div>
                  <figcaption className="mt-3 flex items-baseline justify-between gap-4 border-b border-line-light pb-3">
                    <span className="text-[14px] font-medium text-graphite">
                      {sideBottomPhoto.caption}
                    </span>
                    <span className="text-[12.5px] font-medium text-graphite-muted tabular-nums">
                      03
                    </span>
                  </figcaption>
                </figure>
              </ScrollReveal>
            )}
          </div>
        </div>

        {/* Expandable architectural facts drawer */}
        <div
          id="about-clinic-facts"
          aria-hidden={!detailsOpen}
          className={`grid transition-[grid-template-rows,opacity,margin] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
            detailsOpen
              ? 'mt-12 grid-rows-[1fr] opacity-100'
              : 'mt-0 grid-rows-[0fr] opacity-0'
          }`}
        >
          <div className="overflow-hidden">
            <div className="grid grid-cols-1 gap-8 border-y border-mint-line bg-mint-subtle/70 px-6 py-8 sm:px-9 sm:py-10 md:grid-cols-12 md:gap-10">
              {mainFact && (
                <div className="border-b border-mint-line pb-7 md:col-span-6 md:border-b-0 md:border-r md:pb-0 md:pr-10">
                  <span className="text-[12.5px] font-semibold text-teal-accent tabular-nums">
                    01 · Безопасность
                  </span>
                  <h3 className="mt-2.5 text-[21px] font-semibold tracking-[-0.018em] text-graphite">
                    {mainFact.title}
                  </h3>
                  <p className="mt-3 max-w-[44ch] text-[15px] leading-[1.66] text-graphite-soft">
                    {mainFact.text}
                  </p>
                </div>
              )}

              <div className="grid grid-cols-1 gap-6 md:col-span-6">
                {secondaryFacts.map((fact, idx) => (
                  <div
                    key={fact.title}
                    className={idx === 1 ? 'border-t border-mint-line pt-6' : ''}
                  >
                    <span className="text-[12.5px] font-semibold text-teal-accent tabular-nums">
                      0{idx + 2}
                    </span>
                    <h3 className="mt-1.5 text-[18px] font-semibold tracking-[-0.014em] text-graphite">
                      {fact.title}
                    </h3>
                    <p className="mt-2 text-[14.5px] leading-[1.62] text-graphite-soft">
                      {fact.text}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
