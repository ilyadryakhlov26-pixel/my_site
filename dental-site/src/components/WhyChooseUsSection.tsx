import { Gem, Heart, ShieldCheck, Smile, Wallet } from 'lucide-react';
import { WHY_CHOOSE_US, type BenefitIconKey } from '../data/clinicData';
import { ScrollReveal } from './ScrollReveal';

function BenefitIcon({ icon }: { icon: BenefitIconKey }) {
  const iconClass = 'h-5 w-5 stroke-[1.5] text-teal-highlight-on-dark/90';
  switch (icon) {
    case 'gem':
      return <Gem className={iconClass} aria-hidden="true" />;
    case 'shield':
      return <ShieldCheck className={iconClass} aria-hidden="true" />;
    case 'heart':
      return <Heart className={iconClass} aria-hidden="true" />;
    case 'smile':
      return <Smile className={iconClass} aria-hidden="true" />;
    case 'wallet':
      return <Wallet className={iconClass} aria-hidden="true" />;
  }
}

export function WhyChooseUsSection() {
  const [featured, ...rest] = WHY_CHOOSE_US;

  return (
    <section
      id="benefits"
      className="relative bg-teal-deep py-16 text-white sm:py-20 lg:py-24"
    >
      <div className="site-shell">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-14">
          {/* Left column: open editorial anchor sitting directly on the seamless dark teal band */}
          <ScrollReveal className="flex flex-col justify-between lg:col-span-5 lg:pr-6">
            <div>
              <p className="inline-flex items-center gap-3 text-[13px] font-semibold tracking-[0.015em] text-teal-highlight-on-dark">
                <span aria-hidden="true" className="block h-px w-7 bg-teal-highlight-on-dark/70" />
                <span>Как мы работаем</span>
              </p>

              <h2 className="mt-3 max-w-[16ch] text-[clamp(1.9rem,3.1vw,2.75rem)] font-semibold leading-[1.08] tracking-[-0.03em] text-white">
                Пять правил, которые держим в каждом визите
              </h2>

              {featured && (
                <div className="mt-10 border-t border-white/15 pt-8">
                  <p className="font-heading text-[clamp(2.8rem,4.8vw,4.1rem)] font-semibold leading-none tracking-[-0.038em] text-white tabular-nums">
                    2 400+
                  </p>
                  <p className="mt-2 text-[14px] font-medium text-teal-highlight-on-dark">
                    установленных имплантов с 2018 года
                  </p>
                  <h3 className="mt-5 text-[21px] font-semibold leading-[1.22] tracking-[-0.02em] text-white">
                    {featured.title}
                  </h3>
                  <p className="mt-2.5 max-w-[40ch] text-[15px] leading-[1.66] text-teal-ink-on-dark">
                    {featured.description}
                  </p>
                </div>
              )}
            </div>

            <div className="mt-9 flex flex-wrap items-center gap-x-10 gap-y-4 border-t border-white/15 pt-6 text-[13.5px] text-teal-ink-on-dark">
              <div className="flex items-baseline gap-2.5">
                <span className="font-heading text-[22px] font-semibold leading-none text-white tabular-nums">
                  2018
                </span>
                <span>год открытия</span>
              </div>
              <div className="flex items-baseline gap-2.5">
                <span className="font-heading text-[22px] font-semibold leading-none text-white tabular-nums">
                  4 врача
                </span>
                <span>постоянный состав</span>
              </div>
            </div>
          </ScrollReveal>

          {/* Right column: open unboxed 2x2 hairline rule grid directly on the teal canvas */}
          <ScrollReveal delayMs={80} className="lg:col-span-7 lg:border-l lg:border-white/15 lg:pl-12">
            <ul className="grid h-full grid-cols-1 divide-y divide-white/15 sm:grid-cols-2 sm:divide-y-0">
              {rest.map((item, idx) => (
                <li
                  key={item.id}
                  className={`flex flex-col justify-between py-7 first:pt-0 last:pb-0 sm:py-8 ${
                    idx < 2 ? 'sm:border-b sm:border-white/15 sm:pb-9' : 'sm:pt-9'
                  } ${idx % 2 === 0 ? 'sm:border-r sm:border-white/15 sm:pr-8' : 'sm:pl-8'}`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-4">
                      <span className="font-heading text-[28px] font-semibold leading-none tracking-[-0.03em] text-teal-highlight-on-dark tabular-nums sm:text-[32px]">
                        {item.metric}
                      </span>
                      <BenefitIcon icon={item.icon} />
                    </div>

                    <h3 className="mt-5 text-[19px] font-semibold leading-[1.24] tracking-[-0.016em] text-white">
                      {item.title}
                    </h3>
                    <p className="mt-2.5 text-[14.5px] leading-[1.64] text-teal-ink-on-dark">
                      {item.description}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </ScrollReveal>
        </div>
      </div>
    </section>
  );
}
