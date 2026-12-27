import { ArrowRight, Clock3 } from 'lucide-react';
import { CLINIC_INFO, HERO_GUARANTEES, HERO_IMAGE } from '../data/clinicData';
import { ClinicImage } from './ClinicImage';

interface HeroProps {
  onBookClick: () => void;
}

export function Hero({ onBookClick }: HeroProps) {
  return (
    <section id="top" className="relative bg-transparent">
      <div className="site-shell">
        <div className="grid items-center gap-8 border-b border-line-light/85 py-9 sm:py-12 lg:min-h-[590px] lg:grid-cols-[1fr_0.92fr] lg:gap-14 lg:py-16">
          <div className="max-w-[620px]">
            <p className="hero-enter text-[12px] font-semibold uppercase tracking-[0.12em] text-teal-accent">
              {CLINIC_INFO.city} <span className="mx-1.5 text-mint-track">·</span> Бережная стоматология
            </p>
            <h1 className="hero-enter hero-enter-delay-1 mt-4 max-w-[16ch] text-[clamp(2.15rem,4.2vw,4rem)] font-semibold leading-[1.06] tracking-[-0.035em] text-graphite">
              Лечим зубы без боли и сюрпризов в чеке
            </h1>
            <p className="hero-enter hero-enter-delay-2 mt-5 max-w-[48ch] text-[16px] leading-[1.7] text-graphite-soft sm:text-[17px]">
              До начала лечения составляем план и фиксируем цену в договоре. Мягкая анестезия и спокойное объяснение каждого шага.
            </p>
            <div className="hero-enter hero-enter-delay-3 mt-7 flex flex-wrap items-center gap-x-5 gap-y-3">
              <button
                type="button"
                onClick={onBookClick}
                className="btn-enamel-primary inline-flex min-h-[50px] cursor-pointer items-center justify-center gap-2 rounded-[12px] bg-teal-accent px-6 text-[14.5px] font-semibold text-white shadow-[var(--shadow-cta)] hover:bg-teal-hover"
              >
                Бесплатная консультация
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
              <a href="#services" className="inline-flex min-h-[44px] items-center rounded-[10px] px-2 text-[14px] font-semibold text-teal-accent underline decoration-teal-accent/35 underline-offset-4 hover:text-teal-hover">
                Услуги и цены
              </a>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-[620px] lg:max-w-none">
            <div className="hero-photo-enter aspect-[4/3] overflow-hidden rounded-[16px] border border-mint-line bg-mint-subtle">
              <ClinicImage
                src={HERO_IMAGE.src}
                alt={HERO_IMAGE.alt}
                className="h-full w-full object-cover object-center"
              />
              <div className="absolute inset-x-3 bottom-3 flex items-center gap-3 rounded-[14px] border border-mint-line bg-white px-3.5 py-3 shadow-[0_8px_24px_rgba(17,26,29,0.12)] sm:inset-x-auto sm:left-4 sm:bottom-4 sm:min-w-[310px] sm:px-4">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[11px] bg-mint-bg text-teal-accent">
                  <Clock3 className="h-[18px] w-[18px] stroke-[1.8]" aria-hidden="true" />
                </span>
                <span className="min-w-0 flex-1 leading-[1.3]">
                  <span className="block text-[13.5px] font-semibold text-graphite">Первый визит · 30 мин</span>
                  <span className="mt-0.5 block text-[12.5px] text-graphite-muted">Осмотр, снимок и план</span>
                </span>
                <span className="shrink-0 border-l border-line-light pl-3 font-heading text-[18px] font-semibold leading-none text-teal-accent tabular-nums">0 ₽</span>
              </div>
            </div>
            <div className="pointer-events-none absolute -bottom-3 left-5 right-5 h-5 rounded-full bg-teal-deep/10 blur-xl" aria-hidden="true" />
          </div>
        </div>

        <div className="grid grid-cols-1 divide-y divide-line-light/85 py-5 sm:grid-cols-3 sm:divide-x sm:divide-y-0 lg:py-7">
          {HERO_GUARANTEES.map((item) => (
            <div key={item.value} className="flex items-start gap-3 py-4 first:pt-1 last:pb-1 sm:px-5 sm:py-1 sm:first:pl-0 sm:last:pr-0">
              <span className="shrink-0 font-heading text-[24px] font-semibold leading-none tracking-[-0.03em] text-teal-accent tabular-nums sm:text-[27px]">{item.value}</span>
              <p className="max-w-[38ch] text-[13px] leading-[1.5] text-graphite-soft">{item.label}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
