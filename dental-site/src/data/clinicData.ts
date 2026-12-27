export type ServiceIconKey = 'shield' | 'layers' | 'align' | 'sun' | 'smile';
export type BenefitIconKey = 'gem' | 'shield' | 'heart' | 'smile' | 'wallet';

export interface DentalService {
  id: string;
  index: string;
  title: string;
  priceFrom: string;
  summary: string;
  details: string[];
  duration: string;
  promoLabel?: string;
  featured?: boolean;
  icon: ServiceIconKey;
  image: string;
  imageAlt: string;
  imageClassName?: string;
}

export interface ClinicBenefit {
  id: string;
  title: string;
  description: string;
  metric: string;
  icon: BenefitIconKey;
}

export interface AboutClinicPhoto {
  src: string;
  alt: string;
  caption: string;
}

export interface SmileCase {
  id: string;
  index: string;
  title: string;
  shortTitle: string;
  patientLabel: string;
  shadeChange: string;
  visits: string;
  doctorName: string;
  description: string;
  beforeImage: string;
  afterImage: string;
  beforeAlt: string;
  afterAlt: string;
}

export interface Doctor {
  id: string;
  name: string;
  role: string;
  experienceYears: string;
  specialization: string;
  educationNote: string;
  photo: string;
  alt: string;
}

export interface TreatmentStep {
  number: string;
  title: string;
  duration: string;
  description: string;
}

export interface PatientReview {
  id: string;
  author: string;
  procedure: string;
  date: string;
  doctorName: string;
  text: string;
}

export const HERO_IMAGE = {
  src: '/src/assets/images/hero_dental_clinic_1797532310103.jpg',
  alt: 'Светлый кабинет консультаций стоматологии «Белая линия» с мягким дневным светом, дубовым столом и мятными акцентами',
};

export const HERO_VISUAL = {
  src: '/src/assets/images/hero_tooth_ref_mint_1797621448121.jpg',
  foregroundSrc: '/src/assets/images/hero_tooth_ref_fg_1797621448121.png',
  alt: 'Гладкий белоснежный 3D-зуб под прозрачным защитным стеклянным куполом с зелёной веточкой, мягким свечением и светящимися линиями вокруг',
};

export const CONSULTATION_BANNER_IMAGE = {
  src: '/src/assets/images/banner_dental_chair_1797606195712.jpg',
  alt: 'Светлое современное стоматологическое кресло в спокойном кабинете клиники «Белая линия»',
};

export const HERO_GUARANTEES = [
  {
    value: '0 ₽',
    label: 'Первый приём 30 минут: осмотр врача, прицельный снимок и смета по этапам без обязательств',
  },
  {
    value: '100%',
    label: 'Фиксируем цену в договоре до укола — счёт не вырастет после лечения',
  },
  {
    value: 'до 3 лет',
    label: 'Письменная гарантия на пломбы, коронки и керамические виниры',
  },
];

