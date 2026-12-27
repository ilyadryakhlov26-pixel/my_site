import { useEffect, useRef, useState } from 'react';
import { ArrowRight, Menu, X } from 'lucide-react';
import { CLINIC_INFO } from '../data/clinicData';
import { ClinicLogo } from './ClinicLogo';
import { ClinicWordmark } from './ClinicWordmark';

interface HeaderProps {
  onBookClick: () => void;
}

const NAV_LINKS = [
  { href: '#services', id: 'services', label: 'Услуги' },
  { href: '#about', id: 'about', label: 'О клинике' },
  { href: '#works', id: 'works', label: 'Работы' },
  { href: '#doctors', id: 'doctors', label: 'Врачи' },
  { href: '#contacts', id: 'contacts', label: 'Контакты' },
];

export function Header({ onBookClick }: HeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeId, setActiveId] = useState<string>('');
  const progressRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Track active section cleanly to position the subtle luxury dot indicator
  useEffect(() => {
    const sections = NAV_LINKS.map((link) => document.getElementById(link.id)).filter(
      (node): node is HTMLElement => node !== null
    );
    if (!sections.length || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target.id) {
          setActiveId(visible[0].target.id);
        }
      },
      { rootMargin: '-28% 0px -52% 0px', threshold: [0.05, 0.2, 0.45] }
    );

    sections.forEach((sec) => observer.observe(sec));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    let rafId: number | null = null;
    const updateProgress = () => {
      rafId = null;
      const node = progressRef.current;
      if (!node) return;
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = scrollable > 0 ? Math.min(1, Math.max(0, window.scrollY / scrollable)) : 0;
      node.style.transform = `scaleX(${ratio.toFixed(4)})`;
    };
    const onScroll = () => {
      if (rafId !== null) return;
      rafId = requestAnimationFrame(updateProgress);
    };
    updateProgress();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, []);

  const handleMobileBook = () => {
    setMenuOpen(false);
    onBookClick();
  };

  return (
    <header className="sticky top-0 z-40 border-b border-line-light/90 bg-[#f6fbfa]">
      <div className="site-shell flex h-16 items-center justify-between gap-8 lg:h-[74px]">
        <a
          href="#top"
          onClick={() => setActiveId('')}
          className="group inline-flex shrink-0 items-center gap-2.5 whitespace-nowrap rounded-[10px] py-1 pr-1 transition-opacity duration-150 sm:gap-3"
        >
          <ClinicLogo
            size={38}
            className="h-9 w-9 transition-transform duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04] sm:h-[38px] sm:w-[38px]"
          />
          <span
            aria-hidden="true"
            className="h-6 w-px shrink-0 bg-gradient-to-b from-transparent via-mint-track/90 to-transparent"
          />
          <ClinicWordmark brand={CLINIC_INFO.brand} size="header" />
        </a>

        <nav
          aria-label="Основная навигация"
          className="hidden items-center gap-9 lg:flex"
        >
          {NAV_LINKS.map((link) => {
            const isActive = activeId === link.id;
            return (
              <a
                key={link.href}
                href={link.href}
                className={`nav-link-line relative shrink-0 whitespace-nowrap py-1 text-[14.5px] transition-colors duration-150 ${
                  isActive
                    ? 'font-semibold text-graphite'
                    : 'font-medium text-graphite-soft hover:text-graphite'
                }`}
              >
                <span>{link.label}</span>
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute -bottom-1.5 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-teal-accent"
                  />
                )}
              </a>
            );
          })}
        </nav>

        <div className="flex shrink-0 items-center gap-4">
          <span
            aria-hidden="true"
            className="hidden h-5 w-px bg-line-light lg:block"
          />

          <button
            type="button"
            onClick={onBookClick}
            className="btn-enamel-primary group hidden h-10 shrink-0 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-[12px] bg-teal-deep px-5 text-[14px] font-semibold text-white hover:bg-teal-accent sm:inline-flex"
          >
            <span>Записаться</span>
            <ArrowRight
              className="h-3.5 w-3.5 stroke-[2.1] transition-transform duration-200 group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </button>

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-controls="mobile-navigation"
            aria-label={menuOpen ? 'Закрыть меню' : 'Открыть меню'}
            className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-[12px] border border-line-light text-graphite transition-colors hover:bg-mint-subtle lg:hidden"
          >
            {menuOpen ? (
              <X className="h-5 w-5 stroke-[1.75]" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5 stroke-[1.75]" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Subtle architectural scroll-reading progress hairline */}
      <div
        ref={progressRef}
        aria-hidden="true"
        className="pointer-events-none h-[2px] w-full origin-left bg-teal-accent will-change-transform"
        style={{ transform: 'scaleX(0)' }}
      />

      {menuOpen && (
        <nav
          id="mobile-navigation"
          aria-label="Мобильная навигация"
          className="border-t border-line-light bg-[#f6fbfa] px-5 py-4 sm:px-8 lg:hidden"
        >
          <div className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMenuOpen(false)}
                className="flex min-h-[44px] items-center rounded-[12px] px-3 text-[16px] font-medium text-graphite transition-colors hover:bg-mint-subtle hover:text-teal-accent"
              >
                {link.label}
              </a>
            ))}
            <button
              type="button"
              onClick={handleMobileBook}
              className="btn-enamel-primary mt-3 inline-flex min-h-[46px] w-full cursor-pointer items-center justify-center whitespace-nowrap rounded-[12px] bg-teal-deep px-6 text-[15px] font-medium text-white hover:bg-teal-accent sm:hidden"
            >
              Бесплатная консультация
            </button>
          </div>
        </nav>
      )}
    </header>
  );
}
