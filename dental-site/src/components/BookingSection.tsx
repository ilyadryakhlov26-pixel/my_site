import { useEffect, useState, type ChangeEvent, type FormEvent, type RefObject } from 'react';
import { AlertCircle, CheckCircle2, Clock, Phone, X } from 'lucide-react';
import { CLINIC_INFO } from '../data/clinicData';
import { ScrollReveal } from './ScrollReveal';

export interface BookingContextNote {
  label: string;
  value: string;
}

interface BookingSectionProps {
  contextNote: BookingContextNote | null;
  onClearContext: () => void;
  nameInputRef: RefObject<HTMLInputElement | null>;
}

interface SavedConsultation {
  reference: string;
  name: string;
  phone: string;
  preferredTime: string;
  note?: string;
  createdAt: string;
}

const TIME_SLOTS = [
  'Ближайшее время',
  '09:00–13:00',
  '13:00–17:00',
  '17:00–21:00',
] as const;

const STORAGE_KEY = 'belaya_liniya_consultations';

function extractPhoneDigits(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (!digits) return '';
  if (digits.startsWith('8')) return `7${digits.slice(1, 11)}`;
  if (digits.startsWith('7')) return digits.slice(0, 11);
  return `7${digits.slice(0, 10)}`;
}

function formatRussianPhone(raw: string): string {
  const digits = extractPhoneDigits(raw);
  if (!digits) return '';
  const body = digits.slice(1);
  let result = '+7';
  if (body.length > 0) result += ` (${body.slice(0, 3)}`;
  if (body.length >= 3) result += ')';
  if (body.length > 3) result += ` ${body.slice(3, 6)}`;
  if (body.length > 6) result += `-${body.slice(6, 8)}`;
  if (body.length > 8) result += `-${body.slice(8, 10)}`;
  return result;
}

function generateReference(): string {
  const num = Math.floor(1000 + Math.random() * 9000);
  return `БЛ-${num}`;
}