export const DENTAL_SERVICES: DentalService[] = [
  {
    id: 'therapy',
    index: '01',
    title: 'Лечение зубов',
    priceFrom: 'от 4 200 ₽',
    summary:
      'Бережно лечим кариес, пульпит и меняем старые пломбы с увеличением, сохраняя максимум здоровых тканей.',
    details: [
      'Двухэтапная анестезия: сначала гель, затем тонкая безболезненная инъекция',
      'Изоляция зуба коффердамом и фотопротокол каждого этапа',
      'Эстетические композиты, точно совпадающие с оттенком эмали',
    ],
    duration: '45–60 минут',
    featured: true,
    icon: 'shield',
    image: '/src/assets/images/service_consultation_care_1797606199886.jpg',
    imageAlt: 'Врач-стоматолог спокойно обсуждает план лечения с пациентом на планшете',
    imageClassName: 'object-center',
  },
  {
    id: 'implantation',
    index: '02',
    title: 'Имплантация',
    priceFrom: 'от 32 000 ₽',
    summary:
      'Восстанавливаем один или несколько зубов по цифровому 3D-шаблону с минимальной травматичностью и спокойным восстановлением.',
    details: [
      'Проверенные системы Osstem (Корея) и Straumann (Швейцария)',
      'Пожизненная гарантия производителя на сам имплант',
      'Доступна рассрочка 0% без первого взноса до 24 месяцев',
    ],
    duration: 'от 30 минут за этап',
    promoLabel: 'Акция · 3D-КТ в подарок',
    featured: true,
    icon: 'layers',
    image: '/src/assets/images/hero_dental_clinic_1797532310103.jpg',
    imageAlt: 'Светлый кабинет имплантации и консультаций с мягким дневным светом',
    imageClassName: 'object-[65%_50%]',
  },
  {
    id: 'braces',
    index: '03',
    title: 'Брекеты',
    priceFrom: 'от 38 000 ₽',
    summary:
      'Исправляем прикус и положение зубов у подростков и взрослых: металлические, керамические системы и прозрачные элайнеры.',
    details: [
      'Цифровое моделирование результата до фиксации системы',
      'Прозрачный график контрольных визитов раз в 4–6 недель',
    ],
    duration: 'курс 12–18 месяцев',
    icon: 'align',
    image: '/src/assets/images/case2_after.jpg',
    imageAlt: 'Ровная естественная улыбка после ортодонтической и эстетической коррекции',
    imageClassName: 'object-center',
  },
  {
    id: 'whitening',
    index: '04',
    title: 'Отбеливание',
    priceFrom: 'от 18 500 ₽',
    summary:
      'Осветляем эмаль до 6–8 тонов с помощью щадящей лампы холодного света ZOOM 4 и обязательной реминерализацией.',
    details: [
      'Гель с аморфным фосфатом кальция снижает чувствительность',
      'Заметный и при этом естественный оттенок за одно посещение',
    ],
    duration: '60 минут',
    promoLabel: 'Акция · −20%',
    icon: 'sun',
    image: '/src/assets/images/case1_after.jpg',
    imageAlt: 'Светлая естественная улыбка после бережного отбеливания ZOOM 4',
    imageClassName: 'object-center',
  },
  {
    id: 'pediatric',
    index: '05',
    title: 'Детская',
    priceFrom: 'от 2 900 ₽',
    summary:
      'Адаптационные приёмы без страха и удержания: знакомимся с кабинетом, смотрим мультфильм и лечим в комфортном для ребёнка темпе.',
    details: [
      'Аппликационное обезболивание и цветные или классические пломбы',
      'Герметизация фиссур и бережная профилактика кариеса',
    ],
    duration: '30–40 минут',
    icon: 'smile',
    image: '/src/assets/images/service_pediatric_care_1797606201192.jpg',
    imageAlt: 'Доброжелательный детский стоматолог общается с улыбающимся мальчиком',
    imageClassName: 'object-[58%_62%] scale-[1.08]',
  },
];

export const WHY_CHOOSE_US: ClinicBenefit[] = [
  {
    id: 'specialists',
    title: 'Врачи со стажем 9–16 лет',
    description:
      'За 8 лет работы в Екатеринбурге собрали постоянную команду из 4 врачей. У хирурга-имплантолога — более 2 400 установленных имплантов, лечащий врач ведёт вас от первого снимка до гарантийного осмотра.',
    metric: '2 400+ имплантов',
    icon: 'shield',
  },
  {
    id: 'honest-prices',
    title: 'Смета в договоре до старта',
    description: 'В чеке ровно та сумма, что согласовали на осмотре. Без доплат за снимок и коффердам.',
    metric: '0 скрытых строк',
    icon: 'wallet',
  },
  {
    id: 'atmosphere',
    title: 'Двухэтапная анестезия',
    description: 'Сначала охлаждающий гель на 2 минуты, затем тонкая игла. На лечение кариеса выделяем 60 минут.',
    metric: '60 мин на приём',
    icon: 'smile',
  },
  {
    id: 'equipment',
    title: 'Автоклав класса B',
    description: 'Стерилизуем инструменты при 134 °C и вскрываем крафт-пакет прямо при вас в кресле.',
    metric: '134 °C цикл',
    icon: 'gem',
  },
  {
    id: 'approach',
    title: '3 кабинета без очередей',
    description: 'Записываем с запасом 15 минут между пациентами. Ждать в коридоре не приходится.',
    metric: 'до 15 мин на звонок',
    icon: 'heart',
  },
];

