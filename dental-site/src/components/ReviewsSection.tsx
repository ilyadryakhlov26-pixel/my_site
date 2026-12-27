import { Quote } from 'lucide-react';
import { PATIENT_REVIEWS } from '../data/clinicData';
import { ScrollReveal } from './ScrollReveal';

export function ReviewsSection() {
  const [featured, ...secondary] = PATIENT_REVIEWS;

  return (
    <section id="reviews" className="py-16 sm:py-20 lg:py-24">
      <div className="site-shell">
        <ScrollReveal className="grid grid-cols-1 items-end gap-5 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className="section-kicker">Отзывы пациентов</p>
            <h2 className="mt-2.5 text-[clamp(2rem,3.4vw,3rem)] font-semibold leading-[1.06] tracking-[-0.032em] text-graphite">
              Три отзыва с цифрами, сроками и суммами
            </h2>
          </div>
          <p className="max-w-[36ch] text-[15px] leading-[1.64] text-graphite-soft lg:col-span-5 lg:justify-self-end">
            Публикуем реальные истории: сколько времени занял приём и совпал ли чек с договором.
          </p>
        </ScrollReveal>

        {/* Open magazine pull-quote spread (no heavy box cards): flagship quote with teal line rail + two hairline stories */}
        <div className="mt-12 grid grid-cols-1 items-stretch gap-10 lg:mt-14 lg:grid-cols-12 lg:gap-14">
          {featured && (
            <ScrollReveal className="lg:col-span-7">
              <figure className="flex h-full flex-col justify-between border-l-2 border-teal-accent pl-6 sm:pl-9 lg:pr-6">
                <div>
                  <div className="flex items-start justify-between gap-4">
                    <p className="text-[13.5px] font-medium text-graphite-muted tabular-nums">
                      {featured.procedure}
                      <span aria-hidden="true" className="mx-2 text-mint-track">
                        ·
                      </span>
                      {featured.date}
                    </p>
                    <Quote
                      aria-hidden="true"
                      className="h-6 w-6 shrink-0 stroke-[1.35] text-teal-accent/65"
                    />
                  </div>

                  <blockquote className="mt-7 text-[clamp(1.2rem,1.9vw,1.45rem)] font-normal leading-[1.6] tracking-[-0.014em] text-graphite">
                    «{featured.text}»
                  </blockquote>
                </div>

                <figcaption className="mt-10 flex flex-wrap items-end justify-between gap-5 border-t border-mint-line pt-6">
                  <div>
                    <p className="text-[17px] font-semibold text-graphite">{featured.author}</p>
                    <p className="mt-1 text-[14px] text-graphite-soft">
                      Врач: {featured.doctorName}
                    </p>
                  </div>
                  <div className="text-left sm:text-right">
                    <p className="font-heading text-[28px] font-semibold leading-none tracking-[-0.03em] text-teal-accent tabular-nums">
                      72 000 ₽
                    </p>
                    <p className="mt-1.5 text-[12.5px] text-graphite-muted">
                      совпало с планом до рубля
                    </p>
                  </div>
                </figcaption>
              </figure>
            </ScrollReveal>
          )}

          <ScrollReveal delayMs={80} className="flex flex-col justify-between lg:col-span-5">
            <div className="flex h-full flex-col justify-between divide-y divide-line-light border-t border-line-light lg:border-t-0">
              {secondary.map((review) => (
                <figure key={review.id} className="flex flex-1 flex-col justify-between py-8 first:pt-7 last:pb-7">
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <p className="text-[13px] font-medium text-graphite-muted tabular-nums">
                        {review.procedure}
                        <span aria-hidden="true" className="mx-1.5 text-mint-track">
                          ·
                        </span>
                        {review.date}
                      </p>
                      <Quote
                        aria-hidden="true"
                        className="h-4.5 w-4.5 shrink-0 stroke-[1.4] text-teal-accent/55"
                      />
                    </div>

                    <blockquote className="mt-4 text-[15.5px] leading-[1.66] text-graphite">
                      «{review.text}»
                    </blockquote>
                  </div>

                  <figcaption className="mt-6 flex items-baseline justify-between gap-3">
                    <p className="text-[15px] font-semibold text-graphite">{review.author}</p>
                    <p className="text-right text-[13px] text-graphite-soft">
                      {review.doctorName}
                    </p>
                  </figcaption>
                </figure>
              ))}
            </div>
          </ScrollReveal>
        </div>
      </div>
    </section>
  );
}
