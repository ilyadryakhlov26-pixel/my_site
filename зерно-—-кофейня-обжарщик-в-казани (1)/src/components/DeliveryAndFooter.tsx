import React from 'react';
import { MapPin, Clock, Instagram } from 'lucide-react';
import { CAFE_INFO } from '../data/coffeeData';
import { BrandLogo } from './BrandLogo';
import { ScatteredBeans } from './ScatteredBeans';
import {
  EdgeArtwork,
  ScrollReveal,
  SectionRails,
} from './EditorialAccents';

const FOOTER_LINKS = [
  { href: '#varieties', label: 'Каталог сортов' },
  { href: '#how-to-choose', label: 'Как выбрать' },
  { href: '#about', label: 'О ростерии' },
  { href: '#cafe-menu', label: 'Меню кофейни' },
  { href: '#delivery', label: 'Доставка' },
];

export const DeliveryAndFooter: React.FC = () => {
  return (
    <>
      {/* Delivery Section — full-bleed architectural sand-kraft band */}
      <section
        id="delivery"
        className="relative overflow-hidden scroll-mt-16 w-full kraft-sand-surface border-t border-[#D6C6AE]"
      >
        <EdgeArtwork variant="delivery" tone="light" />
        <ScatteredBeans variant="delivery" tone="light" />
        <SectionRails
          sectionNumber="05"
          leftLabel="Доставка"
          tone="light"
        />
        <div className="relative z-10 w-full xl:px-11">
          <div className="grid grid-cols-1 lg:grid-cols-12 lg:divide-x divide-[#D6C6AE]">
            <ScrollReveal className="lg:col-span-4 px-5 sm:px-8 lg:px-10 xl:px-12 2xl:px-16 pt-12 pb-8 lg:py-16">
              <p className="text-xs sm:text-sm font-medium text-[#A14424]">
                Доставка и самовывоз
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#261710] leading-[1.08] tracking-tight mt-1.5 text-balance">
                Привезём свежее зерно в день заказа
              </h2>
            </ScrollReveal>

            <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 sm:divide-x divide-[#D6C6AE] border-t lg:border-t-0 border-[#D6C6AE]">
              <div className="px-5 sm:px-8 lg:px-10 xl:px-12 py-8 lg:py-16">
                <div className="text-xs font-semibold text-[#A14424]">
                  Казань · курьером до двери
                </div>
                <h3 className="font-display text-2xl sm:text-[1.75rem] font-bold text-[#261710] mt-1">
                  По городу за 2 часа
                </h3>
                <p className="text-sm text-[#593E30] mt-2 leading-relaxed max-w-md">
                  Доставляем ежедневно с{' '}
                  <span className="tabular-nums">09:00</span> до{' '}
                  <span className="tabular-nums">21:00</span>. При заказе от{' '}
                  <span className="tabular-nums font-semibold text-[#261710]">
                    1 500 ₽
                  </span>{' '}
                  — бесплатно, до порога{' '}
                  <span className="tabular-nums">200 ₽</span>.
                </p>
                <p className="text-xs text-[#7C6050] mt-3">
                  Бесплатный самовывоз из кофейни на {CAFE_INFO.address}
                </p>
              </div>

              <div className="px-5 sm:px-8 lg:px-10 xl:px-12 py-8 lg:py-16 border-t sm:border-t-0 border-[#D6C6AE]">
                <div className="text-xs font-semibold text-[#5C6B3C]">
                  Вся Россия · ПВЗ или курьер
                </div>
                <h3 className="font-display text-2xl sm:text-[1.75rem] font-bold text-[#261710] mt-1">
                  СДЭКом за 2–5 дней
                </h3>
                <p className="text-sm text-[#593E30] mt-2 leading-relaxed max-w-md">
                  Отправляем в день ближайшей обжарки в пункт выдачи или до
                  двери. При заказе от{' '}
                  <span className="font-semibold text-[#261710]">
                    3 пачек (750 г)
                  </span>{' '}
                  доставка СДЭК за наш счёт.
                </p>
                <p className="text-xs text-[#7C6050] mt-3">
                  Упаковываем в плотный крафт-короб, чтобы пачки приехали целыми
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Dark-chocolate grounded footer bookending the hero with flush-to-edge Kazan map */}
      <footer
        id="contacts"
        className="relative overflow-hidden scroll-mt-16 w-full border-t-2 border-[#C05633] kraft-dark-surface text-[#FBF7EE]"
      >
        <SectionRails
          sectionNumber="06"
          leftLabel="Контакты"
          tone="dark"
          hideRight
        />
        <div className="relative z-10 w-full xl:pl-11">
          <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
            {/* Brand + Contacts */}
            <div className="lg:col-span-4 px-5 sm:px-8 lg:pl-10 xl:pl-12 2xl:pl-16 lg:pr-8 pt-12 pb-10 lg:py-16 flex flex-col justify-between">
              <div>
                <a
                  href="#top"
                  className="inline-flex items-center gap-2.5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C05633]"
                >
                  <span className="font-display text-3xl font-bold tracking-tight text-[#FBF7EE] inline-flex items-baseline">
                    <span>Зер</span>
                    <span className="italic text-[#C05633] font-semibold">
                      но
                    </span>
                    <span
                      className="text-[#C05633] text-lg leading-none ml-0.5"
                      aria-hidden="true"
                    >
                      °
                    </span>
                  </span>
                  <BrandLogo tone="light" className="w-9 h-9 shrink-0" />
                </a>
                <p className="text-sm text-[#D6C6AE] mt-2">
                  Кофейня и обжарочный цех в центре Казани
                </p>

                <dl className="mt-6 space-y-4 text-sm">
                  <div className="flex items-start gap-3">
                    <MapPin
                      className="w-4 h-4 text-[#C05633] mt-0.5 shrink-0"
                      aria-hidden="true"
                    />
                    <div>
                      <dt className="font-semibold text-[#FBF7EE]">
                        {CAFE_INFO.city}, {CAFE_INFO.address}
                      </dt>
                      <dd className="text-xs text-[#CBB89D] mt-0.5">
                        {CAFE_INFO.district}
                      </dd>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <Clock
                      className="w-4 h-4 text-[#C05633] mt-0.5 shrink-0"
                      aria-hidden="true"
                    />
                    <div>
                      <dt className="font-semibold text-[#FBF7EE]">
                        {CAFE_INFO.hoursDaily}
                      </dt>
                      <dd className="text-xs text-[#CBB89D] mt-0.5">
                        Самовывоз зерна и кофейня у стойки
                      </dd>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <Instagram
                      className="w-4 h-4 text-[#C05633] mt-0.5 shrink-0"
                      aria-hidden="true"
                    />
                    <div>
                      <dt className="font-semibold text-[#FBF7EE]">
                        <a
                          href={CAFE_INFO.instagramUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="hover:text-[#E3B59B] underline underline-offset-4 transition-colors"
                        >
                          {CAFE_INFO.instagramHandle}
                        </a>
                      </dt>
                      <dd className="text-xs text-[#CBB89D] mt-0.5">
                        Анонсы обжарок и фото с каппингов
                      </dd>
                    </div>
                  </div>
                </dl>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <a
                  href={CAFE_INFO.twoGisUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-[#C05633] text-[#FBF7EE] text-sm font-semibold hover:bg-[#A14424] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FBF7EE]"
                >
                  <MapPin className="w-4 h-4" aria-hidden="true" />
                  <span>Маршрут в 2ГИС</span>
                </a>
                <a
                  href={`tel:${CAFE_INFO.phone.replace(/[^+\d]/g, '')}`}
                  className="px-5 py-3 rounded-full border border-[#5B4031] text-sm font-medium text-[#F6EFE2] hover:bg-[#362117] transition-colors tabular-nums whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C05633]"
                >
                  {CAFE_INFO.phone}
                </a>
              </div>
            </div>

            {/* Site navigation links */}
            <nav
              aria-label="Разделы сайта"
              className="lg:col-span-2 px-5 sm:px-8 lg:px-7 pb-10 lg:py-16 lg:border-l lg:border-[#3E281C] flex flex-col justify-start"
            >
              <div className="text-xs font-semibold text-[#CBB89D] mb-4">
                Разделы
              </div>
              <ul className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-1 gap-y-2.5 gap-x-4 text-sm text-[#EADEC9]">
                {FOOTER_LINKS.map((link) => (
                  <li key={link.href}>
                    <a
                      href={link.href}
                      className="hover:text-[#FBF7EE] underline-offset-4 hover:underline transition-colors whitespace-nowrap"
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>

            {/* Full-bleed Craft Map of Kazan center flush to the right viewport edge */}
            <div className="lg:col-span-6 lg:border-l lg:border-[#4B3327]">
              <a
                href={CAFE_INFO.twoGisUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Открыть карту проезда к кофейне Зерно на ул. Профсоюзная, 18 в 2ГИС"
                className="group block relative w-full h-full min-h-[280px] sm:min-h-[340px] lg:min-h-[420px] overflow-hidden border-t lg:border-t-0 border-[#4B3327] bg-[#F3EAD9] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#C05633]"
              >
                <svg
                  viewBox="0 0 640 320"
                  preserveAspectRatio="xMidYMid slice"
                  className="absolute inset-0 w-full h-full block"
                  role="img"
                  aria-label="Схема проезда к кофейне Зерно в центре Казани: ул. Профсоюзная, 18"
                >
                  <rect x="-160" y="-80" width="960" height="480" fill="#F3EAD9" />

                  <g fill="#E9DCC6" stroke="#D9C8AE" strokeWidth="1">
                    <rect x="-110" y="30" width="120" height="80" rx="4" />
                    <rect x="40" y="30" width="120" height="80" rx="4" />
                    <rect x="190" y="30" width="140" height="80" rx="4" />
                    <rect x="360" y="30" width="120" height="80" rx="4" />
                    <rect x="510" y="30" width="115" height="80" rx="4" />
                    <rect x="655" y="30" width="115" height="80" rx="4" />
                    <rect x="-110" y="140" width="120" height="75" rx="4" />
                    <rect x="40" y="140" width="120" height="75" rx="4" />
                    <rect x="190" y="140" width="140" height="75" rx="4" />
                    <rect x="360" y="140" width="120" height="75" rx="4" />
                    <rect x="510" y="140" width="115" height="75" rx="4" />
                    <rect x="655" y="140" width="115" height="75" rx="4" />
                    <rect x="40" y="242" width="120" height="62" rx="4" />
                    <rect x="190" y="242" width="140" height="62" rx="4" />
                    <rect x="360" y="242" width="120" height="62" rx="4" />
                    <rect x="510" y="242" width="115" height="62" rx="4" />
                  </g>

                  <path
                    d="M 15 -40 L 30 360"
                    stroke="#C6D1C5"
                    strokeWidth="12"
                    fill="none"
                  />

                  <g stroke="#FAF5EA" strokeWidth="14" strokeLinecap="round">
                    <line x1="-140" y1="125" x2="780" y2="125" />
                    <line x1="-140" y1="228" x2="780" y2="228" />
                    <line x1="175" y1="-40" x2="175" y2="360" />
                    <line x1="345" y1="-40" x2="345" y2="360" />
                    <line x1="495" y1="-40" x2="495" y2="360" />
                    <line x1="640" y1="-40" x2="640" y2="360" />
                  </g>

                  <text
                    x="220"
                    y="129"
                    fill="#6E5242"
                    fontSize="11"
                    fontFamily="Manrope, sans-serif"
                    fontWeight="600"
                  >
                    ул. Профсоюзная
                  </text>
                  <text
                    x="220"
                    y="232"
                    fill="#7C6050"
                    fontSize="10.5"
                    fontFamily="Manrope, sans-serif"
                  >
                    ул. Баумана
                  </text>
                  <text
                    x="355"
                    y="80"
                    fill="#7C6050"
                    fontSize="10"
                    fontFamily="Manrope, sans-serif"
                    transform="rotate(-90 355 80)"
                  >
                    ул. Чернышевского
                  </text>

                  <g transform="translate(86, 178)">
                    <circle
                      cx="0"
                      cy="0"
                      r="11"
                      fill="#5C6B3C"
                      stroke="#FBF7EE"
                      strokeWidth="2"
                    />
                    <text
                      x="0"
                      y="3.5"
                      textAnchor="middle"
                      fill="#FBF7EE"
                      fontSize="10"
                      fontWeight="700"
                      fontFamily="Manrope, sans-serif"
                    >
                      М
                    </text>
                    <text
                      x="16"
                      y="4"
                      fill="#593E30"
                      fontSize="10.5"
                      fontFamily="Manrope, sans-serif"
                      fontWeight="500"
                    >
                      Кремлёвская (4 мин)
                    </text>
                  </g>

                  <g transform="translate(305, 118)">
                    <circle
                      cx="0"
                      cy="0"
                      r="22"
                      fill="#C05633"
                      fillOpacity="0.16"
                    />
                    <path
                      d="M0 -28 C -10 -28, -17 -20, -17 -11 C -17 -1, 0 11, 0 11 C 0 11, 17 -1, 17 -11 C 17 -20, 10 -28, 0 -28 Z"
                      fill="#C05633"
                      stroke="#FBF7EE"
                      strokeWidth="2"
                    />
                    <circle cx="0" cy="-12" r="4.5" fill="#FBF7EE" />
                    <rect
                      x="22"
                      y="-24"
                      width="142"
                      height="30"
                      rx="4"
                      fill="#261710"
                    />
                    <text
                      x="32"
                      y="-6"
                      fill="#FBF7EE"
                      fontSize="11.5"
                      fontWeight="600"
                      fontFamily="Manrope, sans-serif"
                    >
                      Зерно · Профсоюзная, 18
                    </text>
                  </g>
                </svg>

                <span className="absolute bottom-5 right-5 sm:right-7 px-4.5 py-2.5 rounded-full bg-[#261710]/94 text-[#FBF7EE] text-xs font-semibold group-hover:bg-[#C05633] transition-colors">
                  Открыть карту в 2ГИС →
                </span>
              </a>
            </div>
          </div>

          <div className="border-t border-[#3E281C] px-5 sm:px-8 lg:px-10 xl:px-12 2xl:px-16 py-5 flex flex-wrap items-center justify-between gap-4 text-xs text-[#CBB89D]">
            <span>
              © {new Date().getFullYear()} Кофейня-обжарщик «Зерно», Казань
            </span>
            <span>Свежее зерно собственной обжарки раз в 7 дней</span>
          </div>
        </div>
      </footer>
    </>
  );
};