export const ABOUT_CLINIC = {
  heading: 'О клинике',
  description:
    'Небольшая стоматология на ул. Малышева, 42 — открылись в 2018 году. У нас всего 3 отдельных кабинета и 4 постоянных врача: без потока по 15 минут на человека, очередей у ресепшена и навязанных процедур.',
  photos: [
    {
      src: '/src/assets/images/hero_dental_clinic_1797532310103.jpg',
      alt: 'Кабинет консультаций и приёма с естественным дневным светом и мягкими мятными шкафами',
      caption: 'Основной кабинет приёма — 60 минут на одного пациента',
    },
    {
      src: '/src/assets/images/about_reception_lounge_1797606196846.jpg',
      alt: 'Светлая зона ресепшен стоматологии «Белая линия» с дубовой стойкой и живой зеленью',
      caption: 'Ресепшен: оформление за 5 минут',
    },
    {
      src: '/src/assets/images/about_waiting_area_1797606196816.jpg',
      alt: 'Уютная зона ожидания со светлым диваном, чаем и видом на зелень',
      caption: 'Тихая зона ожидания с водой и чаем',
    },
  ] satisfies AboutClinicPhoto[],
  facts: [
    {
      title: 'Стерилизация класса B при 134 °C',
      text: 'Все наконечники и инструменты проходят 3 этапа очистки и цикл в автоклаве класса B. Крафт-пакет с индикатором вскрывается только после того, как вы сели в кресло.',
    },
    {
      title: 'Работа с увеличением 4×',
      text: 'Видим границу кариеса точно и не убираем лишнюю здоровую эмаль. Каждый этап фиксируем на фото.',
    },
    {
      title: 'Парковка и точное время',
      text: '5 минут пешком от м. «Площадь 1905 года». Если едете на машине — откроем бесплатную парковку во дворе по звонку.',
    },
  ],
};

export const SMILE_CASES: SmileCase[] = [
  {
    id: 'zoom-whitening',
    index: '01',
    title: 'Отбеливание ZOOM 4',
    shortTitle: 'Отбеливание ZOOM 4',
    patientLabel: 'Мария, 28 лет',
    shadeChange: 'A3.5 → B1',
    visits: '1 визит · 60 мин',
    doctorName: 'Елена Смирнова',
    description:
      'Убрали стойкое потемнение эмали от кофе и чая. После процедуры провели укрепляющую реминерализацию — чувствительность не появилась даже в первый вечер.',
    beforeImage: '/src/assets/images/case1_before.jpg',
    afterImage: '/src/assets/images/case1_after.jpg',
    beforeAlt: 'Улыбка пациентки до отбеливания ZOOM 4 с тёплым оттенком эмали',
    afterAlt: 'Улыбка пациентки после отбеливания ZOOM 4 со светлой естественной эмалью',
  },
  {
    id: 'emax-veneers',
    index: '02',
    title: 'Керамические виниры E.max',
    shortTitle: 'Виниры E.max',
    patientLabel: 'Ольга, 42 года',
    shadeChange: 'A3.5 → B1 (6 зубов)',
    visits: '2 визита · 10 дней',
    doctorName: 'Елена Смирнова',
    description:
      'Выровняли неравномерный оттенок и скрыли потемневшие старые реставрации в зоне улыбки. Сохранили естественную полупрозрачность режущего края без эффекта «искусственной» белизны.',
    beforeImage: '/src/assets/images/case2_before.jpg',
    afterImage: '/src/assets/images/case2_after.jpg',
    beforeAlt: 'Улыбка пациентки до установки керамических виниров с неравномерным тоном эмали',
    afterAlt: 'Улыбка пациентки после установки керамических виниров с ровным светлым оттенком',
  },
  {
    id: 'airflow-hygiene',
    index: '03',
    title: 'Гигиена Air-Flow и полировка',
    shortTitle: 'Гигиена и полировка',
    patientLabel: 'Артём, 31 год',
    shadeChange: 'Снятие пигмента · A1',
    visits: '1 визит · 50 мин',
    doctorName: 'Сергей Морозов',
    description:
      'Мягко сняли плотный пигментированный налёт у линии дёсен и между зубами порошком на основе эритритола, затем отполировали поверхность и покрыли защитным фторлаком.',
    beforeImage: '/src/assets/images/case3_before.jpg',
    afterImage: '/src/assets/images/case3_after.jpg',
    beforeAlt: 'Улыбка пациента до профессиональной гигиены Air-Flow с налётом и тёплым тоном',
    afterAlt: 'Улыбка пациента после профессиональной гигиены Air-Flow с чистой светлой эмалью',
  },
];

