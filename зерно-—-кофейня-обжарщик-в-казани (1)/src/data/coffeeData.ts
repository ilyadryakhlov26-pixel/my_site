import heroCupBeansImg from '../assets/images/hero_cup_beans_1797362808738.jpg';
import baristaHandsImg from '../assets/images/barista_hands_cafe_1797362809954.jpg';
import beansRoastImg from '../assets/images/beans_macro_roast_1797362808052.jpg';

import bagEthiopiaImg from '../assets/images/bag_ethiopia.webp';
import bagGuatemalaImg from '../assets/images/bag_guatemala.webp';
import bagColombiaImg from '../assets/images/bag_colombia.webp';
import bagKenyaImg from '../assets/images/bag_kenya.webp';
import bagBrazilImg from '../assets/images/bag_brazil.webp';
import bagSumatraImg from '../assets/images/bag_sumatra.webp';

export type RoastCategory = 'light' | 'medium-light' | 'medium' | 'dark';

export type GrindType = 'whole' | 'turka' | 'filter' | 'machine';

export interface CoffeeVariety {
  id: string;
  name: string;
  labelLines: [string, string];
  labelAccent: string;
  lotNumber: string;
  country: string;
  region: string;
  altitude: string;
  process: string;
  notes: string[];
  flavorProfile: string;
  roastLabel: string;
  roastShortLabel: string;
  roastCategory: RoastCategory;
  roastPercent: number;
  roastDots: number; // 1-5
  acidity: number; // 1-5
  sweetness: number; // 1-5
  body: number; // 1-5
  price250g: number;
  badge?: 'новинка' | 'хит';
  recommendedFor: string[];
  imageUrl: string;
  imageAlt: string;
}

export interface BrewQuestion {
  id: 'turka' | 'machine' | 'filter';
  methodName: string;
  question: string;
  shortHint: string;
  explanation: string;
  recommendedCoffeeId: string;
  grindTip: string;
  brewSpec: string;
}

export type DrinkLayerTone =
  | 'espresso'
  | 'crema'
  | 'filter'
  | 'water'
  | 'milk'
  | 'foam'
  | 'cream'
  | 'tonic'
  | 'ice';

export interface DrinkLayer {
  label: string;
  ratio: number; // percentage, sum = 100 (ordered bottom to top)
  tone: DrinkLayerTone;
}

export interface CafeDrink {
  id: string;
  name: string;
  volume: string;
  price: number;
  note?: string;
  servingTemp: 'горячий' | 'холодный';
  intensity: string;
  layers: DrinkLayer[];
}

export interface CustomerReview {
  id: string;
  author: string;
  context: string;
  text: string;
  coffeePurchased: string;
}

export const HERO_IMAGE = heroCupBeansImg;
export const BARISTA_IMAGE = baristaHandsImg;
export const BEANS_ROAST_IMAGE = beansRoastImg;

const RUSSIAN_MONTHS_GENITIVE = [
  'января',
  'февраля',
  'марта',
  'апреля',
  'мая',
  'июня',
  'июля',
  'августа',
  'сентября',
  'октября',
  'ноября',
  'декабря',
];

/** Returns the most recent Monday or Thursday roast date formatted in Russian (e.g. «14 декабря»). */
export function getLatestRoastDateLabel(now: Date = new Date()): string {
  const date = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  for (let i = 0; i < 7; i += 1) {
    const day = date.getDay(); // 1 = Monday, 4 = Thursday
    if (day === 1 || day === 4) {
      break;
    }
    date.setDate(date.getDate() - 1);
  }
  return `${date.getDate()} ${RUSSIAN_MONTHS_GENITIVE[date.getMonth()]}`;
}