export function BookingSection({
  contextNote,
  onClearContext,
  nameInputRef,
}: BookingSectionProps) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [preferredTime, setPreferredTime] = useState<string>(TIME_SLOTS[0]);
  const [errors, setErrors] = useState<{ name?: string; phone?: string }>({});
  const [submitted, setSubmitted] = useState<SavedConsultation | null>(null);

  useEffect(() => {
    if (contextNote) {
      setSubmitted(null);
    }
  }, [contextNote]);

  const handlePhoneChange = (event: ChangeEvent<HTMLInputElement>) => {
    const formatted = formatRussianPhone(event.target.value);
    setPhone(formatted);
    if (errors.phone) {
      setErrors((prev) => ({ ...prev, phone: undefined }));
    }
  };

  const handleNameChange = (event: ChangeEvent<HTMLInputElement>) => {
    setName(event.target.value);
    if (errors.name) {
      setErrors((prev) => ({ ...prev, name: undefined }));
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const trimmedName = name.trim();
    const digits = extractPhoneDigits(phone);
    const nextErrors: { name?: string; phone?: string } = {};

    if (trimmedName.length < 2) {
      nextErrors.name = 'Введите имя (минимум 2 буквы), чтобы мы знали, как к вам обратиться.';
    }

    if (digits.length < 11) {
      nextErrors.phone = 'Укажите полный номер телефона в формате +7 (900) 000-00-00.';
    }

    if (nextErrors.name || nextErrors.phone) {
      setErrors(nextErrors);
      return;
    }

    const record: SavedConsultation = {
      reference: generateReference(),
      name: trimmedName,
      phone: formatRussianPhone(digits),
      preferredTime,
      note: contextNote ? `${contextNote.label}: ${contextNote.value}` : undefined,
      createdAt: new Date().toISOString(),
    };

    try {
      const existingRaw = window.localStorage.getItem(STORAGE_KEY);
      const existing = existingRaw ? (JSON.parse(existingRaw) as SavedConsultation[]) : [];
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify([record, ...existing.slice(0, 19)]));
    } catch {
      // Ignore storage quota / privacy mode errors cleanly
    }

    setSubmitted(record);
    setErrors({});
  };

  const handleReset = () => {
    setSubmitted(null);
    setName('');
    setPhone('');
    setPreferredTime(TIME_SLOTS[0]);
    onClearContext();
  };

  return (
    <section id="booking" className="bg-teal-deep py-16 text-white sm:py-20 lg:py-24">
      <div className="site-shell">
        <ScrollReveal>
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-14">
            {/* Deep botanical-teal reassurance & direct contact flowing openly on the closing band */}
            <div className="flex flex-col justify-between lg:col-span-5">
              <div>
                <p className="text-[12px] font-semibold uppercase tracking-[0.14em] text-teal-highlight-on-dark">
                  Бесплатная консультация
                </p>
                <h2 className="mt-4 text-[clamp(1.85rem,3vw,2.55rem)] font-semibold leading-[1.08] tracking-[-0.03em] text-white">
                  Запишитесь на бесплатный осмотр и снимок
                </h2>
                <p className="mt-5 text-[15.5px] leading-[1.66] text-teal-ink-on-dark">
                  Осмотр, прицельный снимок и понятный план лечения с фиксированной ценой — бесплатно
                  и без обязательств начинать лечение в тот же день.
                </p>

                <ul className="mt-9 space-y-3.5 border-t border-white/15 pt-7 text-[14.5px] leading-[1.58] text-teal-ink-on-dark">
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2
                      className="mt-0.5 h-4 w-4 shrink-0 stroke-[1.9] text-teal-highlight-on-dark"
                      aria-hidden="true"
                    />
                    <span>Перезвоним за 15 минут в выбранное вами окно</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2
                      className="mt-0.5 h-4 w-4 shrink-0 stroke-[1.9] text-teal-highlight-on-dark"
                      aria-hidden="true"
                    />
                    <span>Заранее назовём стоимость и подберём комфортного врача</span>
                  </li>
                </ul>
              </div>

              <div className="mt-10 space-y-3 border-t border-white/15 pt-7 text-[14px]">
                <a
                  href={CLINIC_INFO.phoneHref}
                  className="inline-flex items-center gap-2.5 font-heading text-[21px] font-semibold tracking-[-0.018em] text-white tabular-nums transition-colors hover:text-teal-highlight-on-dark"
                >
                  <Phone
                    className="h-4.5 w-4.5 stroke-[1.85] text-teal-highlight-on-dark"
                    aria-hidden="true"
                  />
                  <span>{CLINIC_INFO.phoneDisplay}</span>
                </a>
                <p className="flex items-center gap-2.5 text-teal-ink-on-dark">
                  <Clock
                    className="h-4 w-4 stroke-[1.8] text-teal-highlight-on-dark"
                    aria-hidden="true"
                  />
                  <span>{CLINIC_INFO.hours}</span>
                </p>
              </div>
            </div>

            {/* Pure white architectural booking form anchored cleanly inside the closing band */}
            <div className="rounded-[16px] bg-white p-7 text-graphite sm:p-10 lg:col-span-7 lg:p-11">
              {submitted ? (
                <div
                  role="status"
                  aria-live="polite"
                  className="flex h-full flex-col justify-center py-4"
                >
                  <div className="flex h-12 w-12 items-center justify-center rounded-[12px] bg-mint-bg text-teal-accent">
                    <CheckCircle2 className="h-6 w-6 stroke-[1.7]" aria-hidden="true" />
                  </div>

                  <h3 className="mt-5 text-[25px] font-semibold tracking-[-0.024em] text-graphite">
                    Заявка принята, {submitted.name}
                  </h3>
                  <p className="mt-2.5 max-w-[46ch] text-[15px] leading-[1.65] text-graphite-soft">
                    Мы свяжемся с вами по номеру{' '}
                    <span className="font-semibold text-graphite tabular-nums">
                      {submitted.phone}
                    </span>{' '}
                    в удобное время ({submitted.preferredTime.toLowerCase()}).
                  </p>

                  <dl className="mt-7 divide-y divide-line-light border-y border-line-light text-[14px]">
                    <div className="flex items-center justify-between gap-4 py-3.5">
                      <dt className="text-graphite-muted">Номер обращения</dt>
                      <dd className="font-semibold text-graphite tabular-nums">
                        {submitted.reference}
                      </dd>
                    </div>
                    <div className="flex items-center justify-between gap-4 py-3.5">
                      <dt className="text-graphite-muted">Удобное время</dt>
                      <dd className="font-semibold text-graphite">{submitted.preferredTime}</dd>
                    </div>
                    {submitted.note && (
                      <div className="flex items-start justify-between gap-4 py-3.5">
                        <dt className="shrink-0 text-graphite-muted">Комментарий</dt>
                        <dd className="text-right font-semibold text-graphite">{submitted.note}</dd>
                      </div>
                    )}
                  </dl>

                  <p className="mt-4 text-[13px] leading-relaxed text-graphite-muted">
                    Запись сохранена локально в вашем браузере. Если нужен срочный ответ, позвоните
                    по номеру {CLINIC_INFO.phoneDisplay}.
                  </p>

                  <div className="mt-8">
                    <button
                      type="button"
                      onClick={handleReset}
                      className="btn-enamel-light inline-flex min-h-[46px] cursor-pointer items-center justify-center whitespace-nowrap rounded-[12px] border border-mint-line bg-mint-subtle px-6 text-[14px] font-semibold text-graphite hover:border-teal-accent hover:text-teal-accent"
                    >
                      Отправить ещё одну заявку
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="flex h-full flex-col justify-center space-y-6">
                  {contextNote && (
                    <div className="flex items-start justify-between gap-3 rounded-[12px] border border-mint-line bg-mint-subtle px-4 py-3 text-[14px]">
                      <div className="min-w-0">
                        <span className="text-graphite-muted">{contextNote.label}: </span>
                        <span className="font-medium text-graphite">{contextNote.value}</span>
                      </div>
                      <button
                        type="button"
                        onClick={onClearContext}
                        aria-label="Убрать выбранное примечание"
                        className="inline-flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded-[8px] text-graphite-muted transition-colors hover:bg-white hover:text-graphite"
                      >
                        <X className="h-4 w-4 stroke-[1.75]" aria-hidden="true" />
                      </button>
                    </div>
                  )}

                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="booking-name"
                        className="block text-[14px] font-semibold text-graphite"
                      >
                        Ваше имя
                      </label>
                      <input
                        ref={nameInputRef}
                        id="booking-name"
                        name="name"
                        type="text"
                        autoComplete="given-name"
                        placeholder="Например, Анна"
                        value={name}
                        onChange={handleNameChange}
                        aria-invalid={Boolean(errors.name)}
                        aria-describedby={errors.name ? 'booking-name-error' : undefined}
                        className={`mt-2 h-[50px] w-full rounded-[12px] border bg-white px-4 text-[15px] text-graphite placeholder:text-graphite-muted transition-[border-color,box-shadow] focus:outline-none focus-visible:outline-none ${
                          errors.name
                            ? 'border-[#b4433a] focus:border-[#b4433a] focus:ring-3 focus:ring-[#b4433a]/15'
                            : 'border-mint-track/90 focus:border-teal-accent focus:ring-3 focus:ring-teal-accent/12'
                        }`}
                      />
                      {errors.name && (
                        <p
                          id="booking-name-error"
                          className="mt-2 flex items-start gap-1.5 text-[13px] leading-snug text-[#9b342c]"
                        >
                          <AlertCircle
                            className="mt-0.5 h-3.5 w-3.5 shrink-0 stroke-[1.8]"
                            aria-hidden="true"
                          />
                          <span>{errors.name}</span>
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="booking-phone"
                        className="block text-[14px] font-semibold text-graphite"
                      >
                        Телефон
                      </label>
                      <input
                        id="booking-phone"
                        name="phone"
                        type="tel"
                        inputMode="tel"
                        autoComplete="tel"
                        placeholder="+7 (900) 000-00-00"
                        value={phone}
                        onChange={handlePhoneChange}
                        aria-invalid={Boolean(errors.phone)}
                        aria-describedby={errors.phone ? 'booking-phone-error' : undefined}
                        className={`mt-2 h-[50px] w-full rounded-[12px] border bg-white px-4 text-[15px] text-graphite tabular-nums placeholder:text-graphite-muted transition-[border-color,box-shadow] focus:outline-none focus-visible:outline-none ${
                          errors.phone
                            ? 'border-[#b4433a] focus:border-[#b4433a] focus:ring-3 focus:ring-[#b4433a]/15'
                            : 'border-mint-track/90 focus:border-teal-accent focus:ring-3 focus:ring-teal-accent/12'
                        }`}
                      />
                      {errors.phone && (
                        <p
                          id="booking-phone-error"
                          className="mt-2 flex items-start gap-1.5 text-[13px] leading-snug text-[#9b342c]"
                        >
                          <AlertCircle
                            className="mt-0.5 h-3.5 w-3.5 shrink-0 stroke-[1.8]"
                            aria-hidden="true"
                          />
                          <span>{errors.phone}</span>
                        </p>
                      )}
                    </div>
                  </div>

                  <div>
                    <p id="booking-time-label" className="text-[14px] font-semibold text-graphite">
                      Удобное время для звонка
                    </p>
                    <div
                      role="radiogroup"
                      aria-labelledby="booking-time-label"
                      className="mt-2.5 grid grid-cols-2 gap-2.5 sm:grid-cols-4"
                    >
                      {TIME_SLOTS.map((slot) => {
                        const active = preferredTime === slot;
                        return (
                          <button
                            key={slot}
                            type="button"
                            role="radio"
                            aria-checked={active}
                            onClick={() => setPreferredTime(slot)}
                            className={`min-h-[46px] cursor-pointer whitespace-nowrap rounded-[12px] border px-3 text-[13px] tabular-nums ${
                              active
                                ? 'btn-enamel-primary border-teal-accent bg-teal-accent font-semibold text-white'
                                : 'btn-enamel-light border-mint-line bg-white font-medium text-graphite-soft hover:border-teal-accent/55 hover:text-graphite'
                            }`}
                          >
                            {slot}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="pt-2">
                    <button
                      type="submit"
                      className="btn-enamel-primary inline-flex min-h-[52px] w-full cursor-pointer items-center justify-center whitespace-nowrap rounded-[12px] bg-teal-accent px-8 text-[15px] font-semibold text-white shadow-[var(--shadow-cta)] hover:bg-teal-hover sm:w-auto"
                    >
                      Записаться бесплатно
                    </button>
                    <p className="mt-3.5 text-[13px] leading-relaxed text-graphite-muted">
                      Нажимая кнопку, вы соглашаетесь на обработку указанных данных для связи по
                      вашей записи. Без рекламных рассылок.
                    </p>
                  </div>
                </form>
              )}
            </div>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