export const DOCTORS: Doctor[] = [
  {
    id: 'smirnova',
    name: 'Елена Смирнова',
    role: 'Главный врач, терапевт',
    experienceYears: 'Стаж 14 лет',
    specialization: 'Лечение под микроскопом, эстетические реставрации и виниры E.max',
    educationNote: 'УГМУ, стажировка в Мюнхене',
    photo: '/src/assets/images/doctor_elena_smirnova_1797532308633.jpg',
    alt: 'Елена Смирнова — главный врач и стоматолог-терапевт клиники «Белая линия»',
  },
  {
    id: 'volkov',
    name: 'Дмитрий Волков',
    role: 'Хирург-имплантолог',
    experienceYears: 'Стаж 16 лет',
    specialization: 'Бережная имплантация по 3D-шаблонам, атравматичное удаление зубов',
    educationNote: 'Более 2 400 установленных имплантов',
    photo: '/src/assets/images/doctor_dmitry_volkov_1797532312034.jpg',
    alt: 'Дмитрий Волков — хирург-имплантолог клиники «Белая линия»',
  },
  {
    id: 'kuznetsova',
    name: 'Анна Кузнецова',
    role: 'Врач-ортодонт',
    experienceYears: 'Стаж 9 лет',
    specialization: 'Исправление прикуса брекетами и элайнерами у взрослых и подростков',
    educationNote: 'Цифровое планирование 3D-улыбки',
    photo: '/src/assets/images/doctor_anna_kuznetsova_1797532310875.jpg',
    alt: 'Анна Кузнецова — врач-ортодонт клиники «Белая линия»',
  },
  {
    id: 'morozov',
    name: 'Сергей Морозов',
    role: 'Детский и эстетический врач',
    experienceYears: 'Стаж 11 лет',
    specialization: 'Адаптационное лечение детей без слёз, гигиена Air-Flow и профилактика',
    educationNote: 'Сертифицированный специалист по мягкой адаптации',
    photo: '/src/assets/images/doctor_sergey_morozov_1797532312368.jpg',
    alt: 'Сергей Морозов — детский и эстетический стоматолог клиники «Белая линия»',
  },
];

