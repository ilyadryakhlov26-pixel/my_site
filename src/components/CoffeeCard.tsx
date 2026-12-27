import React, { useState } from 'react';
import { RotateCw, ShoppingBag, Plus, Minus } from 'lucide-react';
import { CoffeeVariety, getLatestRoastDateLabel } from '../data/coffeeData';
import { CoffeeBagImage } from './CoffeeBagImage';

interface CoffeeCardProps {
  variety: CoffeeVariety;
  quantityInCart: number;
  onAddToCart: (variety: CoffeeVariety) => void;
  onUpdateQuantity: (varietyId: string, delta: number) => void;
}

const ROAST_SEGMENT_COLORS = [
  'bg-[#D8AF7A]',
  'bg-[#C0864E]',
  'bg-[#945B35]',
  'bg-[#5D3520]',
  'bg-[#26140C]',
];

const LevelBars: React.FC<{ label: string; value: number }> = ({
  label,
  value,
}) => (
  <div className="flex items-center justify-between gap-3 text-xs">
    <span className="text-[#593E30]">{label}</span>
    <div
      className="flex items-center gap-1"
      aria-label={`${label}: ${value} из 5`}
    >
      {[1, 2, 3, 4, 5].map((step) => (
        <span
          key={step}
          className={`w-4 h-1.5 rounded-xs ${
            step <= value ? 'bg-[#C05633]' : 'bg-[#D8C9B1]'
          }`}
        />
      ))}
    </div>
  </div>
);

