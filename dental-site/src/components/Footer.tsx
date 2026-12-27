import { useEffect, useState } from 'react';
import { Clock, ExternalLink, FileCheck2, Mail, MapPin, Phone, X } from 'lucide-react';
import { CLINIC_INFO } from '../data/clinicData';
import { ClinicLogo } from './ClinicLogo';
import { ClinicMap } from './ClinicMap';
import { ClinicWordmark } from './ClinicWordmark';

interface FooterProps {
  mapsQuotaExceeded: boolean;
}

const FOOTER_LINKS = [
  { href: '#services', label: 'Услуги и цены' },
  { href: '#works', label: 'До и после' },
  { href: '#installment', label: 'Рассрочка' },
  { href: '#doctors', label: 'Врачи' },
  { href: '#process', label: 'Этапы лечения' },
  { href: '#reviews', label: 'Отзывы' },
];

export function Footer({ mapsQuotaExceeded }: FooterProps) {
  const [licenseOpen, setLicenseOpen] = useState(false);

  useEffect(() => {
    if (!licenseOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setLicenseOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [licenseOpen]);

  const mapsSearchUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    CLINIC_INFO.fullAddress
  )}`;

  return (
    <>
      <footer id="contacts" className="relative z-10 bg-[#eef6f4] pb-12 pt-16 lg:pt-20">
        <div className="site-shell">
          <div className="grid grid-cols-1 gap-12 pb-14 lg:grid-cols-12 lg:gap-12">
            <div className="flex flex-col justify-between lg:col-span-5">
              <div>
                <a
                  href="#top"
                  className="group inline-flex items-center gap-3 rounded-[10px] py-0.5 pr-1"
                >
                  <ClinicLogo
                    size={42}
                    className="h-10 w-10 drop-shadow-[0_4px_10px_rgba(5,68,63,0.2)] transition-transform duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04] sm:h-[42px] sm:w-[42px]"
                  />
                  <span
                    aria-hidden="true"
                    className="h-7 w-px shrink-0 bg-gradient-to-b from-transparent via-mint-track/90 to-transparent"
                  />
                  <ClinicWordmark brand={CLINIC_INFO.brand} size="footer" />
                </a>
                <p className="mt-2.5 text-[14px] text-graphite-muted">
                  Стоматологическая клиника · {CLINIC_INFO.city}
                </p>

                <address className="mt-8 space-y-4 not-italic text-[15px] text-graphite">
                  <div className="flex items-start gap-3">
                    <MapPin
                      className="mt-0.5 h-5 w-5 shrink-0 stroke-[1.7] text-teal-accent"
                      aria-hidden="true"
                    />
                    <div>
                      <p className="font-semibold text-graphite">{CLINIC_INFO.fullAddress}</p>
                      <p className="mt-1 text-[13.5px] text-graphite-soft">{CLINIC_INFO.metro}</p>
                      <p className="mt-0.5 text-[13.5px] text-graphite-muted">
                        {CLINIC_INFO.parking}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <Clock
                      className="h-5 w-5 shrink-0 stroke-[1.7] text-teal-accent"
                      aria-hidden="true"
                    />
                    <span className="text-graphite">{CLINIC_INFO.hours}</span>
                  </div>

                  <div className="flex items-center gap-3">
                    <Phone
                      className="h-5 w-5 shrink-0 stroke-[1.7] text-teal-accent"
                      aria-hidden="true"
                    />
                    <a
                      href={CLINIC_INFO.phoneHref}
                      className="font-semibold text-graphite tabular-nums transition-colors hover:text-teal-accent"
                    >
                      {CLINIC_INFO.phoneDisplay}
                    </a>
                  </div>

                  <div className="flex items-center gap-3">
                    <Mail
                      className="h-5 w-5 shrink-0 stroke-[1.7] text-teal-accent"
                      aria-hidden="true"
                    />
                    <a
                      href={`mailto:${CLINIC_INFO.email}`}
                      className="text-graphite transition-colors hover:text-teal-accent"
                    >
                      {CLINIC_INFO.email}
                    </a>
                  </div>
                </address>

                <div className="mt-7">
                  <a
                    href={mapsSearchUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-enamel-light inline-flex min-h-[44px] items-center gap-1.5 whitespace-nowrap rounded-[12px] border border-mint-line bg-mint-subtle px-4.5 text-[14px] font-semibold text-graphite hover:border-teal-accent hover:text-teal-accent"
                  >
                    <span>Открыть маршрут на карте</span>
                    <ExternalLink className="h-3.5 w-3.5 stroke-[1.85]" aria-hidden="true" />
                  </a>
                </div>
              </div>

              <nav
                aria-label="Навигация в подвале"
                className="mt-9 flex flex-wrap gap-x-5 gap-y-2.5 border-t border-line-light pt-6 text-[13.5px] font-medium text-graphite-soft"
              >
                {FOOTER_LINKS.map((link) => (
                  <a
                    key={link.href}
                    href={link.href}
                    className="nav-link-line whitespace-nowrap transition-colors hover:text-teal-accent"
                  >
                    {link.label}
                  </a>
                ))}
              </nav>
            </div>

            <div className="lg:col-span-7">
              <ClinicMap quotaExceeded={mapsQuotaExceeded} />
              <p className="mt-2.5 text-[13px] leading-relaxed text-graphite-muted">
                Нажмите на метку клиники, чтобы открыть время работы и маршрут. Карта использует
                сервис{' '}
                <a
                  href="https://maps.google.com/help/terms_maps/?utm_campaign=gmp_mcp_codeassist_v1_aistudio"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline underline-offset-2 hover:text-graphite"
                >
                  Google Карты
                </a>{' '}
                (
                <a
                  href="https://policies.google.com/privacy?utm_campaign=gmp_mcp_codeassist_v1_aistudio"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline underline-offset-2 hover:text-graphite"
                >
                  политика конфиденциальности
                </a>
                ).
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-4 border-t border-line-light pt-7 text-[13px] leading-relaxed text-graphite-muted lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
              <span className="tabular-nums">
                {CLINIC_INFO.legalName} · Лицензия {CLINIC_INFO.licenseNumber} от{' '}
                {CLINIC_INFO.licenseDate}
              </span>
              <button
                type="button"
                onClick={() => setLicenseOpen(true)}
                className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap font-semibold text-teal-accent decoration-teal-accent/40 underline underline-offset-4 transition-colors hover:text-teal-hover hover:decoration-teal-hover"
              >
                <FileCheck2 className="h-3.5 w-3.5 stroke-[1.85]" aria-hidden="true" />
                <span>Реквизиты и лицензия</span>
              </button>
            </div>

            <p className="shrink-0 whitespace-nowrap font-medium text-graphite-soft">
              © 2026 {CLINIC_INFO.brand} · {CLINIC_INFO.city}
            </p>
          </div>

          <p className="mt-4 text-[13px] leading-relaxed text-graphite-muted">
            Имеются противопоказания. Необходима консультация специалиста. Указанные цены носят
            ознакомительный характер; точная стоимость лечения фиксируется в плане и договоре после
            очного осмотра.
          </p>
        </div>
      </footer>

      {licenseOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="license-modal-title"
          onClick={() => setLicenseOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-graphite/60 p-5"
        >
          <div
            onClick={(event) => event.stopPropagation()}
            className="w-full max-w-[540px] rounded-[16px] border border-mint-line bg-white p-7 shadow-[var(--shadow-card)] sm:p-8"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="section-kicker">Официальные сведения</p>
                <h3
                  id="license-modal-title"
                  className="mt-1.5 text-[22px] font-semibold tracking-[-0.02em] text-graphite"
                >
                  Лицензия и реквизиты клиники
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setLicenseOpen(false)}
                aria-label="Закрыть окно с лицензией"
                className="inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-[12px] border border-line-light text-graphite-soft transition-colors hover:bg-mint-subtle hover:text-graphite"
              >
                <X className="h-4 w-4 stroke-[1.8]" aria-hidden="true" />
              </button>
            </div>

            <dl className="mt-6 divide-y divide-line-light border-y border-line-light text-[14px]">
              <div className="grid grid-cols-1 gap-1 py-3 sm:grid-cols-3 sm:gap-4">
                <dt className="text-graphite-muted">Организация</dt>
                <dd className="font-medium text-graphite sm:col-span-2">{CLINIC_INFO.legalName}</dd>
              </div>
              <div className="grid grid-cols-1 gap-1 py-3 sm:grid-cols-3 sm:gap-4">
                <dt className="text-graphite-muted">ОГРН / ИНН</dt>
                <dd className="font-medium text-graphite tabular-nums sm:col-span-2">
                  {CLINIC_INFO.ogrn} / {CLINIC_INFO.inn}
                </dd>
              </div>
              <div className="grid grid-cols-1 gap-1 py-3 sm:grid-cols-3 sm:gap-4">
                <dt className="text-graphite-muted">Номер лицензии</dt>
                <dd className="font-medium text-graphite tabular-nums sm:col-span-2">
                  {CLINIC_INFO.licenseNumber} от {CLINIC_INFO.licenseDate} (бессрочная)
                </dd>
              </div>
              <div className="grid grid-cols-1 gap-1 py-3 sm:grid-cols-3 sm:gap-4">
                <dt className="text-graphite-muted">Выдана</dt>
                <dd className="text-graphite sm:col-span-2">{CLINIC_INFO.licenseIssuer}</dd>
              </div>
              <div className="grid grid-cols-1 gap-1 py-3 sm:grid-cols-3 sm:gap-4">
                <dt className="text-graphite-muted">Адрес</dt>
                <dd className="text-graphite sm:col-span-2">{CLINIC_INFO.fullAddress}</dd>
              </div>
              <div className="grid grid-cols-1 gap-1 py-3 sm:grid-cols-3 sm:gap-4">
                <dt className="text-graphite-muted">Виды деятельности</dt>
                <dd className="leading-relaxed text-graphite-soft sm:col-span-2">
                  {CLINIC_INFO.licenseScope}
                </dd>
              </div>
            </dl>

            <div className="mt-6 flex justify-end">
              <button
                type="button"
                onClick={() => setLicenseOpen(false)}
                className="btn-enamel-primary inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-[12px] bg-teal-accent px-6 text-[14px] font-semibold text-white shadow-[var(--shadow-cta)] hover:bg-teal-hover"
              >
                Закрыть
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
