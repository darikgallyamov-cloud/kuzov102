export interface CarNode {
  id: string;
  name: string;
  category: string;
  queryHint?: string;
}

export interface NodeCategory {
  title: string;
  icon: string;
  nodes: CarNode[];
}

export interface CarModelDef {
  name: string;
  keywords: string[];
  generations: string[];
  engines: string[];
}

export interface CarMakeDef {
  make: string;
  models: CarModelDef[];
}

export const AUTO_PARTS_TREE: Record<string, NodeCategory> = {
  body: {
    title: 'Кузовные детали',
    icon: '🚗',
    nodes: [
      { id: 'bumper-front', name: 'Бамперы передние', category: 'Бамперы', queryHint: 'передн' },
      { id: 'bumper-rear', name: 'Бамперы задние', category: 'Бамперы', queryHint: 'задн' },
      { id: 'hood', name: 'Капоты', category: 'Капоты' },
      { id: 'fenders', name: 'Крылья', category: 'Крылья' },
      { id: 'radiator-frame', name: 'Панель передняя (телевизор)', category: 'Панели передние (телевизоры)' },
      { id: 'trunk-lid', name: 'Крышки багажника', category: 'Крышки багажников' },
      { id: 'doors', name: 'Двери и кузовное железо', category: 'Кузовные детали' },
    ],
  },
  optics: {
    title: 'Оптика и стёкла',
    icon: '💡',
    nodes: [
      { id: 'headlights', name: 'Фары и ПТФ', category: 'Фары' },
      { id: 'headlight-glass', name: 'Стёкла фар', category: 'Стёкла фар' },
      { id: 'glass', name: 'Стёкла лобовые / боковые', category: 'Стёкла' },
      { id: 'grilles', name: 'Решётки радиатора', category: 'Решётки' },
    ],
  },
  cooling: {
    title: 'Охлаждение',
    icon: '❄️',
    nodes: [
      { id: 'rad-main', name: 'Радиаторы основные', category: 'Радиаторы основные' },
      { id: 'rad-heater', name: 'Радиаторы печки', category: 'Радиаторы отопителя' },
      { id: 'cooling-all', name: 'Вентиляторы и патрубки', category: 'Система охлаждения' },
    ],
  },
  brakes: {
    title: 'Тормоза и ТО',
    icon: '🛑',
    nodes: [
      { id: 'brake-discs', name: 'Тормозные диски', category: 'Тормозные диски' },
      { id: 'brake-pads', name: 'Тормозные колодки', category: 'Тормозные колодки' },
      { id: 'calipers', name: 'Суппорта', category: 'Суппорта' },
      { id: 'clutch', name: 'Сцепления в сборе', category: 'Сцепления в сборе' },
      { id: 'filters', name: 'Фильтры', category: 'Фильтры' },
    ],
  },
};

