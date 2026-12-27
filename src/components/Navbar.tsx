import React, { useEffect, useState } from 'react';
import { ShoppingBag } from 'lucide-react';
import { BrandLogo } from './BrandLogo';

interface NavbarProps {
  totalItems: number;
  cartPopKey: number;
  onOpenCart: () => void;
}

const NAV_LINKS = [
  { href: '#varieties', label: 'Сорта' },
  { href: '#how-to-choose', label: 'Как выбрать' },
  { href: '#cafe-menu', label: 'Кофейня' },
  { href: '#delivery', label: 'Доставка' },
  { href: '#contacts', label: 'Контакты' },
];

export const Navbar: React.FC<NavbarProps> = ({
  totalItems,
  cartPopKey,
  onOpenCart,
}) => {
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 36);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <header
      className={`fixed top-0 inset-x-0 z-40 transition-colors duration-300 ${
        isScrolled
          ? 'bg-[#F6EFE2]/95 border-b border-[#D6C6AE]'
          : 'bg-[#1D100A]/65 md:bg-transparent border-b border-transparent'
      }`}
    >
      <div className="w-full px-5 sm:px-8 lg:px-12 xl:px-16 2xl:px-20 h-15 sm:h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Creative "Зерно°" wordmark + modern geometric logo mark */}
        <a
          href="#top"
          className={`group inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C05633] ${
            isScrolled ? 'text-[#261710]' : 'text-[#FBF7EE]'
          }`}
        >
          <span className="font-display text-2xl sm:text-3xl font-bold tracking-tight inline-flex items-baseline">
            <span>Зер</span>
            <span className="italic text-[#C05633] font-semibold">но</span>
            <span
              className="text-[#C05633] text-lg leading-none ml-0.5"
              aria-hidden="true"
            >
              °
            </span>
          </span>
          <BrandLogo
            tone={isScrolled ? 'dark' : 'light'}
            className="w-9 h-9 shrink-0 transition-transform duration-300 group-hover:scale-105 group-hover:rotate-3"
          />
        </a>

        {/* Zone 2: Clean single-line text navigation links */}
        <nav
          aria-label="Основная навигация"
          className={`hidden md:flex items-center gap-7 lg:gap-9 text-sm font-medium transition-colors ${
            isScrolled ? 'text-[#593E30]' : 'text-[#F6EFE2]/90'
          }`}
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className={`relative py-1 transition-colors duration-200 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C05633] after:content-[''] after:absolute after:left-0 after:bottom-0 after:h-[2px] after:w-full after:rounded-full after:origin-left after:scale-x-0 after:transition-transform after:duration-300 after:ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:after:transition-none hover:after:scale-x-100 focus-visible:after:scale-x-100 ${
                isScrolled
                  ? 'hover:text-[#A14424] focus-visible:text-[#A14424] after:bg-[#C05633]'
                  : 'hover:text-[#FBF7EE] focus-visible:text-[#FBF7EE] after:bg-[#FBF7EE]'
              }`}
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Primary action (Cart) */}
        <button
          type="button"
          onClick={onOpenCart}
          className={`inline-flex items-center gap-2.5 pl-4 pr-2.5 py-2 rounded-full text-sm font-semibold active:scale-[0.98] transition-all cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C05633] ${
            isScrolled
              ? 'bg-[#261710] text-[#FBF7EE] hover:bg-[#3B251B]'
              : 'bg-[#C05633] text-[#FBF7EE] hover:bg-[#A14424]'
          }`}
        >
          <ShoppingBag className="w-4 h-4 text-[#FBF7EE]" aria-hidden="true" />
          <span>Корзина</span>
          <span
            key={cartPopKey}
            className={`inline-flex items-center justify-center min-w-[22px] h-[22px] px-1.5 rounded-full text-xs font-semibold tabular-nums ${
              totalItems > 0
                ? isScrolled
                  ? 'bg-[#C05633] text-[#FBF7EE] animate-cart-pop'
                  : 'bg-[#261710] text-[#FBF7EE] animate-cart-pop'
                : isScrolled
                  ? 'bg-[#3F2A20] text-[#EADEC9]'
                  : 'bg-[#A14424] text-[#FBF7EE]'
            }`}
          >
            {totalItems}
          </span>
        </button>
      </div>
      {/* Hairline terracotta scroll progress indicator updated via single rAF scroll loop */}
      <div
        id="reading-progress-bar"
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] bg-[#C05633] origin-left scale-x-0 opacity-0 transition-opacity duration-200 will-change-transform"
      />
    </header>
  );
};
