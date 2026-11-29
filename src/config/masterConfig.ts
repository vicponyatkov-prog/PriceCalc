export interface PriceOption {
  id: string;
  label: string;
  price: number;
}

export interface MasterConfig {
  brandName: string;
  masterName: string;
  homeCity: string;
  coverageArea: string;
  city: string;
  phoneDisplay: string;
  whatsappPhone: string;
  telegramUsername: string;
  legalName: string;
  inn: string;
  email: string;
  siteUrl: string;
  accentColor: string;
  workHours: string;
  categories: {
    sofa: { label: string; title: string; description: string };
    armchair: { label: string; title: string; description: string };
    mattress: { label: string; title: string; description: string };
    chair: { label: string; title: string; description: string };
    other: { label: string; title: string; description: string };
  };
  rules: {
    minOrderAmount: number;
    outOfTownFee: number;
    heavyDirtPercent: number;
    mattressSecondSidePercent: number;
  };
  prices: {
    sofa: PriceOption[];
    armchair: PriceOption[];
    mattress: PriceOption[];
    chair: PriceOption[];
  };
}

export const masterConfig: MasterConfig = {
  brandName: 'ЧистоДом',
  masterName: 'Максим',
  homeCity: 'Трехгорный',
  coverageArea: 'Челябинская область',
  city: 'Трехгорный и Челябинская область',
  phoneDisplay: '+7 (982) 105-99-78',
  whatsappPhone: '79821059978',
  telegramUsername: 'maxx7g',
  legalName: 'Иванов Алексей Сергеевич (Самозанятый / ИП)',
  inn: '000000000000',
  email: 'info@example.ru',
  siteUrl: 'https://master-clean.ru',
  accentColor: '#0284c7',
  workHours: 'Ежедневно с 09:00 до 21:00',
  categories: {
    sofa: { label: 'Диван', title: 'Диван', description: 'Выберите конфигурацию дивана' },
    armchair: { label: 'Кресло', title: 'Кресло', description: 'Укажите тип кресла' },
    mattress: { label: 'Матрас', title: 'Матрас', description: 'Выберите размер и сторону чистки' },
    chair: { label: 'Стул', title: 'Стул', description: 'Что нужно почистить?' },
    other: { label: 'Другое', title: 'Другая мебель', description: 'Предмет, для которого нужна индивидуальная оценка' },
  },
  rules: {
    minOrderAmount: 2500,
    outOfTownFee: 700,
    heavyDirtPercent: 25,
    mattressSecondSidePercent: 60,
  },
  prices: {
    sofa: [
      { id: 'sofa-2', label: '2 места', price: 2200 },
      { id: 'sofa-3', label: '3 места', price: 2800 },
      { id: 'sofa-corner', label: 'Угловой', price: 3600 },
    ],
    armchair: [
      { id: 'armchair-std', label: 'Обычное', price: 1100 },
      { id: 'armchair-recliner', label: 'Реклайнер', price: 1600 },
    ],
    mattress: [
      { id: 'mattress-single', label: 'Односпальный', price: 1500 },
      { id: 'mattress-double', label: 'Двуспальный', price: 2400 },
    ],
    chair: [
      { id: 'chair-seat', label: 'Только сиденье', price: 350 },
      { id: 'chair-back', label: 'Сиденье со спинкой', price: 550 },
    ],
  },
};