export const COFFEE_VARIETIES: CoffeeVariety[] = [
  {
    id: 'ethiopia-yirgacheffe',
    name: 'Эфиопия Иргачефф',
    labelLines: ['Эфиопия', 'Иргачефф'],
    labelAccent: '#5C6B3C',
    lotNumber: '04',
    country: 'Эфиопия',
    region: 'Гедео, кооператив Челбеса',
    altitude: '1950–2100 м',
    process: 'Мытая обработка',
    notes: ['Бергамот', 'Жасмин', 'Белый персик'],
    flavorProfile:
      'Чистая цветочная чашка с ярким ароматом бергамота, сладким белым персиком и долгим чайным послевкусием.',
    roastLabel: 'Светлая обжарка',
    roastShortLabel: 'светлая',
    roastCategory: 'light',
    roastPercent: 22,
    roastDots: 2,
    acidity: 4,
    sweetness: 4,
    body: 2,
    price250g: 740,
    badge: 'хит',
    recommendedFor: ['Фильтр', 'Воронка V60', 'Аэропресс'],
    imageUrl: bagEthiopiaImg,
    imageAlt:
      'Светлая крафтовая пачка кофе Зерно Эфиопия Иргачефф 250 г с клапаном дегазации, светлообжаренными зёрнами и цветком жасмина',
  },
  {
    id: 'kenya-nyeri',
    name: 'Кения Ньери',
    labelLines: ['Кения', 'Ньери'],
    labelAccent: '#5C6B3C',
    lotNumber: '09',
    country: 'Кения',
    region: 'Склоны горы Кения, округ Ньери',
    altitude: '1850 м',
    process: 'Кенийская двойная мытая',
    notes: ['Чёрная смородина', 'Грейпфрут', 'Клюква'],
    flavorProfile:
      'Искристая ягодная сочность с акцентом чёрной смородины и цитрусовой свежестью грейпфрута. Идеальна для утреннего фильтра.',
    roastLabel: 'Светлая обжарка',
    roastShortLabel: 'светлая',
    roastCategory: 'light',
    roastPercent: 18,
    roastDots: 1,
    acidity: 5,
    sweetness: 4,
    body: 3,
    price250g: 790,
    badge: 'новинка',
    recommendedFor: ['Воронка V60', 'Фильтр-кофеварка', 'Кемекс'],
    imageUrl: bagKenyaImg,
    imageAlt:
      'Матовая оливковая крафтовая пачка кофе Зерно Кения Ньери 250 г с клапаном дегазации, зёрнами и ягодами чёрной смородины',
  },
  {
    id: 'colombia-huila',
    name: 'Колумбия Уила',
    labelLines: ['Колумбия', 'Уила'],
    labelAccent: '#C05633',
    lotNumber: '11',
    country: 'Колумбия',
    region: 'Департамент Уила, ферма Эль-Паисо',
    altitude: '1750 м',
    process: 'Мытая с ферментацией 36 ч',
    notes: ['Красное яблоко', 'Тёмный виноград', 'Тростниковый сахар'],
    flavorProfile:
      'Сочная карамельная сладость красного яблока и спелого винограда с деликатной какао-горчинкой на остывании.',
    roastLabel: 'Светло-средняя',
    roastShortLabel: 'светло-средняя',
    roastCategory: 'medium-light',
    roastPercent: 42,
    roastDots: 3,
    acidity: 3,
    sweetness: 5,
    body: 3,
    price250g: 710,
    badge: 'новинка',
    recommendedFor: ['Кофемашина', 'Фильтр', 'Гейзер'],
    imageUrl: bagColombiaImg,
    imageAlt:
      'Матовая терракотовая крафтовая пачка кофе Зерно Колумбия Уила 250 г с клапаном дегазации и обжаренными зёрнами',
  },
  {
    id: 'guatemala-antigua',
    name: 'Гватемала Антигуа',
    labelLines: ['Гватемала', 'Антигуа'],
    labelAccent: '#A14424',
    lotNumber: '14',
    country: 'Гватемала',
    region: 'Долина Антигуа, вулканическая почва',
    altitude: '1550 м',
    process: 'Мытая обработка',
    notes: ['Горький шоколад', 'Грецкий орех', 'Печёное яблоко'],
    flavorProfile:
      'Классический плотный баланс: благородный горький шоколад, обволакивающий орех и тёплая сладость печёного яблока.',
    roastLabel: 'Средняя обжарка',
    roastShortLabel: 'средняя',
    roastCategory: 'medium',
    roastPercent: 60,
    roastDots: 4,
    acidity: 2,
    sweetness: 4,
    body: 4,
    price250g: 680,
    recommendedFor: ['Кофемашина', 'Рожок', 'Турка'],
    imageUrl: bagGuatemalaImg,
    imageAlt:
      'Классическая крафтовая пачка кофе Зерно Гватемала Антигуа 250 г с клапаном дегазации, зёрнами и грецким орехом',
  },
  {
    id: 'brazil-mogiana',
    name: 'Бразилия Можиана',
    labelLines: ['Бразилия', 'Можиана'],
    labelAccent: '#7C4B2D',
    lotNumber: '17',
    country: 'Бразилия',
    region: 'Штат Сан-Паулу, Можиана',
    altitude: '1100 м',
    process: 'Натуральная сушка на солнце',
    notes: ['Молочный шоколад', 'Жареный фундук', 'Мягкая карамель'],
    flavorProfile:
      'Сливочное тело и почти полное отсутствие кислинки. Раскрывается нотами молочного шоколада, лесного ореха и сливочной ириски.',
    roastLabel: 'Средняя обжарка',
    roastShortLabel: 'средняя',
    roastCategory: 'medium',
    roastPercent: 56,
    roastDots: 3,
    acidity: 1,
    sweetness: 5,
    body: 4,
    price250g: 620,
    badge: 'хит',
    recommendedFor: ['Кофемашина', 'Турка', 'Капучино дома'],
    imageUrl: bagBrazilImg,
    imageAlt:
      'Тёплая коричневая крафтовая пачка кофе Зерно Бразилия Можиана 250 г с клапаном дегазации, зёрнами и фундуком',
  },
  {
    id: 'sumatra-mandheling',
    name: 'Суматра Манделинг',
    labelLines: ['Суматра', 'Манделинг'],
    labelAccent: '#261710',
    lotNumber: '21',
    country: 'Индонезия',
    region: 'Северная Суматра, плато Ачех',
    altitude: '1400 м',
    process: 'Вет-халл (гилинг басах)',
    notes: ['Тёмный шоколад', 'Кардамон', 'Кедр'],
    flavorProfile:
      'Густой, пряный и бархатистый сорт с нотами тёмного какао, тёплого кардамона и древесной глубиной для неспешной турки.',
    roastLabel: 'Тёмная обжарка',
    roastShortLabel: 'тёмная',
    roastCategory: 'dark',
    roastPercent: 86,
    roastDots: 5,
    acidity: 1,
    sweetness: 3,
    body: 5,
    price250g: 660,
    recommendedFor: ['Турка', 'Эспрессо', 'Френч-пресс'],
    imageUrl: bagSumatraImg,
    imageAlt:
      'Тёмно-шоколадная матовая крафтовая пачка кофе Зерно Суматра Манделинг 250 г с клапаном дегазации, зёрнами и кардамоном',
  },
];

