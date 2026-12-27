import React, { useState } from 'react';
import { X, Plus, Minus, Trash2, CheckCircle2 } from 'lucide-react';
import {
  CAFE_INFO,
  CoffeeVariety,
  GRIND_LABELS,
  GrindType,
} from '../data/coffeeData';
import { CoffeeBagImage } from './CoffeeBagImage';

export interface CartItem {
  variety: CoffeeVariety;
  quantity: number;
  grind: GrindType;
}

interface CartDrawerProps {
  isOpen: boolean;
  items: CartItem[];
  onClose: () => void;
  onUpdateQuantity: (varietyId: string, delta: number) => void;
  onUpdateGrind: (varietyId: string, grind: GrindType) => void;
  onRemoveItem: (varietyId: string) => void;
  onClearCart: () => void;
}

type DeliveryMethod = 'kazan' | 'cdek' | 'pickup';

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  items,
  onClose,
  onUpdateQuantity,
  onUpdateGrind,
  onRemoveItem,
  onClearCart,
}) => {
  const [deliveryMethod, setDeliveryMethod] = useState<DeliveryMethod>('kazan');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerAddress, setCustomerAddress] = useState('');
  const [confirmedOrderId, setConfirmedOrderId] = useState<string | null>(null);

  if (!isOpen) return null;

  const subtotal = items.reduce(
    (sum, item) => sum + item.variety.price250g * item.quantity,
    0
  );
  const totalPacks = items.reduce((sum, item) => sum + item.quantity, 0);

  let deliveryCost = 0;
  if (deliveryMethod === 'kazan') {
    deliveryCost = subtotal >= 1500 || subtotal === 0 ? 0 : 200;
  } else if (deliveryMethod === 'cdek') {
    deliveryCost = totalPacks >= 3 || subtotal === 0 ? 0 : 350;
  }

  const finalTotal = subtotal + deliveryCost;

  const handleSubmitOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!items.length || !customerName.trim() || !customerPhone.trim()) return;
    if (deliveryMethod !== 'pickup' && !customerAddress.trim()) return;

    const orderNum = String(Math.floor(1040 + Math.random() * 8900));
    setConfirmedOrderId(orderNum);
    onClearCart();
  };

  const handleClose = () => {
    setConfirmedOrderId(null);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#1E110B]/55 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label="Корзина заказа"
    >
      <div className="w-full max-w-md bg-[#F6EFE2] text-[#261710] h-full flex flex-col border-l border-[#D6C6AE] shadow-2xl">
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#D6C6AE] flex items-center justify-between bg-[#FBF7EE]">
          <div>
            <h2 className="font-display text-2xl font-bold text-[#261710]">
              Ваш заказ
            </h2>
            <p className="text-xs text-[#7C6050]">
              {totalPacks > 0
                ? `${totalPacks} пач. по 250 г · Свежая обжарка`
                : 'Пачки по 250 г'}
            </p>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Закрыть корзину"
            className="p-2 rounded-md text-[#593E30] hover:bg-[#EADEC9] hover:text-[#261710] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6">
          {confirmedOrderId ? (
            <div className="kraft-card-surface border border-[#D6C6AE] rounded-md p-6 text-center my-8">
              <CheckCircle2
                className="w-10 h-10 text-[#5C6B3C] mx-auto mb-3"
                aria-hidden="true"
              />
              <h3 className="font-display text-2xl font-bold text-[#261710]">
                Заказ №{confirmedOrderId} принят
              </h3>
              <p className="text-sm text-[#593E30] mt-2 leading-relaxed">
                Спасибо, {customerName}! Мы уже получили заявку и скоро
                свяжемся с вами по номеру {customerPhone}, чтобы подтвердить
                время доставки.
              </p>
              <button
                type="button"
                onClick={handleClose}
                className="mt-6 w-full py-3 rounded-full bg-[#261710] text-[#FBF7EE] text-sm font-semibold hover:bg-[#3B251B] transition-colors cursor-pointer"
              >
                Вернуться к каталогу
              </button>
            </div>
          ) : items.length === 0 ? (
            <div className="py-16 text-center">
              <p className="font-display text-2xl font-semibold text-[#261710]">
                В корзине пока пусто
              </p>
              <p className="text-sm text-[#7C6050] mt-2">
                Выберите любой из 6 сортов недели — обжарим и привезём свежим.
              </p>
              <button
                type="button"
                onClick={handleClose}
                className="mt-6 px-6 py-2.5 rounded-full bg-[#C05633] text-[#FBF7EE] text-sm font-semibold hover:bg-[#A14424] transition-colors cursor-pointer"
              >
                Выбрать зерно
              </button>
            </div>
          ) : (
            <>
              {/* Cart items */}
              <ul className="space-y-4">
                {items.map((item) => (
                  <li
                    key={item.variety.id}
                    className="kraft-card-surface border border-[#D6C6AE] rounded-md p-4"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-3 min-w-0">
                        <div className="w-16 shrink-0 rounded-sm overflow-hidden border border-[#E3D5BF]">
                          <CoffeeBagImage variety={item.variety} compact />
                        </div>
                        <div className="min-w-0">
                          <h3 className="font-display text-xl font-bold text-[#261710] leading-tight">
                            {item.variety.name}
                          </h3>
                          <p className="text-xs text-[#7C6050] mt-0.5">
                            {item.variety.country} · 250 г
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => onRemoveItem(item.variety.id)}
                        aria-label={`Удалить ${item.variety.name}`}
                        className="p-1.5 text-[#7C6050] hover:text-[#C05633] transition-colors cursor-pointer shrink-0"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    {/* Grind selector */}
                    <div className="mt-3">
                      <label
                        htmlFor={`grind-${item.variety.id}`}
                        className="block text-[11px] font-medium text-[#7C6050] mb-1"
                      >
                        Помол
                      </label>
                      <select
                        id={`grind-${item.variety.id}`}
                        value={item.grind}
                        onChange={(e) =>
                          onUpdateGrind(
                            item.variety.id,
                            e.target.value as GrindType
                          )
                        }
                        className="w-full rounded-md border border-[#D6C6AE] bg-[#F6EFE2] px-2.5 py-1.5 text-xs font-medium text-[#261710] focus:outline-2 focus:outline-[#C05633]"
                      >
                        {(Object.keys(GRIND_LABELS) as GrindType[]).map(
                          (grindKey) => (
                            <option key={grindKey} value={grindKey}>
                              {GRIND_LABELS[grindKey]}
                            </option>
                          )
                        )}
                      </select>
                    </div>

                    <div className="mt-3.5 pt-3 border-t border-[#EAE0CE] flex items-center justify-between">
                      <div className="inline-flex items-center border border-[#D6C6AE] rounded-full bg-[#F6EFE2] overflow-hidden">
                        <button
                          type="button"
                          onClick={() => onUpdateQuantity(item.variety.id, -1)}
                          aria-label="Уменьшить количество"
                          className="p-2 text-[#261710] hover:bg-[#EADEC9] transition-colors cursor-pointer"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="px-3 text-sm font-semibold tabular-nums">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateQuantity(item.variety.id, 1)}
                          aria-label="Увеличить количество"
                          className="p-2 text-[#261710] hover:bg-[#EADEC9] transition-colors cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <span className="font-display text-xl font-bold text-[#C05633] tabular-nums">
                        {item.variety.price250g * item.quantity} ₽
                      </span>
                    </div>
                  </li>
                ))}
              </ul>

              {/* Delivery Choice */}
              <div className="space-y-2.5">
                <div className="text-xs font-semibold text-[#593E30]">
                  Способ получения
                </div>
                <div className="grid grid-cols-1 gap-2">
                  <button
                    type="button"
                    onClick={() => setDeliveryMethod('kazan')}
                    className={`p-3 rounded-lg border text-left transition-colors cursor-pointer ${
                      deliveryMethod === 'kazan'
                        ? 'bg-[#261710] text-[#FBF7EE] border-[#261710]'
                        : 'bg-[#FBF7EE] text-[#261710] border-[#D6C6AE] hover:bg-[#EADEC9]'
                    }`}
                  >
                    <div className="flex items-center justify-between text-xs sm:text-sm font-semibold">
                      <span>Курьером по Казани за 2 часа</span>
                      <span className="tabular-nums">
                        {subtotal >= 1500 ? '0 ₽' : '200 ₽'}
                      </span>
                    </div>
                    <div
                      className={`text-[11px] mt-0.5 ${
                        deliveryMethod === 'kazan'
                          ? 'text-[#D6C6AE]'
                          : 'text-[#7C6050]'
                      }`}
                    >
                      Бесплатно при заказе от 1 500 ₽
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setDeliveryMethod('cdek')}
                    className={`p-3 rounded-lg border text-left transition-colors cursor-pointer ${
                      deliveryMethod === 'cdek'
                        ? 'bg-[#261710] text-[#FBF7EE] border-[#261710]'
                        : 'bg-[#FBF7EE] text-[#261710] border-[#D6C6AE] hover:bg-[#EADEC9]'
                    }`}
                  >
                    <div className="flex items-center justify-between text-xs sm:text-sm font-semibold">
                      <span>СДЭК по России (2–5 дней)</span>
                      <span className="tabular-nums">
                        {totalPacks >= 3 ? '0 ₽' : '350 ₽'}
                      </span>
                    </div>
                    <div
                      className={`text-[11px] mt-0.5 ${
                        deliveryMethod === 'cdek'
                          ? 'text-[#D6C6AE]'
                          : 'text-[#7C6050]'
                      }`}
                    >
                      Бесплатно от 3 пачек
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setDeliveryMethod('pickup')}
                    className={`p-3 rounded-lg border text-left transition-colors cursor-pointer ${
                      deliveryMethod === 'pickup'
                        ? 'bg-[#261710] text-[#FBF7EE] border-[#261710]'
                        : 'bg-[#FBF7EE] text-[#261710] border-[#D6C6AE] hover:bg-[#EADEC9]'
                    }`}
                  >
                    <div className="flex items-center justify-between text-xs sm:text-sm font-semibold">
                      <span>Самовывоз из кофейни</span>
                      <span className="tabular-nums">0 ₽</span>
                    </div>
                    <div
                      className={`text-[11px] mt-0.5 ${
                        deliveryMethod === 'pickup'
                          ? 'text-[#D6C6AE]'
                          : 'text-[#7C6050]'
                      }`}
                    >
                      {CAFE_INFO.address} · {CAFE_INFO.hoursDaily}
                    </div>
                  </button>
                </div>
              </div>

              {/* Order Form */}
              <form
                id="checkout-form"
                onSubmit={handleSubmitOrder}
                className="space-y-3"
              >
                <div className="text-xs font-semibold text-[#593E30]">
                  Контакты для заказа
                </div>
                <input
                  type="text"
                  required
                  placeholder="Ваше имя"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="w-full rounded-md border border-[#D6C6AE] bg-[#FBF7EE] px-3.5 py-2.5 text-sm text-[#261710] placeholder:text-[#8E7363] focus:outline-2 focus:outline-[#C05633]"
                />
                <input
                  type="tel"
                  required
                  placeholder="Телефон (+7 ...)"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  className="w-full rounded-md border border-[#D6C6AE] bg-[#FBF7EE] px-3.5 py-2.5 text-sm text-[#261710] placeholder:text-[#8E7363] focus:outline-2 focus:outline-[#C05633]"
                />
                {deliveryMethod !== 'pickup' && (
                  <input
                    type="text"
                    required
                    placeholder={
                      deliveryMethod === 'kazan'
                        ? 'Улица, дом, квартира в Казани'
                        : 'Город и адрес пункта СДЭК'
                    }
                    value={customerAddress}
                    onChange={(e) => setCustomerAddress(e.target.value)}
                    className="w-full rounded-md border border-[#D6C6AE] bg-[#FBF7EE] px-3.5 py-2.5 text-sm text-[#261710] placeholder:text-[#8E7363] focus:outline-2 focus:outline-[#C05633]"
                  />
                )}
              </form>
            </>
          )}
        </div>

        {/* Footer totals & submit */}
        {items.length > 0 && !confirmedOrderId && (
          <div className="px-6 py-4 border-t border-[#D6C6AE] bg-[#FBF7EE] space-y-3">
            <div className="space-y-1 text-sm">
              <div className="flex justify-between text-[#593E30]">
                <span>Зерно ({totalPacks} пач.)</span>
                <span className="tabular-nums">{subtotal} ₽</span>
              </div>
              <div className="flex justify-between text-[#593E30]">
                <span>Доставка</span>
                <span className="tabular-nums">
                  {deliveryCost === 0 ? 'Бесплатно' : `${deliveryCost} ₽`}
                </span>
              </div>
              <div className="flex justify-between font-bold text-base text-[#261710] pt-1.5 border-t border-[#E4D6C0]">
                <span>Итого к оплате</span>
                <span className="font-display text-2xl text-[#C05633] tabular-nums">
                  {finalTotal} ₽
                </span>
              </div>
            </div>

            <button
              type="submit"
              form="checkout-form"
              className="w-full py-3.5 rounded-full bg-[#C05633] text-[#FBF7EE] text-sm font-semibold hover:bg-[#A14424] active:translate-y-px transition-all cursor-pointer"
            >
              Оформить заказ · {finalTotal} ₽
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
