import React, { useState } from 'react';
import { ArrowRight, ShoppingBag, Plus, Minus } from 'lucide-react';
import {
  BREW_QUESTIONS,
  COFFEE_VARIETIES,
  CoffeeVariety,
  GrindType,
} from '../data/coffeeData';
import { CoffeeBagImage } from './CoffeeBagImage';
import { ScatteredBeans } from './ScatteredBeans';
import {
  EdgeArtwork,
  ScrollReveal,
  SectionRails,
} from './EditorialAccents';

interface HowToChooseSectionProps {
  getQuantityInCart: (varietyId: string) => number;
  onAddToCart: (variety: CoffeeVariety, grind?: GrindType) => void;
  onUpdateQuantity: (varietyId: string, delta: number) => void;
}

export const HowToChooseSection: React.FC<HowToChooseSectionProps> = ({
  getQuantityInCart,
  onAddToCart,
  onUpdateQuantity,
}) => {
  const [selectedId, setSelectedId] = useState<'turka' | 'machine' | 'filter'>(
    'turka'
  );
  const [hopTick, setHopTick] = useState(0);

  const activeQuestion =
    BREW_QUESTIONS.find((q) => q.id === selectedId) ?? BREW_QUESTIONS[0];
  const recommendedCoffee =
    COFFEE_VARIETIES.find((c) => c.id === activeQuestion.recommendedCoffeeId) ??
    COFFEE_VARIETIES[0];

  const quantityInCart = getQuantityInCart(recommendedCoffee.id);

  const handleRecommendAdd = () => {
    setHopTick((prev) => prev + 1);
    onAddToCart(recommendedCoffee, activeQuestion.id);
  };

  const handleIncrement = () => {
    setHopTick((prev) => prev + 1);
    onUpdateQuantity(recommendedCoffee.id, 1);
  };

  const handleDecrement = () => {
    onUpdateQuantity(recommendedCoffee.id, -1);
  };

  return (
    <section
      id="how-to-choose"
      className="relative overflow-hidden scroll-mt-16 w-full kraft-sand-surface border-t border-[#D6C6AE]"
    >
      <EdgeArtwork variant="choose" tone="light" />
      <ScatteredBeans variant="choose" tone="light" />
      <SectionRails
        sectionNumber="02"
        leftLabel="Подбор сорта"
        tone="light"
      />
      <div className="relative z-10 w-full xl:px-11">
        <div className="w-full px-5 sm:px-8 lg:px-12 xl:px-12 2xl:px-16 pt-14 md:pt-20 pb-22 md:pb-26">
          <div className="w-full max-w-[1760px] mx-auto">
            <ScrollReveal className="max-w-2xl mb-9">
              <p className="text-xs sm:text-sm font-medium text-[#A14424]">
                Подсказка обжарщика
              </p>
              <h2 className="font-display text-3xl sm:text-4xl lg:text-[2.7rem] font-semibold text-[#261710] leading-[1.08] tracking-tight mt-1.5 text-balance">
                Как выбрать сорт под ваш способ заваривания
              </h2>
              <p className="text-sm sm:text-base text-[#593E30] mt-2.5 leading-relaxed">
                Выберите, как обычно готовите кофе дома — сразу покажем
                подходящую пачку, нужный помол и ориентир по рецепту.
              </p>
            </ScrollReveal>

            <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch border-y border-[#D6C6AE]">
              {/* Left: 3 clean hairline-divided brewing questions */}
              <div className="lg:col-span-5 divide-y divide-[#D6C6AE] lg:border-r border-[#D6C6AE] lg:pr-8 xl:pr-10 py-3">
                {BREW_QUESTIONS.map((item) => {
                  const isSelected = item.id === selectedId;
                  return (
                    <div key={item.id} className="py-2 first:pt-1 last:pb-1">
                      <button
                        type="button"
                        onClick={() => setSelectedId(item.id)}
                        aria-pressed={isSelected}
                        className={`w-full text-left px-4 sm:px-5 py-4 sm:py-5 rounded-sm transition-colors duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C05633] ${
                          isSelected
                            ? 'bg-[#261710] text-[#FBF7EE]'
                            : 'text-[#261710] hover:bg-[#E5D7C1]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-3">
                          <span className="font-display text-2xl font-bold leading-none">
                            {item.methodName}
                          </span>
                          <ArrowRight
                            className={`w-4 h-4 shrink-0 transition-transform duration-200 ${
                              isSelected
                                ? 'text-[#E3B59B] translate-x-1'
                                : 'text-[#7C6050]'
                            }`}
                            aria-hidden="true"
                          />
                        </div>
                        <p
                          className={`text-sm font-medium mt-2 leading-snug ${
                            isSelected ? 'text-[#FBF7EE]' : 'text-[#261710]'
                          }`}
                        >
                          {item.question}
                        </p>
                        <p
                          className={`text-xs mt-1 ${
                            isSelected ? 'text-[#D6C6AE]' : 'text-[#6E5242]'
                          }`}
                        >
                          {item.shortHint}
                        </p>
                      </button>
                    </div>
                  );
                })}
              </div>

              {/* Right: Animated brew-recipe card with actual studio bag image */}
              <div className="lg:col-span-7 py-6 lg:py-8 lg:pl-10 xl:pl-14 flex items-center">
                <div
                  key={activeQuestion.id}
                  className="w-full kraft-card-surface border border-[#D6C6AE] rounded-sm p-5 sm:p-7 xl:p-8 animate-panel-swap"
                >
                  <div className="flex flex-col sm:flex-row gap-6 xl:gap-8 items-start">
                    <div className="w-full sm:w-52 xl:w-64 shrink-0 rounded-sm overflow-hidden border border-[#E3D5BF] animate-bag-swap">
                      <CoffeeBagImage variety={recommendedCoffee} showBadge />
                    </div>

                    <div className="flex-1 min-w-0 flex flex-col justify-between">
                      <div>
                        <div className="text-xs font-semibold text-[#5C6B3C]">
                          Советуем для способа «{activeQuestion.methodName}»
                        </div>

                        <div className="flex flex-wrap items-baseline justify-between gap-2 mt-1.5 pb-3.5 border-b border-[#E4D6C0]">
                          <h3 className="font-display text-3xl xl:text-[2rem] font-bold text-[#261710] leading-tight">
                            {recommendedCoffee.name}
                          </h3>
                          <span className="font-display text-2xl font-bold text-[#C05633] tabular-nums whitespace-nowrap">
                            {recommendedCoffee.price250g} ₽
                          </span>
                        </div>

                        <div className="text-xs text-[#7C6050] mt-3">
                          {recommendedCoffee.country} ·{' '}
                          {recommendedCoffee.roastLabel} · 250 г
                        </div>

                        <p className="text-sm text-[#261710] leading-relaxed mt-3 max-w-prose">
                          {activeQuestion.explanation}
                        </p>

                        <dl className="mt-4 pt-3.5 border-t border-[#E4D6C0] space-y-1.5 text-xs sm:text-sm text-[#593E30]">
                          <div>
                            <dt className="inline font-semibold text-[#261710]">
                              Во вкусе:{' '}
                            </dt>
                            <dd className="inline">
                              {recommendedCoffee.notes.join(', ').toLowerCase()}
                            </dd>
                          </div>
                          <div>
                            <dt className="inline font-semibold text-[#261710]">
                              Помол:{' '}
                            </dt>
                            <dd className="inline">{activeQuestion.grindTip}</dd>
                          </div>
                          <div>
                            <dt className="inline font-semibold text-[#261710]">
                              Ориентир:{' '}
                            </dt>
                            <dd className="inline tabular-nums">
                              {activeQuestion.brewSpec}
                            </dd>
                          </div>
                        </dl>
                      </div>

                <div className="mt-6 pt-4 border-t border-[#E4D6C0] flex flex-wrap items-center justify-between gap-3">
                  <a
                    href="#varieties"
                    className="text-xs sm:text-sm font-medium text-[#593E30] hover:text-[#261710] underline underline-offset-4 whitespace-nowrap transition-colors"
                  >
                    Сравнить все 6 сортов
                  </a>

                  {quantityInCart === 0 ? (
                    <button
                      key={hopTick}
                      type="button"
                      onClick={handleRecommendAdd}
                      className="inline-flex items-center gap-2 px-6 py-3 rounded-full text-sm font-semibold cursor-pointer whitespace-nowrap shrink-0 transition-colors bg-[#C05633] text-[#FBF7EE] hover:bg-[#A14424] active:translate-y-px focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#261710]"
                    >
                      <ShoppingBag className="w-4 h-4" aria-hidden="true" />
                      <span>В корзину · 250 г</span>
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
                        aria-label={`Уменьшить количество ${recommendedCoffee.name}`}
                        className="px-4 py-3 hover:bg-[#A14424] active:bg-[#8C391D] transition-colors cursor-pointer flex items-center justify-center"
                      >
                        <Minus className="w-4 h-4" aria-hidden="true" />
                      </button>
                      <span
                        className="px-3 text-sm font-semibold tabular-nums whitespace-nowrap select-none"
                        aria-live="polite"
                      >
                        {quantityInCart} шт. · 250 г
                      </span>
                      <button
                        type="button"
                        onClick={handleIncrement}
                        aria-label={`Увеличить количество ${recommendedCoffee.name}`}
                        className="px-4 py-3 hover:bg-[#A14424] active:bg-[#8C391D] transition-colors cursor-pointer flex items-center justify-center"
                      >
                        <Plus className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                  )}
                </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