export const BREW_QUESTIONS: BrewQuestion[] = [
  {
    id: 'turka',
    methodName: 'Турка',
    question: 'Варите кофе в турке на плите или песке?',
    shortHint: 'Плотное тело без резкой кислинки',
    explanation:
      'Для турки лучше всего подходят сорта средней и тёмной обжарки с шоколадно-пряным профилем — они дают густую кремовую пенку и сладкую плотность без лишней кислотности.',
    recommendedCoffeeId: 'sumatra-mandheling',
    grindTip: 'Помолем «в пыль» под джезву по вашей просьбе при заказе',
    brewSpec: '9 г на 100 мл · 3–4 мин до первого подъёма шапки',
  },
  {
    id: 'machine',
    methodName: 'Кофемашина',
    question: 'Готовите в автоматической или рожковой кофемашине?',
    shortHint: 'Для эспрессо и мягких молочных напитков',
    explanation:
      'В эспрессо и под молоком лучше всего раскрываются сладкие бразильские и центральноамериканские лоты: карамель, фундук и молочный шоколад не теряются в капучино.',
    recommendedCoffeeId: 'brazil-mogiana',
    grindTip: 'В зёрнах для встроенной кофемолки или точный помол под рожок',
    brewSpec: '18 г → 36–40 мл · 93 °C · 26–30 сек',
  },
  {
    id: 'filter',
    methodName: 'Фильтр',
    question: 'Любите капельную кофеварку, воронку V60 или френч-пресс?',
    shortHint: 'Яркий аромат цветов, ягод и чистая чашка',
    explanation:
      'Светлая обжарка сохраняет природную ароматику высокогорных ягод и цветов. В фильтре напиток получается прозрачным, сочным и лёгким — как фруктовый чай с плотной сладостью.',
    recommendedCoffeeId: 'ethiopia-yirgacheffe',
    grindTip: 'Средне-крупный помол под фильтр или свежие целые зёрна',
    brewSpec: '15 г на 250 мл · 94 °C · 2:45–3:00 мин',
  },
];