export const POPULAR_VEHICLES: CarMakeDef[] = [
  {
    make: 'LADA (ВАЗ)',
    models: [
      { name: 'Granta (2190/2191)', keywords: ['granta', 'гранта', '2190', '2191'], generations: ['I (2011–2018)', 'FL (2018–н.в.)'], engines: ['1.6 8V', '1.6 16V'] },
      { name: 'Vesta', keywords: ['vesta', 'веста'], generations: ['I (2015–2022)', 'NG (2022–н.в.)'], engines: ['1.6 16V', '1.8 16V'] },
      { name: 'Priora (2170)', keywords: ['priora', 'приора', '2170', '2171', '2172'], generations: ['2007–2018'], engines: ['1.6 16V'] },
      { name: 'Kalina (1118/2192)', keywords: ['kalina', 'калина', '1117', '1118', '1119', '2192', '2194'], generations: ['I (2004–2013)', 'II (2013–2018)'], engines: ['1.6 8V', '1.6 16V'] },
      { name: '2113 / 2114 / 2115', keywords: ['2113', '2114', '2115'], generations: ['Самара-2 (2001–2013)'], engines: ['1.5 / 1.6 8V'] },
      { name: '2110 / 2111 / 2112', keywords: ['2110', '2111', '2112'], generations: ['1996–2009'], engines: ['1.5 / 1.6'] },
      { name: '2107 / 2105 / 2104', keywords: ['2104', '2105', '2107', '2106', '2101'], generations: ['Классика'], engines: ['1.5 / 1.6'] },
      { name: 'Niva / 2121 / 2123', keywords: ['niva', 'нива', '2121', '2123', '2131', 'legend', 'travel'], generations: ['4x4 / Chevrolet Niva / Travel'], engines: ['1.7'] },
      { name: 'Largus', keywords: ['largus', 'ларгус'], generations: ['2012–н.в.'], engines: ['1.6 8V / 16V'] },
    ],
  },
  {
    make: 'Hyundai',
    models: [
      { name: 'Solaris', keywords: ['solaris', 'солярис'], generations: ['I (2010–2017)', 'II (2017–2022)'], engines: ['1.4 / 1.6'] },
      { name: 'Accent', keywords: ['accent', 'акцент'], generations: ['ТагАЗ (2000–2012)'], engines: ['1.5 16V'] },
      { name: 'Creta', keywords: ['creta', 'крета'], generations: ['I (2016–2021)', 'II (2021–н.в.)'], engines: ['1.6 / 2.0'] },
      { name: 'Elantra', keywords: ['elantra', 'элантра'], generations: ['HD / MD / AD / CN7'], engines: ['1.6 / 2.0'] },
      { name: 'Sonata', keywords: ['sonata', 'соната'], generations: ['EF / NF / YF / LF / DN8'], engines: ['2.0 / 2.4'] },
      { name: 'Tucson / Santa Fe', keywords: ['tucson', 'туксон', 'santa fe', 'санта фе'], generations: ['Все поколения'], engines: ['2.0 / 2.4'] },
    ],
  },
  {
    make: 'Kia',
    models: [
      { name: 'Rio', keywords: ['rio', 'рио'], generations: ['III (2011–2017)', 'IV (2017–н.в.)'], engines: ['1.4 / 1.6'] },
      { name: 'Ceed', keywords: ['ceed', 'сид'], generations: ['ED / JD / CD'], engines: ['1.4 / 1.6'] },
      { name: 'Cerato', keywords: ['cerato', 'церато'], generations: ['TD / YD / BD'], engines: ['1.6 / 2.0'] },
      { name: 'Spectra', keywords: ['spectra', 'спектра'], generations: ['ИжАвто (2005–2011)'], engines: ['1.6'] },
      { name: 'Sportage / Optima / K5', keywords: ['sportage', 'спортейдж', 'optima', 'оптима', 'k5'], generations: ['Все поколения'], engines: ['2.0 / 2.4'] },
    ],
  },
  {
    make: 'Renault',
    models: [
      { name: 'Logan', keywords: ['logan', 'логан'], generations: ['I (2004–2015)', 'II (2014–2022)'], engines: ['1.4 / 1.6'] },
      { name: 'Sandero', keywords: ['sandero', 'сандеро'], generations: ['I / II / Stepway'], engines: ['1.4 / 1.6'] },
      { name: 'Duster', keywords: ['duster', 'дастер'], generations: ['I (2011–2021)', 'II (2021–н.в.)'], engines: ['1.6 / 2.0'] },
      { name: 'Kaptur / Arkana', keywords: ['kaptur', 'каптур', 'arkana', 'аркана'], generations: ['2016–н.в.'], engines: ['1.6 / 1.3T'] },
      { name: 'Symbol / Megane', keywords: ['symbol', 'симбол', 'megane', 'меган'], generations: ['Все поколения'], engines: ['1.4 / 1.6'] },
    ],
  },
  {
    make: 'Volkswagen',
    models: [
      { name: 'Polo', keywords: ['polo', 'поло'], generations: ['Sedan (2010–2020)', 'Liftback (2020–н.в.)'], engines: ['1.6 / 1.4 TSI'] },
      { name: 'Tiguan / Jetta / Passat', keywords: ['tiguan', 'тигуан', 'jetta', 'джетта', 'passat', 'пассат'], generations: ['Все поколения'], engines: ['1.4 / 1.6 / 2.0'] },
    ],
  },
  {
    make: 'Skoda',
    models: [
      { name: 'Rapid', keywords: ['rapid', 'рапид'], generations: ['I (2014–2020)', 'II (2020–н.в.)'], engines: ['1.6 / 1.4 TSI'] },
      { name: 'Octavia / Superb', keywords: ['octavia', 'октавия', 'superb', 'суперб'], generations: ['A5 / A7 / A8'], engines: ['1.6 / 1.8 / 2.0'] },
    ],
  },
  {
    make: 'Chevrolet',
    models: [
      { name: 'Cruze', keywords: ['cruze', 'круз'], generations: ['2009–2015'], engines: ['1.6 / 1.8'] },
      { name: 'Aveo', keywords: ['aveo', 'авео'], generations: ['T200 / T250 / T300'], engines: ['1.2 / 1.4 / 1.6'] },
      { name: 'Lacetti', keywords: ['lacetti', 'лачетти'], generations: ['2004–2013'], engines: ['1.4 / 1.6'] },
      { name: 'Cobalt / Lanos', keywords: ['cobalt', 'кобальт', 'lanos', 'ланос'], generations: ['Все поколения'], engines: ['1.5'] },
    ],
  },
  {
    make: 'Toyota',
    models: [
      { name: 'Camry', keywords: ['camry', 'камри'], generations: ['XV40 / XV50 / XV70'], engines: ['2.0 / 2.4 / 2.5'] },
      { name: 'Corolla', keywords: ['corolla', 'королла'], generations: ['E120 / E150 / E180'], engines: ['1.6'] },
      { name: 'RAV4 / Avensis', keywords: ['rav4', 'рав4', 'avensis', 'авенсис'], generations: ['Все поколения'], engines: ['1.8 / 2.0 / 2.5'] },
    ],
  },
  {
    make: 'Nissan',
    models: [
      { name: 'Almera', keywords: ['almera', 'альмера'], generations: ['N16 / Classic / G15'], engines: ['1.5 / 1.6'] },
      { name: 'Qashqai / X-Trail / Tiida', keywords: ['qashqai', 'кашкай', 'x-trail', 'тида', 'tiida'], generations: ['Все поколения'], engines: ['1.6 / 2.0'] },
    ],
  },
  {
    make: 'Ford',
    models: [
      { name: 'Focus', keywords: ['focus', 'фокус'], generations: ['II (2005–2011)', 'III (2011–2019)'], engines: ['1.6 / 1.8 / 2.0'] },
      { name: 'Mondeo / Fusion / Transit', keywords: ['mondeo', 'мондео', 'fusion', 'фьюжн', 'transit', 'транзит'], generations: ['Все поколения'], engines: ['1.6 / 2.0 / 2.2'] },
    ],
  },
  {
    make: 'Opel',
    models: [
      { name: 'Astra', keywords: ['astra', 'астра'], generations: ['G / H / J'], engines: ['1.6 / 1.8'] },
      { name: 'Corsa / Zafira / Vectra', keywords: ['corsa', 'корса', 'zafira', 'зафира', 'vectra', 'вектра'], generations: ['Все поколения'], engines: ['1.4 / 1.6 / 1.8'] },
    ],
  },
  {
    make: 'Mazda / Mitsubishi',
    models: [
      { name: 'Mazda 3 / 6 / CX-5', keywords: ['mazda', 'мазда'], generations: ['Все поколения'], engines: ['1.6 / 2.0 / 2.5'] },
      { name: 'Mitsubishi Lancer / ASX / Outlander', keywords: ['lancer', 'лансер', 'asx', 'outlander', 'аутлендер'], generations: ['IX / X / Все'], engines: ['1.6 / 1.8 / 2.0'] },
    ],
  },
  {
    make: 'Daewoo / Ravon',
    models: [
      { name: 'Nexia', keywords: ['nexia', 'нексия'], generations: ['N100 / N150 / R3'], engines: ['1.5 / 1.6'] },
      { name: 'Matiz / Gentra', keywords: ['matiz', 'матиз', 'gentra', 'джентра'], generations: ['Все поколения'], engines: ['0.8 / 1.5'] },
    ],
  },
  {
    make: 'Китайские авто (Chery / Geely / Haval)',
    models: [
      { name: 'Chery Tiggo / Amulet / Bonus', keywords: ['chery', 'чери', 'tiggo', 'тигго', 'amulet'], generations: ['Все поколения'], engines: ['1.5 / 1.6 / 2.0'] },
      { name: 'Geely MK / Emgrand / Coolray', keywords: ['geely', 'джили', 'emgrand', 'эмгранд', 'coolray', 'atlas'], generations: ['Все поколения'], engines: ['1.5 / 1.8'] },
      { name: 'Haval / Great Wall / Lifan', keywords: ['haval', 'хавал', 'great wall', 'lifan', 'лифан', 'solano'], generations: ['Все поколения'], engines: ['1.5 / 1.6 / 2.0'] },
    ],
  },
  {
    make: 'ГАЗ / УАЗ',
    models: [
      { name: 'Газель / ГАЗ-3302 / Next', keywords: ['газель', '3302', 'next', 'некст', 'волга', '3110'], generations: ['Бизнес / Next / Волга'], engines: ['405 / 406 / УМЗ / Cummins'] },
      { name: 'УАЗ Patriot / Hunter / 452', keywords: ['уаз', 'uaz', 'патриот', 'patriot', 'хантер'], generations: ['Все поколения'], engines: ['2.7'] },
    ],
  },
];