export const CoffeeCard: React.FC<CoffeeCardProps> = ({
  variety,
  quantityInCart,
  onAddToCart,
  onUpdateQuantity,
}) => {
  const [isFlipped, setIsFlipped] = useState(false);
  const [hopTick, setHopTick] = useState(0);
  const latestRoastDate = getLatestRoastDateLabel();

  const handleAddClick = () => {
    setHopTick((prev) => prev + 1);
    onAddToCart(variety);
  };

  const handleIncrement = () => {
    setHopTick((prev) => prev + 1);
    onUpdateQuantity(variety.id, 1);
  };

  const handleDecrement = () => {
    onUpdateQuantity(variety.id, -1);
  };

  return (
    <article className="h-full flex flex-col bg-[#FBF7EE] border border-[#D6C6AE] rounded-md transition-colors duration-200 hover:border-[#BFA98A]">
      {/* 3D Flip Area — front face sets exact intrinsic height */}
      <div
        className="flip-card-group flip-perspective flex-1 w-full"
        data-flipped={isFlipped ? 'true' : 'false'}
      >
        <div className="flip-inner">
          {/* FRONT FACE: Real studio bag + printed label, roast indicator, title, price */}
          <div className="flip-face flip-face-front flex flex-col bg-[#FBF7EE] rounded-t-[5px] overflow-hidden">
            <CoffeeBagImage
              variety={variety}
              showBadge
              className="border-b border-[#E5D7C2]"
            />

            <div className="flex-1 p-5 flex flex-col justify-between gap-4">
              <div>
                <div className="flex items-center justify-between gap-3 text-xs text-[#7C6050]">
                  <span className="truncate">
                    {variety.country} · {variety.roastLabel}
                  </span>
                  <div
                    className="flex items-center gap-0.5 shrink-0"
                    title={`${variety.roastLabel} (${variety.roastDots} из 5)`}
                    aria-label={`Степень обжарки: ${variety.roastDots} из 5`}
                  >
                    {ROAST_SEGMENT_COLORS.map((colorClass, idx) => (
                      <span
                        key={colorClass}
                        className={`w-2.5 h-1.5 rounded-[1px] ${
                          idx < variety.roastDots ? colorClass : 'bg-[#E5D8C3]'
                        }`}
                      />
                    ))}
                  </div>
                </div>

                <h3 className="font-display text-[1.6rem] font-bold text-[#261710] leading-tight mt-1.5">
                  {variety.name}
                </h3>

                <p className="text-[13px] text-[#593E30] mt-1 line-clamp-1">
                  {variety.notes.join(' · ')}
                </p>
              </div>

              <div className="flex items-baseline justify-between gap-3 pt-3 border-t border-[#EAE0CE]">
                <span className="text-xs text-[#7C6050]">
                  250 г · в зёрнах или помол
                </span>
                <span className="font-display text-[1.65rem] font-bold text-[#C05633] tabular-nums whitespace-nowrap leading-none">
                  {variety.price250g} ₽
                </span>
              </div>
            </div>
          </div>

          {/* BACK FACE: Origin, flavor profile, taste bars, batch date */}
          <div className="flip-face flip-face-back flex flex-col justify-between p-6 bg-[#EFE4D2] text-[#261710] rounded-t-[5px] overflow-hidden">
            <div>
              <div className="flex items-baseline justify-between gap-3 pb-3.5 border-b border-[#D6C6AE]">
                <div className="min-w-0">
                  <div className="text-[11px] font-medium text-[#7C6050]">
                    Лот {variety.lotNumber} · {variety.roastLabel}
                  </div>
                  <h3 className="font-display text-2xl font-bold text-[#261710] leading-tight mt-0.5">
                    {variety.name}
                  </h3>
                </div>
                <span className="font-display text-xl font-bold text-[#A14424] tabular-nums whitespace-nowrap shrink-0">
                  {variety.price250g} ₽
                </span>
              </div>

              <div className="mt-4 space-y-3.5">
                <div>
                  <div className="text-xs font-semibold text-[#7C6050]">
                    Регион и обработка
                  </div>
                  <div className="text-sm font-medium text-[#261710] mt-0.5">
                    {variety.country}, {variety.region}
                  </div>
                  <div className="text-xs text-[#593E30] mt-0.5">
                    {variety.process} · {variety.altitude}
                  </div>
                </div>

                <div>
                  <div className="text-xs font-semibold text-[#7C6050]">
                    Во вкусе
                  </div>
                  <p className="text-sm text-[#261710] leading-relaxed mt-1">
                    {variety.flavorProfile}
                  </p>
                </div>

                <div className="text-xs text-[#593E30]">
                  <span className="font-semibold text-[#261710]">Ноты: </span>
                  {variety.notes.join(', ').toLowerCase()}
                </div>
              </div>
            </div>

            <div className="space-y-2.5 pt-4 border-t border-[#D6C6AE]">
              <LevelBars label="Кислотность" value={variety.acidity} />
              <LevelBars label="Сладость" value={variety.sweetness} />
              <LevelBars label="Плотность" value={variety.body} />
              <div className="pt-2.5 mt-2 border-t border-[#DDD0BC] flex flex-wrap items-center justify-between gap-2 text-xs text-[#593E30]">
                <span>{variety.recommendedFor.join(' · ')}</span>
                <span className="text-[#7C6050] whitespace-nowrap">
                  От {latestRoastDate}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Steady Action Footer */}
      <div className="px-5 py-3.5 bg-[#FBF7EE] border-t border-[#E3D5BF] rounded-b-[5px] flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => setIsFlipped((prev) => !prev)}
          aria-pressed={isFlipped}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#593E30] hover:text-[#261710] py-2 px-2 -ml-2 rounded-md cursor-pointer whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C05633]"
        >
          <RotateCw
            className={`w-3.5 h-3.5 text-[#7C6050] transition-transform duration-300 ${
              isFlipped ? 'rotate-180' : ''
            }`}
            aria-hidden="true"
          />
          <span>{isFlipped ? 'Показать пачку' : 'Профиль вкуса'}</span>
        </button>

        {quantityInCart === 0 ? (
          <button
            key={hopTick}
            type="button"
            onClick={handleAddClick}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold cursor-pointer whitespace-nowrap shrink-0 transition-colors bg-[#C05633] text-[#FBF7EE] hover:bg-[#A14424] active:translate-y-px focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#261710]"
          >
            <ShoppingBag className="w-4 h-4" aria-hidden="true" />
            <span>В корзину</span>
          </button>
        ) : (
          <div
            key={hopTick}
            className={`inline-flex items-center rounded-full bg-[#C05633] text-[#FBF7EE] overflow-hidden shrink-0 ${
              hopTick > 0 ? 'animate-button-hop' : ''
            }`}
          >
            <button
              type="button"
              onClick={handleDecrement}
              aria-label={`Уменьшить количество ${variety.name}`}
              className="px-3.5 py-2.5 hover:bg-[#A14424] active:bg-[#8C391D] transition-colors cursor-pointer flex items-center justify-center focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#FBF7EE]"
            >
              <Minus className="w-4 h-4" aria-hidden="true" />
            </button>
            <span
              className="px-2.5 text-sm font-semibold tabular-nums whitespace-nowrap select-none"
              aria-live="polite"
            >
              {quantityInCart} шт.
            </span>
            <button
              type="button"
              onClick={handleIncrement}
              aria-label={`Увеличить количество ${variety.name}`}
              className="px-3.5 py-2.5 hover:bg-[#A14424] active:bg-[#8C391D] transition-colors cursor-pointer flex items-center justify-center focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#FBF7EE]"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>
    </article>
  );
};
