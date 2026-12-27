import { useState } from 'react';
import { ArrowRight, Check, Plus } from 'lucide-react';
import { CONSULTATION_BANNER_IMAGE, DENTAL_SERVICES } from '../data/clinicData';
import { ClinicImage } from './ClinicImage';
import { ScrollReveal } from './ScrollReveal';

interface ServicesSectionProps {
  onSelectService: (serviceTitle: string) => void;
  onBookConsultation: () => void;
}

export function ServicesSection({
  onSelectService,
  onBookConsultation,
}: ServicesSectionProps) {
  const [openId, setOpenId] = useState<string | null>(DENTAL_SERVICES[0]?.id ?? null);

  const handleToggle = (id: string) => {
    setOpenId((prev) => (prev === id ? null : id));
  };

  return (
    <section id="services" className="pb-16 pt-12 sm:pb-20 sm:pt-14 lg:pb-24 lg:pt-16">
      <div className="site-shell">
        <ScrollReveal className="mb-10 grid grid-cols-1 items-end gap-5 lg:mb-12 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className="section-kicker">Направления клиники</p>
            <h2 className="mt-2.5 text-[clamp(2rem,3.4vw,3rem)] font-semibold leading-[1.06] tracking-[-0.032em] text-graphite">
              Услуги и цены
            </h2>
          </div>
          <p className="max-w-[38ch] text-[15px] leading-[1.64] text-graphite-soft lg:col-span-5 lg:justify-self-end">
            Стартовые цены по прайсу 2026 года. Точную смету называем после осмотра и фиксируем в
            договоре до начала лечения.
          </p>
        </ScrollReveal>

        <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left column: flat architectural hairline-divided editorial index (no repetitive card boxes) */}
          <ScrollReveal className="border-t border-graphite/18 lg:col-span-8">
            {DENTAL_SERVICES.map((service) => {
              const isOpen = openId === service.id;
              const panelId = `service-panel-${service.id}`;
              const triggerId = `service-trigger-${service.id}`;

              return (
                <div
                  key={service.id}
                  className={`border-b transition-colors duration-200 ${
                    isOpen ? 'border-teal-accent/45 bg-mint-subtle/55' : 'border-line-light hover:bg-mint-subtle/35'
                  }`}
                >
                  <h3>
                    <button
                      id={triggerId}
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      onClick={() => handleToggle(service.id)}
                      className="group flex min-h-[78px] w-full cursor-pointer items-center justify-between gap-4 px-2 py-5 text-left sm:px-4"
                    >
                      <span className="flex min-w-0 flex-wrap items-center gap-x-5 gap-y-2 sm:gap-x-7">
                        <span
                          className={`font-heading w-7 shrink-0 text-[14px] font-semibold tabular-nums transition-colors ${
                            isOpen ? 'text-teal-accent' : 'text-graphite-muted group-hover:text-teal-accent'
                          }`}
                        >
                          {service.index}
                        </span>
                        <span className="text-[20px] font-semibold tracking-[-0.02em] text-graphite sm:text-[23px]">
                          {service.title}
                        </span>
                        {service.promoLabel && (
                          <span className="inline-flex shrink-0 items-center whitespace-nowrap rounded-[12px] border border-promo-border bg-promo-bg px-2.5 py-0.5 text-[12px] font-semibold text-promo-ink">
                            {service.promoLabel}
                          </span>
                        )}
                      </span>

                      <span className="flex shrink-0 items-center gap-4 sm:gap-6">
                        {!isOpen && (
                          <span className="font-heading hidden text-[16px] font-semibold text-graphite tabular-nums sm:inline">
                            {service.priceFrom}
                          </span>
                        )}
                        <Plus
                          aria-hidden="true"
                          className={`h-5 w-5 shrink-0 stroke-[1.7] transition-transform duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                            isOpen ? 'rotate-45 text-teal-accent' : 'text-graphite-muted group-hover:text-graphite'
                          }`}
                        />
                      </span>
                    </button>
                  </h3>

                  <div
                    id={panelId}
                    role="region"
                    aria-labelledby={triggerId}
                    aria-hidden={!isOpen}
                    className={`grid transition-[grid-template-rows,opacity] duration-250 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                      isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                    }`}
                  >
                    <div className="overflow-hidden">
                      <div className="grid grid-cols-1 gap-6 px-2 pb-8 pt-1 sm:grid-cols-12 sm:gap-8 sm:px-4 sm:pl-[68px]">
                        <div className="sm:col-span-5">
                          <div className="aspect-[4/3] overflow-hidden rounded-[12px] bg-mint-bg">
                            <ClinicImage
                              src={service.image}
                              alt={service.imageAlt}
                              fallbackLabel={service.title}
                              className={`h-full w-full object-cover transition-transform duration-500 ${service.imageClassName ?? 'object-center'}`}
                            />
                          </div>
                        </div>

                        <div className="flex flex-col justify-between sm:col-span-7">
                          <div>
                            <p className="text-[15px] leading-[1.65] text-graphite-soft">
                              {service.summary}
                            </p>

                            <ul className="mt-4 space-y-2.5">
                              {service.details.map((detail) => (
                                <li
                                  key={detail}
                                  className="flex items-start gap-2.5 text-[13.5px] leading-[1.52] text-graphite-soft"
                                >
                                  <Check
                                    className="mt-0.5 h-4 w-4 shrink-0 stroke-[1.9] text-teal-accent"
                                    aria-hidden="true"
                                  />
                                  <span>{detail}</span>
                                </li>
                              ))}
                            </ul>
                          </div>

                          <div className="mt-6 flex flex-wrap items-end justify-between gap-4 border-t border-mint-line pt-5">
                            <div>
                              <p className="font-heading text-[26px] font-semibold leading-tight tracking-[-0.024em] text-graphite tabular-nums">
                                {service.priceFrom}
                              </p>
                              <p className="mt-0.5 text-[13px] text-graphite-muted tabular-nums">
                                {service.duration}
                              </p>
                            </div>

                            <button
                              type="button"
                              tabIndex={isOpen ? 0 : -1}
                              onClick={() => onSelectService(service.title)}
                              className="btn-enamel-primary group inline-flex min-h-[44px] shrink-0 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-[12px] bg-teal-accent px-5 text-[14px] font-semibold text-white hover:bg-teal-hover"
                            >
                              <span>Записаться</span>
                              <ArrowRight
                                className="h-4 w-4 stroke-[2] transition-transform duration-150 group-hover:translate-x-0.5"
                                aria-hidden="true"
                              />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </ScrollReveal>

          {/* Right column: quiet integrated editorial consultation rail flowing directly on canvas */}
          <ScrollReveal delayMs={80} className="lg:sticky lg:top-24 lg:col-span-4 lg:border-l lg:border-line-light/85 lg:pl-10">
            <aside className="flex flex-col justify-between">
              <div className="aspect-[16/10] w-full overflow-hidden rounded-[14px] bg-mint-bg">
                <ClinicImage
                  src={CONSULTATION_BANNER_IMAGE.src}
                  alt={CONSULTATION_BANNER_IMAGE.alt}
                  className="h-full w-full object-cover object-center transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] hover:scale-[1.03]"
                />
              </div>

              <div className="pt-6">
                <p className="text-[12.5px] font-semibold uppercase tracking-[0.12em] text-teal-accent">
                  Первый визит — 0 ₽
                </p>
                <h3 className="mt-2.5 max-w-[16ch] text-[25px] font-semibold leading-[1.12] tracking-[-0.026em] text-graphite sm:text-[27px]">
                  Консультация и снимок бесплатно
                </h3>
                <p className="mt-3 max-w-[30ch] text-[14.5px] leading-[1.64] text-graphite-soft">
                  Осмотр, прицельный снимок и письменный план с фиксированной ценой — за 30 минут.
                </p>

                <button
                  type="button"
                  onClick={onBookConsultation}
                  className="btn-enamel-primary group mt-6 inline-flex min-h-[46px] cursor-pointer items-center gap-2 whitespace-nowrap rounded-[12px] bg-teal-accent px-6 text-[14px] font-semibold text-white shadow-[var(--shadow-cta)] hover:bg-teal-hover"
                >
                  <span>Записаться</span>
                  <ArrowRight
                    className="h-4 w-4 stroke-[2] transition-transform duration-150 group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </button>
              </div>
            </aside>
          </ScrollReveal>
        </div>
      </div>
    </section>
  );
}
