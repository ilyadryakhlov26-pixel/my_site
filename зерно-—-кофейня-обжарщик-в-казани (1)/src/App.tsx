import { useEffect, useState } from 'react';
import {
  COFFEE_VARIETIES,
  CoffeeVariety,
  GrindType,
  RoastCategory,
} from './data/coffeeData';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import {
  RoastScaleSection,
  RoasteryStorySection,
  RoasteryUtilityStrip,
} from './components/RoastScaleSection';
import { CoffeeCard } from './components/CoffeeCard';
import { HowToChooseSection } from './components/HowToChooseSection';
import { CafeMenuAndReviewsSection } from './components/CafeMenuAndReviewsSection';
import { DeliveryAndFooter } from './components/DeliveryAndFooter';
import { CartDrawer, CartItem } from './components/CartDrawer';
import { IntroSplash } from './components/IntroSplash';
import { ScatteredBeans } from './components/ScatteredBeans';
import {
  EdgeArtwork,
  SectionRails,
  useScrollMotion,
} from './components/EditorialAccents';

const CART_STORAGE_KEY = 'zerno_kazan_cart_v1';

export default function App() {
  useScrollMotion();
  const [roastFilter, setRoastFilter] = useState<'all' | RoastCategory>('all');
  const [cartItems, setCartItems] = useState<CartItem[]>(() => {
    try {
      const raw = localStorage.getItem(CART_STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw) as Array<{
        id: string;
        quantity: number;
        grind: GrindType;
      }>;
      return parsed
        .map((entry) => {
          const variety = COFFEE_VARIETIES.find((c) => c.id === entry.id);
          if (!variety || entry.quantity < 1) return null;
          return {
            variety,
            quantity: entry.quantity,
            grind: entry.grind || 'whole',
          };
        })
        .filter((item): item is CartItem => item !== null);
    } catch {
      return [];
    }
  });

  const [isCartOpen, setIsCartOpen] = useState(false);
  const [cartPopKey, setCartPopKey] = useState(0);

  useEffect(() => {
    try {
      const compact = cartItems.map((item) => ({
        id: item.variety.id,
        quantity: item.quantity,
        grind: item.grind,
      }));
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(compact));
    } catch {
      // Ignore storage quota errors
    }
  }, [cartItems]);

  const handleAddToCart = (
    variety: CoffeeVariety,
    grind: GrindType = 'whole'
  ) => {
    setCartPopKey((prev) => prev + 1);
    setCartItems((prev) => {
      const existing = prev.find((item) => item.variety.id === variety.id);
      if (existing) {
        return prev.map((item) =>
          item.variety.id === variety.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prev, { variety, quantity: 1, grind }];
    });
  };

  const handleUpdateQuantity = (varietyId: string, delta: number) => {
    setCartPopKey((prev) => prev + 1);
    setCartItems((prev) =>
      prev
        .map((item) =>
          item.variety.id === varietyId
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleUpdateGrind = (varietyId: string, grind: GrindType) => {
    setCartItems((prev) =>
      prev.map((item) =>
        item.variety.id === varietyId ? { ...item, grind } : item
      )
    );
  };

  const handleRemoveItem = (varietyId: string) => {
    setCartItems((prev) =>
      prev.filter((item) => item.variety.id !== varietyId)
    );
  };

  const handleClearCart = () => {
    setCartItems([]);
  };

  const totalItems = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  const visibleVarieties =
    roastFilter === 'all'
      ? COFFEE_VARIETIES
      : COFFEE_VARIETIES.filter((v) => v.roastCategory === roastFilter);

  return (
    <div className="min-h-screen kraft-grain-bg text-[#261710] flex flex-col">
      <IntroSplash />
      <Navbar
        totalItems={totalItems}
        cartPopKey={cartPopKey}
        onOpenCart={() => setIsCartOpen(true)}
      />

      <main className="flex-1">
        <HeroSection />

        <RoasteryUtilityStrip />

        {/* Unified Catalog Band: Header, Scroll-Animated Roast Scale & 6 Varieties Grid */}
        <section
          id="varieties"
          aria-label="Каталог сортов кофе"
          className="relative overflow-x-clip scroll-mt-16 w-full kraft-grain-bg"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 overflow-hidden z-0"
          >
            <EdgeArtwork variant="catalog" tone="light" />
            <ScatteredBeans variant="catalog" tone="light" />
          </div>
          <SectionRails
            sectionNumber="01"
            leftLabel="Каталог зерна"
            tone="light"
          />
          <div className="relative z-10 w-full xl:px-11">
            <div className="w-full px-5 sm:px-8 lg:px-12 xl:px-12 2xl:px-16 py-14 md:py-20">
              <RoastScaleSection
                selectedFilter={roastFilter}
                onSelectFilter={setRoastFilter}
                totalCount={COFFEE_VARIETIES.length}
                visibleCount={visibleVarieties.length}
              />

              <div className="mt-8 sm:mt-10 max-w-[1760px] mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-7 2xl:gap-9">
                {visibleVarieties.map((variety) => {
                  const inCart =
                    cartItems.find((item) => item.variety.id === variety.id)
                      ?.quantity ?? 0;
                  return (
                    <CoffeeCard
                      key={variety.id}
                      variety={variety}
                      quantityInCart={inCart}
                      onAddToCart={(v) => handleAddToCart(v, 'whole')}
                      onUpdateQuantity={handleUpdateQuantity}
                    />
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        <HowToChooseSection
          getQuantityInCart={(id) =>
            cartItems.find((item) => item.variety.id === id)?.quantity ?? 0
          }
          onAddToCart={handleAddToCart}
          onUpdateQuantity={handleUpdateQuantity}
        />

        <RoasteryStorySection />

        <CafeMenuAndReviewsSection />

        <DeliveryAndFooter />
      </main>

      <CartDrawer
        isOpen={isCartOpen}
        items={cartItems}
        onClose={() => setIsCartOpen(false)}
        onUpdateQuantity={handleUpdateQuantity}
        onUpdateGrind={handleUpdateGrind}
        onRemoveItem={handleRemoveItem}
        onClearCart={handleClearCart}
      />
    </div>
  );
}