export const CAFE_MENU: CafeDrink[] = [
  {
    id: 'espresso',
    name: 'Эспрессо',
    volume: '40 мл',
    price: 170,
    note: 'На Бразилии или лоте недели',
    servingTemp: 'горячий',
    intensity: 'Высокая плотность',
    layers: [
      { label: 'Эспрессо', ratio: 84, tone: 'espresso' },
      { label: 'Крема', ratio: 16, tone: 'crema' },
    ],
  },
  {
    id: 'americano',
    name: 'Американо',
    volume: '200 мл',
    price: 200,
    servingTemp: 'горячий',
    intensity: 'Мягкий баланс',
    layers: [
      { label: 'Эспрессо', ratio: 22, tone: 'espresso' },
      { label: 'Горячая вода', ratio: 78, tone: 'water' },
    ],
  },
  {
    id: 'filter-day',
    name: 'Фильтр дня',
    volume: '250 мл',
    price: 230,
    note: 'Эфиопия Иргачефф / Кения Ньери',
    servingTemp: 'горячий',
    intensity: 'Чистый и ягодный',
    layers: [{ label: 'Фильтр-кофе', ratio: 100, tone: 'filter' }],
  },
  {
    id: 'cappuccino',
    name: 'Капучино',
    volume: '250 мл',
    price: 260,
    servingTemp: 'горячий',
    intensity: 'Сливочный и сладкий',
    layers: [
      { label: 'Эспрессо', ratio: 20, tone: 'espresso' },
      { label: 'Молоко', ratio: 46, tone: 'milk' },
      { label: 'Пенка', ratio: 34, tone: 'foam' },
    ],
  },
  {
    id: 'flat-white',
    name: 'Флэт уайт',
    volume: '200 мл',
    price: 270,
    servingTemp: 'горячий',
    intensity: 'Яркий кофейный вкус',
    layers: [
      { label: 'Двойной эспрессо', ratio: 36, tone: 'espresso' },
      { label: 'Молоко', ratio: 48, tone: 'milk' },
      { label: 'Тонкая пенка', ratio: 16, tone: 'foam' },
    ],
  },
  {
    id: 'latte',
    name: 'Латте',
    volume: '320 мл',
    price: 290,
    servingTemp: 'горячий',
    intensity: 'Нежный молочный',
    layers: [
      { label: 'Эспрессо', ratio: 16, tone: 'espresso' },
      { label: 'Молоко', ratio: 66, tone: 'milk' },
      { label: 'Пенка', ratio: 18, tone: 'foam' },
    ],
  },
  {
    id: 'raf-vanilla',
    name: 'Раф с ванилью',
    volume: '300 мл',
    price: 330,
    note: 'Натуральный стручок мадагаскарской ванили',
    servingTemp: 'горячий',
    intensity: 'Десертный и бархатный',
    layers: [
      { label: 'Эспрессо', ratio: 18, tone: 'espresso' },
      { label: 'Сливки и ваниль', ratio: 62, tone: 'cream' },
      { label: 'Воздушная пенка', ratio: 20, tone: 'foam' },
    ],
  },
  {
    id: 'espresso-tonic',
    name: 'Эспрессо-тоник',
    volume: '280 мл',
    price: 310,
    note: 'С долькой розового грейпфрута',
    servingTemp: 'холодный',
    intensity: 'Освежающий цитрус',
    layers: [
      { label: 'Лёд', ratio: 28, tone: 'ice' },
      { label: 'Тоник и грейпфрут', ratio: 50, tone: 'tonic' },
      { label: 'Эспрессо', ratio: 22, tone: 'espresso' },
    ],
  },
];

export const CUSTOMER_REVIEWS: CustomerReview[] = [
  {
    id: 'rev-1',
    author: 'Алина Сафина',
    context: 'Казань · берёт Бразилию для рожка каждую неделю',
    text: 'Заказываю по две пачки к выходным — курьер привозит ещё тёплым после обжарки во вторник. На пачке всегда точная дата, а Бразилия Можиана в капучино просто сладкая без всякого сахара.',
    coffeePurchased: 'Бразилия Можиана',
  },
  {
    id: 'rev-2',
    author: 'Тимур Галиуллин',
    context: 'Казань · заходит утром перед работой на Профсоюзную',
    text: 'Очень тёплое место без пафоса: пахнет свежей обжаркой прямо с порога. Ребята подсказали Эфиопию под домашний V60 и даже настроили мне помол — теперь утро начинается совсем по-другому.',
    coffeePurchased: 'Эфиопия Иргачефф',
  },
  {
    id: 'rev-3',
    author: 'Мария Кравцова',
    context: 'Набережные Челны · доставка СДЭК',
    text: 'Попробовала у друзей в Казани Суматру в турке, теперь заказываю в Челны СДЭКом по три пачки, чтобы доставка была бесплатной. Приезжает за два дня, аромат на всю кухню.',
    coffeePurchased: 'Суматра Манделинг',
  },
];

export const GRIND_LABELS: Record<GrindType, string> = {
  whole: 'В зёрнах',
  turka: 'Под турку',
  filter: 'Под фильтр / френч-пресс',
  machine: 'Под кофемашину',
};

export const CAFE_INFO = {
  name: 'Зерно',
  city: 'Казань',
  address: 'ул. Профсоюзная, 18',
  district: 'Вахитовский район, 4 минуты от метро «Кремлёвская»',
  hoursDaily: 'Ежедневно, 08:00–21:00',
  roastDay:
    'Обжариваем по понедельникам и четвергам — раз в 7 дней свежее поступление на полку',
  phone: '+7 (843) 212-48-19',
  instagramHandle: '@zerno.kzn',
  instagramUrl: 'https://instagram.com/zerno.kzn',
  twoGisUrl:
    'https://2gis.ru/kazan/search/%D1%83%D0%BB.%20%D0%9F%D1%80%D0%BE%D1%84%D1%81%D0%BE%D1%8E%D0%B7%D0%BD%D0%B0%D1%8F%2C%2018',
};
