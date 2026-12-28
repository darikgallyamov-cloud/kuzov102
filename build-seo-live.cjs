const fs = require('fs');
const path = require('path');
const { createClient } = require('@supabase/supabase-js');

const OUT_DIR = 'C:\\KUZOV\\kuzov102-live';
const DOMAIN = 'https://xn--102-eddyr3a2b.xn--p1ai';
const PHONE = '+7 (917) 475-78-59';
const ADDRESS = 'г. Уфа, бул. Хадии Давлетшиной, 16 (цокольный этаж)';
const MAX_URL = 'https://max.ru/u/f9LHodD0cOKNoxzoMYCwqdHXhBvgJikoQIZnDhKwP1ilou01NO97Cr8UGNU';

console.log('1. Подключаюсь к Supabase...');
const envText = fs.readFileSync(path.join(__dirname, '.env'), 'utf8');
const env = {};
for (const line of envText.split(/\r?\n/)) {
  const m = line.match(/^([^#=]+)=(.*)$/);
  if (m) env[m[1].trim()] = m[2].trim();
}
const supabase = createClient(env.VITE_SUPABASE_URL, env.VITE_SUPABASE_ANON_KEY);

const RU_MAP = {
  а:'a', б:'b', в:'v', г:'g', д:'d', е:'e', ё:'e', ж:'zh', з:'z', и:'i', й:'y',
  к:'k', л:'l', м:'m', н:'n', о:'o', п:'p', р:'r', с:'s', т:'t', у:'u', ф:'f',
  х:'h', ц:'ts', ч:'ch', ш:'sh', щ:'sch', ъ:'', ы:'y', ь:'', э:'e', ю:'yu', я:'ya',
};

function translit(s) {
  return String(s || '').toLowerCase().split('').map((c) => (RU_MAP[c] !== undefined ? RU_MAP[c] : c)).join('').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
}

function makePartSlug(p) {
  const art = translit(p.clean_article || p.article || 'part') || 'part';
  const idPart = String(p.id || '').replace(/[^a-z0-9]/gi, '').slice(0, 8).toLowerCase();
  return art + '-' + idPart;
}

function esc(s) {
  return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function safeJsonLd(obj) {
  return JSON.stringify(obj).replace(/</g, '\\u003c');
}

const CATEGORIES_META = [
  { name: 'Бамперы', slug: 'bampery', h1: 'Бамперы в Уфе — в цвет и под покраску' },
  { name: 'Капоты', slug: 'kapoty', h1: 'Капоты автомобильные в Уфе' },
  { name: 'Крылья', slug: 'krylya', h1: 'Крылья передние и задние в Уфе' },
  { name: 'Фары', slug: 'fary', h1: 'Фары, фонари и ПТФ в Уфе' },
  { name: 'Стёкла', slug: 'stekla', h1: 'Автостёкла (лобовые, боковые, задние) в Уфе' },
  { name: 'Стёкла фар', slug: 'stekla-far', h1: 'Стёкла фар и рассеиватели в Уфе' },
  { name: 'Панели передние (телевизоры)', slug: 'paneli-perednie', h1: 'Панели передние (телевизоры) и рамки радиатора в Уфе' },
  { name: 'Крышки багажников', slug: 'kryshki-bagazhnikov', h1: 'Крышки багажников и двери задка в Уфе' },
  { name: 'Радиаторы основные', slug: 'radiatory-osnovnye', h1: 'Радиаторы охлаждения основные в Уфе' },
  { name: 'Радиаторы отопителя', slug: 'radiatory-otopitelya', h1: 'Радиаторы отопителя (печки) в Уфе' },
  { name: 'Тормозные диски', slug: 'tormoznye-diski', h1: 'Тормозные диски в Уфе' },
  { name: 'Тормозные колодки', slug: 'tormoznye-kolodki', h1: 'Тормозные колодки в Уфе' },
  { name: 'Суппорта', slug: 'supporta', h1: 'Тормозные суппорта в Уфе' },
  { name: 'Сцепления в сборе', slug: 'stsepleniya', h1: 'Комплекты сцепления в сборе в Уфе' },
  { name: 'Двери', slug: 'dveri', h1: 'Двери автомобильные в Уфе' },
  { name: 'Решётки', slug: 'reshetki', h1: 'Решётки радиатора и бампера в Уфе' },
  { name: 'Система охлаждения', slug: 'okhlazhdenie', h1: 'Система охлаждения, вентиляторы и диффузоры в Уфе' },
  { name: 'Кузовные детали', slug: 'kuzovnye-detali', h1: 'Кузовные детали и элементы кузова в Уфе' },
  { name: 'Фильтры', slug: 'filtry', h1: 'Фильтры автомобильные в Уфе' },
  { name: 'Разное', slug: 'raznoe', h1: 'Автозапчасти и комплектующие в Уфе' },
];

const CAR_MODELS = [
  { slug: 'lada-granta', label: 'LADA Granta (2190/2191)', keywords: ['granta', 'гранта', '2190', '2191'] },
  { slug: 'lada-vesta', label: 'LADA Vesta', keywords: ['vesta', 'веста'] },
  { slug: 'lada-priora', label: 'LADA Priora (2170)', keywords: ['priora', 'приора', '2170', '2171', '2172'] },
  { slug: 'lada-kalina', label: 'LADA Kalina (1118/2192)', keywords: ['kalina', 'калина', '1118', '1119', '2192', '2194'] },
  { slug: 'lada-2114', label: 'ВАЗ 2113 / 2114 / 2115', keywords: ['2113', '2114', '2115'] },
  { slug: 'lada-2110', label: 'ВАЗ 2110 / 2111 / 2112', keywords: ['2110', '2111', '2112'] },
  { slug: 'lada-2107', label: 'ВАЗ 2104 / 2105 / 2107', keywords: ['2104', '2105', '2107'] },
  { slug: 'lada-niva', label: 'LADA Niva / 2121 / 2123', keywords: ['niva', 'нива', '2121', '2123', '2131'] },
  { slug: 'lada-largus', label: 'LADA Largus', keywords: ['largus', 'ларгус'] },
  { slug: 'hyundai-solaris', label: 'Hyundai Solaris', keywords: ['solaris', 'солярис'] },
  { slug: 'hyundai-accent', label: 'Hyundai Accent', keywords: ['accent', 'акцент'] },
  { slug: 'hyundai-creta', label: 'Hyundai Creta', keywords: ['creta', 'крета'] },
  { slug: 'hyundai-elantra', label: 'Hyundai Elantra', keywords: ['elantra', 'элантра'] },
  { slug: 'hyundai-sonata', label: 'Hyundai Sonata', keywords: ['sonata', 'соната'] },
  { slug: 'kia-rio', label: 'Kia Rio', keywords: ['rio', 'рио'] },
  { slug: 'kia-ceed', label: 'Kia Ceed', keywords: ['ceed', 'сид'] },
  { slug: 'kia-cerato', label: 'Kia Cerato', keywords: ['cerato', 'церато'] },
  { slug: 'kia-spectra', label: 'Kia Spectra', keywords: ['spectra', 'спектра'] },
  { slug: 'renault-logan', label: 'Renault Logan', keywords: ['logan', 'логан'] },
  { slug: 'renault-sandero', label: 'Renault Sandero', keywords: ['sandero', 'сандеро'] },
  { slug: 'renault-duster', label: 'Renault Duster', keywords: ['duster', 'дастер'] },
  { slug: 'vw-polo', label: 'Volkswagen Polo', keywords: ['polo', 'поло'] },
  { slug: 'skoda-rapid', label: 'Skoda Rapid', keywords: ['rapid', 'рапид'] },
  { slug: 'skoda-octavia', label: 'Skoda Octavia', keywords: ['octavia', 'октавия'] },
  { slug: 'chevrolet-cruze', label: 'Chevrolet Cruze', keywords: ['cruze', 'круз'] },
  { slug: 'chevrolet-aveo', label: 'Chevrolet Aveo', keywords: ['aveo', 'авео'] },
  { slug: 'chevrolet-lacetti', label: 'Chevrolet Lacetti', keywords: ['lacetti', 'лачетти'] },
  { slug: 'toyota-camry', label: 'Toyota Camry', keywords: ['camry', 'камри'] },
  { slug: 'toyota-corolla', label: 'Toyota Corolla', keywords: ['corolla', 'королла'] },
  { slug: 'nissan-almera', label: 'Nissan Almera', keywords: ['almera', 'альмера'] },
  { slug: 'ford-focus', label: 'Ford Focus', keywords: ['focus', 'фокус'] },
  { slug: 'opel-astra', label: 'Opel Astra', keywords: ['astra', 'астра'] },
  { slug: 'daewoo-nexia', label: 'Daewoo Nexia', keywords: ['nexia', 'нексия'] },
  { slug: 'chery', label: 'Chery', keywords: ['chery', 'чери', 'tiggo', 'тигго'] },
  { slug: 'geely', label: 'Geely', keywords: ['geely', 'джили', 'emgrand', 'эмгранд'] },
  { slug: 'gaz-gazel', label: 'ГАЗ / Газель', keywords: ['газель', '3302', 'next', 'некст'] },
];

const ARTICLES = [
  {
    slug: 'kody-kraski-lada-bampery-v-tsvet-ufa',
    title: 'Коды заводских цветов LADA (ВАЗ) и подбор бампера в цвет в Уфе',
    desc: 'Таблица популярных кодов краски ВАЗ (2114, Гранта, Веста, Приора, Калина), где найти бирку с кодом и как купить окрашенный бампер в Уфе.',
    body: '<p>Покупка нового <strong>бампера в заводском цвете</strong> для ВАЗ/LADA позволяет сэкономить на малярных работах 5 000–9 000 ₽ и поставить деталь сразу в день покупки.</p>' +
      '<h2>Где найти код краски на автомобиле LADA?</h2>' +
      '<ul><li><strong>На крышке багажника или под ней (в нише запаски)</strong> — бумажная наклейка с названием и 3-значным кодом.</li>' +
      '<li><strong>В гарантийном талоне / сервисной книжке</strong> (на первых страницах).</li><li><strong>Под капотом</strong> на табличке рядом с правым стаканом или на центральной стойке.</li></ul>' +
      '<h2>Полная таблица заводских кодов краски ВАЗ / LADA</h2><table><thead><tr><th>Код</th><th>Название цвета</th><th>Оттенок</th><th>Покрытие</th></tr></thead><tbody><tr><td><strong>100</strong></td><td>Триумф</td><td>серебристо-красный</td><td>металлик</td></tr><tr><td><strong>105</strong></td><td>Франкония</td><td>тёмно-вишнёво-малиновый</td><td>металлик</td></tr><tr><td><strong>107</strong></td><td>Баклажан</td><td>тёмно-фиолетовый</td><td>солид</td></tr><tr><td><strong>118</strong></td><td>Кармен</td><td>красный</td><td>солид</td></tr><tr><td><strong>125</strong></td><td>Антарес</td><td>тёмно-вишнёвый</td><td>металлик</td></tr><tr><td><strong>133</strong></td><td>Магия</td><td>серебристо-ярко-фиолетовый</td><td>металлик</td></tr><tr><td><strong>190</strong></td><td>Калифорнийский мак</td><td>золотисто-красный</td><td>металлик</td></tr><tr><td><strong>192</strong></td><td>Портвейн</td><td>тёмно-вишнёвый</td><td>металлик</td></tr><tr><td><strong>206</strong></td><td>Талая вода</td><td>светло-серый</td><td>металлик</td></tr><tr><td><strong>217</strong></td><td>Миндаль</td><td>серебристо-бежево-розовый</td><td>металлик</td></tr><tr><td><strong>230</strong></td><td>Жемчуг</td><td>серебристо-бело-молочный</td><td>металлик</td></tr><tr><td><strong>239</strong></td><td>Невада</td><td>серебристо-серо-бежевый</td><td>металлик</td></tr><tr><td><strong>240</strong></td><td>Белое облако</td><td>белый</td><td>солид</td></tr><tr><td><strong>257</strong></td><td>Звёздная пыль</td><td>бежево-сиреневый</td><td>металлик</td></tr><tr><td><strong>262</strong></td><td>Бронзовый век</td><td>бежево-коричневый</td><td>металлик</td></tr><tr><td><strong>270</strong></td><td>Нефертити</td><td>серебристо-бежевый</td><td>металлик</td></tr><tr><td><strong>276</strong></td><td>Приз</td><td>серебристо-бежевый</td><td>металлик</td></tr><tr><td><strong>280</strong></td><td>Мираж</td><td>серебристо-жёлто-зелёный</td><td>металлик</td></tr><tr><td><strong>281</strong></td><td>Кристалл</td><td>светло-серый</td><td>металлик</td></tr><tr><td><strong>290</strong></td><td>Южный крест</td><td>серо-бежевый</td><td>металлик</td></tr><tr><td><strong>331</strong></td><td>Золотой лист</td><td>золотистый тёмно-зелёный</td><td>металлик</td></tr><tr><td><strong>347</strong></td><td>Золото инков</td><td>золотистый тёмно-зелёный</td><td>металлик</td></tr><tr><td><strong>360</strong></td><td>Сочи</td><td>серебристо-серо-зеленоватый</td><td>металлик</td></tr><tr><td><strong>363</strong></td><td>Цунами</td><td>тёмно-зелёный</td><td>металлик</td></tr><tr><td><strong>371</strong></td><td>Амулет</td><td>серебристо-тёмно-зелёный</td><td>металлик</td></tr><tr><td><strong>383</strong></td><td>Ниагара</td><td>серебристо-серо-голубоватый</td><td>металлик</td></tr><tr><td><strong>385</strong></td><td>Изумруд</td><td>серебристо-зелёный</td><td>металлик</td></tr><tr><td><strong>387</strong></td><td>Папирус</td><td>серебристо-серо-зеленоватый</td><td>металлик</td></tr><tr><td><strong>391</strong></td><td>Робин Гуд</td><td>чёрный с изумрудно-зелёным отливом</td><td>металлик</td></tr><tr><td><strong>412</strong></td><td>Регата</td><td>серебристо-тёмно-синий</td><td>металлик</td></tr><tr><td><strong>419</strong></td><td>Опал</td><td>серебристо-голубоватый</td><td>металлик</td></tr><tr><td><strong>420</strong></td><td>Балтика</td><td>тёмно-сине-зелёный</td><td>солид</td></tr><tr><td><strong>421</strong></td><td>Афалина</td><td>серебристо-зелено-голубой</td><td>металлик</td></tr><tr><td><strong>426</strong></td><td>Мускари</td><td>тёмно-синий</td><td>металлик</td></tr><tr><td><strong>429</strong></td><td>Персей</td><td>тёмно-синий</td><td>металлик</td></tr><tr><td><strong>435</strong></td><td>Ла-манш</td><td>серебристо-фиолетовый</td><td>металлик</td></tr><tr><td><strong>448</strong></td><td>Рапсодия</td><td>серебристо-ярко-синий</td><td>металлик</td></tr><tr><td><strong>449</strong></td><td>Океан</td><td>тёмно-синий</td><td>солид</td></tr><tr><td><strong>453</strong></td><td>Капри</td><td>тёмно-синий</td><td>металлик</td></tr><tr><td><strong>460</strong></td><td>Аквамарин</td><td>серебристо-сине-зелёный</td><td>металлик</td></tr><tr><td><strong>513</strong></td><td>Чёрный жемчуг</td><td>чёрный</td><td>металлик</td></tr><tr><td><strong>606</strong></td><td>Млечный путь</td><td>серебристо-серо-графитовый</td><td>металлик</td></tr><tr><td><strong>626</strong></td><td>Мокрый асфальт</td><td>серебристый стальной</td><td>металлик</td></tr><tr><td><strong>628</strong></td><td>Нептун</td><td>серебристо-тёмно-серо-синий</td><td>металлик</td></tr><tr><td><strong>630</strong></td><td>Кварц</td><td>серый</td><td>металлик</td></tr><tr><td><strong>665</strong></td><td>Космос</td><td>чёрный</td><td>металлик</td></tr><tr><td><strong>672</strong></td><td>Пантера</td><td>чёрный</td><td>солид</td></tr><tr><td><strong>690</strong></td><td>Снежная королева</td><td>серебристый</td><td>металлик</td></tr><tr><td><strong>790</strong></td><td>Кориандр</td><td>золотисто-коричневый</td><td>металлик</td></tr></tbody></table>' +
      '<p>В магазине «Кузов-102» (' + ADDRESS + ') в наличии окрашенные бамперы и крылья. <a href="/catalog/bampery/">Перейти в каталог бамперов →</a></p>',
    faq: [
      { q: 'Совпадёт ли цвет нового крашеного бампера с машиной?', a: 'Заводская окраска делается строго по рецептуре кода краски ВАЗ. На свежих авто совпадение максимальное; на машинах старше 7–10 лет возможен минимальный разнотон из-за выгорания родного лака.' },
      { q: 'Где забрать окрашенный бампер в Уфе?', a: 'Бесплатный самовывоз в магазине «Кузов-102»: г. Уфа, бул. Хадии Давлетшиной, 16 (цокольный этаж), тел. ' + PHONE + '.' },
    ],
  },
  {
    slug: 'bamper-v-tsvet-ili-pod-pokrasku-chto-vybrat',
    title: 'Бампер в цвет или под покраску (грунтованный): что лучше купить',
    desc: 'Честное сравнение окрашенных бамперов и деталей под покраску для LADA и иномарок: цена, качество пластика, подготовка к установке.',
    body: '<p>Перед покупкой нового бампера водители часто выбирают между готовым окрашенным вариантом и чёрным/грунтованным бампером под покраску.</p>' +
      '<h2>Когда стоит брать бампер в цвет:</h2><ul><li>На отечественные авто (Гранта, Веста, Приора, 2114, 2110) и массовые иномарки (Solaris, Rio, Logan, Cruze) — цена готового крашеного бампера обычно всего на 1 000–2 000 ₽ выше некрашеного, тогда как покраска в сервисе в Уфе стоит от 6 000 ₽.</li><li>Нужно быстро восстановить автомобиль без простоя в малярке.</li></ul>' +
      '<h2>Когда лучше брать под покраску:</h2><ul><li>Машина имеет редкий оттенок или сильное выгорание кузова.</li><li>Параллельно красятся капот и крылья — тогда маляр сразу выкрашивает весь перед одним замесом краски.</li></ul>' +
      '<p>Посмотреть актуальные цены можно в разделах <a href="/catalog/bampery/">Бамперы</a>, <a href="/catalog/kapoty/">Капоты</a> и <a href="/catalog/krylya/">Крылья</a>.</p>',
    faq: [
      { q: 'Требует ли некрашеный чёрный бампер грунтовки?', a: 'Да, перед покраской голый АБС-пластик/полипропилен обязательно матируется, покрывается праймером по пластику и акриловым грунтом.' },
    ],
  },
  {
    slug: 'chek-list-detaley-posle-dtp-speredi',
    title: 'Что менять после удара спереди: чек-лист кузовных деталей',
    desc: 'Список деталей, которые чаще всего страдают при переднем ДТП (бампер, телевизор, радиатор, фары, усилитель) и как быстро проценить их в Уфе.',
    body: '<p>При заказе запчастей после ДТП важно не забыть скрытые элементы, чтобы машина не зависла на подъёмнике в автосервисе.</p>' +
      '<h2>Типовой список деталей при переднем столкновении:</h2>' +
      '<ol><li><a href="/catalog/bampery/">Передний бампер</a>, решётка радиатора, нижняя юбка и боковые кронштейны крепления.</li>' +
      '<li><a href="/catalog/paneli-perednie/">Передняя панель (телевизор)</a> и замок капота.</li>' +
      '<li><a href="/catalog/radiatory-osnovnye/">Основной радиатор охлаждения</a>, диффузор с вентилятором и радиатор кондиционера.</li>' +
      '<li><a href="/catalog/fary/">Фары головного света</a> (проверяйте целостность верхних и нижних ушек крепления) и ПТФ.</li>' +
      '<li><a href="/catalog/kapoty/">Капот</a> и <a href="/catalog/krylya/">передние крылья</a> + подкрылки.</li></ol>' +
      '<p>Отправьте список деталей и VIN-код через форму на <a href="/">главной странице Кузов-102</a> — подберём всё одним комплектом со склада в Уфе и под заказ от 1 дня.</p>',
    faq: [
      { q: 'Можно ли заказать сразу весь комплект кузовщины с проверкой по VIN?', a: 'Да, оставьте VIN на главной странице кузов102.рф или напишите в MAX — менеджер проверит совместимость всех позиций до рестайлинга/после рестайлинга.' },
    ],
  },
  {
    slug: 'obzor-proizvoditeley-optiki-i-kuzova',
    title: 'Обзор брендов оптики и кузовщины: BOSCH, Формула Света, TYG, Jorden, SAT',
    desc: 'Как выбрать недорогую и качественную замену оригинальным кузовным запчастям и фарам: сравнение популярных брендов на рынке РФ.',
    body: '<p>На рынке представлены десятки производителей кузовных деталей и оптики. Вот краткая памятка от «Кузов-102»:</p>' +
      '<ul><li><strong>BOSCH / Automotive Lighting (ALRU)</strong> — конвейерный стандарт для ВАЗ/LADA, максимальное качество света и герметичности.</li>' +
      '<li><strong>Формула Света / ОСВАР</strong> — качественные российские аналоги оптики для отечественных авто по доступной цене.</li>' +
      '<li><strong>TYG / Gordon / API (Тайвань)</strong> — проверенные аналоги кузовного железа и бамперов для иномарок с хорошей геометрией по зазорам.</li>' +
      '<li><strong>Jorden / SAT</strong> — широкий выбор бамперов, решёток, радиаторов и подкрылков для иномарок и китайских авто в бюджетном и среднем сегменте.</li></ul>' +
      '<p>Сравнить цены всех брендов сразу по вашему артикулу можно через <a href="/">онлайн-проценку складов</a>.</p>',
    faq: [
      { q: 'Какие кузовные аналоги для иномарок лучше встают по зазорам?', a: 'Лучшую геометрию среди аналогов обычно показывают тайваньские бренды TYG, Gordon, API, а для ВАЗ — оригинальные штампы и Тольяттинский пластик.' },
    ],
  },
  {
    slug: 'dostavka-kuzovnyh-zapchastey-ufa-bashkortostan',
    title: 'Как купить и доставить кузовные детали по Уфе и Башкортостану',
    desc: 'Условия самовывоза в Уфе на бул. Хадии Давлетшиной, 16, доставка по районам РБ автобусом и транспортными компаниями СДЭК и ПЭК.',
    body: '<p>Магазин «Кузов-102» работает в Уфе по адресу: <strong>' + ADDRESS + '</strong> (Пн–Пт 10:00–19:00, Сб 10:00–17:00).</p>' +
      '<h2>Способы получения заказов:</h2>' +
      '<ul><li><strong>Самовывоз в Уфе:</strong> бесплатно, выдача деталей из наличия или со складов партнёров.</li>' +
      '<li><strong>Доставка по Уфе:</strong> курьером до автосервиса или дома в день готовности заказа.</li>' +
      '<li><strong>По Башкортостану (Стерлитамак, Салават, Нефтекамск, Октябрьский, Белорецк, Сибай и районы):</strong> отправка рейсовым автобусом с Южного автовокзала (получение в тот же день!) или ТК СДЭК / ПЭК / Луч.</li></ul>' +
      '<p>В Личном кабинете на сайте действует <strong>накопительная скидка от 3% до 20%</strong> для постоянных клиентов и СТО.</p>',
    faq: [
      { q: 'Как получить скидку до 20% в Кузов-102?', a: 'Зарегистрируйтесь по номеру телефона в Личном кабинете на сайте кузов102.рф — скидка начисляется автоматически от суммы завершённых заказов (от 10 000 ₽ — 3%, до 500 000 ₽ — 20%).' },
    ],
  },
  {
  "slug": "ne-greet-pechka-lada-inomarki-vybor-radiatora-otopitelya",
  "title": "Не греет печка на LADA (Гранта, Веста, Калина, Приора) и иномарках: причины и выбор радиатора отопителя",
  "desc": "Разбираем главные причины, почему дует холодный воздух из печки зимой: завоздушивание, заклинивший термостат или забитый радиатор отопителя. Как выбрать радиатор печки в Уфе.",
  "body": "\n      <p>Когда зимой на трассе или в городских пробках из дефлекторов начинает дуть чуть тёплый или холодный воздух, причина почти всегда кроется в одном из четырёх узлов системы охлаждения.</p>\n      <h2>1. Забитые соты радиатора отопителя</h2>\n      <p>Самая частая причина на автомобилях с пробегом от 70–100 тыс. км (особенно на <strong>LADA Granta, Kalina, Priora, Vesta</strong>, а также <strong>Renault Logan, Hyundai Solaris, Kia Rio</strong>) — отложения внутри трубок радиатора печки из-за несвоевременной замены антифриза или использования герметиков системы охлаждения. При этом один патрубок печки горячий, а обратка едва тёплая.</p>\n      <h2>2. Заклинивший в открытом положении термостат</h2>\n      <p>Если на ходу температура двигателя падает ниже 75–80°C, а в пробке машина прогревается и печка начинает греть — термостат гоняет антифриз по большому кругу. Решение — замена термостата или термоэлемента.</p>\n      <h2>3. Воздушная пробка или слабая помпа</h2>\n      <p>Если на холостых оборотах дует холодный воздух, а при нажатии на газ до 2500–3000 об/мин печка резко оживает — в системе есть воздух либо изношена крыльчатка водяного насоса (помпы).</p>\n      <h2>Какой радиатор отопителя выбрать: алюминиевый или медный?</h2>\n      <ul>\n        <li><strong>Алюминиевые трубчато-ленточные (Лузар, ДААЗ, SAT, Nissens):</strong> штатный вариант для большинства современных ВАЗ и иномарок, отличная теплоотдача при чистом антифризе.</li>\n        <li><strong>Повышенной теплоотдачи (серия Sport / увеличенное число рядов):</strong> лучший выбор для суровых зим Башкортостана.</li>\n      </ul>\n      <p>Подобрать и купить новый радиатор печки на ВАЗ и иномарки в Уфе можно в разделе <a href=\"/catalog/radiatory-otopitelya/\">Радиаторы отопителя</a> или в каталоге <a href=\"/cars/lada-granta/radiatory-otopitelya/\">запчастей на LADA Granta</a>.</p>\n    ",
  "faq": [
    {
      "q": "Почему на холостых оборотах печка дует холодным, а на газу греет?",
      "a": "Основные причины две: воздушная пробка в радиаторе отопителя либо износ крыльчатки помпы, которая на низких оборотах не продавливает антифриз через печку."
    },
    {
      "q": "Помогает ли промывка радиатора печки или лучше поставить новый?",
      "a": "Если трубки забиты продуктами разложения старого антифриза или герметиком, промывка помогает ненадолго. Надёжнее заменить радиатор отопителя на новый и залить свежий антифриз G12/G12+."
    }
  ]
}
,
  {
  "slug": "podkhodit-li-bamper-granta-fl-na-obychnuyu-grantu",
  "title": "Подходит ли бампер от LADA Granta FL на обычную Гранту: разбор совместимости и список деталей",
  "desc": "Можно ли поставить передний или задний бампер от рестайлинговой Гранты FL (с 2018 года) на дорестайлинговую LADA Granta 2190. Полный список деталей для переделки.",
  "body": "\n      <p>Один из самых частых вопросов владельцев дорестайлинговой <strong>LADA Granta (2011–2018 гг.)</strong> после мелкого ДТП: можно ли сразу поставить современный X-образный бампер от <strong>Granta FL (с 2018 г.)</strong>?</p>\n      <h2>Задний бампер Granta FL на обычную Гранту</h2>\n      <p><strong>Подходит без переделок кузова!</strong> Задний бампер от рестайлинговой Гранты FL (седан на седан, лифтбек на лифтбек) встаёт на штатные крепления дорестайлинговой модели. Отличие только в дизайне нижней юбки и переносе номерного знака на крышку багажника (потребуется подсветка номера в крышку).</p>\n      <h2>Передний бампер Granta FL на старую Гранту: что придётся менять</h2>\n      <p>Просто снять старый передний бампер 2190 и прикрутить бампер FL <strong>не получится</strong> — у рестайлинга другая форма передней оптики, капота и крыльев. Для полного рестайлинга передней части потребуется комплект деталей:</p>\n      <ul>\n        <li>Передний бампер Granta FL (в заводской цвет или под покраску) + верхняя и нижняя решётки радиатора с X-молдингами.</li>\n        <li>Передние фары Granta FL (левая и правая) — они более узкие и вытянутые.</li>\n        <li>Капот и передние крылья от Granta FL (из-за другой линии стыка с фарами и решёткой).</li>\n        <li>Кронштейны крепления бампера FL и абсорбер (пенопласт).</li>\n      </ul>\n      <p>Посмотреть актуальные цены на бамперы в заводской цвет и под покраску можно в разделе <a href=\"/cars/lada-granta/bampery/\">Бамперы на LADA Granta в Уфе</a> и <a href=\"/cars/lada-granta/fary/\">Фары на Гранту</a>.</p>\n    ",
  "faq": [
    {
      "q": "Встанет ли передний бампер от Гранты FL со старыми фарами 2190?",
      "a": "Нет, форма вырезов под фары и решётку радиатора у Granta FL полностью другая — для установки переднего бампера FL нужно менять фары, капот и крылья."
    },
    {
      "q": "Подходит ли задний бампер от Granta FL на Гранту 2012–2017 годов?",
      "a": "Да, задний бампер подходит по геометрии кузова и штатным точкам крепления без доработок (подбирается строго под свой тип кузова: седан или лифтбек)."
    }
  ]
}
,
  {
  "slug": "tablitsa-lamp-far-ptf-vesta-granta-solaris-rio-polo",
  "title": "Таблица ламп в фары и ПТФ для LADA Vesta, Granta, Solaris, Rio и Polo (H1, H4, H7, H11)",
  "desc": "Удобная шпаргалка по цоколям ламп ближнего, дальнего света, противотуманных фар и ДХО для самых популярных автомобилей в России.",
  "body": "\n      <p>Чтобы не ошибиться с цоколем при покупке галогеновых или светодиодных ламп в фары, сохраните сводную таблицу штатных ламп для самых массовых моделей на дорогах РФ.</p>\n      <h2>Сводная таблица цоколей ламп головного света и ПТФ</h2>\n      <table>\n        <thead>\n          <tr><th>Автомобиль</th><th>Ближний свет</th><th>Дальний свет</th><th>Противотуманные фары (ПТФ)</th></tr>\n        </thead>\n        <tbody>\n          <tr><td><strong>LADA Vesta (галоген)</strong></td><td>H7 (55W)</td><td>H1 (55W)</td><td>H11 / H16</td></tr>\n          <tr><td><strong>LADA Granta (2011–2018)</strong></td><td>H4 (60/55W)</td><td>H4 (совмещённый)</td><td>H11</td></tr>\n          <tr><td><strong>LADA Granta FL (с 2018)</strong></td><td>H19 (или H4)</td><td>H19 (совмещённый)</td><td>H11</td></tr>\n          <tr><td><strong>LADA Priora / Kalina</strong></td><td>H7 (или H1)</td><td>H1</td><td>H11</td></tr>\n          <tr><td><strong>Hyundai Solaris (2011–2017)</strong></td><td>H4 (60/55W)</td><td>H4 (совмещённый)</td><td>H27W/2 (881)</td></tr>\n          <tr><td><strong>Hyundai Solaris II (с 2017)</strong></td><td>H4 / HB3 (линза)</td><td>H4 / HB3 (линза)</td><td>H8 / HB4</td></tr>\n          <tr><td><strong>Kia Rio III (2011–2017)</strong></td><td>H4 (60/55W)</td><td>H4 (совмещённый)</td><td>H27W/2 (881)</td></tr>\n          <tr><td><strong>Kia Rio IV / X-Line (с 2017)</strong></td><td>H4 / HB3 (линза)</td><td>H4 / HB3 (линза)</td><td>H8 / HB4</td></tr>\n          <tr><td><strong>VW Polo Sedan (дорестайл / рестайл)</strong></td><td>H4 / H7 (2-секц.)</td><td>H4 / H7</td><td>H8 / HB4</td></tr>\n          <tr><td><strong>Renault Logan / Sandero / Duster</strong></td><td>H4 / H7</td><td>H4 / H1</td><td>H11 / H16</td></tr>\n        </tbody>\n      </table>\n      <p>Если отражатель фары выгорел или треснуло стекло — подобрать новую фару или стекло фары в Уфе можно в разделе <a href=\"/catalog/fary/\">Фары и фонари</a> и <a href=\"/catalog/stekla-far/\">Стёкла фар</a>.</p>\n    ",
  "faq": [
    {
      "q": "Какие лампы стоят в фарах Лада Веста с галогеном?",
      "a": "В ближнем свете Лада Веста (дорестайл с галогеновыми фарами) используется лампа H7, в дальнем свете — H1, в противотуманных фарах — H11 или H16."
    },
    {
      "q": "В чём разница между лампами H4 и H7?",
      "a": "Лампа H4 имеет две нити накаливания (ближний и дальний свет в одной лампе) и 3 контакта, а H7 — однонитевая лампа с 2 контактами для раздельной оптики."
    }
  ]
}
,
  {
  "slug": "reglament-to-lada-vesta-granta-artikuly-zapchastey",
  "title": "Регламент ТО LADA Vesta и Granta (1.6 8V / 16V): что менять на 30, 60 и 90 тыс. км + артикулы",
  "desc": "Полный чек-лист планового техобслуживания Лада Веста и Лада Гранта по пробегу с оригинальными OEM-артикулами фильтров, свечей, колодок и комплекта ГРМ.",
  "body": "\n      <p>Своевременная замена расходников продлевает ресурс двигателей <strong>ВАЗ-21129, 21127, 11186/11182</strong> и <strong>Renault H4M</strong> без дорогостоящего ремонта. Ниже приведён регламент планового ТО для LADA Vesta и Granta.</p>\n      <h2>Каждые 10 000 – 15 000 км (базовое ТО-1, ТО-2)</h2>\n      <ul>\n        <li><strong>Моторное масло (5W-30 / 5W-40 SN/A3B4):</strong> объём заливки 4,2–4,4 л (для ВАЗ) или 4,3 л (для H4M).</li>\n        <li><strong>Масляный фильтр:</strong> арт. <code>21080101200508</code> (для всех моторов ВАЗ) или <code>152089599R</code> (для Весты 1.6 с мотором H4M).</li>\n        <li><strong>Воздушный фильтр ДВС:</strong> арт. <code>8450033130</code> (Vesta) / <code>21120110908005</code> (Granta).</li>\n        <li><strong>Салонный фильтр:</strong> арт. <code>272773016R</code> (Vesta) / <code>11180812201008</code> (Granta).</li>\n      </ul>\n      <h2>Каждые 30 000 км (расширенное ТО)</h2>\n      <ul>\n        <li><strong>Свечи зажигания:</strong> арт. <code>224011561R</code> (Vesta 1.6/1.8), <code>21120370701000</code> (Granta 16V), <code>21110370701000</code> (Granta 8V).</li>\n        <li><strong>Передние тормозные колодки (по износу):</strong> арт. <code>410608481R</code> (Vesta) / <code>21900350108000</code> (Granta).</li>\n      </ul>\n      <h2>На пробеге 60 000 – 90 000 км (критически важные узлы)</h2>\n      <ul>\n        <li><strong>Комплект ремня ГРМ (ремень + ролики + помпа):</strong> арт. <code>21126100627500</code> для 16-клапанных моторов ВАЗ (обрыв ремня на большинстве 16V ведёт к загибу клапанов, поэтому тянуть с заменой после 75–90 тыс. км опасно).</li>\n        <li><strong>Замена тормозной жидкости (DOT-4) и антифриза (G12/G12+).</strong></li>\n      </ul>\n      <p>Выбрать свою модель и мгновенно проценить все расходники ТО по 8 оптовым складам можно в нашем <a href=\"/catalog/to/\">Интерактивном каталоге ТО</a>.</p>\n    ",
  "faq": [
    {
      "q": "На каком пробеге менять ремень ГРМ на Лада Веста 1.6 (21129)?",
      "a": "По регламенту ремень ГРМ рассчитан на 180 тыс. км, однако на практике мастера рекомендуют менять комплект ГРМ (ремень, опорный и натяжной ролики, помпу) каждые 75 000 – 90 000 км."
    },
    {
      "q": "Какой масляный фильтр подходит на Ладу Весту и Гранту?",
      "a": "На все двигатели производства ВАЗ (1.6 8V, 1.6 16V, 1.8) подходит стандартный фильтр 21080101200508 (Mann W914/2). На Весту с мотором Renault H4M ставится фильтр 152089599R."
    }
  ]
}
,
  {
  "slug": "dpkv-datchik-kolenvala-proverka-i-zamena",
  "title": "ДПКВ (датчик положения коленчатого вала): признаки неисправности, проверка и замена",
  "desc": "Руководство по датчику положения коленвала (ДПКВ): симптомы поломки, сопротивление омметром (550–900 Ом), зазор 0,5–1,5 мм и замена своими руками.",
  "body": "<p><strong>ДПКВ (датчик синхронизации / ВМТ)</strong> — единственный датчик двигателя, поломка которого приводит к полной остановке мотора.</p><h2>Признаки неисправности</h2><ul><li>Мотор глохнет на ходу или не заводится (нет искры и впрыска топлива).</li><li>Плавают обороты на холостом ходу, падает тяга, горит <strong>Check Engine</strong> (ошибки 19, 35).</li></ul><h2>Проверка и замена</h2><p>Замерьте сопротивление обмотки мультиметром: для индуктивных ДПКВ ВАЗ и иномарок норма <strong>550–900 Ом</strong>. При замене выдерживайте рабочий зазор между сердечником и задающим шкивом <strong>0,5–1,5 мм</strong>.</p>",
  "faq": [
    {
      "q": "Какое сопротивление должно быть у ДПКВ?",
      "a": "Нормальное сопротивление обмотки при 20°C составляет 550–900 Ом."
    },
    {
      "q": "Какой зазор выставлять при установке ДПКВ?",
      "a": "Рабочий зазор между датчиком и зубьями шкива — 0,5–1,5 мм."
    }
  ]
}
];

const METRIKA = '<script async src="https://mc.yandex.ru/metrika/tag.js"></script><script>window.ym=window.ym||function(){(window.ym.a=window.ym.a||[]).push(arguments)};ym(111134344,"init",{clickmap:true,trackLinks:true,accurateTrackBounce:true,webvisor:true});</script>';
const BASE_CSS = 'body{margin:0;background:#0b0c0e;color:#f3f4f6;font-family:system-ui,-apple-system,sans-serif;line-height:1.6}a{color:#ff8b5c;text-decoration:none}a:hover{text-decoration:underline}.wrap{max-width:980px;margin:0 auto;padding:24px 16px}.card{background:#14161a;border:1px solid #2a2f3a;border-radius:14px;padding:22px;margin-bottom:16px}.btn{display:inline-block;background:#ff4d00;color:#fff;font-weight:700;padding:11px 18px;border-radius:8px;margin:8px 8px 0 0;text-decoration:none}.btn2{display:inline-block;background:#1c1f26;color:#f3f4f6;border:1px solid #2a2f3a;font-weight:600;padding:10px 16px;border-radius:8px;margin:8px 8px 0 0;text-decoration:none}.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:12px}.item{background:#0f1116;border:1px solid #2a2f3a;border-radius:10px;padding:14px;display:flex;flex-direction:column;justify-content:space-between;gap:8px}.meta{color:#9ca3af;font-size:13px}.price{font-size:20px;font-weight:800;color:#fff}table{width:100%;border-collapse:collapse;margin:14px 0}th,td{border:1px solid #2a2f3a;padding:8px 10px;text-align:left;font-size:14px}th{background:#1c1f26}.crumbs{font-size:13px;color:#9ca3af;margin-bottom:14px}.pill{display:inline-block;padding:5px 10px;border:1px solid #2a2f3a;background:#14161a;border-radius:6px;font-size:12px;margin:4px 6px 4px 0}';

function pageLayout({ title, desc, canonical, jsonLd, bodyHtml }) {
  const ldScripts = (Array.isArray(jsonLd) ? jsonLd : [jsonLd])
    .filter(Boolean)
    .map((obj) => '<script type="application/ld+json">' + safeJsonLd(obj) + '</script>')
    .join('\n  ');
  return '<!doctype html>\n<html lang="ru">\n<head>\n' +
    '  <meta charset="UTF-8" />\n' +
    '  <meta name="viewport" content="width=device-width, initial-scale=1.0" />\n' +
    '  <title>' + esc(title) + '</title>\n' +
    '  <meta name="description" content="' + esc(desc) + '" />\n' +
    '  <link rel="canonical" href="' + esc(canonical) + '" />\n' +
    '  ' + ldScripts + '\n' +
    '  ' + METRIKA + '\n' +
    '  <style>' + BASE_CSS + '</style>\n' +
    '</head>\n<body>\n  <div class="wrap">\n' +
    '    <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:18px;padding-bottom:12px;border-bottom:1px solid #2a2f3a">' +
    '<a href="/" style="font-size:20px;font-weight:900;color:#fff">КУЗОВ<span style="color:#ff4d00">-102</span></a>' +
    '<div style="display:flex;gap:14px;font-size:13px"><a href="/">Главная и проценка</a><a href="/catalog/">Разделы</a><a href="/cars/">Марки авто</a><a href="/articles/">Статьи</a></div>' +
    '</div>\n' +
    bodyHtml +
    '\n    <div class="meta" style="margin-top:28px;padding-top:16px;border-top:1px solid #2a2f3a">' +
    'Магазин «Кузов-102» · ' + ADDRESS + ' · ' + PHONE + ' · <a href="' + MAX_URL + '" target="_blank" rel="noreferrer">Написать в MAX</a>' +
    '</div>\n  </div>\n</body>\n</html>';
}

function writeOut(relPath, html) {
  const full = path.join(OUT_DIR, relPath);
  fs.mkdirSync(path.dirname(full), { recursive: true });
  fs.writeFileSync(full, html, 'utf8');
}

async function fetchAllProducts() {
  const out = [];
  const pageSize = 1000;
  let from = 0;
  while (true) {
    const { data, error } = await supabase
      .from('products')
      .select('id,article,clean_article,brand,name,price,delivery_days,in_stock,category,description,image_url')
      .range(from, from + pageSize - 1);
    if (error) throw error;
    if (!data || !data.length) break;
    out.push(...data);
    if (data.length < pageSize) break;
    from += pageSize;
  }
  return out;
}

function makeCrumbLd(items) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it.name, item: DOMAIN + it.url })),
  };
}