export const TREATMENT_STEPS: TreatmentStep[] = [
  {
    number: '01',
    title: 'Знакомство и спокойная беседа',
    duration: '10 минут',
    description:
      'Встречаем в тихой зоне отдыха, знакомимся с врачом за столом — а не сразу в кресле. Вы рассказываете, что беспокоит и чего боитесь, и мы договариваемся о комфортном темпе.',
  },
  {
    number: '02',
    title: 'Точная цифровая диагностика',
    duration: '10 минут',
    description:
      'Делаем аккуратный осмотр и цифровой снимок. Показываем состояние зубов на большом экране и объясняем всё простыми словами, без сложных медицинских терминов.',
  },
  {
    number: '03',
    title: 'План и фиксированная цена',
    duration: '10 минут',
    description:
      'Готовим наглядный план: что важно вылечить сейчас, а что спокойно подождёт. Вы получаете точную сумму с расшифровкой и фиксируете её в договоре до старта.',
  },
  {
    number: '04',
    title: 'Бережное лечение без боли',
    duration: 'от 30 минут',
    description:
      'Сначала наносим охлаждающий аппликационный гель, чтобы вы не почувствовали даже укол. Всегда можно поднять руку и сделать короткую паузу на отдых или воду.',
  },
  {
    number: '05',
    title: 'Памятка, гарантия и поддержка',
    duration: 'после визита',
    description:
      'Отдаём письменную гарантию и простые рекомендации по уходу. На следующий день администратор напишет, чтобы убедиться, что вы чувствуете себя хорошо.',
  },
];

export const PATIENT_REVIEWS: PatientReview[] = [
  {
    id: 'review-2',
    author: 'Максим Лебедев',
    procedure: 'Имплантация в рассрочку · 12 мес.',
    date: 'Октябрь 2026',
    doctorName: 'Дмитрий Волков',
    text: 'Больше всего переживал, что в процессе появятся доплаты за снимок, анестезию или временную коронку. На первой бесплатной консультации мне распечатали подробную смету на 72 000 ₽ — в итоге сумма в чеке совпала ровно до рубля. Рассрочку 0% на 12 месяцев оформили по паспорту за 10 минут, платил ровно по 6 000 ₽ в месяц. Само удаление и установка импланта прошли за 40 минут без боли.',
  },
  {
    id: 'review-1',
    author: 'Екатерина Соколова',
    procedure: 'Лечение 3 зубов · 2 визита',
    date: 'Ноябрь 2026',
    doctorName: 'Елена Смирнова',
    text: 'Не была у стоматолога 5 лет из-за страха боли. Сначала поговорили за столом, потом нанесли гель — укол не почувствовала. За 2 визита по часу закрыли 3 кариеса, цена в договоре не сдвинулась.',
  },
  {
    id: 'review-3',
    author: 'Наталья Орлова',
    procedure: 'Детский приём · 40 мин',
    date: 'Сентябрь 2026',
    doctorName: 'Сергей Морозов',
    text: 'Приводила сына 6 лет после неудачного приёма в другой клинике. Врач дал ему самому нажать кнопку кресла, включил мультфильм и вылечил молочный зуб без единой слезы за 35 минут.',
  },
];

export const CLINIC_INFO = {
  brand: 'Белая линия',
  legalName: 'ООО «Белая линия»',
  city: 'Екатеринбург',
  address: 'ул. Малышева, 42, 1 этаж',
  fullAddress: 'г. Екатеринбург, ул. Малышева, 42',
  metro: '5 минут пешком от м. «Площадь 1905 года»',
  phoneDisplay: '+7 (343) 289-41-20',
  phoneHref: 'tel:+73432894120',
  email: 'hello@belayaliniya-ekb.ru',
  hours: 'Ежедневно с 09:00 до 21:00',
  parking: 'Бесплатная гостевая парковка во дворе по звонку',
  licenseNumber: '№ Л041-01021-66/00348912',
  licenseDate: '14.03.2022',
  licenseIssuer: 'Министерство здравоохранения Свердловской области',
  licenseScope:
    'При оказании первичной доврачебной, врачебной и специализированной медико-санитарной помощи в амбулаторных условиях по: стоматологии терапевтической, хирургической, ортопедической, детской, ортодонтии, рентгенологии.',
  ogrn: '1186658042190',
  inn: '6671089432',
  // General Yekaterinburg city-center initial viewport; exact pin is refined via Places API when available.
  initialCenter: { lat: 56.8342, lng: 60.5997 },
};
