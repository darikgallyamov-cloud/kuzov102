import { FestiveToyEasterEgg } from './components/FestiveToyEasterEgg';
import { Models200Catalog } from './components/Models200Catalog';
import { SmartCartExtras } from './components/SmartCartExtras';
import { SuperStoreModules } from './components/SuperStoreModules';
import { LadaColorPicker, OneClickModal, MobileBottomBar, type OneClickItem } from './components/QuickConversionKit';
import { SnowballBattle } from './components/SnowballBattle';
import { useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  supabase,
  type Product,
  type CrossItem,
  type ReviewItem,
  type CartItem,
} from './lib/supabase';
import { POPULAR_VEHICLES, AUTO_PARTS_TREE } from './lib/catalog/vin-tree';
import { decodeVinAsync, type VinDecodeResult } from './lib/catalog/vin-decoder';
import { CarDiagramPicker } from './components/catalog/CarDiagramPicker';
import { calculateLoyaltyDiscount, applyDiscount } from './lib/loyalty/discounts';
import { CheckoutComparisonBox } from './components/checkout/CheckoutComparisonBox';
import {
  ProfileModal,
  type ClientSession,
  type GarageCar,
  type ProfileOrder,
} from './components/profile/ProfileModal';
import { AdminModal } from './components/admin/AdminModal';

const API_SEARCH_URL = 'https://api.xn--102-eddyr3a2b.xn--p1ai:9443/api/search';

interface SupplierOffer {
  brand: string;
  article: string;
  name: string;
  warehouse: string;
  price: number;
  quantity: number;
  is_cross: boolean;
}

const STORE_INFO = {
  brand: 'Кузов-102',
  domain: 'кузов102.рф',
  address: 'г. Уфа, бул. Хадии Давлетшиной, 16 (цокольный этаж)',
  schedule: 'Пн–Пт 10:00–19:00, Сб 10:00–17:00, Вс — выходной',
  phoneDisplay: '+7 (917) 475-78-59',
  phoneHref: 'tel:+79174757859',
  maxUrl: 'https://max.ru/u/f9LHodD0cOKNoxzoMYCwqdHXhBvgJikoQIZnDhKwP1ilou01NO97Cr8UGNU',
  MAXUrl: 'https://wa.me/79174757859',
  telegramUrl: 'https://t.me/+79174757859',
  avito1Url: 'https://www.avito.ru/brands/kuzov102',
  avito2Url: 'https://www.avito.ru/brands/i119512347',
  yandexUrl: 'https://yandex.ru/maps/?text=%D0%A3%D1%84%D0%B0%2C%20%D0%B1%D1%83%D0%BB%D1%8C%D0%B2%D0%B0%D1%80%20%D0%A5%D0%B0%D0%B4%D0%B8%D0%B8%20%D0%94%D0%B0%D0%B2%D0%BB%D0%B5%D1%82%D1%88%D0%B8%D0%BD%D0%BE%D0%B9%2C%2016%20%D0%9A%D1%83%D0%B7%D0%BE%D0%B2-102',
  legalName: 'ИП Галлямов Ильдар Рамилевич',
  inn: 'ИНН 027801891185',
  ogrn: 'ОГРНИП 321028000000577',
  email: 'kuzov102ufa@yandex.ru',
};

const PAYMENT_DETAILS = {
  method: 'Перевод по СБП / на карту',
  recipient: STORE_INFO.legalName + ' · ' + STORE_INFO.brand,
  phone: STORE_INFO.phoneDisplay,
  note: 'В комментарии к переводу укажите номер заказа и ваш телефон.',
};

const CATEGORIES = [
  'Все',
  'Бамперы',
  'Капоты',
  'Крылья',
  'Фары',
  'Стёкла',
  'Стёкла фар',
  'Панели передние (телевизоры)',
  'Крышки багажников',
  'Радиаторы основные',
  'Радиаторы отопителя',
  'Тормозные диски',
  'Тормозные колодки',
  'Суппорта',
  'Сцепления в сборе',
  'Двери',
  'Решётки',
  'Система охлаждения',
  'Кузовные детали',
  'Фильтры',
  'Разное',
];

const MINOR_PART_WORDS = [
  'креплен', 'крепеж', 'крепёж', 'кронштейн', 'заглушк', 'клипс', 'пистон',
  'болт', 'гайка', 'шайба', 'фиксатор', 'направляющ', 'катафот', 'омывател',
  'форсунк', 'рамка', 'молдинг', 'накладк', 'усилител', 'абсорбер', 'абсорб',
  'пыльник', 'датчик', 'разъем', 'разъём', 'фишка', 'патрон', 'лампа',
  'лампоч', 'петля', 'упор', 'замок', 'трос', 'уплотнител', 'ручка',
  'ограничител', 'пробка', 'крышка', 'хомут', 'патрубок', 'резинк',
  'втулк', 'скоба', 'защелк', 'защёлк', 'сетка', 'эмблем', 'значок',
  'подкрыл', 'брызговик', 'решетк', 'решётк', 'утеплител', 'шумоизоляц',
];

const KNOWN_BRANDS_RE = /([0-9])(Lada|ВАЗ|VAZ|Kia|Hyundai|Toyota|Renault|Chevrolet|Nissan|Ford|Skoda|Volkswagen|VW|Chery|Geely|Haval|Mazda|Opel|Mitsubishi|BMW|Mercedes|Audi|Honda|Suzuki|Daewoo|Ravon|Лада|ГАЗ|УАЗ)/gi;

const MODEL_TOKENS = [
  '2114', '2113', '2115', '2110', '2111', '2112', '2170', 'приор',
  'грант', '2190', '2191', 'вест', 'vesta', 'калин', '1118', 'солярис',
  'solaris', 'рио', 'rio', 'круз', 'cruze', 'авео', 'aveo', 'лачетти',
  'логан', 'logan', 'поло', 'polo', 'фокус', 'focus', 'некси', 'камри',
  'нив', '2107', '2105',
];

function looksLikeArticle(raw: string): boolean {
  const clean = raw.trim().replace(/[\s-]+/g, '');
  if (clean.length < 3) return false;
  if (!/^[a-z0-9а-яё]+$/i.test(clean)) return false;
  return /[0-9]/.test(clean) || /^[a-z]{3,}$/i.test(clean);
}

function formatTitle(raw: string): string {
  return String(raw || '')
    .replace(KNOWN_BRANDS_RE, '$1 $2')
    .replace(/\s+/g, ' ')
    .trim();
}

function formatBrand(brand?: string | null): string {
  const b = String(brand || '').trim();
  if (!b || b.toLowerCase() === 'разные марки') return '';
  return b;
}

function norm(val: unknown): string {
  return String(val ?? '').trim().toLowerCase().replace(/[^a-z0-9а-яё]/gi, '');
}

function normalizeImageUrl(raw?: string | null): string {
  if (!raw) return '';
  const first = String(raw).split('|')[0].trim();
  if (!first) return '';
  if (first.toLowerCase().startsWith('http://')) {
    return 'https://' + first.slice(7);
  }
  return first;
}

function isAgdlImage(url: string | null | undefined): boolean {
  return normalizeImageUrl(url).includes('agdl.ru');
}

function isMainPart(p: Product, activeCategory: string): boolean {
  const lower = (p.name || '').toLowerCase();
  const price = Number(p.price || 0);
  const hasMinor = MINOR_PART_WORDS.some((w) => lower.includes(w));
  if (activeCategory === 'Бамперы') return lower.includes('бампер') && !hasMinor && price >= 1200;
  if (activeCategory === 'Фары') {
    return (lower.includes('фара') || lower.includes('фонарь') || lower.includes('птф')) &&
      !['лампа', 'лампоч', 'разъем', 'разъём', 'фишка', 'патрон', 'креплен', 'кронштейн', 'корректор'].some((w) => lower.includes(w)) &&
      price >= 800;
  }
  if (activeCategory === 'Капоты') return lower.includes('капот') && !hasMinor && price >= 2500;
  if (activeCategory === 'Крылья') return (lower.includes('крыло') || lower.includes('крылья')) && !hasMinor && price >= 1200;
  if (activeCategory === 'Двери') return lower.includes('двер') && !hasMinor && price >= 3000;
  if (activeCategory === 'Решётки') return (lower.includes('решетк') || lower.includes('решётк')) && !['креплен', 'клипс', 'эмблем'].some((w) => lower.includes(w));
  if (activeCategory === 'Система охлаждения') return (lower.includes('радиатор') || lower.includes('вентилятор') || lower.includes('диффузор')) && !hasMinor && price >= 1200;
  if (activeCategory !== 'Все') return true;
  return (lower.includes('бампер') || lower.includes('фара') || lower.includes('капот') || lower.includes('крыло') || lower.includes('радиатор')) && !hasMinor && price >= 1500;
}

function getRelevanceScore(p: Product, activeCategory: string): number {
  let score = 0;
  if (p.in_stock !== false) score += 1000;
  if (isMainPart(p, activeCategory)) score += 500;
  if (isAgdlImage(p.image_url)) score += 100;
  if (Number(p.price || 0) >= 1000) score += 20;
  return score;
}

function PartPlaceholder({ category }: { category?: string | null }) {
  const cat = category || 'Кузовные детали';
  let pathD = 'M4 15h16l-1.5-5H5.5L4 15zm2 0v2h3v-2h6v2h3v-2';
  if (cat === 'Фары' || cat === 'Стёкла фар') pathD = 'M4 9c0-1.5 2-3 7-3s9 2.5 9 6-4 6-9 6-7-1.5-7-3V9zm4 1h5m-5 4h4';
  else if (cat === 'Капоты' || cat === 'Крылья') pathD = 'M3 15l4-7h10l4 7H3zm4-3h10';
  else if (cat.includes('Радиатор') || cat === 'Система охлаждения') pathD = 'M4 6h16v12H4V6zm3 3h10m-10 3h10m-10 3h10';
  else if (cat === 'Двери') pathD = 'M5 5h10l4 5v9H5V5zm3 3h5l2 3H8V8zm1 6h2';

  return (
    <div className="card-placeholder" aria-hidden="true">
      <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d={pathD} />
      </svg>
      <span>{cat}</span>
    </div>
  );
}

function ProductMedia({ item, title, fallbackUrl }: { item: Product; title: string; fallbackUrl: string }) {
  const [failed, setFailed] = useState(false);
  const directSrc = normalizeImageUrl(item.image_url);
  const isDirectGood = Boolean(directSrc && isAgdlImage(directSrc) && !failed);
  const finalSrc = isDirectGood ? directSrc : fallbackUrl;
  const isSample = !isDirectGood && Boolean(fallbackUrl);

  if (!finalSrc) return <PartPlaceholder category={item.category} />;
  return (
    <div className="card-img-wrap">
      <img src={finalSrc} alt={title} className="card-img" loading="lazy" referrerPolicy="no-referrer" onError={() => setFailed(true)} />
      {isSample && <span className="sample-badge">Образец</span>}
    </div>
  );
}

async function fetchAllRows<T>(table: string): Promise<T[]> {
  const pageSize = 1000;
  let from = 0;
  const rows: T[] = [];
  while (true) {
    const { data, error } = await supabase.from(table).select('*').range(from, from + pageSize - 1);
    if (error) throw new Error(table + ': ' + error.message);
    if (!data || data.length === 0) break;
    rows.push(...(data as T[]));
    if (data.length < pageSize) break;
    from += pageSize;
  }
  return rows;
}

export function getPartSlug(p: any): string {
  const map: Record<string, string> = {
    а:'a',б:'b',в:'v',г:'g',д:'d',е:'e',ё:'e',ж:'zh',з:'z',и:'i',й:'y',к:'k',л:'l',м:'m',
    н:'n',о:'o',п:'p',р:'r',с:'s',т:'t',у:'u',ф:'f',х:'h',ц:'ts',ч:'ch',ш:'sh',щ:'sch',
    ъ:'',ы:'y',ь:'',э:'e',ю:'yu',я:'ya'
  };
  const raw = String(p?.clean_article || p?.article || 'part').toLowerCase();
  const tr = raw.split('').map((c) => map[c] ?? c).join('').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'part';
  const idPart = String(p?.id || '').replace(/[^a-z0-9]/gi, '').slice(0, 8).toLowerCase();
  return tr + '-' + idPart;
}