async function main() {
  const products = await fetchAllProducts();
  console.log('2. Загружено товаров из базы Supabase:', products.length);

  const urls = [DOMAIN + '/'];
  const today = new Date().toISOString().slice(0, 10);
  const catByName = new Map(CATEGORIES_META.map((c) => [c.name, c]));

  const byCategory = new Map();
  const yml = []; const ymlOffers = []; const ymlCats = new Map();
  for (const p of products) {
    const cName = p.category || 'Разное';
    if (!byCategory.has(cName)) byCategory.set(cName, []);
    byCategory.get(cName).push(p);
  }

  // 1. /catalog/
  console.log('3. Генерация разделов каталога...');
  const catLinksHtml = CATEGORIES_META.map((c) => {
    const cnt = (byCategory.get(c.name) || []).length;
    return '<a class="item" href="/catalog/' + c.slug + '/"><strong>' + esc(c.name) + '</strong><span class="meta">Позиций: ' + cnt + '</span></a>';
  }).join('');
  writeOut(path.join('catalog', 'index.html'), pageLayout({
    title: 'Каталог кузовных запчастей и оптики в Уфе — Кузов-102',
    desc: 'Все категории автозапчастей магазина Кузов-102 в Уфе: бамперы в цвет, фары, капоты, крылья, радиаторы, тормоза.',
    canonical: DOMAIN + '/catalog/',
    jsonLd: makeCrumbLd([{ name: 'Главная', url: '/' }, { name: 'Каталог', url: '/catalog/' }]),
    bodyHtml: '<div class="card"><h1>Разделы каталога Кузов-102 (Уфа)</h1><div class="grid">' + catLinksHtml + '</div></div>',
  }));
  urls.push(DOMAIN + '/catalog/');

  for (const cat of CATEGORIES_META) {
    const list = byCategory.get(cat.name) || [];
    if (list.length === 0) continue;
    const catUrl = '/catalog/' + cat.slug + '/';
    const cardsHtml = list.slice(0, 60).map((p) => {
      const slug = makePartSlug(p);
      const art = p.article || p.clean_article || '';
      return '<div class="item"><div><a href="/part/' + slug + '/"><strong>' + esc(p.name) + '</strong></a><div class="meta">' + (art ? 'Арт: ' + esc(art) : '') + '</div></div><div class="price">' + Number(p.price || 0).toLocaleString('ru-RU') + ' ₽</div></div>';
    }).join('');
    writeOut(path.join('catalog', cat.slug, 'index.html'), pageLayout({
      title: cat.h1 + ' — купить в магазине Кузов-102',
      desc: cat.h1 + '. Всего ' + list.length + ' позиций в каталоге с проверкой наличия и онлайн-проценкой складов.',
      canonical: DOMAIN + catUrl,
      jsonLd: makeCrumbLd([{ name: 'Главная', url: '/' }, { name: 'Каталог', url: '/catalog/' }, { name: cat.name, url: catUrl }]),
      bodyHtml: '<div class="crumbs"><a href="/">Главная</a> → <a href="/catalog/">Каталог</a> → ' + esc(cat.name) + '</div>' +
        '<div class="card"><h1>' + esc(cat.h1) + '</h1><p class="meta">Позиций в разделе: ' + list.length + '. Самовывоз: ' + ADDRESS + '.</p><a class="btn" href="/#catalog">Открыть полный поиск →</a></div>' +
        '<div class="grid">' + cardsHtml + '</div>',
    }));
    urls.push(DOMAIN + catUrl);
  }

  // 2. /cars/
  console.log('4. Генерация страниц марок и моделей...');
  const carListHtml = [];
  for (const car of CAR_MODELS) {
    const carItems = products.filter((p) => car.keywords.some((kw) => (p.name || '').toLowerCase().includes(kw)));
    if (carItems.length < 2) continue;
    const carUrl = '/cars/' + car.slug + '/';
    carListHtml.push('<a class="item" href="' + carUrl + '"><strong>' + esc(car.label) + '</strong><span class="meta">Деталей: ' + carItems.length + '</span></a>');

    const subCatLinks = [];
    for (const cat of CATEGORIES_META) {
      const subItems = carItems.filter((p) => (p.category || 'Разное') === cat.name);
      if (subItems.length < 2) continue;
      const subUrl = '/cars/' + car.slug + '/' + cat.slug + '/';
      subCatLinks.push('<a class="pill" href="' + subUrl + '">' + esc(cat.name) + ' (' + subItems.length + ')</a>');
      const subCards = subItems.slice(0, 60).map((p) => {
        const slug = makePartSlug(p);
        const art = p.article || p.clean_article || '';
        return '<div class="item"><div><a href="/part/' + slug + '/"><strong>' + esc(p.name) + '</strong></a><div class="meta">' + (art ? 'Арт: ' + esc(art) : '') + '</div></div><div><div class="price">' + Number(p.price || 0).toLocaleString('ru-RU') + ' ₽</div>' + (art ? '<a class="btn2" style="padding:5px 10px;font-size:12px" href="/?q=' + encodeURIComponent(art) + '#catalog">Проценить склады</a>' : '') + '</div></div>';
      }).join('');
      writeOut(path.join('cars', car.slug, cat.slug, 'index.html'), pageLayout({
        title: cat.name + ' для ' + car.label + ' — купить в Уфе | Кузов-102',
        desc: cat.name + ' для ' + car.label + ' в наличии и под заказ в Уфе (' + subItems.length + ' поз.).',
        canonical: DOMAIN + subUrl,
        jsonLd: makeCrumbLd([{ name: 'Главная', url: '/' }, { name: 'Марки авто', url: '/cars/' }, { name: car.label, url: carUrl }, { name: cat.name, url: subUrl }]),
        bodyHtml: '<div class="crumbs"><a href="/">Главная</a> → <a href="/cars/">Авто</a> → <a href="' + carUrl + '">' + esc(car.label) + '</a> → ' + esc(cat.name) + '</div>' +
          '<div class="card"><h1>' + esc(cat.name + ' для ' + car.label + ' в Уфе') + '</h1><p class="meta">Найдено деталей: ' + subItems.length + '</p><a class="btn" href="/#vin-form">Подобрать по VIN →</a></div>' +
          '<div class="grid">' + subCards + '</div>',
      }));
      urls.push(DOMAIN + subUrl);
    }

    const topCarCards = carItems.slice(0, 48).map((p) => '<div class="item"><a href="/part/' + makePartSlug(p) + '/"><strong>' + esc(p.name) + '</strong></a><div class="price">' + Number(p.price || 0).toLocaleString('ru-RU') + ' ₽</div></div>').join('');
    writeOut(path.join('cars', car.slug, 'index.html'), pageLayout({
      title: 'Запчасти для ' + car.label + ' в Уфе — бамперы, фары, кузов | Кузов-102',
      desc: 'Кузовные запчасти, оптика, радиаторы и тормоза для ' + car.label + ' в Уфе (' + carItems.length + ' позиций).',
      canonical: DOMAIN + carUrl,
      jsonLd: makeCrumbLd([{ name: 'Главная', url: '/' }, { name: 'Марки авто', url: '/cars/' }, { name: car.label, url: carUrl }]),
      bodyHtml: '<div class="crumbs"><a href="/">Главная</a> → <a href="/cars/">Марки авто</a> → ' + esc(car.label) + '</div>' +
        '<div class="card"><h1>Запчасти для ' + esc(car.label) + ' в Уфе</h1><div style="margin:10px 0">' + subCatLinks.join('') + '</div><a class="btn" href="/#vin-form">Точный подбор по VIN →</a></div>' +
        '<div class="grid">' + topCarCards + '</div>',
    }));
    urls.push(DOMAIN + carUrl);
  }

  writeOut(path.join('cars', 'index.html'), pageLayout({
    title: 'Подбор запчастей по марке и модели авто в Уфе | Кузов-102',
    desc: 'Кузовные детали, оптика и запчасти для LADA, Hyundai, Kia, Renault, VW, Skoda, Toyota, Chevrolet в Уфе.',
    canonical: DOMAIN + '/cars/',
    jsonLd: makeCrumbLd([{ name: 'Главная', url: '/' }, { name: 'Марки авто', url: '/cars/' }]),
    bodyHtml: '<div class="card"><h1>Выберите автомобиль (Уфа)</h1><div class="grid">' + carListHtml.join('') + '</div></div>',
  }));
  urls.push(DOMAIN + '/cars/');

  // 3. /articles/
  
  ARTICLES.push(
    {
      slug: 'sovmestimost-bamperov-far-dorestajling-restajling',
      title: 'Подойдёт ли бампер и фара от рестайлинга на дорестайлинг (Vesta, Granta, Solaris, Rio, Polo, Duster)',
      desc: 'Разбор совместимости кузовных деталей и оптики при рестайлинге популярных авто: что встаёт штатно, а где придётся менять решётку, фары и телевизор.',
      h1: 'Совместимость бамперов и фар дорестайлинг / рестайлинг: таблица от КУЗОВ-102',
      html: '<p>При покупке кузовных деталей после ДТП автовладельцы часто спрашивают, можно ли поставить бампер или фары от рестайлинговой версии на дорестайлинг (или наоборот). В магазине <strong>«КУЗОВ-102» (Уфа, бул. Хадии Давлетшиной, 16)</strong> мы ежедневно сверяем каталоги по VIN и собрали ключевые отличия:</p>' +
        '<ul><li><strong>LADA Granta → Granta FL:</strong> передний бампер, капот, передние крылья и фары отличаются полностью — для переделки в FL требуется замена всего переднего комплекта вместе с рамкой радиатора.</li>' +
        '<li><strong>Hyundai Solaris 1 (2011–2014 vs 2014–2017):</strong> изменена форма фар, решётки радиатора, ПТФ и противотуманных очков — бамперы не взаимозаменяемы без замены оптики.</li>' +
        '<li><strong>Kia Rio 3 (2011–2015 vs 2015–2017):</strong> у рестайлинга другие крепления под фары и форма нижней решётки.</li>' +
        '<li><strong>Renault Duster (2011–2015 vs 2015–2021):</strong> бамперы имеют разную форму вырезов под решётку и ДХО.</li></ul>' +
        '<p>Чтобы не ошибиться с поколением и переходным годом выпуска, отправьте VIN-код на <a href="/">кузов102.рф</a> — проверим точную модификацию бесплатно.</p>',
      faq: [
        { q: 'Можно ли поставить передний бампер от Granta FL на обычную Гранту?', a: 'Отдельно бампер не подойдёт: у Granta FL другая форма фар, капота, крыльев и передней панели.' },
        { q: 'Как точно узнать дорестайлинг или рестайлинг по документам?', a: 'Точнее всего определить по VIN-коду автомобиля через каталог, так как в переходные годы выпускались обе версии.' }
      ]
    },
    {
      slug: 'kak-opredelit-kod-kraski-lada-esli-stersya-shildik',
      title: 'Как узнать код краски LADA (ВАЗ), если стёрся или пропал заводской шильдик с цветом',
      desc: 'Пошаговая инструкция: как определить точный заводской код эмали ВАЗ по году выпуска, VIN-номеру и образцу лючка бензобака перед покупкой бампера в цвет.',
      h1: 'Что делать, если стёрся шильдик с кодом краски LADA — 4 способа определить цвет',
      html: '<p>Если наклейка с кодом эмали на центральной стойке или в багажнике выцвела или отклеилась после мойки, определить заводской оттенок LADA всё равно можно без ошибки:</p>' +
        '<ol><li><strong>По сервисной книжке и гарантийному талону:</strong> на первой странице дилер вписывает трёхзначный код эмали при продаже авто.</li>' +
        '<li><strong>По году выпуска и модели:</strong> завод АВТОВАЗ красил каждую модель в строго определённую палитру в конкретный год (например, белый 240 «Белое облако» или 221 «Ледниковый», чёрный 672 «Пантера» или 665 «Космос», серебристый 690 «Снежная королева»).</li>' +
        '<li><strong>Сравнение по лючку бензобака:</strong> в магазине <strong>«КУЗОВ-102» (Уфа, бул. Хадии Давлетшиной, 16)</strong> можно приложить ваш лючок бензобака к готовым окрашенным деталям на складе при дневном свете.</li>' +
        '<li><strong>Проверка по VIN-коду:</strong> оставьте заявку на <a href="/">кузов102.рф</a>, и мы сверим заводскую комплектацию по базе.</li></ol>',
      faq: [
        { q: 'В чём разница между белыми цветами ВАЗ 240 и 221?', a: '240 (Белое облако) имеет более тёплый молочный оттенок, а 221 (Ледниковый) — холодный ярко-белый цвет, который пошёл на Vesta и поздние Granta/Largus.' }
      ]
    },
    {
      slug: 'sravnenie-radiatorov-luzar-nissens-sat-daaz',
      title: 'Какой радиатор охлаждения и печки выбрать: сравнение Лузар (Luzar), Nissens, SAT и ДААЗ',
      desc: 'Честный обзор производителей радиаторов для зимы в Башкортостане: теплоотдача, толщина бачков, ресурс в морозы -35°C и соотношение цены и качества.',
      h1: 'Сравнение радиаторов Лузар, Nissens, SAT и ДААЗ: что выбрать для суровой зимы',
      html: '<p>При замене основного радиатора охлаждения или радиатора отопителя салона важно учитывать перепады температур от −35°C зимой до +35°C летом. Специалисты магазина <strong>«КУЗОВ-102» в Уфе</strong> составили рейтинг проверенных брендов:</p>' +
        '<ul><li><strong>Nissens и Behr/Hella (премиум-аналоги):</strong> максимальная теплоотдача, прочные алюминиевые соты и качественные уплотнители бачков. Оптимально для иномарок (VW, Skoda, Toyota, Hyundai, Kia).</li>' +
        '<li><strong>Лузар / Luzar (лучший баланс цены и ресурса):</strong> отличная теплоотдача, доступность на все модели LADA и популярные иномарки (Solaris, Rio, Logan, Duster, Polo), заводская гарантия.</li>' +
        '<li><strong>ДААЗ (конвейерный поставщик ВАЗ):</strong> штатная геометрия и надёжные патрубки для LADA Vesta, Granta, Priora, Niva.</li>' +
        '<li><strong>SAT (бюджетный сегмент):</strong> хороший вариант при ограниченном бюджете или восстановлении авто после ДТП, перед установкой рекомендуется проверить крышку расширительного бачка.</li></ul>' +
        '<p>Сравнить цены всех брендов в одном окне по 7 складам можно на сайте <a href="/">кузов102.рф</a>.</p>',
      faq: [
        { q: 'Какой радиатор печки самый тёплый для LADA и Solaris?', a: 'Наилучшую теплоотдачу зимой показывают паяные алюминиевые радиаторы Luzar и Nissens с увеличенным количеством трубок.' }
      ]
    },
    {
      slug: 'plastikovye-krylya-kapoty-lada-inomarki-plyusy-minusy',
      title: 'Пластиковые передние крылья на LADA и иномарки: плюсы, минусы и стоит ли ставить вместо металла',
      desc: 'Разбираем особенности передних крыльев из АБС-пластика и стеклопластика на Vesta, Granta, Priora, Kalina, Logan и Polo: коррозия, зазоры и покраска.',
      h1: 'Пластиковые передние крылья вместо металлических: все плюсы и минусы',
      html: '<p>Передние крылья больше всего страдают от пескоструя, сколов и зимних реагентов, поэтому пластиковые крылья (из ударопрочного АБС-пластика) стали популярной альтернативой штампованному металлу.</p>' +
        '<ul><li><strong>Главный плюс — 100% защита от ржавчины:</strong> пластик не гниёт на арках и в месте стыка с порогом даже при глубоких сколах краски.</li>' +
        '<li><strong>Устойчивость к мелким тычкам:</strong> при лёгком нажатии на парковке АБС-пластик пружинит и возвращается в форму без вмятин.</li>' +
        '<li><strong>На что обратить внимание при покупке:</strong> выбирайте изделия из качественного АБС-пластика заводской формовки (а не кустарного стеклопластика) и обязательно проверяйте отверстия под повторитель поворота и брызговик.</li></ul>' +
        '<p>В магазине <strong>«КУЗОВ-102» (Уфа, бул. Хадии Давлетшиной, 16)</strong> можно сравнить вживую металлические и пластиковые крылья на LADA и популярные иномарки.</p>',
      faq: [
        { q: 'Трескаются ли пластиковые крылья из АБС-пластика на морозе?', a: 'Качественный АБС-пластик сохраняет эластичность до −40°C и не лопается от перепадов температур.' }
      ]
    },
    {
      slug: 'kak-ustanovit-krashenyj-bamper-zimoj-chtoby-ne-oblezla-kraska',
      title: 'Как правильно установить окрашенный бампер LADA зимой, чтобы краска не облезла на мойке',
      desc: '5 практических советов от магазина КУЗОВ-102 по зимнему монтажу бамперов в заводской цвет: акклиматизация пластика, защита креплений и первая мойка.',
      h1: '5 правил установки окрашенного бампера зимой без трещин и сколов ЛКП',
      html: '<p>Покупка бампера в заводской цвет экономит до 10 000 рублей на покраске, но при установке в зимний мороз важно соблюдать 5 простых правил:</p>' +
        '<ol><li><strong>Дайте бамперу отогреться перед монтажом:</strong> после перевозки на морозе занесите деталь в тёплый бокс минимум на 2–3 часа, чтобы пластик и лак восстановили эластичность.</li>' +
        '<li><strong>Проверьте боковые кронштейны (направляющие):</strong> если старые защёлки надломлены, при натяжке бампера в уголках возникнет напряжение и лак может треснуть.</li>' +
        '<li><strong>Используйте новый крепёж и клипсы:</strong> задубевшие на морозе старые пистоны легко ломаются и царапают кромку.</li>' +
        '<li><strong>Обработайте внутренние арки антигравием или бронеплёнкой</strong> в зоне пескоструя от передних колёс.</li>' +
        '<li><strong>Первую мойку высоким давлением делайте не ближе 30–40 см</strong> к кромкам и стыкам детали.</li></ol>' +
        '<p>Подобрать бампер в заводской цвет LADA и весь крепёж в одном месте в Уфе можно в магазине <strong>«КУЗОВ-102»</strong> (<a href="/">кузов102.рф</a>).</p>',
      faq: [
        { q: 'Нужно ли полировать новый окрашенный бампер перед установкой?', a: 'Заводская окраска уже покрыта глянцевым лаком и не требует обязательной полировки, достаточно аккуратно снять транспортировочную плёнку в тепле.' }
      ]
    }
  );

  
  ARTICLES.push({
    slug: 'kak-rasklinit-termostat-bez-snyatiya-5-sposobov',
    title: 'Как расклинить термостат автомобиля без снятия: 5 способов и диагностика — КУЗОВ-102',
    desc: 'Пошаговая инструкция, что делать, если термостат заклинило в открытом или закрытом положении: 5 способов расклинивания в дороге и подбор нового термостата в Уфе.',
    h1: 'Расклинивание термостата без снятия: 5 рабочих способов и когда нужна замена',
    html: '<p>Заклинивший термостат — частая причина перегрева двигателя летом или холодного воздуха из печки зимой. Если неисправность застала в дороге, можно попробовать временно расклинить клапан без демонтажа, но при износе воскового элемента деталь всё равно придётся заменить.</p>' +
      '<h2>1. Быстрая диагностика: открытый или закрытый клин</h2>' +
      '<ul><li><strong>Закрытый клин (перегрев):</strong> стрелка температуры уходит в красную зону, а нижний патрубок радиатора остаётся холодным при прогретом моторе.</li>' +
      '<li><strong>Открытый клин (двигатель не греется):</strong> на трассе температура падает ниже 75°C, салон долго прогревается, антифриз сразу идёт по большому кругу.</li></ul>' +
      '<h2>2. Пять способов расклинить термостат без снятия</h2>' +
      '<ol><li><strong>Лёгкое постукивание по корпусу:</strong> на остывшем двигателе аккуратно постучите деревянной рукояткой 3–5 раз по корпусу термостата, чтобы сбить накипь или соринку со штока.</li>' +
      '<li><strong>Промывка системы охлаждения:</strong> используйте специализированную автохимическую промывку (не уксус и не лимонную кислоту!) со сменой антифриза.</li>' +
      '<li><strong>Локальный прогрев корпуса (при открытом клине):</strong> полейте корпус горячей водой (60–70°C, не кипятком), чтобы восковой элемент сработал.</li>' +
      '<li><strong>Проверка уровня и пробки расширительного бачка:</strong> при падении давления или воздушной пробке термостат работает некорректно.</li>' +
      '<li><strong>Экстренный пережим патрубка в дороге (только для открытого клина):</strong> частично уменьшите просвет верхнего патрубка на 30–40% пластиковым хомутом (никогда не перекрывайте полностью!), чтобы доехать до сервиса.</li></ol>' +
      '<p><strong>Где купить новый термостат в Уфе без ожидания?</strong> В магазине <strong>«КУЗОВ-102» (г. Уфа, бул. Хадии Давлетшиной, 16)</strong> в наличии и под заказ термостаты <strong>Luzar, Gates, Wahler, Vernet, ДААЗ, Behr</strong> на LADA (Vesta, Granta, Priora, Kalina, Niva) и иномарки (Solaris, Rio, Polo, Logan, Duster). Подберите по VIN или артикулу на <a href="/">кузов102.рф</a>.</p>',
    faq: [
      { q: 'Сколько проработает расклиненный термостат?', a: 'Это временная мера: обычно от нескольких дней до 1–2 недель, после чего клапан клинит повторно. Рекомендуется заменить термостат на новый.' },
      { q: 'Можно ли расклинить электронный термостат (VW, BMW, Audi)?', a: 'Нет, электронные термостаты управляются блоком ЭБУ и требуют компьютерной диагностики или замены узла.' }
    ]
  });

  
  ARTICLES.push(
    {
      slug: 'fara-hyundai-accent-tagaz-artikul-analogi',
      title: 'Фара Hyundai Accent ТагАЗ: оригинальные артикулы (левая/правая) и лучшие аналоги DEPO, SAT',
      desc: 'Полная таблица OEM-артикулов передних фар на Хендай Акцент ТагАЗ (с корректором и без), сравнение аналогов DEPO, TYC и SAT, подбор по VIN в КУЗОВ-102.',
      h1: 'Артикулы фар на Hyundai Accent (ТагАЗ) и проверенные аналоги',
      html: '<p>При замене головной оптики на <strong>Hyundai Accent (ТагАЗ)</strong> важно различать фары под электрокорректор и без него, а также тип лампы (H4). В магазине <strong>«КУЗОВ-102» (Уфа, бул. Хадии Давлетшиной, 16)</strong> мы собрали точные заводские номера:</p>' +
        '<ul><li><strong>92101-25050 / 92101-25010</strong> — фара передняя левая (водительская) Hyundai Accent ТагАЗ.</li>' +
        '<li><strong>92102-25050 / 92102-25010</strong> — фара передняя правая (пассажирская) Hyundai Accent ТагАЗ.</li>' +
        '<li><strong>Проверенные аналоги:</strong> <strong>DEPO</strong> (223-1114L-LD-EM / 223-1114R-LD-EM — чёткая светотеневая граница и штатные крепления), <strong>TYC</strong> и бюджетный <strong>SAT</strong>.</li></ul>' +
        '<p>Проценить наличие оригинала и всех аналогов по 7 складам в одном окне можно на главной странице <a href="/">кузов102.рф</a>.</p>',
      faq: [
        { q: 'Подходят ли фары от корейского Accent на таганрогский Hyundai Accent?', a: 'Да, кузов и крепления фар идентичны, разница только в наличии разъёма под электрокорректор угла наклона.' }
      ]
    },
    {
      slug: 'radiator-pechki-lada-priora-kakoj-vybrat',
      title: 'Какой радиатор печки выбрать на Ладу Приору (LADA Priora): сравнение ДААЗ, Лузар и ШААЗ',
      desc: 'Разбираем, какой радиатор отопителя лучше греет зимой в Ладе Приоре (с кондиционером Panasonic/Halla и без): артикулы, конструкция трубок и советы по замене.',
      h1: 'Выбор радиатора печки на LADA Priora: ДААЗ, Luzar или медный ШААЗ',
      html: '<p>На <strong>LADA Priora (2170, 2171, 2172)</strong> устанавливаются разные радиаторы отопителя в зависимости от наличия климатической системы (Panasonic, Halla или стандартная печка без кондиционера):</p>' +
        '<ul><li><strong>Без кондиционера (арт. 2170-8101060):</strong> штатно ставится алюминиевый трубчато-пластинчатый <strong>ДААЗ</strong> или паяный <strong>Luzar (LRh 0170)</strong> с повышенной теплоотдачей.</li>' +
        '<li><strong>С кондиционером Halla (арт. 21703-8101060) или Panasonic (арт. 21702-8101060):</strong> патрубки имеют другую длину и угол вывода — перед покупкой обязательно сверяйте тип климатической установки!</li></ul>' +
        '<p>Подобрать точный радиатор печки на Приору в Уфе с проверкой по VIN можно в магазине <strong>«КУЗОВ-102»</strong> (<a href="/">кузов102.рф</a>).</p>',
      faq: [
        { q: 'Какой радиатор печки самый тёплый для Приоры в морозы?', a: 'Наилучшую теплоотдачу на холостых оборотах дают паяные алюминиевые радиаторы Luzar Sport / Turbo и оригинальный ДААЗ.' }
      ]
    },
    {
      slug: 'atermalnoe-lobovoe-steklo-lada-priora-otlichiya-gost',
      title: 'Атермальное лобовое стекло на Ладу Приору: как отличить, плюсы и проходит ли по ГОСТ',
      desc: 'Чем атермальное стекло (Бор, AGC, KMK) на LADA Priora отличается от обычного, какая у него светопропускаемость по ГОСТ 33988 и как проверить маркировку OVERTINTED / TINTED.',
      h1: 'Атермальное лобовое стекло на Приору: маркировка, защита от жары и ГОСТ',
      html: '<p>Атермальное ветровое стекло на <strong>LADA Priora</strong> содержит в составе оксиды металлов, которые задерживают до 50% инфракрасного (теплового) и ультрафиолетового излучения, защищая панель приборов от выгорания и перегрева салона летом.</p>' +
        '<ul><li><strong>Как отличить по маркировке:</strong> в штампе в углу стекла стоит обозначение <strong>TINTED</strong> или <strong>OVERTINTED</strong> (лёгкий бутылочно-зеленоватый оттенок на белом листе бумаги).</li>' +
        '<li><strong>Проходит ли по ГОСТ:</strong> заводское атермальное стекло имеет светопропускаемость 75–80%, что полностью укладывается в норму техрегламента (не менее 70%).</li></ul>' +
        '<p>Уточнить наличие лобовых и боковых стёкол, а также уплотнителей на Приору и другие модели LADA в Уфе можно через заявку на <a href="/">кузов102.рф</a>.</p>',
      faq: [
        { q: 'Можно ли клеить атермальную плёнку поверх атермального стекла Приоры?', a: 'Нет, суммарная светопропускаемость упадёт ниже 70%, что приведёт к штрафу при проверке прибором.' }
      ]
    },
    {
      slug: 'original-ili-analog-kuzovnye-zapchasti-chto-vybrat',
      title: 'А если не оригинал? Честное сравнение оригинальных кузовных деталей и аналогов (TYG, SAT, DEPO, Luzar)',
      desc: 'Когда можно смело брать аналог бампера, фары или радиатора и сэкономить до 50%, а когда лучше переплатить за оригинал — разбор от экспертов КУЗОВ-102.',
      h1: 'Оригинал или аналог в кузовном ремонте: где можно сэкономить без потери качества',
      html: '<p>Вопрос <strong>«А если взять не оригинал?»</strong> возникает почти при каждом кузовном ремонте. Оригинальная кузовная деталь часто стоит в 2–3 раза дороже заменителя, но не всегда переплата оправдана:</p>' +
        '<ul><li><strong>Где аналог работает отлично:</strong> оптика <strong>DEPO / TYC</strong>, радиаторы <strong>Luzar / Nissens</strong>, бамперы и крылья <strong>TYG / Gordon / Jorden</strong> (при условии предварительной примерки по зазорам перед покраской).</li>' +
        '<li><strong>Где лучше взять оригинал или заводской окрас:</strong> силовые элементы (усилители, петли капота), сложные бамперы с датчиками автопарковки и детали в заводской цвет LADA (экономия на покраске до 10 000 ₽).</li></ul>' +
        '<p>На сайте <a href="/">кузов102.рф</a> вы в одном окне видите сразу и оригинал, и все доступные аналоги с ценами по 7 складам.</p>',
      faq: [
        { q: 'Встают ли аналоги бамперов TYG и SAT по зазорам?', a: 'Бамперы TYG и Gordon имеют близкую к оригиналу геометрию; бюджетный SAT требует аккуратной подгонки креплений при установке.' }
      ]
    }
  );

  console.log('5. Генерация 5 экспертных статей...');
  const artIndexCards = ARTICLES.map((a) => '<a class="item" href="/articles/' + a.slug + '/"><strong>' + esc(a.title) + '</strong><span class="meta">' + esc(a.desc) + '</span></a>').join('');
  writeOut(path.join('articles', 'index.html'), pageLayout({
    title: 'Полезные статьи и гиды по подбору запчастей | Кузов-102 Уфа',
    desc: 'Коды краски LADA, выбор бамперов в цвет, чек-листы деталей после ДТП и сравнение брендов от магазина Кузов-102.',
    canonical: DOMAIN + '/articles/',
    jsonLd: makeCrumbLd([{ name: 'Главная', url: '/' }, { name: 'Статьи', url: '/articles/' }]),
    bodyHtml: '<div class="card"><h1>Статьи и советы по подбору запчастей</h1><div class="grid">' + artIndexCards + '</div></div>',
  }));
  urls.push(DOMAIN + '/articles/');

  for (const a of ARTICLES) {
    const aUrl = '/articles/' + a.slug + '/';
    const faqHtml = a.faq.length ? '<div class="card"><h2>Частые вопросы</h2>' + a.faq.map((f) => '<p><strong>' + esc(f.q) + '</strong><br/>' + esc(f.a) + '</p>').join('') + '</div>' : '';
    const jsonLds = [
      makeCrumbLd([{ name: 'Главная', url: '/' }, { name: 'Статьи', url: '/articles/' }, { name: a.title, url: aUrl }]),
      { '@context': 'https://schema.org', '@type': 'Article', headline: a.title, description: a.desc, author: { '@type': 'Organization', name: 'Кузов-102' }, datePublished: today },
      a.faq.length ? { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: a.faq.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) } : null,
    ];
    writeOut(path.join('articles', a.slug, 'index.html'), pageLayout({
      title: a.title + ' | Кузов-102',
      desc: a.desc,
      canonical: DOMAIN + aUrl,
      jsonLd: jsonLds,
      bodyHtml: '<div class="crumbs"><a href="/">Главная</a> → <a href="/articles/">Статьи</a> → ' + esc(a.title) + '</div>' +
        '<article class="card"><h1>' + esc(a.title) + '</h1>' + a.body + '</article>' + faqHtml +
        '<div class="card"><strong>Нужна помощь с подбором?</strong><br/><a class="btn" href="/#vin-form">Отправить VIN менеджеру</a><a class="btn2" href="/catalog/">Открыть каталог</a></div>',
    }));
    urls.push(DOMAIN + aUrl);
  }

  // 4. 7 342 карточки /part/<slug>/
  console.log('6. Генерация 7 342 карточек товаров...');
  for (let i = 0; i < products.length; i++) {
    const p = products[i];
    const slug = makePartSlug(p);
    const pageUrl = '/part/' + slug + '/';
    const fullUrl = DOMAIN + pageUrl;
    const art = p.article || p.clean_article || '';
    const brand = p.brand && p.brand.toLowerCase() !== 'разные марки' ? p.brand : '';
    const price = Number(p.price || 0);
    const catMeta = catByName.get(p.category || 'Разное') || catByName.get('Разное');
    const matchedCar = CAR_MODELS.find((c) => c.keywords.some((kw) => (p.name || '').toLowerCase().includes(kw)));

    const rawImg = String(p.image_url || '').split('|')[0].trim();
    const imgUrl = rawImg.toLowerCase().startsWith('http://') ? 'https://' + rawImg.slice(7) : rawImg;
    const isGoodImg = imgUrl.includes('agdl.ru');
    const stockText = p.in_stock === false ? 'Под заказ' + (p.delivery_days ? ' (' + p.delivery_days + ' дн.)' : '') : 'В наличии в Уфе';

    const title = p.name + (art ? ' (' + art + ')' : '') + ' — купить в Уфе | Кузов-102';
    const desc = p.name + (brand ? '. Бренд: ' + brand : '') + (art ? '. Артикул: ' + art : '') + '. Цена: ' + price.toLocaleString('ru-RU') + ' ₽. ' + stockText + '. Самовывоз: ' + ADDRESS + '.';

    const crumbs = [{ name: 'Главная', url: '/' }];
    if (catMeta) crumbs.push({ name: catMeta.name, url: '/catalog/' + catMeta.slug + '/' });
    if (matchedCar) crumbs.push({ name: matchedCar.label, url: '/cars/' + matchedCar.slug + '/' });
    crumbs.push({ name: p.name, url: pageUrl });

    const siblingList = (byCategory.get(p.category || 'Разное') || []).filter((x) => x.id !== p.id).slice(0, 6);
    const siblingHtml = siblingList.length
      ? '<div class="card"><h3>Похожие детали из раздела «' + esc(catMeta ? catMeta.name : 'Каталог') + '»</h3><div class="grid">' +
        siblingList.map((s) => '<a class="item" href="/part/' + makePartSlug(s) + '/"><strong>' + esc(s.name) + '</strong><span class="price" style="font-size:16px">' + Number(s.price || 0).toLocaleString('ru-RU') + ' ₽</span></a>').join('') +
        '</div></div>'
      : '';

    const productLd={"@context":"https://schema.org","@type":"Product",name:p.name,description:(p.description&&String(p.description).trim())||(p.name+" - купить в магазине КУЗОВ-102 (Уфа) с проверкой по VIN."),sku:art||undefined,brand:brand?{"@type":"Brand",name:brand}:undefined,image:isGoodImg?imgUrl:undefined,offers:{"@type":"Offer",priceCurrency:"RUB",price:price,availability:p.in_stock===false?"https://schema.org":"https://schema.org",url:fullUrl,hasMerchantReturnPolicy:{"@type":"MerchantReturnPolicy",applicableCountry:"RU",returnPolicyCategory:"https://schema.org",merchantReturnDays:14,returnMethod:"https://schema.org",returnFees:"https://schema.org"},shippingDetails:{"@type":"OfferShippingDetails",shippingRate:{"@type":"MonetaryAmount",value:350,currency:"RUB"},shippingDestination:{"@type":"DefinedRegion",addressCountry:"RU"},deliveryTime:{"@type":"ShippingDeliveryTime",handlingTime:{"@type":"QuantitativeValue",minValue:0,maxValue:1,unitCode:"DAY"},transitTime:{"@type":"QuantitativeValue",minValue:1,maxValue:5,unitCode:"DAY"}}}}};

    const crumbsHtml = crumbs.slice(0, -1).map((c) => '<a href="' + c.url + '">' + esc(c.name) + '</a>').join(' → ') + ' → ' + esc(p.name);
    const catalogLink = '/?q=' + encodeURIComponent(art || p.name) + '#catalog';

    writeOut(path.join('part', slug, 'index.html'), pageLayout({
      title,
      desc,
      canonical: fullUrl,
      jsonLd: [makeCrumbLd(crumbs), productLd],
      bodyHtml: '<div class="crumbs">' + crumbsHtml + '</div>' +
        '<div class="card">' +
        (isGoodImg ? '<img referrerpolicy="no-referrer" src="' + esc(imgUrl) + '" alt="' + esc(p.name) + '" style="width:100%;max-height:280px;object-fit:contain;background:#fff;border-radius:10px;margin-bottom:14px" />' : '') +
        '<div class="meta">' + esc(p.category || 'Кузовные детали') + ' · ' + esc(stockText) + '</div>' +
        '<h1 style="margin:8px 0 12px;font-size:24px">' + esc(p.name) + '</h1>' +
        (brand ? '<div class="meta">Бренд: <strong>' + esc(brand) + '</strong></div>' : '') +
        (art ? '<div class="meta">Артикул: <strong>' + esc(art) + '</strong></div>' : '') +
        '<div class="price" style="font-size:28px;margin:12px 0">' + price.toLocaleString('ru-RU') + ' ₽</div>' +
        '<p style="color:#d1d5db">' + esc(p.description || '') + '</p>' +
        '<a class="btn" href="' + esc(catalogLink) + '">Проценить склады и заказать →</a>' +
        '<a class="btn2" href="' + MAX_URL + '" target="_blank" rel="noreferrer">Написать в MAX</a>' +
        '</div>' + siblingHtml,
    }));
    urls.push(fullUrl);
    if (price > 0) yml.push(`<offer id="${yml.length+1}" available="true"><url>${esc(fullUrl)}</url><price>${Math.round(price)}</price><currencyId>RUR</currencyId><categoryId>1</categoryId>${isGoodImg?`<picture>${esc(imgUrl)}</picture>`:""}<name>${esc(p.name)}</name>${brand?`<vendor>${esc(brand)}</vendor>`:""}${art?`<vendorCode>${esc(art)}</vendorCode>`:""}</offer>`);
    if (price > 0) {
      const catName = String(p.category || 'Кузовные детали').trim();
      if (!ymlCats.has(catName)) ymlCats.set(catName, ymlCats.size + 1);
      const catId = ymlCats.get(catName);
      const offerId = String(p.id || ymlOffers.length + 1).replace(/[^a-zA-Z0-9_-]/g, '');
      ymlOffers.push(
        '      <offer id="' + offerId + '" available="true">' +
        '<url>' + esc(fullUrl) + '</url>' +
        '<price>' + Math.round(price) + '</price>' +
        '<currencyId>RUR</currencyId>' +
        '<categoryId>' + catId + '</categoryId>' +
        (isGoodImg ? '<picture>' + esc(imgUrl) + '</picture>' : '') +
        '<name>' + esc(p.name) + '</name>' +
        (brand ? '<vendor>' + esc(brand) + '</vendor>' : '') +
        (art ? '<vendorCode>' + esc(art) + '</vendorCode>' : '') +
        '<description>' + esc((p.description || p.name) + '. В наличии и под заказ в магазине Кузов-102 (Уфа).') + '</description>' +
        '</offer>'
      );
    }
  }

  // 5. Три ссылки в шапку/подвал
  const idxPath = path.join(OUT_DIR, 'index.html');
  if (fs.existsSync(idxPath)) {
    let idx = fs.readFileSync(idxPath, 'utf8');
    if (!idx.includes('href="/articles/"')) {
      const seoNav = '<div style="background:#07080a;border-top:1px solid #2a2f3a;padding:12px 16px;text-align:center;font-size:12px;color:#9ca3af;font-family:system-ui,sans-serif">' +
        '<a href="/catalog/" style="color:#ff8b5c;margin:0 10px;text-decoration:none">Разделы каталога</a> · ' +
        '<a href="/cars/" style="color:#ff8b5c;margin:0 10px;text-decoration:none">Подбор по маркам авто</a> · ' +
        '<a href="/articles/" style="color:#ff8b5c;margin:0 10px;text-decoration:none">Полезные статьи и коды краски</a>' +
        '</div>';
      idx = idx.replace('</body>', seoNav + '\n</body>');
      fs.writeFileSync(idxPath, idx, 'utf8');
      console.log('7. Добавлены 3 SEO-ссылки в index.html');
    }
  }

  const TARGET_CITIES = [
    { slug: 'sterlitamak', name: 'Стерлитамак', prep: 'в Стерлитамаке', region: 'Республика Башкортостан', delivery: 'доставка из Уфы за 1 день (попутный рейс или СДЭК/ПЭК), оплата при получении' },
    { slug: 'salavat', name: 'Салават', prep: 'в Салавате', region: 'Республика Башкортостан', delivery: 'доставка из Уфы за 1 день, оплата при получении в ПВЗ' },
    { slug: 'neftekamsk', name: 'Нефтекамск', prep: 'в Нефтекамске', region: 'Республика Башкортостан', delivery: 'доставка из Уфы за 1–2 дня (СДЭК, Энергия, КИТ)' },
    { slug: 'oktyabrskiy', name: 'Октябрьский', prep: 'в Октябрьском', region: 'Республика Башкортостан', delivery: 'доставка из Уфы за 1 день по трассе М5' },
    { slug: 'beloretsk', name: 'Белорецк', prep: 'в Белорецке', region: 'Республика Башкортостан', delivery: 'доставка из Уфы за 1–2 дня (СДЭК, Луч)' },
    { slug: 'tuymazy', name: 'Туймазы', prep: 'в Туймазах', region: 'Республика Башкортостан', delivery: 'доставка из Уфы за 1 день (СДЭК, Энергия)' },
    { slug: 'ishimbay', name: 'Ишимбай', prep: 'в Ишимбае', region: 'Республика Башкортостан', delivery: 'доставка из Уфы за 1 день' },
    { slug: 'kumertau', name: 'Кумертау', prep: 'в Кумертау', region: 'Республика Башкортостан', delivery: 'доставка из Уфы за 1–2 дня' },
    { slug: 'sibay', name: 'Сибай', prep: 'в Сибае', region: 'Республика Башкортостан', delivery: 'доставка из Уфы за 2 дня (Луч, СДЭК, Энергия)' },
    { slug: 'meleuz', name: 'Мелеуз', prep: 'в Мелеузе', region: 'Республика Башкортостан', delivery: 'доставка из Уфы за 1–2 дня' },
    { slug: 'belebey', name: 'Белебей', prep: 'в Белебее', region: 'Республика Башкортостан', delivery: 'доставка из Уфы за 1–2 дня' },
    { slug: 'kazan', name: 'Казань', prep: 'в Казани', region: 'Республика Татарстан', delivery: 'отправка из Уфы в жёсткой обрешётке ТК (СДЭК, ПЭК, Энергия) за 1–2 дня' },
    { slug: 'naberezhnye-chelny', name: 'Набережные Челны', prep: 'в Набережных Челнах', region: 'Республика Татарстан', delivery: 'доставка из Уфы по М7 за 1 день' },
    { slug: 'chelyabinsk', name: 'Челябинск', prep: 'в Челябинске', region: 'Челябинская область', delivery: 'отправка из Уфы за 1–2 дня по М5 в обрешётке' },
    { slug: 'magnitogorsk', name: 'Магнитогорск', prep: 'в Магнитогорске', region: 'Челябинская область', delivery: 'доставка из Уфы за 1–2 дня (Луч, СДЭК, Энергия)' },
    { slug: 'ekaterinburg', name: 'Екатеринбург', prep: 'в Екатеринбурге', region: 'Свердловская область', delivery: 'отправка из Уфы в жёсткой упаковке за 2 дня' },
    { slug: 'orenburg', name: 'Оренбург', prep: 'в Оренбурге', region: 'Оренбургская область', delivery: 'доставка из Уфы за 1–2 дня (СДЭК, ПЭК, Энергия)' },
    { slug: 'samara', name: 'Самара', prep: 'в Самаре', region: 'Самарская область', delivery: 'доставка из Уфы за 1–2 дня по М5' },
    { slug: 'perm', name: 'Пермь', prep: 'в Перми', region: 'Пермский край', delivery: 'отправка из Уфы за 2 дня (СДЭК, ПЭК, КИТ)' },
    { slug: 'izhevsk', name: 'Ижевск', prep: 'в Ижевске', region: 'Удмуртская Республика', delivery: 'отправка из Уфы за 1–2 дня' },
    { slug: 'tyumen', name: 'Тюмень', prep: 'в Тюмени', region: 'Тюменская область', delivery: 'отправка из Уфы в обрешётке ТК за 2–3 дня' },
    { slug: 'nizhniy-novgorod', name: 'Нижний Новгород', prep: 'в Нижнем Новгороде', region: 'Нижегородская область', delivery: 'доставка по России из Уфы за 2–3 дня' },
    { slug: 'moskva', name: 'Москва', prep: 'в Москве', region: 'Московская область', delivery: 'отправка из Уфы в жёсткой обрешётке СДЭК / ПЭК за 3–4 дня' },
    { slug: 'sankt-peterburg', name: 'Санкт-Петербург', prep: 'в Санкт-Петербурге', region: 'Ленинградская область', delivery: 'отправка по России из Уфы за 4–5 дней' },
    { slug: 'krasnodar', name: 'Краснодар', prep: 'в Краснодаре', region: 'Краснодарский край', delivery: 'отправка по России из Уфы за 4–5 дней' },
    { slug: 'novosibirsk', name: 'Новосибирск', prep: 'в Новосибирске', region: 'Новосибирская область', delivery: 'отправка из Уфы за 3–4 дня' }
  ];

  for (const city of TARGET_CITIES) {
    const cityUrl = `${DOMAIN}/city/${city.slug}/`;
    const cityTitle = `Купить кузовные запчасти, бамперы в цвет, фары и детали ТО ${city.prep} — КУЗОВ-102`;
    const cityDesc = `Кузовные детали, бамперы в заводской цвет LADA и под покраску, оптика, радиаторы и расходники для ТО ${city.prep} (${city.region}). Более 7 342 позиций, подбор по VIN и коду краски, ${city.delivery}.`;
    const cityBody = `
      <div class="box">
        <h1>Кузовные запчасти, бамперы в цвет и детали ТО ${city.prep}</h1>
        <p><strong>Магазин автозапчастей «КУЗОВ-102»</strong> осуществляет подбор и отправку кузовных деталей, оптики, систем охлаждения и расходников планового ТО <strong>${city.prep}</strong> (${city.region}) со склада в Уфе (бул. Хадии Давлетшиной, 16).</p>
        <p><strong>Условия доставки ${city.prep}:</strong> ${city.delivery}. Перед отправкой каждая деталь проверяется на целостность креплений и геометрию, а окрашенные бамперы и крылья LADA упаковываются в защитную плёнку и жёсткую обрешётку.</p>
        <h2>Популярные категории с доставкой ${city.prep}</h2>
        <div class="grid">
          <a class="card" href="/catalog/bampery/"><strong>Бамперы в цвет и под покраску</strong><span>LADA Vesta, Granta, Priora, Solaris, Rio, Polo, Duster</span></a>
          <a class="card" href="/catalog/fary/"><strong>Фары, фонари и ПТФ</strong><span>Оригинал и проверенные аналоги DEPO, TYC, Bosch</span></a>
          <a class="card" href="/catalog/krylya/"><strong>Передние крылья и капоты</strong><span>В заводской эмали ВАЗ и грунтованные на иномарки</span></a>
          <a class="card" href="/catalog/to/"><strong>Запчасти планового ТО</strong><span>Фильтры, колодки, диски, свечи, ремни ГРМ на 67 марок</span></a>
        </div>
        <p style="margin-top:16px;"><a class="btn" href="/">Перейти в каталог и проценить по VIN (7 342 позиции)</a></p>
      </div>
    `;
    writeOut(path.join('city', city.slug, 'index.html'), pageLayout({
      title: cityTitle,
      desc: cityDesc,
      canonical: cityUrl,
      bodyHtml: cityBody,
      jsonLd: {
        '@context': 'https://schema.org',
        '@type': 'Service',
        name: cityTitle,
        provider: { '@type': 'AutoPartsStore', name: 'КУЗОВ-102', telephone: '+7-917-475-78-59' },
        areaServed: city.name
      }
    }));
    urls.push(cityUrl);
  }

  // Общая разводящая страница со всеми городами доставки
  const allCitiesHtml = TARGET_CITIES.map((c) => `<a class="item" href="/city/${c.slug}/"><strong>${c.name}</strong><span class="meta">${c.region}</span></a>`).join('');
  writeOut(path.join('city', 'index.html'), pageLayout({
    title: 'Доставка кузовных запчастей и бамперов в цвет по Башкортостану и России — КУЗОВ-102',
    desc: 'Отправка кузовных деталей, бамперов в цвет LADA, фар и запчастей ТО из Уфы по городам Башкортостана и всей России.',
    canonical: `${DOMAIN}/city/`,
    bodyHtml: `<div class="card"><h1>География доставки автозапчастей «КУЗОВ-102»</h1><p>Выберите ваш город для просмотра условий доставки кузовных деталей, оптики и запчастей ТО со склада в Уфе:</p><div class="grid">${allCitiesHtml}</div></div>`
  }));
  urls.push(`${DOMAIN}/city/`);

  
  const sitemap = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...urls.map((u) => '  <url><loc>' + esc(u) + '</loc><lastmod>' + today + '</lastmod></url>'),
    '</urlset>',
  ].join('\n');

  
  fs.writeFileSync(path.join(OUT_DIR, 'sitemap.xml'), sitemap, 'utf8');
  const ymlCatsXml = Array.from(ymlCats.entries()).map(([name, id]) => '      <category id="' + id + '">' + esc(name) + '</category>').join('\n');
  const ymlXml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<yml_catalog date="' + new Date().toISOString().slice(0, 16).replace('T', ' ') + '">',
    '  <shop>',
    '    <name>КУЗОВ-102</name>',
    '    <company>Магазин автозапчастей КУЗОВ-102 (Уфа)</company>',
    '    <url>' + DOMAIN + '</url>',
    '    <currencies><currency id="RUR" rate="1"/></currencies>',
    '    <categories>',
    ymlCatsXml,
    '    </categories>',
    '    <offers>',
    ymlOffers.join('\n'),
    '    </offers>',
    '  </shop>',
    '</yml_catalog>'
  ].join('\n');
  fs.writeFileSync(path.join(OUT_DIR, 'yml-feed.xml'), ymlXml, 'utf8');
  console.log('8. Сгенерирован yml-feed.xml для Яндекс.Вебмастера, товаров в фиде =', ymlOffers.length);

  fs.writeFileSync(path.join(OUT_DIR, 'yml-feed.xml'), `<?xml version="1.0" encoding="UTF-8"?><yml_catalog date="2026-12-19 12:00"><shop><name>КУЗОВ-102</name><company>КУЗОВ-102 Уфа</company><url>${DOMAIN}</url><currencies><currency id="RUR" rate="1"/></currencies><categories><category id="1">Автозапчасти</category></categories><offers>
` + yml.join('\n') + '\n</offers></shop></yml_catalog>', 'utf8');
  console.log('8. yml-feed.xml готов, товаров =', yml.length);
  fs.writeFileSync(path.join(OUT_DIR, 'robots.txt'), 'User-agent: *\nAllow: /\nSitemap: ' + DOMAIN + '/sitemap.xml\n', 'utf8');
  console.log('ГОТОВО! Всего URL в sitemap.xml =', urls.length);
}

main().catch((err) => {
  console.error('SEO ERROR:', err);
  process.exit(1);
});