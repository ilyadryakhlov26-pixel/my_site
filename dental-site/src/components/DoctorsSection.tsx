import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { DOCTORS } from '../data/clinicData';
import { ClinicImage } from './ClinicImage';
import { ScrollReveal } from './ScrollReveal';

interface DoctorsSectionProps {
  onSelectDoctor: (doctorName: string) => void;
}

export function DoctorsSection({ onSelectDoctor }: DoctorsSectionProps) {
  const [activeDoctorId, setActiveDoctorId] = useState<string | null>(null);

  return (
    <section id="doctors" className="pb-16 pt-6 sm:pb-20 lg:pb-24 lg:pt-8">
      <div className="site-shell">
        <ScrollReveal className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <div className="max-w-[600px]">
            <p className="section-kicker">Наша команда</p>
            <h2 className="mt-2.5 text-[clamp(2rem,3.4vw,3rem)] font-semibold leading-[1.06] tracking-[-0.032em] text-graphite">
              4 врача, стаж от 9 до 16 лет
            </h2>
          </div>

          <a
            href="#process"
            className="nav-link-line inline-flex min-h-[40px] shrink-0 items-center gap-2 whitespace-nowrap text-[14.5px] font-semibold text-teal-accent transition-colors hover:text-teal-hover"
          >
            <span>Как проходит приём</span>
            <ArrowRight className="h-4 w-4 stroke-[1.9]" aria-hidden="true" />
          </a>
        </ScrollReveal>

        <div className="mt-10 grid grid-cols-1 gap-7 sm:grid-cols-2 lg:mt-12 lg:grid-cols-4 lg:gap-6">
          {DOCTORS.map((doctor, index) => {
            const isExpanded = activeDoctorId === doctor.id;

            return (
              <ScrollReveal
                key={doctor.id}
                delayMs={index * 65}
                className="h-full"
              >
                <article
                  onMouseLeave={() => {
                    if (isExpanded) setActiveDoctorId(null);
                  }}
                  className="group flex flex-col"
                >
                  <div
                    onClick={() =>
                      setActiveDoctorId((prev) => (prev === doctor.id ? null : doctor.id))
                    }
                    className={`relative aspect-[3/4] cursor-pointer overflow-hidden rounded-[14px] border bg-mint-bg transition-[border-color,box-shadow,transform] duration-200 ease-out group-hover:-translate-y-0.5 group-hover:border-teal-accent/40 group-hover:shadow-[var(--shadow-card)] group-focus-within:-translate-y-0.5 group-focus-within:border-teal-accent/40 group-focus-within:shadow-[var(--shadow-card)] ${
                      isExpanded
                        ? '-translate-y-1 border-teal-accent/45 shadow-[var(--shadow-card)]'
                        : 'border-mint-line'
                    }`}
                  >
                    <ClinicImage
                      src={doctor.photo}
                      alt={doctor.alt}
                      fallbackLabel={doctor.name}
                      className="h-full w-full object-cover object-top"
                    />

                    {/* Subtle tonal scrim for legibility when detail plate opens */}
                    <div
                      aria-hidden="true"
                      className={`pointer-events-none absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-graphite/35 via-graphite/10 to-transparent transition-opacity duration-200 group-hover:opacity-100 group-focus-within:opacity-100 ${
                        isExpanded ? 'opacity-100' : 'opacity-0'
                      }`}
                    />

                    {/* Crisp solid white slide-up plate (no glass/blur) */}
                    <div
                      className={`absolute inset-x-2.5 bottom-2.5 rounded-[12px] border border-mint-line bg-white p-4 shadow-[0_6px_18px_rgba(17,26,29,0.12)] transition-all duration-200 ease-out group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:translate-y-0 group-focus-within:opacity-100 ${
                        isExpanded
                          ? 'translate-y-0 opacity-100'
                          : 'translate-y-[calc(100%+16px)] opacity-0'
                      }`}
                    >
                      <p className="text-[12.5px] font-semibold text-teal-accent tabular-nums">
                        {doctor.experienceYears}
                      </p>
                      <p className="mt-1 text-[13px] leading-[1.48] text-graphite">
                        {doctor.specialization}
                      </p>
                      <p className="mt-2 text-[13px] leading-[1.45] text-graphite-muted">{doctor.educationNote}</p>

                      <button
                        type="button"
                        onClick={(event) => {
                          event.stopPropagation();
                          onSelectDoctor(doctor.name);
                        }}
                        className="btn-enamel-primary mt-3.5 inline-flex min-h-[40px] w-full cursor-pointer items-center justify-center whitespace-nowrap rounded-[12px] bg-teal-accent px-4 text-[13px] font-semibold text-white hover:bg-teal-hover"
                      >
                        Записаться к врачу
                      </button>
                    </div>
                  </div>

                  <div className="mt-4 border-t border-line-light pt-3.5">
                    <div className="flex items-baseline justify-between gap-3">
                      <h3 className="text-[18px] font-semibold leading-[1.24] tracking-[-0.016em] text-graphite">
                        {doctor.name}
                      </h3>
                      <span className="shrink-0 text-[12.5px] font-semibold text-teal-accent tabular-nums">
                        0{index + 1}
                      </span>
                    </div>
                    <p className="mt-1 text-[13.5px] leading-[1.48] text-graphite-soft">
                      {doctor.role}
                    </p>
                    <p className="mt-1.5 text-[13px] leading-[1.45] text-graphite-muted">
                      {doctor.specialization}
                    </p>
                    <p className="mt-1.5 text-[13px] font-medium text-graphite-muted tabular-nums">
                      {doctor.experienceYears}
                    </p>
                  </div>
                </article>
              </ScrollReveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