function calcTezariusPrice(basePrice: number): number {
  const p = Number(basePrice) || 0;
  if (p <= 0) return 0;
  let markup = 1.25;
  if (p < 50) markup = 1.70;
  else if (p <= 100) markup = 1.60;
  else if (p <= 500) markup = 1.50;
  else if (p <= 10000) markup = 1.40;
  else if (p <= 30000) markup = 1.30;
  return Math.round(p * markup);
}

function App() {
  const [products, setProducts] = useState<Product[]>([]);
  const [crosses, setCrosses] = useState<CrossItem[]>([]);
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  const [activeModalProduct, setActiveModalProduct] = useState<Product | null>(null);
  const [query, setQuery] = useState(() => new URLSearchParams(window.location.search).get('q') || '');
  const [category, setCategory] = useState('Все');
  const [oneClickItem, setOneClickItem] = useState<OneClickItem | null>(null);
  const [cookieAccepted, setCookieAccepted] = useState(() => localStorage.getItem('kuzov102_cookie_ok') === '1');
  const [showToCatalog, setShowToCatalog] = useState(false);
  const [toBrand, setToBrand] = useState('LADA Vesta / Granta');
  const [onlyInStock, setOnlyInStock] = useState(false);
  const [hideMinor, setHideMinor] = useState(false);
  const [sortBy, setSortBy] = useState<'default' | 'price_asc' | 'price_desc'>('default');
  const [visibleCount, setVisibleCount] = useState(48);

  const [carPickerOpen, setCarPickerOpen] = useState(true);
  const [selectedMake, setSelectedMake] = useState(POPULAR_VEHICLES[0].make);
  const [selectedModel, setSelectedModel] = useState(POPULAR_VEHICLES[0].models[0].name);
  const [selectedGen, setSelectedGen] = useState(POPULAR_VEHICLES[0].models[0].generations[0]);
  const [selectedEngine, setSelectedEngine] = useState(POPULAR_VEHICLES[0].models[0].engines[0]);
  const [selectedTreeKey, setSelectedTreeKey] = useState('body');
  const [activeVehicle, setActiveVehicle] = useState<{ label: string; keywords: string[] } | null>(null);

  const [vinInputCheck, setVinInputCheck] = useState('');
  const [vinDecodeBusy, setVinDecodeBusy] = useState(false);
  const [vinDecoded, setVinDecoded] = useState<VinDecodeResult | null>(null);

  const [apiOffers, setApiOffers] = useState<SupplierOffer[]>([]);
  const [apiLoading, setApiLoading] = useState(false);
  const [apiError, setApiError] = useState('');
  const [apiQueriedCode, setApiQueriedCode] = useState('');
  const [apiBrandFilter, setApiBrandFilter] = useState('Все');
  const [apiOnlyDirect, setApiOnlyDirect] = useState(false);
  const [showAllDirect, setShowAllDirect] = useState(false); const [selectedDirectBrand, setSelectedDirectBrand] = useState('');

  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [carInfo, setCarInfo] = useState('');
  const [orderConsent, setOrderConsent] = useState(false);
  const [orderBusy, setOrderBusy] = useState(false);
  const [orderResult, setOrderResult] = useState<{ id: string; total: number } | null>(null);
  const [copied, setCopied] = useState(false);

  const [vinName, setVinName] = useState('');
  const [vinPhone, setVinPhone] = useState('');
  const [vinCode, setVinCode] = useState('');
  const [vinDetails, setVinDetails] = useState('');
  const [vinMessenger, setVinMessenger] = useState('MAX');
  const [vinConsent, setVinConsent] = useState(false);
  const [vinBusy, setVinBusy] = useState(false);
  const [vinResult, setVinResult] = useState('');
  const [vinError, setVinError] = useState('');

  const [authorName, setAuthorName] = useState('');
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [reviewConsent, setReviewConsent] = useState(false);
  const [reviewBusy, setReviewBusy] = useState(false);
  const [reviewStatus, setReviewStatus] = useState('');

  const [policyOpen, setPolicyOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [clientSession, setClientSession] = useState<ClientSession | null>(null);
  const [clientOrders, setClientOrders] = useState<ProfileOrder[]>([]);
  const [adminOpen, setAdminOpen] = useState(() => new URLSearchParams(window.location.search).get('admin') === '1');

  function reachMetrika(goal: string) {
    try {
      const w = window as unknown as { ym?: (id: number, act: string, goal: string) => void };
      if (typeof w.ym === 'function') w.ym(111134344, 'reachGoal', goal);
    } catch {}
  }

  useEffect(() => {
    let active = true;
    async function loadAll() {
      setLoading(true);
      setLoadError('');
      try {
        const [prods, crossData, revRes] = await Promise.all([
          fetchAllRows<Product>('products'),
          fetchAllRows<CrossItem>('crosses'),
          supabase.from('reviews').select('*').eq('is_approved', true).order('created_at', { ascending: false }).limit(40),
        ]);
        if (!active) return;
        if (revRes.error) throw new Error('reviews: ' + revRes.error.message);
        setProducts(prods);
        setCrosses(crossData);
        setReviews((revRes.data as ReviewItem[]) ?? []);
      } catch (err) {
        if (active) setLoadError(err instanceof Error ? err.message : 'Ошибка загрузки данных');
      } finally {
        if (active) setLoading(false);
      }
    }
    loadAll();

    try {
      const savedToken = localStorage.getItem('kuzov102_session');
      if (savedToken) {
        supabase.rpc('client_get_dashboard', { p_token: savedToken }).then(({ data, error }) => {
          if (!active || error || !data) {
            try { localStorage.removeItem('kuzov102_session'); } catch {}
            return;
          }
          const sess: ClientSession = {
            token: savedToken,
            phone_norm: String(data.phone_norm || ''),
            phone_display: String(data.phone_display || ''),
            full_name: String(data.full_name || ''),
            garage: Array.isArray(data.garage) ? data.garage : [],
          };
          setClientSession(sess);
          setClientOrders(Array.isArray(data.orders) ? data.orders : []);
          setCustomerName(sess.full_name);
          setCustomerPhone(sess.phone_display);
        });
      }
    } catch {}

    return () => { active = false; };
  }, []);

  useEffect(() => {
    setVisibleCount(48);
  }, [query, category, onlyInStock, hideMinor, sortBy, activeVehicle]);

  async function handleVinDecode(rawVin: string) {
    setVinDecodeBusy(true);
    try {
      const res = await decodeVinAsync(rawVin);
      setVinDecoded(res);
      if (res.valid) {
        const label = res.vin + (res.make ? ' (' + res.make + (res.model ? ' ' + res.model : '') + (res.year ? ' ' + res.year : '') + ')' : '');
        setVinCode(label);
        if (res.make) {
          const mkLower = res.make.toLowerCase();
          const matchedMake = POPULAR_VEHICLES.find((m) =>
            m.make.toLowerCase().includes(mkLower) || mkLower.includes(m.make.toLowerCase().split(' ')[0])
          );
          if (matchedMake) {
            setSelectedMake(matchedMake.make);
            let matchedModel = matchedMake.models[0];
            if (res.model) {
              const mdLower = res.model.toLowerCase();
              const foundMd = matchedMake.models.find((md) => md.keywords.some((kw) => mdLower.includes(kw) || kw.includes(mdLower)));
              if (foundMd) matchedModel = foundMd;
            }
            setSelectedModel(matchedModel.name);
            setSelectedGen(matchedModel.generations[0]);
            setSelectedEngine(matchedModel.engines[0]);
            setActiveVehicle({
              label: matchedMake.make + ' ' + matchedModel.name + (res.year ? ' (' + res.year + ')' : ''),
              keywords: matchedModel.keywords,
            });
          }
        }
      }
    } finally {
      setVinDecodeBusy(false);
    }
  }

  async function runSupplierSearch(rawCode: string, signal?: AbortSignal) {
    const clean = rawCode.trim().replace(/[\s-]+/g, '');
    if (clean.length < 2) return;
    setApiLoading(true);
    setApiError('');
    setApiQueriedCode(rawCode.trim());
    setApiBrandFilter('Все');
    setApiOnlyDirect(false);

    try {
      const fetchOffers = async (codeParam: string, extraQuery = ''): Promise<SupplierOffer[]> => {
        const res = await fetch(API_SEARCH_URL + '?code=' + encodeURIComponent(codeParam) + extraQuery, { signal });
        if (!res.ok) return [];
        const json = await res.json();
        if (!json.success || !Array.isArray(json.items)) return [];
        return json.items.map((it: SupplierOffer) => ({ ...it, price: calcTezariusPrice(it.price) }));
      };

      // 1. Основной запрос по введённому артикулу
      const directItems = await fetchOffers(clean, '&cross=1&analogs=1');
      const allOffers: SupplierOffer[] = [...directItems];

      // 2. Если сервер уже отдал кроссы — отлично; если кроссов < 3, запускаем каскадный поиск кроссов как в Тезариусе
      const existingCross = directItems.filter((x) => x.is_cross);
      if (existingCross.length < 3) {
        const candidateCodes = new Set<string>();

        // А0) Запрашиваем сервер с указанием первого найденного бренда (Тезариус отдаёт кроссы по паре code + brand!)
        const firstBrand = String(directItems[0]?.brand || '').trim();
        if (firstBrand) {
          const brandQueries = [
            '&brand=' + encodeURIComponent(firstBrand) + '&cross=1',
            '&brand=' + encodeURIComponent(firstBrand) + '&analogs=1',
            '&producer=' + encodeURIComponent(firstBrand) + '&cross=1',
          ];
          const bRes = await Promise.all(brandQueries.map((q) => fetchOffers(clean, q)));
          const seenB = new Set(allOffers.map((o) => [o.article, o.brand, o.warehouse, o.price].join('_')));
          for (const list of bRes) {
            for (const offer of list) {
              const key = [offer.article, offer.brand, offer.warehouse, offer.price].join('_');
              if (!seenB.has(key)) {
                seenB.add(key);
                const isDiffCode = String(offer.article || '').replace(/[\s-]+/g, '').toLowerCase() !== clean.toLowerCase();
                allOffers.push({ ...offer, is_cross: Boolean(offer.is_cross || isDiffCode) });
              }
            }
          }
        }

        // А) Базовый артикул ВАЗ без кода краски на конце (например 21902803015240 -> 21902803015)
        const baseLada = clean.replace(/^(21\d{2}|8450|1118|2170|2190|2192|2194)(\d{7})(\d{2,3})$/, '$1$2');
        if (baseLada !== clean) candidateCodes.add(baseLada);

        // Б) Извлекаем OEM и кросс-артикулы из наименований найденных позиций (как в Тезариусе: 1369704, TR55, T20TT и т.д.)
        const stopWords = new Set(['FINWHALE', 'BOSCH', 'DENSO', 'NGK', 'SAT', 'TYG', 'DEPO', 'LUZAR', 'MANN', 'CTR', 'FOCUS', 'MAZDA', 'LADA', 'VESTA', 'GRANTA', 'SOLARIS', 'POLO', 'LOGAN', 'DUSTER', 'CAMRY', 'TOYOTA', 'HYUNDAI', 'RENAULT', 'SKODA', 'NISSAN', 'FORD', 'CHEVROLET', 'OPEL', 'GEELY', 'HAVAL', 'CHERY', clean.toUpperCase()]);
        for (const item of directItems.slice(0, 6)) {
          const matches = String(item.name || '').toUpperCase().match(/\b[A-Z0-9]{4,14}\b/g) || [];
          for (const token of matches) {
            if (stopWords.has(token)) continue;
            if (/^\d{4}$/.test(token) && Number(token) >= 1995 && Number(token) <= 2028) continue; // пропускаем годы выпуска
            if (!/\d/.test(token)) continue; // артикул обязан содержать хотя бы одну цифру
            candidateCodes.add(token);
            if (candidateCodes.size >= 4) break;
          }
          if (candidateCodes.size >= 4) break;
        }

        // Определяем ключевое слово типа детали (свеча, бампер, фара, фильтр, радиатор, колодки), чтобы отсеять случайный шум
        const firstLow = String(directItems[0]?.name || '').toLowerCase();
        const partTypes = ['свеч', 'бампер', 'фар', 'фонар', 'крыл', 'капот', 'радиатор', 'фильтр', 'колодк', 'диск', 'амортизатор', 'рычаг', 'ремень', 'термостат'];
        const detectedType = partTypes.find((pt) => firstLow.includes(pt)) || '';

        // Запрашиваем найденные кросс-коды параллельно
        const crossResults = await Promise.all(
          Array.from(candidateCodes).map((c) => fetchOffers(c))
        );

        const seenOfferKeys = new Set(allOffers.map((o) => [o.article,o.brand,o.warehouse,o.price].join("_")));
        for (const list of crossResults) {
          for (const offer of list) {
            if (detectedType && !String(offer.name || '').toLowerCase().includes(detectedType)) continue;
            const key = [offer.article,offer.brand,offer.warehouse,offer.price].join("_");
            if (!seenOfferKeys.has(key)) {
              seenOfferKeys.add(key);
              allOffers.push({ ...offer, is_cross: true });
            }
          }
        }
      }

      // 3. Дополняем заменителями из локальной базы 7 342 позиций, если аналогов всё ещё меньше 2
      if (allOffers.filter((x) => x.is_cross).length < 2) {
        const matchedProd = products.find((p) => {
          const a = String(p.article || p.clean_article || '').replace(/[\s-]+/g, '').toLowerCase();
          return a && a === clean.toLowerCase();
        });
        if (matchedProd) {
          const words = String(matchedProd.name || '')
            .toLowerCase()
            .replace(/[^a-zа-яё0-9\s]/gi, ' ')
            .split(/\s+/)
            .filter((w) => w.length >= 4 && !['цвет', 'левый', 'правый', 'передний', 'задний', 'новый', 'всборе'].includes(w));
          if (words.length >= 2) {
            const localAnalogs: SupplierOffer[] = products
              .filter((p) => {
                if (p.id === matchedProd.id) return false;
                if (matchedProd.category && p.category !== matchedProd.category) return false;
                const low = String(p.name || '').toLowerCase();
                return words.slice(0, 3).every((w) => low.includes(w));
              })
              .slice(0, 12)
              .map((p) => ({
                article: p.article || p.clean_article || 'К102',
                brand: p.brand || 'КУЗОВ-102 (Уфа)',
                name: p.name,
                price: Number(p.price) || 0,
                quantity: 1,
                delivery_days: 0,
                warehouse: 'Склад КУЗОВ-102 (Уфа)',
                is_cross: true,
              }));
            allOffers.push(...localAnalogs);
          }
        }
      }

      setApiOffers(allOffers);
    } catch (err) {
      if (err instanceof Error && err.name === 'AbortError') return;
      setApiError(err instanceof Error ? err.message : 'Не удалось опросить склады');
      setApiOffers([]);
    } finally {
      setApiLoading(false);
    }
  }

  useEffect(() => {
    if (!looksLikeArticle(query)) {
      setApiOffers([]);
      setApiError('');
      setApiQueriedCode('');
      setApiLoading(false);
      return;
    }
    const ctrl = new AbortController();
    const timer = setTimeout(() => { runSupplierSearch(query, ctrl.signal); }, 600);
    return () => { clearTimeout(timer); ctrl.abort(); };
  }, [query]);

  const apiBrands = useMemo(() => {
    const set = new Set<string>();
    for (const o of apiOffers) { if (o.brand) set.add(o.brand); }
    return ['Все', ...Array.from(set)];
  }, [apiOffers]);


  const filteredApiOffers = useMemo(() => {
    return apiOffers.filter((o) => {
      if (apiOnlyDirect && o.is_cross) return false;
      if (apiBrandFilter !== 'Все' && o.brand !== apiBrandFilter) return false;
      return true;
    });
  }, [apiOffers, apiBrandFilter, apiOnlyDirect]);

  const samplePool = useMemo(() => {
    const good: { url: string; low: string; cat: string }[] = [];
    const byCat: Record<string, string> = {};
    for (const p of products) {
      const u = normalizeImageUrl(p.image_url);
      if (u && u.includes('agdl.ru')) {
        const cat = p.category || 'Разное';
        good.push({ url: u, low: (p.name || '').toLowerCase(), cat });
        if (!byCat[cat]) byCat[cat] = u;
      }
    }
    return { good, byCat };
  }, [products]);

  function getSampleUrl(item: Product): string {
    const low = (item.name || '').toLowerCase();
    const cat = item.category || 'Разное';
    const model = MODEL_TOKENS.find((m) => low.includes(m));
    if (model) {
      const exactCat = samplePool.good.find((g) => g.cat === cat && g.low.includes(model));
      if (exactCat) return exactCat.url;
      const anyCat = samplePool.good.find((g) => g.low.includes(model));
      if (anyCat) return anyCat.url;
    }
    return samplePool.byCat[cat] || '';
  }

  const searchKey = norm(query);

  const filteredProducts = useMemo(() => {
    const crossArticles = new Set<string>();
    if (searchKey) {
      for (const c of crosses) {
        const baseArt = norm(c.clean_article);
        const crossArt = norm(c.cross_clean_article);
        if (baseArt.includes(searchKey) || crossArt.includes(searchKey)) {
          if (baseArt) crossArticles.add(baseArt);
          if (crossArt) crossArticles.add(crossArt);
        }
      }
    }

    const list = products.filter((p) => {
      if (category !== 'Все' && (p.category || 'Разное') !== category) return false;
      if (onlyInStock && p.in_stock === false) return false;
      if (hideMinor && !isMainPart(p, category)) return false;
      if (activeVehicle) {
        const lowName = (p.name || '').toLowerCase();
        if (!activeVehicle.keywords.some((kw) => lowName.includes(kw))) return false;
      }
      if (!searchKey) return true;

      const nameKey = norm(p.name);
      const artKey = norm(p.clean_article ?? p.article ?? p.sku);
      const brandKey = norm(p.brand);
      const descKey = norm(p.description);
      return Boolean(
        nameKey.includes(searchKey) || artKey.includes(searchKey) || brandKey.includes(searchKey) || descKey.includes(searchKey) || (artKey && crossArticles.has(artKey))
      );
    });

    if (sortBy === 'price_asc') return [...list].sort((a, b) => Number(a.price || 0) - Number(b.price || 0));
    if (sortBy === 'price_desc') return [...list].sort((a, b) => Number(b.price || 0) - Number(a.price || 0));
    return [...list].sort((a, b) => getRelevanceScore(b, category) - getRelevanceScore(a, category));
  }, [products, crosses, searchKey, category, onlyInStock, hideMinor, sortBy, activeVehicle]);

  const completedStats = useMemo(() => {
    const done = clientOrders.filter((o) => o.status === 'completed');
    const sum = done.reduce((acc, o) => acc + Number(o.total_amount || 0), 0);
    return calculateLoyaltyDiscount(sum, done.length);
  }, [clientOrders]);

  const totalCount = useMemo(() => cart.reduce((acc, item) => acc + item.quantity, 0), [cart]);
  const subtotalAmount = useMemo(() => cart.reduce((acc, item) => acc + Number(item.product.price || 0) * item.quantity, 0), [cart]);
  const activeDiscountPercent = clientSession ? completedStats.currentDiscountPercent : 0;
  const { discountAmount, totalAmount } = useMemo(() => applyDiscount(subtotalAmount, activeDiscountPercent), [subtotalAmount, activeDiscountPercent]);

  function addItem(product: Product) {
    reachMetrika('add_cart');
    setOrderResult(null);
    setCart((prev) => {
      const found = prev.find((x) => x.product.id === product.id);
      if (found) return prev.map((x) => (x.product.id === product.id ? { ...x, quantity: x.quantity + 1 } : x));
      return [...prev, { product, quantity: 1 }];
    });
  }

  function addSupplierOffer(offer: SupplierOffer) {
    addItem({
      id: 'api-' + offer.brand + '-' + offer.article + '-' + offer.price + '-' + offer.warehouse,
      article: offer.article,
      clean_article: offer.article,
      brand: offer.brand,
      name: offer.name + ' [' + offer.warehouse + ']',
      price: offer.price,
      in_stock: true,
      category: 'Под заказ со склада',
    });
  }

  function changeQty(productId: string, delta: number) {
    setCart((prev) => prev.map((x) => (x.product.id === productId ? { ...x, quantity: x.quantity + delta } : x)).filter((x) => x.quantity > 0));
  }

  async function submitOrder(e: FormEvent) {
    e.preventDefault();
    const cleanName = customerName.trim();
    const cleanPhone = customerPhone.trim();
    if (!cleanName || !cleanPhone || cart.length === 0 || !orderConsent) return;

    setOrderBusy(true);
    try {
      const { data, error } = await supabase.rpc('create_order', {
        p_customer_name: cleanName,
        p_customer_phone: cleanPhone,
        p_vin: carInfo.trim() || null,
        p_items: cart.map((c) => ({
          id: c.product.id,
          name: formatTitle(c.product.name),
          article: c.product.article ?? c.product.sku ?? null,
          brand: formatBrand(c.product.brand) || null,
          price: Number(c.product.price || 0),
          quantity: c.quantity,
        })),
        p_total_amount: totalAmount,
        p_status: 'new',
      });
      if (error) throw error;
      reachMetrika('order');
      setOrderResult({ id: String(data ?? String(Date.now()).slice(-5)), total: totalAmount });
      setCart([]);
    } catch (err) {
      alert('Ошибка создания заказа: ' + (err instanceof Error ? err.message : 'неизвестная ошибка'));
    } finally {
      setOrderBusy(false);
    }
  }

  async function submitVinRequest(e: FormEvent) {
    e.preventDefault();
    const cleanName = vinName.trim();
    const cleanPhone = vinPhone.trim();
    const cleanDetails = vinDetails.trim();
    if (!cleanName || !cleanPhone || !cleanDetails || !vinConsent) return;

    setVinBusy(true);
    setVinResult('');
    setVinError('');
    try {
      const { data, error } = await supabase.rpc('create_order', {
        p_customer_name: cleanName,
        p_customer_phone: cleanPhone,
        p_vin: vinCode.trim() || null,
        p_items: [{ type: 'vin_request', messenger: vinMessenger, details: cleanDetails }],
        p_total_amount: 0,
        p_status: 'vin_request',
      });
      if (error) throw error;
      reachMetrika('vin_request');
      setVinResult('Заявка №' + String(data ?? '') + ' принята! Ответим в ' + vinMessenger + '.');
      setVinDetails('');
    } catch (err) {
      const msg = err && typeof err === 'object' && 'message' in err ? String((err as { message: unknown }).message) : 'не удалось сохранить';
      setVinError('Ошибка отправки: ' + msg);
    } finally {
      setVinBusy(false);
    }
  }

  async function copyDetails() {
    if (!orderResult) return;
    const text = [
      'Получатель: ' + PAYMENT_DETAILS.recipient,
      'Способ: ' + PAYMENT_DETAILS.method,
      'Номер для перевода: ' + PAYMENT_DETAILS.phone,
      'Сумма: ' + orderResult.total.toLocaleString('ru-RU') + ' ₽',
      'Комментарий: Заказ №' + orderResult.id,
    ].join('\n');
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      alert('Скопируйте номер вручную.');
    }
  }

  async function submitReview(e: FormEvent) {
    e.preventDefault();
    const cleanAuthor = authorName.trim();
    const cleanComment = comment.trim();
    if (!cleanAuthor || !cleanComment || !reviewConsent) return;

    setReviewBusy(true);
    setReviewStatus('');
    try {
      const { error } = await supabase.from('reviews').insert([{ author_name: cleanAuthor, rating, comment: cleanComment }]);
      if (error) throw error;
      setAuthorName('');
      setRating(5);
      setComment('');
      setReviewStatus('Спасибо! Отзыв отправлен и появится на сайте после проверки.');
    } catch (err) {
      setReviewStatus('Ошибка: ' + (err instanceof Error ? err.message : 'не удалось сохранить'));
    } finally {
      setReviewBusy(false);
    }
  }

  const currentMakeObj = POPULAR_VEHICLES.find((m) => m.make === selectedMake) || POPULAR_VEHICLES[0];
  const currentModelObj = currentMakeObj.models.find((m) => m.name === selectedModel) || currentMakeObj.models[0];
  const activeTreeCategory = AUTO_PARTS_TREE[selectedTreeKey] || AUTO_PARTS_TREE.body;
  const visibleProducts = filteredProducts.slice(0, visibleCount);

  return (
    <div>
      <div className="topbar">
        <div className="topbar-inner">
          <div>{STORE_INFO.address} · {STORE_INFO.schedule}</div>
          <div className="topbar-links">
            <button type="button" className="link-btn" style={{ color: '#ff8b5c', fontWeight: 600 }} onClick={() => setProfileOpen(true)}>
              {clientSession ? 'Кабинет: ' + clientSession.full_name + ' (' + activeDiscountPercent + '%)' : 'Личный кабинет / Гараж'}
            </button>
            <a href="#delivery">Доставка и оплата</a>
            <a href="#reviews">Отзывы</a>
            <a href="/articles/" style={{ color: "#fbbf24", textDecoration: "none", fontWeight: 700 }}>Статьи</a>
            <a href={STORE_INFO.maxUrl} target="_blank" rel="noreferrer">MAX</a>
            <a href={STORE_INFO.telegramUrl} target="_blank" rel="noreferrer">Telegram</a>
            <a href={STORE_INFO.MAXUrl} target="_blank" rel="noreferrer">MAX</a>
            <a href={STORE_INFO.phoneHref}><strong>{STORE_INFO.phoneDisplay}</strong></a>
          </div>
        </div>
      </div>

      <header className="header">
        <div className="header-inner">
          <a href="#top" className="logo">КУЗОВ<span>-102</span></a>
          <form
            className="search-wrap"
            onSubmit={(e) => {
              e.preventDefault();
              if (query.trim().length >= 2) {
                runSupplierSearch(query);
                document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' });
              }
            }}
          >
            <span className="search-icon" aria-hidden="true">
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="11" cy="11" r="8"></circle>
                <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
              </svg>
            </span>
            <input
              type="text"
              className="search-input"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Поиск детали или артикула (W712, бампер Веста, колодки)..."
            />
            {query && (
              <button type="button" className="search-clear-btn" onClick={() => setQuery('')} title="Очистить">✕</button>
            )}
            <button type="submit" className="search-submit-btn" disabled={apiLoading}>
              {apiLoading ? 'Поиск...' : 'Найти'}
            </button>
          </form>
            {query.trim().length >= 3 && apiOffers.length === 0 && (
              <div style={{ background: '#141820', border: '1px solid rgba(59, 130, 246, 0.35)', borderRadius: 12, padding: 8, marginTop: 6, display: 'flex', flexDirection: 'column', gap: 4 }}>
                <div style={{ fontSize: 11, color: '#94a3b8', padding: '2px 6px' }}>💡 Быстрые совпадения из каталога (нажмите, чтобы открыть или проценить склады):</div>
                {products
                  .filter((p) => String(p.name || '').toLowerCase().includes(query.trim().toLowerCase()) || String(p.article || '').toLowerCase().includes(query.trim().toLowerCase()))
                  .slice(0, 4)
                  .map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => {
                        const code = p.article || p.clean_article || p.name;
                        setQuery(code);
                        if (p.article || p.clean_article) runSupplierSearch(code);
                      }}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        gap: 8,
                        background: 'rgba(255,255,255,0.04)',
                        border: 'none',
                        borderRadius: 8,
                        padding: '7px 10px',
                        color: '#fff',
                        fontSize: 13,
                        textAlign: 'left',
                        cursor: 'pointer',
                      }}
                    >
                      <span>{p.name}</span>
                      <strong style={{ color: '#4ade80', whiteSpace: 'nowrap' }}>{Number(p.price || 0).toLocaleString('ru-RU')} ₽</strong>
                    </button>
                  ))}
              </div>
            )}
          <button type="button" className="btn btn-primary" onClick={() => setCartOpen(true)}>
            {'Корзина' + (totalCount > 0 ? ' (' + totalCount + ')' : '')}
          </button>
        </div>
      </header>
      <div
        style={{
          background: 'linear-gradient(90deg, #991b1b 0%, #c2410c 50%, #991b1b 100%)',
          borderBottom: '1px solid rgba(255,255,255,0.18)',
          padding: '10px 16px',
          color: '#fff'
        }}
      >
        <div
          style={{
            maxWidth: 1280,
            margin: '0 auto',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 10,
            fontSize: 13
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, lineHeight: 1.4 }}>
            <span style={{ fontSize: 18 }}>🎄</span>
            <span>
              <strong>Новогодняя акция до 31 декабря:</strong> при заказе от 5 000 ₽ —{' '}
              <span style={{ textDecoration: 'underline' }}>незамерзайка -30°C в подарок</span> или{' '}
              <span style={{ textDecoration: 'underline' }}>бесплатная доставка по Уфе</span>!
            </span>
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button
              type="button"
              onClick={() => {
                window.history.pushState({}, '', '/catalog/to'); window.dispatchEvent(new PopStateEvent('popstate'));
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              style={{
                background: '#fff',
                color: '#991b1b',
                border: 'none',
                borderRadius: 6,
                padding: '6px 12px',
                fontSize: 12,
                fontWeight: 800,
                cursor: 'pointer'
              }}
            >
              Собрать комплект ТО
            </button>
            <button
              type="button"
              onClick={() => {
                if (window.location.pathname !== '/') { window.history.pushState({}, '', '/'); window.dispatchEvent(new PopStateEvent('popstate')); }
                setVinDetails((prev) => prev || '🎄 Новогодняя акция (подарок / бесплатная доставка): ');
                setTimeout(() => document.getElementById('vin-form')?.scrollIntoView({ behavior: 'smooth' }), 100);
              }}
              style={{
                background: 'rgba(0,0,0,0.32)',
                color: '#fff',
                border: '1px solid rgba(255,255,255,0.45)',
                borderRadius: 6,
                padding: '6px 12px',
                fontSize: 12,
                fontWeight: 700,
                cursor: 'pointer'
              }}
            >
              Забрать бонус по VIN
            </button>
          </div>
        </div>
      </div>


      <main id="top" className="container">
        <section className="hero">
          <div className="hero-box">
            <span className="hero-badge">Уфа и доставка по РБ · Яндекс 4.7 ★ · Авито 4.8 ★ (845+ отзывов)</span>
            <h1 className="hero-title">Кузовные запчасти и оптика для LADA, иномарок и китайских авто</h1>
            <p className="hero-sub">
              Бамперы в заводской цвет и под покраску, крылья, капоты, фары, радиаторы и тормозная система.
              Онлайн-проценка складов по артикулу, интерактивный подбор по схеме авто и расшифровка VIN.
            </p>
            <div className="hero-actions">
              <a href="#catalog" className="btn btn-primary">Смотреть каталог</a>
                
              <button type="button" className="btn btn-secondary" onClick={() => setProfileOpen(true)}>
                {clientSession ? 'Мой Гараж (' + clientSession.garage.length + ')' : 'Личный кабинет (скидки до 20%)'}
              </button>
              <a href={STORE_INFO.maxUrl} target="_blank" rel="noreferrer" className="btn btn-secondary">Написать в MAX</a>
            </div>
            <div className="hero-stats">
              <div>
                <div className="stat-val">{products.length > 0 ? products.length.toLocaleString('ru-RU') : '7 342'}</div>
                <div className="stat-lbl">позиций в каталоге</div>
              </div>
              <div>
                <div className="stat-val">Онлайн-проценка</div>
                <div className="stat-lbl">склады поставщиков по артикулу</div>
              </div>
              <div>
                <div className="stat-val">Скидки до 20%</div>
                <div className="stat-lbl">в Личном кабинете по заказам</div>
              </div>
            </div>
          </div>

          <form id="vin-form" className="panel" onSubmit={submitVinRequest}>
            <h2 style={{ margin: '0 0 6px', fontSize: 19 }}>Подбор деталей по VIN или госномеру</h2>
            <p style={{ margin: '0 0 12px', fontSize: 13, color: 'var(--muted)' }}>
              Не знаете артикул? Оставьте запрос — проверим совместимость и пришлём цену.
            </p>
            <input type="text" className="field" required value={vinName} onChange={(e) => setVinName(e.target.value)} placeholder="Ваше имя *" />
            <input type="tel" className="field" required value={vinPhone} onChange={(e) => setVinPhone(e.target.value)} placeholder="Телефон *" />
            <input type="text" className="field" value={vinCode} onChange={(e) => setVinCode(e.target.value)} placeholder="Марка / VIN-код / Госномер" />
            <textarea className="field" rows={2} required value={vinDetails} onChange={(e) => setVinDetails(e.target.value)} placeholder="Какие детали нужны? (например: передний бампер в цвет) *" />
            <select className="field" value={vinMessenger} onChange={(e) => setVinMessenger(e.target.value)}>
              <option value="MAX">Куда ответить: MAX</option>
              <option value="Telegram">Куда ответить: Telegram</option>
              <option value="MAX">Куда ответить: MAX</option>
              <option value="Звонок">Куда ответить: Позвонить</option>
            </select>
            <label className="consent-row">
              <input type="checkbox" required checked={vinConsent} onChange={(e) => setVinConsent(e.target.checked)} />
              <span>
                Согласен на обработку персональных данных согласно{' '}
                <button type="button" className="link-btn" onClick={() => setPolicyOpen(true)}>Политике конфиденциальности</button>
              </span>
            </label>
            <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={vinBusy}>
              {vinBusy ? 'Отправка...' : 'Узнать цену и наличие'}
            </button>
            {vinResult && <div style={{ marginTop: 8, fontSize: 13, color: '#4ade80' }}>{vinResult}</div>}
            {vinError && <div style={{ marginTop: 8, fontSize: 13, color: '#f87171' }}>{vinError}</div>}
          </form>
        </section>

        <section className="panel" style={{ marginBottom: 24, borderColor: 'rgba(255, 77, 0, 0.35)' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 10, marginBottom: carPickerOpen ? 14 : 0 }}>
            <div>
              <strong style={{ fontSize: 17 }}>Интерактивный автокаталог (по марке, VIN и схеме авто)</strong>
              {activeVehicle && (
                <span style={{ marginLeft: 10, fontSize: 13, color: '#4ade80' }}>
                  Активен фильтр: {activeVehicle.label}
                </span>
              )}
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              {activeVehicle && (
                <button type="button" className="btn btn-secondary" style={{ padding: '6px 10px', fontSize: 12 }} onClick={() => setActiveVehicle(null)}>
                  Сбросить авто ✕
                </button>
              )}
              <button type="button" className="btn btn-secondary" style={{ padding: '6px 10px', fontSize: 12 }} onClick={() => setCarPickerOpen((v) => !v)}>
                {carPickerOpen ? 'Свернуть каталог' : 'Открыть подбор авто'}
              </button>
            </div>
          </div>

          {carPickerOpen && (
            <div>
              {/* Бесплатный VIN-декодер */}
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 14, alignItems: 'center' }}>
                <input
                  type="text"
                  className="field"
                  style={{ margin: 0, flex: 1, minWidth: 220, maxWidth: 340, fontFamily: 'monospace', textTransform: 'uppercase' }}
                  value={vinInputCheck}
                  onChange={(e) => setVinInputCheck(e.target.value)}
                  placeholder="Введите 17-значный VIN для автоподбора..."
                  maxLength={17}
                />
                <button
                  type="button"
                  className="btn btn-primary"
                  disabled={vinDecodeBusy}
                  onClick={() => handleVinDecode(vinInputCheck)}
                >
                  {vinDecodeBusy ? 'Проверка...' : 'Расшифровать VIN'}
                </button>
                {vinDecoded && (
                  <span style={{ fontSize: 13, color: vinDecoded.valid ? '#4ade80' : '#f87171' }}>
                    {vinDecoded.valid
                      ? '✓ ' + [vinDecoded.make, vinDecoded.model, vinDecoded.year, vinDecoded.engine, vinDecoded.country].filter(Boolean).join(' · ')
                      : vinDecoded.error}
                  </span>
                )}
              </div>

              {/* Каскадный выбор Марка -> Модель -> Поколение -> Двигатель */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: 10, marginBottom: 14 }}>
                <select
                  className="field"
                  style={{ margin: 0 }}
                  value={selectedMake}
                  onChange={(e) => {
                    const mk = POPULAR_VEHICLES.find((x) => x.make === e.target.value) || POPULAR_VEHICLES[0];
                    setSelectedMake(mk.make);
                    setSelectedModel(mk.models[0].name);
                    setSelectedGen(mk.models[0].generations[0]);
                    setSelectedEngine(mk.models[0].engines[0]);
                  }}
                >
                  {POPULAR_VEHICLES.map((v) => <option key={v.make} value={v.make}>{v.make}</option>)}
                </select>

                <select
                  className="field"
                  style={{ margin: 0 }}
                  value={selectedModel}
                  onChange={(e) => {
                    const md = currentMakeObj.models.find((x) => x.name === e.target.value) || currentMakeObj.models[0];
                    setSelectedModel(md.name);
                    setSelectedGen(md.generations[0]);
                    setSelectedEngine(md.engines[0]);
                  }}
                >
                  {currentMakeObj.models.map((m) => <option key={m.name} value={m.name}>{m.name}</option>)}
                </select>

                <select className="field" style={{ margin: 0 }} value={selectedGen} onChange={(e) => setSelectedGen(e.target.value)}>
                  {currentModelObj.generations.map((g) => <option key={g} value={g}>{g}</option>)}
                </select>

                <select className="field" style={{ margin: 0 }} value={selectedEngine} onChange={(e) => setSelectedEngine(e.target.value)}>
                  {currentModelObj.engines.map((eng) => <option key={eng} value={eng}>{eng}</option>)}
                </select>

                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => {
                    setActiveVehicle({
                      label: selectedMake + ' ' + selectedModel + ' (' + selectedGen + ')',
                      keywords: currentModelObj.keywords,
                    });
                    document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                >
                  Показать детали на авто
                </button>
              </div>

              {/* Интерактивная SVG-схема узлов (аналог Elcats) */}
              <CarDiagramPicker
                activeCategory={category}
                carLabel={selectedMake + ' ' + selectedModel + ' (' + selectedGen + ')'}
                modelKeywords={currentModelObj.keywords}
                products={products}
                onSelectCategory={(cat) => {
                  setCategory(cat);
                  setActiveVehicle({
                    label: selectedMake + ' ' + selectedModel + ' (' + selectedGen + ')',
                    keywords: currentModelObj.keywords,
                  });
                }}
                onPriceArticle={(art) => {
                  setQuery(art);
                  runSupplierSearch(art);
                  document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' });
                }}
                onAddProduct={(p) => addItem(p)}
                onRequestVin={(partLabel) => {
                  setVinCode(selectedMake + ' ' + selectedModel + ' ' + selectedGen);
                  setVinDetails(partLabel);
                  document.getElementById('vin-form')?.scrollIntoView({ behavior: 'smooth' });
                }}
              />

              {/* Дерево узлов */}
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 10 }}>
                {Object.entries(AUTO_PARTS_TREE).map(([key, group]) => (
                  <button
                    key={key}
                    type="button"
                    className={selectedTreeKey === key ? 'cat-btn active' : 'cat-btn'}
                    onClick={() => setSelectedTreeKey(key)}
                  >
                    {group.icon + ' ' + group.title}
                  </button>
                ))}
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {activeTreeCategory.nodes.map((node) => (
                  <button
                    key={node.id}
                    type="button"
                    className="btn btn-secondary"
                    style={{ fontSize: 13, padding: '6px 12px' }}
                    onClick={() => {
                      setCategory(node.category);
                      setActiveVehicle({
                        label: selectedMake + ' ' + selectedModel,
                        keywords: currentModelObj.keywords,
                      });
                      document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' });
                    }}
                  >
                    {node.name}
                  </button>
                ))}
              </div>
            </div>
          )}
        </section>

        <section id="catalog">
          <div className="toolbar">
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 12 }}>
              <h2 style={{ margin: 0, fontSize: 24 }}>Каталог и проценка</h2>
              <span style={{ fontSize: 13, color: 'var(--muted)' }}>Найдено: {filteredProducts.length}</span>
            </div>

            <div className="filters-row">
              {query.trim().length >= 2 && (
                <button
                  type="button"
                  className="btn btn-primary"
                  style={{ padding: '7px 12px', fontSize: 13 }}
                  onClick={() => runSupplierSearch(query)}
                  disabled={apiLoading}
                >
                  {apiLoading ? 'Опрос складов...' : 'Проценить склады'}
                </button>
              )}
              <label className="check-inline">
                <input type="checkbox" checked={onlyInStock} onChange={(e) => setOnlyInStock(e.target.checked)} />
                <span>Только в наличии</span>
              </label>
              <label className="check-inline">
                <input type="checkbox" checked={hideMinor} onChange={(e) => setHideMinor(e.target.checked)} />
                <span>Без крепежа</span>
              </label>
              <select
                className="select-sm"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as 'default' | 'price_asc' | 'price_desc')}
              >
                <option value="default">Сортировка: сначала основные детали</option>
                <option value="price_asc">Сначала дешевле</option>
                <option value="price_desc">Сначала дороже</option>
              </select>
            </div>
          </div>

          {(apiLoading || apiError || apiQueriedCode) && (
            <div className="pricing-box">
              <div className="pricing-head">
                <div>
                  <strong style={{ fontSize: 16 }}>
                    Онлайн-проценка складов{apiQueriedCode ? ' по запросу «' + apiQueriedCode + '»' : ''}
                  </strong>
                  <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 2 }}>
                    Актуальные остатки и цены под заказ со складов партнёров
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  {!apiLoading && <span style={{ fontSize: 13, color: 'var(--muted)' }}>Вариантов: {filteredApiOffers.length}</span>}
                  <button
                    type="button"
                    className="btn btn-secondary"
                    style={{ padding: '6px 10px', fontSize: 12 }}
                    onClick={() => { setApiOffers([]); setApiQueriedCode(''); setApiError(''); }}
                  >
                    Скрыть
                  </button>
                </div>
              </div>

              {apiLoading ? (
                <div style={{ fontSize: 14, color: '#d1d5db' }}>Опрашиваем склады поставщиков...</div>
              ) : apiError ? (
                <div style={{ fontSize: 13, color: '#f87171' }}>Ошибка онлайн-проценки: {apiError}</div>
              ) : apiOffers.length === 0 ? (
                <div style={{ fontSize: 13, color: 'var(--muted)' }}>По этому артикулу на внешних складах предложений не найдено — проверьте каталог ниже или оставьте заявку по VIN.</div>
              ) : (
                <>
                  <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 8, marginBottom: 12 }}>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                      {apiBrands.map((b) => (
                        <button
                          key={b}
                          type="button"
                          className={apiBrandFilter === b ? 'cat-btn active' : 'cat-btn'}
                          style={{ padding: '4px 10px', fontSize: 12 }}
                          onClick={() => setApiBrandFilter(b)}
                        >
                          {b}
                        </button>
                      ))}
                    </div>
                    <label className="check-inline">
                      <input type="checkbox" checked={apiOnlyDirect} onChange={(e) => setApiOnlyDirect(e.target.checked)} />
                      <span>Только прямой артикул</span>
                    </label>
                  </div>

                  <div className="pricing-list">
                      {(() => {
                        const normQ = apiQueriedCode.toUpperCase().replace(/[^A-Z0-9А-ЯЁ]/gi, '');
                        const isDirectMatch = (o: SupplierOffer) => {
                          if (o.is_cross) return false;
                          const normA = String(o.article || '').toUpperCase().replace(/[^A-Z0-9А-ЯЁ]/gi, '');
                          return !normQ || normA === normQ;
                        };
                        const rawDirectOffers = filteredApiOffers.filter(isDirectMatch); const directBrandMap = new Map(); rawDirectOffers.forEach(o => { const bKey = String(o.brand || '').trim().toUpperCase(); if (!bKey) return; const prev = directBrandMap.get(bKey); if (!prev || o.price < prev.price) directBrandMap.set(bKey, { key: bKey, label: String(o.brand).trim(), name: String(o.name || '').trim(), price: o.price }); }); const directBrandsList = Array.from(directBrandMap.values()); const activeDirectBrand = selectedDirectBrand && directBrandMap.has(selectedDirectBrand) ? selectedDirectBrand : ''; const directOffers = activeDirectBrand ? rawDirectOffers.filter(o => String(o.brand || '').trim().toUpperCase() === activeDirectBrand) : rawDirectOffers;
                        const crossOffers = filteredApiOffers.filter((o) => !isDirectMatch(o));
                        const visibleDirect = showAllDirect ? directOffers : directOffers.slice(0, 3);

                        const cheapestOffer = [...filteredApiOffers].sort((a, b) => a.price - b.price)[0];
                        const fastestOffer = [...filteredApiOffers].sort((a, b) => {
                          const score = (w: string) => (w.includes('0 дн') || w.includes('в наличии') || w.includes('1-2 ч') ? 0 : w.includes('1 дн') ? 1 : 2);
                          return score(a.warehouse) - score(b.warehouse) || a.price - b.price;
                        })[0];

                        const tableHeader = (
                          <div className="supplier-offer-header"
                            style={{
                              display: 'grid',
                              gridTemplateColumns: '1.3fr 1fr 1fr 2fr 0.8fr 0.9fr auto',
                              gap: 8,
                              padding: '8px 12px',
                              background: 'rgba(255,255,255,0.06)',
                              borderRadius: 8,
                              fontSize: 12,
                              fontWeight: 700,
                              color: '#94a3b8',
                            }}
                          >
                            <div>Склад / Срок</div>
                            <div>Производитель</div>
                            <div>Номер</div>
                            <div>Наименование</div>
                            <div>Наличие</div>
                            <div>Цена</div>
                            <div>Заказ</div>
                          </div>
                        );

                        const renderRow = (offer: SupplierOffer, idx: number) => (
                          <div
                            key={offer.brand + '-' + offer.article + '-' + offer.warehouse + '-' + idx} className="supplier-offer-row"
                            style={{
                              display: 'grid',
                              gridTemplateColumns: '1.3fr 1fr 1fr 2fr 0.8fr 0.9fr auto',
                              gap: 8,
                              alignItems: 'center',
                              padding: '9px 12px',
                              background: 'rgba(15, 23, 42, 0.72)',
                              border: '1px solid rgba(255,255,255,0.08)',
                              borderRadius: 8,
                              fontSize: 13,
                            }}
                          >
                            <div style={{ color: '#cbd5e1', fontSize: 12 }}>{offer.warehouse}</div>
                            <div style={{ fontWeight: 700, color: '#fff' }}>{offer.brand}</div>
                            <div className="card-sku" style={{ margin: 0 }}>{offer.article}</div>
                            <div style={{ color: '#e2e8f0' }}>{offer.name}</div>
                            <div style={{ color: 'var(--ok)', fontWeight: 600 }}>{offer.quantity} шт.</div>
                            <div style={{ fontWeight: 800, fontSize: 15, color: '#fff' }}>{offer.price.toLocaleString('ru-RU')} ₽</div>
                            <button
                              type="button"
                              className="btn btn-primary"
                              style={{ padding: '6px 12px', fontSize: 12 }}
                              onClick={() => addSupplierOffer(offer)}
                            >
                              🛒 В корзину
                            </button>
                            <button type="button" className="btn btn-secondary" style={{ padding: "6px 10px", fontSize: 12 }} onClick={() => setOneClickItem({ name: offer.name, article: offer.article, brand: offer.brand, price: offer.price, warehouse: offer.warehouse })}>⚡ В 1 клик</button>
                          </div>
                        );

                        return (
                          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, overflowX: 'auto' }}>
                            {/* Две карточки сверху: Самый дешёвый и Самый быстрый, как на Автопитере */}
                            {(cheapestOffer || fastestOffer) && (
                              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 10, marginBottom: 4 }}>
                                {cheapestOffer && (
                                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 14px', borderRadius: 10, background: 'rgba(34, 197, 94, 0.12)', border: '1px solid rgba(34, 197, 94, 0.4)' }}>
                                    <div>
                                      <div style={{ fontSize: 13, fontWeight: 800, color: '#4ade80' }}>🔥 Самый дешёвый — {cheapestOffer.price.toLocaleString('ru-RU')} ₽</div>
                                      <div style={{ fontSize: 12, color: '#cbd5e1' }}>{cheapestOffer.brand} · {cheapestOffer.warehouse}</div>
                                    </div>
                                    <button type="button" className="btn btn-primary" style={{ padding: '7px 12px', fontSize: 12 }} onClick={() => addSupplierOffer(cheapestOffer)}>🛒</button>
                                  </div>
                                )}
                                {fastestOffer && (
                                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 14px', borderRadius: 10, background: 'rgba(59, 130, 246, 0.14)', border: '1px solid rgba(59, 130, 246, 0.45)' }}>
                                    <div>
                                      <div style={{ fontSize: 13, fontWeight: 800, color: '#60a5fa' }}>⚡ Самый быстрый — {fastestOffer.price.toLocaleString('ru-RU')} ₽</div>
                                      <div style={{ fontSize: 12, color: '#cbd5e1' }}>{fastestOffer.brand} · {fastestOffer.warehouse}</div>
                                    </div>
                                    <button type="button" className="btn btn-primary" style={{ padding: '7px 12px', fontSize: 12 }} onClick={() => addSupplierOffer(fastestOffer)}>🛒</button>
                                  </div>
                                )}
                              </div>
                            )}

                            {/* Блок 1: Запрошенный номер */}
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 4 }}>
                              <strong style={{ fontSize: 15, color: '#fff' }}>Запрошенный номер</strong>
                              <span style={{ fontSize: 12, color: '#94a3b8' }}>{directOffers.length} предложений</span>
                            </div>
                            {directBrandsList.length > 1 && (<div style={{ display: 'flex', flexDirection: 'column', gap: 8, padding: '10px 12px', marginBottom: 8, borderRadius: 10, background: 'rgba(59,130,246,0.10)', border: '1px solid rgba(59,130,246,0.35)' }}><div style={{ fontSize: 12, fontWeight: 700, color: '#93c5fd' }}>Уточните производителя для артикула {apiQueriedCode}:</div><div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}><button type="button" onClick={() => setSelectedDirectBrand('')} style={{ padding: '6px 10px', borderRadius: 8, border: !activeDirectBrand ? '1px solid #f97316' : '1px solid rgba(255,255,255,0.16)', background: !activeDirectBrand ? 'rgba(249,115,22,0.22)' : 'rgba(15,23,42,0.75)', color: '#fff', fontSize: 12, fontWeight: 600, cursor: 'pointer' }}>Все бренды ({directBrandsList.length})</button>{directBrandsList.map(b => (<button key={b.key} type="button" onClick={() => setSelectedDirectBrand(b.key)} style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '6px 10px', borderRadius: 8, border: activeDirectBrand === b.key ? '1px solid #f97316' : '1px solid rgba(255,255,255,0.16)', background: activeDirectBrand === b.key ? 'rgba(249,115,22,0.22)' : 'rgba(15,23,42,0.75)', color: '#fff', fontSize: 12, cursor: 'pointer', textAlign: 'left' }}><strong style={{ color: '#fbbf24' }}>{b.label}</strong><span style={{ color: '#cbd5e1', maxWidth: 210, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{b.name}</span><span style={{ color: '#4ade80', fontWeight: 700 }}>от {b.price.toLocaleString('ru-RU')} ₽</span></button>))}</div></div>)}{visibleDirect.length > 0 && tableHeader}
                            {visibleDirect.map((offer, idx) => renderRow(offer, idx))}
                            {!showAllDirect && directOffers.length > 3 && (
                              <button
                                type="button"
                                className="btn btn-secondary"
                                style={{ alignSelf: 'flex-start', padding: '7px 14px', fontSize: 12 }}
                                onClick={() => setShowAllDirect(true)}
                              >
                                Показать ещё {directOffers.length - 3} предлож. по запрошенному номеру
                              </button>
                            )}

                            {/* Блок 2: Аналоги (заменители) для запрошенного номера */}
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 14, paddingTop: 10, borderTop: '1px solid rgba(255,255,255,0.12)' }}>
                              <strong style={{ fontSize: 15, color: '#fbbf24' }}>Аналоги (заменители) для запрошенного номера</strong>
                              <span style={{ fontSize: 12, color: '#94a3b8' }}>{crossOffers.length} предложений</span>
                            </div>
                            {crossOffers.length > 0 ? (
                              <>
                                {tableHeader}
                                {crossOffers.slice(0, 40).map((offer, idx) => renderRow(offer, idx + 200))}
                              </>
                            ) : (
                              <div style={{ fontSize: 13, color: '#94a3b8', padding: '6px 2px' }}>
                                По данному артикулу найдены только прямые предложения ({directOffers.length} шт.). Для подбора кросс-замен укажите бренд или OEM-номер детали.
                              </div>
                            )}
                          </div>
                        );
                      })()}
                    </div>
                </>
              )}
            </div>
          )}

          <LadaColorPicker onSelectColor={(code) => { setCategory(code ? "Бамперы и облицовка" : "Все"); setQuery(code); }} />
          <div className="cats">
            <button type="button" onClick={() => setShowToCatalog((p) => !p)} className={showToCatalog ? "cat-btn active" : "cat-btn"} style={{ borderColor: "#3b82f6", background: showToCatalog ? "#2563eb" : "rgba(37, 99, 235, 0.22)", color: "#fff", fontWeight: 800 }}>📋 Каталог ТО</button>
            {CATEGORIES.map((c) => (
              <button
                key={c}
                type="button"
                className={category === c ? 'cat-btn active' : 'cat-btn'}
                onClick={() => { setShowToCatalog(false); setCategory(c); }}
              >
                {c}
              </button>
            ))}
          </div>

          {loadError && (
            <div className="panel" style={{ borderColor: '#ef4444', marginBottom: 16 }}>
              Ошибка подключения к Supabase: {loadError}
            </div>
          )}

          {loading ? (
            <div className="panel">Загрузка каталога из Supabase...</div>
          ) : filteredProducts.length === 0 ? (
            <div className="panel">
              {apiOffers.length === 0 ? "По текущему фильтру позиции не найдены. Попробуйте сбросить фильтр авто или оставьте заявку на подбор по VIN выше." : ""}
            </div>
          ) : (
            <>
              {showToCatalog && (
              <div style={{ background: 'rgba(37, 99, 235, 0.1)', border: '1.5px solid #3b82f6', borderRadius: 14, padding: 18, marginBottom: 18 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 12 }}>
                  <div>
                    <h3 style={{ margin: 0, fontSize: 18, color: '#fff' }}>📋 Быстрый подбор запчастей для ТО</h3>
                    <div style={{ fontSize: 13, color: 'var(--muted)', marginTop: 2 }}>Выберите марку авто и нужный расходник — сайт сразу проценит 7 складов</div>
                  </div>
                  <button type="button" className="btn" onClick={() => setShowToCatalog(false)} style={{ padding: '6px 12px', fontSize: 13 }}>✕ Закрыть ТО</button>
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 14 }}>
                  {['LADA Vesta / Granta', 'Hyundai Solaris / Kia Rio', 'VW Polo / Skoda Rapid', 'Renault Logan / Duster', 'Toyota Camry / RAV4', 'Geely / Haval / Chery'].map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setToBrand(m)}
                      style={{
                        padding: '7px 12px',
                        borderRadius: 8,
                        border: toBrand === m ? '1.5px solid #60a5fa' : '1px solid rgba(255,255,255,0.15)',
                        background: toBrand === m ? '#2563eb' : 'rgba(15, 23, 42, 0.6)',
                        color: '#fff',
                        fontSize: 13,
                        fontWeight: 600,
                        cursor: 'pointer'
                      }}
                    >
                      {m}
                    </button>
                  ))}
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: 8 }}>
                  {[
                    'Фильтр масляный',
                    'Фильтр воздушный',
                    'Фильтр салонный',
                    'Колодки тормозные передние',
                    'Диски тормозные передние',
                    'Свечи зажигания',
                    'Комплект ремня ГРМ',
                    'Термостат / Радиатор печки'
                  ].map((part) => (
                    <button
                      key={part}
                      type="button"
                      onClick={() => {
                        const toArticles: Record<string, Record<string, string>> = {
                          'LADA Vesta / Granta': {
                            'Фильтр масляный': '2108-1012005',
                            'Фильтр воздушный': '2112-1109080',
                            'Фильтр салонный': '8450006844',
                            'Колодки тормозные передние': '2190-3501080',
                            'Диски тормозные передние': '2112-3501070',
                            'Свечи зажигания': 'AU17DVRM',
                            'Комплект ремня ГРМ': '21126-1006040',
                            'Термостат / Радиатор печки': '2190-1306010'
                          },
                          'Hyundai Solaris / Kia Rio': {
                            'Фильтр масляный': '26300-35505',
                            'Фильтр воздушный': '28113-1R100',
                            'Фильтр салонный': '97133-4L000',
                            'Колодки тормозные передние': '58101-4LA00',
                            'Диски тормозные передние': '51712-4L000',
                            'Свечи зажигания': '18855-10060',
                            'Комплект ремня ГРМ': '24312-2B620',
                            'Термостат / Радиатор печки': '25500-2B000'
                          },
                          'VW Polo / Skoda Rapid': {
                            'Фильтр масляный': '03C115561H',
                            'Фильтр воздушный': '036129620J',
                            'Фильтр салонный': '6R0819653',
                            'Колодки тормозные передние': '6RU698151A',
                            'Диски тормозные передние': '6R0615301',
                            'Свечи зажигания': '101905601F',
                            'Комплект ремня ГРМ': '04E198119A',
                            'Термостат / Радиатор печки': '03C121110P'
                          },
                          'Renault Logan / Duster': {
                            'Фильтр масляный': '7700274177',
                            'Фильтр воздушный': '8200431051',
                            'Фильтр салонный': '272773016R',
                            'Колодки тормозные передние': '410608481R',
                            'Диски тормозные передние': '402063149R',
                            'Свечи зажигания': '7700500155',
                            'Комплект ремня ГРМ': '130C17529R',
                            'Термостат / Радиатор печки': '8200772985'
                          },
                          'Toyota Camry / RAV4': {
                            'Фильтр масляный': '90915-YZZD2',
                            'Фильтр воздушный': '17801-28030',
                            'Фильтр салонный': '87139-YZZ08',
                            'Колодки тормозные передние': '04465-33471',
                            'Диски тормозные передние': '43512-33130',
                            'Свечи зажигания': '90919-01247',
                            'Комплект ремня ГРМ': '13568-29025',
                            'Термостат / Радиатор печки': '90916-03129'
                          },
                          'Geely / Haval / Chery': {
                            'Фильтр масляный': '480-1012010',
                            'Фильтр воздушный': 'T11-1109111',
                            'Фильтр салонный': 'T11-8107910',
                            'Колодки тормозные передние': 'T11-3501080',
                            'Диски тормозные передние': 'T11-3501075',
                            'Свечи зажигания': 'A11-3707110CA',
                            'Комплект ремня ГРМ': '481H-1007073',
                            'Термостат / Радиатор печки': '481H-1306020'
                          }
                        };
                        const artCode = (toArticles[toBrand] && toArticles[toBrand][part]) || part;
                        setCategory('Все');
                        setOnlyInStock(false);
                        setShowAllDirect(false); setSelectedDirectBrand('');
                        setQuery(artCode);
                        runSupplierSearch(artCode);
                        setShowToCatalog(false);
                      }}
                      style={{
                        textAlign: 'left',
                        padding: '10px 12px',
                        borderRadius: 10,
                        background: 'rgba(15, 23, 42, 0.8)',
                        border: '1px solid rgba(255,255,255,0.12)',
                        color: '#fff',
                        fontSize: 13,
                        fontWeight: 600,
                        cursor: 'pointer'
                      }}
                    >
                      🔍 {part}
                    </button>
                  ))}
                </div>
              </div>
            )}
            <div className="grid">
                {visibleProducts.map((item) => {
                  const art = item.article ?? item.sku ?? '';
                  const brandClean = formatBrand(item.brand);
                  const cleanName = formatTitle(item.name);
                  const fallbackUrl = isAgdlImage(item.image_url) ? '' : getSampleUrl(item);
                  return (
                    <article key={item.id} className="card" onClick={() => setActiveModalProduct(item)}>
                      <div>
                        <ProductMedia item={item} title={cleanName} fallbackUrl={fallbackUrl} />
                        <div className="card-meta">
                          <span>{item.category || 'Разное'}</span>
                          <span className={item.in_stock === false ? 'stock-order' : 'stock-ok'}>
                            {item.in_stock === false
                              ? 'Под заказ' + (item.delivery_days ? ' · ' + item.delivery_days + ' дн.' : '')
                              : 'В наличии'}
                          </span>
                        </div>
                        <h3 className="card-title">
                            <a
                              href={'/part/' + getPartSlug(item) + '/'}
                              onClick={(e) => {
                                if (!e.ctrlKey && !e.metaKey && e.button === 0) {
                                  e.preventDefault();
                                  setActiveModalProduct(item);
                                }
                              }}
                              style={{ color: 'inherit', textDecoration: 'none' }}
                            >
                              {cleanName}
                            </a>
                          </h3>
                        {brandClean && <div className="card-sku">Бренд: {brandClean}</div>}
                        {art && <div className="card-sku">Арт: {art}</div>}
                      </div>
                      <div className="card-foot">
                        <div className="price">{Number(item.price || 0).toLocaleString('ru-RU')} ₽</div>
                        <div style={{ display: 'flex', gap: 6 }}>
                          {art && (
                            <button
                              type="button"
                              className="btn btn-secondary"
                              style={{ padding: '8px 10px', fontSize: 12 }}
                              title="Проценить склады и аналоги онлайн"
                              onClick={(e) => {
                                e.stopPropagation();
                                setQuery(art);
                                runSupplierSearch(art);
                                document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' });
                              }}
                            >
                              Склады
                            </button>
                          )}
                          <button
                            type="button"
                            className="btn btn-primary"
                            onClick={(e) => {
                              e.stopPropagation();
                              addItem(item);
                            }}
                          >
                            В корзину
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>

              {visibleCount < filteredProducts.length && (
                <div className="load-more-wrap">
                  <button type="button" className="btn btn-secondary" onClick={() => setVisibleCount((c) => c + 48)}>
                    Показать ещё ({filteredProducts.length - visibleCount} осталось)
                  </button>
                </div>
              )}
            </>
          )}
        </section>

        <section id="delivery" className="info-section">
          <h2 style={{ margin: 0, fontSize: 24 }}>Доставка, оплата и гарантия</h2>
          <div className="info-grid">
            <div className="panel">
              <h3 style={{ marginTop: 0, fontSize: 16 }}>Самовывоз и доставка</h3>
              <p style={{ margin: 0, fontSize: 14, color: '#d1d5db', lineHeight: 1.5 }}>
                Бесплатный самовывоз в Уфе: <strong>{STORE_INFO.address}</strong>.<br />
                Доставка по Уфе курьером, по Башкортостану и РФ — через СДЭК, ПЭК, Деловые Линии или рейсовый автобус.
              </p>
            </div>
            <div className="panel">
              <h3 style={{ marginTop: 0, fontSize: 16 }}>Оплата заказа</h3>
              <p style={{ margin: 0, fontSize: 14, color: '#d1d5db', lineHeight: 1.5 }}>
                Наличными или переводом при получении в магазине, а также по СБП / на карту по номеру заказа после подтверждения наличия менеджером.
              </p>
            </div>
            <div className="panel">
              <h3 style={{ marginTop: 0, fontSize: 16 }}>Проверка и возврат</h3>
              <p style={{ margin: 0, fontSize: 14, color: '#d1d5db', lineHeight: 1.5 }}>
                Бесплатная проверка совместимости по VIN до отправки. Возврат и обмен стандартных деталей в течение 14 дней при сохранении товарного вида и упаковки.
              </p>
            </div>
          </div>
        </section>

        <section id="reviews" className="reviews-section">
          <div>
            <h2 style={{ margin: '0 0 14px' }}>Отзывы и рейтинг магазина</h2>
            <div className="trust-grid">
              <a href={STORE_INFO.avito1Url} target="_blank" rel="noreferrer" className="trust-card">
                <div className="trust-score">4.8 ★</div>
                <div>
                  <strong>Авито · Детали в цвет</strong>
                  <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 2 }}>442 отзыва · на Авито с 2015 г.</div>
                </div>
                <span style={{ fontSize: 12, color: '#ff8b5c' }}>Открыть профиль →</span>
              </a>

              <a href={STORE_INFO.avito2Url} target="_blank" rel="noreferrer" className="trust-card">
                <div className="trust-score">4.8 ★</div>
                <div>
                  <strong>Авито · Кузов и оптика</strong>
                  <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 2 }}>403 отзыва · на Авито с 2017 г.</div>
                </div>
                <span style={{ fontSize: 12, color: '#ff8b5c' }}>Открыть профиль →</span>
              </a>

              <a href={STORE_INFO.yandexUrl} target="_blank" rel="noreferrer" className="trust-card">
                <div className="trust-score">4.7 ★</div>
                <div>
                  <strong>Яндекс Карты</strong>
                  <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 2 }}>47 оценок · 21 отзыв</div>
                </div>
                <span style={{ fontSize: 12, color: '#ff8b5c' }}>Читать на картах →</span>
              </a>
            </div>

            {reviews.length === 0 ? (
              <div className="panel" style={{ color: 'var(--muted)' }}>
                Отзывы с Авито и Яндекс Карт доступны по ссылкам выше, также вы можете оставить свой отзыв справа.
              </div>
            ) : (
              <div className="reviews-list">
                {reviews.map((r) => (
                  <div key={r.id} className="panel">
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                      <strong>{r.author_name}</strong>
                      <span style={{ color: '#fbbf24' }}>{'★'.repeat(Math.max(1, Math.min(5, Number(r.rating || 5))))}</span>
                    </div>
                    <p style={{ margin: '8px 0 0', fontSize: 14, color: '#d1d5db' }}>{r.comment}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          <form className="panel" onSubmit={submitReview}>
            <h3 style={{ marginTop: 0 }}>Оставить отзыв</h3>
            <input type="text" className="field" required value={authorName} onChange={(e) => setAuthorName(e.target.value)} placeholder="Имя и автомобиль (например: Алексей, Веста)" />
            <select className="field" value={rating} onChange={(e) => setRating(Number(e.target.value))}>
              <option value={5}>5 — Отлично</option>
              <option value={4}>4 — Хорошо</option>
              <option value={3}>3 — Нормально</option>
              <option value={2}>2 — Плохо</option>
              <option value={1}>1 — Ужасно</option>
            </select>
            <textarea className="field" rows={3} required value={comment} onChange={(e) => setComment(e.target.value)} placeholder="Комментарий о покупке и качестве детали" />
            <label className="consent-row">
              <input type="checkbox" required checked={reviewConsent} onChange={(e) => setReviewConsent(e.target.checked)} />
              <span>Согласен на обработку персональных данных и публикацию отзыва</span>
            </label>
            <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={reviewBusy}>
              {reviewBusy ? 'Сохранение...' : 'Отправить отзыв'}
            </button>
            {reviewStatus && <div style={{ marginTop: 8, fontSize: 13, color: '#86efac' }}>{reviewStatus}</div>}
          </form>
        </section>
      </main>

      <Models200Catalog onSearchArticle={(art) => { setCategory("Все"); setOnlyInStock(false); setQuery(art); runSupplierSearch(art); document.getElementById("catalog")?.scrollIntoView({ behavior: "smooth" }); }} />
      <SuperStoreModules />
      <footer className="footer">
        <div
          style={{
            marginTop: 20,
            padding: '16px 20px',
            background: 'rgba(255, 255, 255, 0.03)',
            border: '1px solid rgba(255, 255, 255, 0.08)',
            borderRadius: 12,
            fontSize: 13,
            lineHeight: 1.6,
            color: 'var(--muted)'
          }}
        >
          <strong style={{ color: '#fff', display: 'block', marginBottom: 4 }}>
            Магазин кузовных запчастей, оптики и автотоваров «КУЗОВ-102» в Уфе
          </strong>
          <span>
            <strong>КУЗОВ-102 (Уфа)</strong> — это специализированный магазин и склад кузовных деталей, оптики, радиаторов и расходников для ТО в Уфе (бул. Хадии Давлетшиной, 16). КУЗОВ-102 помогает автовладельцам Уфы и Республики Башкортостан купить бамперы в заводской цвет LADA и под покраску, фары, крылья, капоты, стёкла и запчасти ТО для отечественных авто и иномарок с точным подбором по VIN и коду краски, онлайн-проценкой по 7 оптовым складам, с проверкой по VIN и официальной гарантией и с доставкой в день заказа.
          </span>
        </div>

        <div className="footer-inner">
          <div className="footer-grid">
            <div>
              <h4>{STORE_INFO.brand} ({STORE_INFO.domain})</h4>
              <div>{STORE_INFO.address}</div>
              <div>{STORE_INFO.schedule}</div>
            </div>
            <div>
              <h4>Контакты и мессенджеры</h4>
              <div>Телефон: <a href={STORE_INFO.phoneHref}>{STORE_INFO.phoneDisplay}</a></div>
              <div>
                <a href={STORE_INFO.maxUrl} target="_blank" rel="noreferrer">MAX</a> ·{' '}
                <a href={STORE_INFO.telegramUrl} target="_blank" rel="noreferrer">Telegram</a> ·{' '}
                <a href={STORE_INFO.MAXUrl} target="_blank" rel="noreferrer">MAX</a>
              </div>
              <div>Email: {STORE_INFO.email}</div>
            </div>
            <div>
              <h4>Информация и реквизиты</h4>
              <div>{STORE_INFO.legalName}</div>
              <div>{STORE_INFO.inn} · {STORE_INFO.ogrn}</div>
              <div style={{ marginTop: 4, display: 'flex', gap: 14, flexWrap: 'wrap' }}>
                <button type="button" className="link-btn" onClick={() => setPolicyOpen(true)}>
                  Политика конфиденциальности (152-ФЗ)</button> <a href="/oferta/" style={{ color: "inherit", textDecoration: "underline", marginLeft: 8 }}>Публичная оферта</a> · <a href="/city/" style={{ color: "inherit", textDecoration: "underline", marginLeft: 8 }}>Города доставки (РБ и РФ)</a>
              <a href="/articles/">Статьи и гиды по ремонту</a>
                <button type="button" className="link-btn" style={{ color: 'var(--muted)' }} onClick={() => setAdminOpen(true)}>
                  Админ-панель
                </button>
              </div>
            </div>
          </div>
          <div className="footer-bottom">
            <span>© {new Date().getFullYear()} {STORE_INFO.brand}. Информация на сайте не является публичной офертой.</span>
            <span>г. Уфа</span>
          </div>
        </div>
      </footer>
      <FestiveToyEasterEgg />
      <SnowballBattle />
      <OneClickModal item={oneClickItem} onClose={() => setOneClickItem(null)} />
      <MobileBottomBar
        cartCount={totalCount}
        onOpenSearch={() => document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' })}
        onOpenTo={() => { setShowToCatalog(true); const el=document.getElementById('oem-catalog')?document.getElementById('oem-catalog'):document.getElementById('catalog'); if(el) el.scrollIntoView({behavior:'smooth'}); }}
        onOpenVin={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        onOpenCart={() => setCartOpen(true)}
      />
      {!cookieAccepted && (
        <div
          style={{
            position: 'fixed',
            left: 14,
            bottom: 86,
            maxWidth: 360,
            background: 'rgba(15, 23, 42, 0.96)',
            border: '1px solid rgba(148, 163, 184, 0.35)',
            borderRadius: 12,
            padding: '12px 14px',
            color: '#e2e8f0',
            fontSize: 12,
            lineHeight: 1.45,
            zIndex: 60,
            boxShadow: '0 10px 25px rgba(0,0,0,0.45)',
          }}
        >
          <div style={{ marginBottom: 8 }}>
            Мы используем файлы cookie и сервис <strong>Яндекс.Метрика</strong> для корректной работы корзины и анализа посещаемости. Продолжая работу с сайтом, вы соглашаетесь с{' '}
            <a href="/privacy/" style={{ color: '#60a5fa', textDecoration: 'underline' }}>Политикой конфиденциальности (152-ФЗ)</a>.
          </div>
          <button
            type="button"
            className="btn btn-primary"
            style={{ padding: '6px 14px', fontSize: 12 }}
            onClick={() => {
              localStorage.setItem('kuzov102_cookie_ok', '1');
              setCookieAccepted(true);
            }}
          >
            Понятно
          </button>
        </div>
      )}


      {activeModalProduct && (() => {
        const item = activeModalProduct;
        const art = item.article ?? item.sku ?? '';
        const brandClean = formatBrand(item.brand);
        const cleanName = formatTitle(item.name);
        const directSrc = normalizeImageUrl(item.image_url);
        const isDirectGood = isAgdlImage(directSrc);
        const fallbackSrc = isDirectGood ? '' : getSampleUrl(item);
        const finalSrc = isDirectGood ? directSrc : fallbackSrc;
        const isSample = !isDirectGood && Boolean(fallbackSrc);

        return (
          <div className="modal-backdrop" onClick={(e) => { if (e.target === e.currentTarget) setActiveModalProduct(null); }}>
            <div className="modal modal-product">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: 13, color: 'var(--muted)' }}>{item.category || 'Кузовные детали'}</span>
                <button type="button" className="btn btn-secondary" onClick={() => setActiveModalProduct(null)}>Закрыть ✕</button>
              </div>

              <h2 style={{ margin: 0, fontSize: 20, lineHeight: 1.3 }}>{cleanName}</h2>

              {finalSrc ? (
                <div className="modal-img-box">
                  <img src={finalSrc} alt={cleanName} className="modal-img" referrerPolicy="no-referrer" />
                  {isSample && <span className="sample-badge" style={{ top: 12, right: 12 }}>Образец</span>}
                </div>
              ) : (
                <PartPlaceholder category={item.category} />
              )}

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 10, fontSize: 14 }}>
                {brandClean && <div>Бренд: <strong>{brandClean}</strong></div>}
                {art && <div>Артикул: <strong style={{ fontFamily: 'monospace' }}>{art}</strong></div>}
                <div>Статус: <strong className={item.in_stock === false ? 'stock-order' : 'stock-ok'}>{item.in_stock === false ? 'Под заказ' : 'В наличии в Уфе'}</strong></div>
              </div>

              {item.description && (
                <div style={{ fontSize: 13, color: '#d1d5db', background: 'var(--bg)', padding: 10, borderRadius: 8 }}>
                  {item.description}
                </div>
              )}

              <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 12, borderTop: '1px solid var(--border)', paddingTop: 14 }}>
                <div className="price" style={{ fontSize: 24 }}>{Number(item.price || 0).toLocaleString('ru-RU')} ₽</div>
                <div style={{ display: 'flex', gap: 10 }}>
                  {art && (
                    <button
                      type="button"
                      className="btn btn-secondary"
                      onClick={() => {
                        setQuery(art);
                        runSupplierSearch(art);
                        setActiveModalProduct(null);
                        document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' });
                      }}
                    >
                      Склады / Аналоги
                    </button>
                  )}
                  <a href={STORE_INFO.maxUrl} target="_blank" rel="noreferrer" className="btn btn-secondary">MAX</a>
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => {
                      addItem(item);
                      setActiveModalProduct(null);
                      setCartOpen(true);
                    }}
                  >
                    В корзину
                  </button>
                </div>
              </div>
            </div>
          </div>
        );
      })()}

      <ProfileModal
        isOpen={profileOpen}
        onClose={() => setProfileOpen(false)}
        session={clientSession}
        orders={clientOrders}
        maxUrl={STORE_INFO.maxUrl}
        onSessionChange={(next, nextOrders) => {
          setClientSession(next);
          setClientOrders(nextOrders);
          if (next) {
            setCustomerName(next.full_name);
            setCustomerPhone(next.phone_display);
            if (next.garage[0]?.vin) setCarInfo(next.garage[0].vin);
          }
        }}
        onPickCar={(car: GarageCar) => {
          const lowTitle = car.title.toLowerCase();
          const matchedMake = POPULAR_VEHICLES.find((m) => lowTitle.includes(m.make.toLowerCase().split(' ')[0]));
          const rawWords = car.title.split(/\s+/).filter((w) => w.length >= 2);
          let kws = rawWords.map((w) => w.toLowerCase());
          if (matchedMake) {
            const mKws = matchedMake.models.flatMap((md) => md.keywords).filter((k) => lowTitle.includes(k));
            if (mKws.length > 0) kws = mKws;
          }
          setActiveVehicle({ label: car.title + (car.year ? ' (' + car.year + ')' : ''), keywords: kws });
          setProfileOpen(false);
          setCarPickerOpen(true);
          document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' });
        }}
        onSendVin={(car: GarageCar, sess: ClientSession) => {
          setVinName(sess.full_name);
          setVinPhone(sess.phone_display);
          setVinCode(car.vin || car.title);
          setProfileOpen(false);
          document.getElementById('vin-form')?.scrollIntoView({ behavior: 'smooth' });
        }}
      />

      <AdminModal isOpen={adminOpen} onClose={() => setAdminOpen(false)} />

      {cartOpen && (
        <div className="drawer-backdrop" onClick={(e) => { if (e.target === e.currentTarget) setCartOpen(false); }}>
          <div className="drawer">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h2 style={{ margin: 0, fontSize: 18 }}>Корзина ({totalCount})</h2>
              <button type="button" className="btn btn-secondary" onClick={() => setCartOpen(false)}>Закрыть</button>
            </div>

            {orderResult ? (
              <div className="requisites-box">
                <div style={{ fontWeight: 700, fontSize: 15, color: '#4ade80', marginBottom: 6 }}>Заказ №{orderResult.id} создан</div>
                <div>Сумма: <strong>{orderResult.total.toLocaleString('ru-RU')} ₽</strong></div>
                <div>Способ: {PAYMENT_DETAILS.method}</div>
                <div>Получатель: {PAYMENT_DETAILS.recipient}</div>
                <div>Номер для перевода: <strong>{PAYMENT_DETAILS.phone}</strong></div>
                <div style={{ color: 'var(--muted)', marginTop: 6 }}>{PAYMENT_DETAILS.note}</div>
                <button type="button" className="btn btn-secondary" style={{ width: '100%', marginTop: 12 }} onClick={copyDetails}>
                  {copied ? 'Реквизиты скопированы' : 'Скопировать реквизиты'}
                </button>
              </div>
            ) : cart.length === 0 ? (
              <div style={{ color: 'var(--muted)', padding: '24px 0' }}>Корзина пуста.</div>
            ) : (
              <>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {cart.map((item) => (
                    <div key={item.product.id} className="cart-row">
                      <div style={{ minWidth: 0 }}>
                        <div style={{ fontSize: 14, fontWeight: 600 }}>{formatTitle(item.product.name)}</div>
                        <div style={{ fontSize: 12, color: 'var(--muted)' }}>
                          {Number(item.product.price || 0).toLocaleString('ru-RU')} ₽ × {item.quantity}
                        </div>
                      </div>
                      <div className="qty-box">
                        <button type="button" className="qty-btn" onClick={() => changeQty(item.product.id, -1)}>−</button>
                        <span>{item.quantity}</span>
                        <button type="button" className="qty-btn" onClick={() => changeQty(item.product.id, 1)}>+</button>
                        <button type="button" className="qty-btn" onClick={() => changeQty(item.product.id, -item.quantity)}>✕</button>
                      </div>
                    </div>
                  ))}
                </div>

                <div style={{ borderTop: '1px solid var(--border)', paddingTop: 14 }}>
                  <CheckoutComparisonBox
                    isRegistered={Boolean(clientSession)}
                    currentDiscount={activeDiscountPercent}
                    onSelectMode={(mode) => {
                      if (mode === 'login') {
                        setCartOpen(false);
                        setProfileOpen(true);
                      }
                    }}
                  />

                  <form onSubmit={submitOrder}>
                    <input type="text" className="field" required value={customerName} onChange={(e) => setCustomerName(e.target.value)} placeholder="Имя *" />
                    <input type="tel" className="field" required value={customerPhone} onChange={(e) => setCustomerPhone(e.target.value)} placeholder="Телефон *" />
                    <input type="text" className="field" value={carInfo} onChange={(e) => setCarInfo(e.target.value)} placeholder="Авто / VIN (необязательно)" />
                    <label className="consent-row">
                      <input type="checkbox" required checked={orderConsent} onChange={(e) => setOrderConsent(e.target.checked)} />
                      <span>
                        Согласен на обработку персональных данных согласно{' '}
                        <button type="button" className="link-btn" onClick={() => setPolicyOpen(true)}>Политике конфиденциальности</button>
                      </span>
                    </label>

                    {discountAmount > 0 && (
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, color: '#4ade80', marginBottom: 6 }}>
                        <span>Скидка ({completedStats.tierTitle}):</span>
                        <span>-{discountAmount.toLocaleString('ru-RU')} ₽</span>
                      </div>
                    )}

                    <SmartCartExtras
                        totalPrice={totalAmount}
                        onAddAddon={(addon) =>
                          addItem({
                            id: addon.id,
                            article: addon.article,
                            clean_article: addon.article,
                            brand: addon.brand,
                            name: addon.name,
                            price: addon.price,
                          })
                        }
                      />
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 16, fontWeight: 700, marginBottom: 12 }}>
                      <span>Итого к оплате:</span>
                      <span>{totalAmount.toLocaleString('ru-RU')} ₽</span>
                    </div>
                    <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={orderBusy}>
                      {orderBusy ? 'Сохранение...' : 'Оформить заказ и получить реквизиты'}
                    </button>
                  </form>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {policyOpen && (
        <div className="modal-backdrop" onClick={(e) => { if (e.target === e.currentTarget) setPolicyOpen(false); }}>
          <div className="modal">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <h3 style={{ margin: 0, color: '#fff' }}>Политика обработки персональных данных</h3>
              <button type="button" className="btn btn-secondary" onClick={() => setPolicyOpen(false)}>Закрыть</button>
            </div>
            <p>
              Настоящая Политика действует в отношении персональных данных, которые сайт {STORE_INFO.domain} ({STORE_INFO.legalName}, {STORE_INFO.inn})
              может получить от пользователя при оформлении заказа, заявки на подбор запчасти по VIN или публикации отзыва.
            </p>
            <p>
              <strong>1. Какие данные собираются:</strong> имя, номер телефона, сведения об автомобиле (VIN/марка), текст заявки или отзыва.
            </p>
            <p>
              <strong>2. Цель обработки:</strong> подбор автозапчастей, проверка совместимости, оформление и доставка заказа, обратная связь с клиентом согласно 152-ФЗ «О персональных данных».
            </p>
            <p>
              <strong>3. Хранение и отзыв согласия:</strong> данные не передаются третьим лицам, кроме случаев доставки заказа транспортными компаниями. Вы можете отозвать согласие, написав на {STORE_INFO.email} или по телефону {STORE_INFO.phoneDisplay}.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;


