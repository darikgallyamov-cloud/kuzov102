import { useState, type FormEvent } from 'react';

const TG_BOT_URL = 'https://telegram.org';
const TG_CHAT_ID = '519083784';

async function sendToTelegram(text: string) {
  try {
    await fetch(TG_BOT_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: TG_CHAT_ID, text }),
    });
  } catch {
    // ignore
  }
}

const ДТП_PARTS = [
  'Бампер передний (в цвет / под покраску)',
  'Усилитель и абсорбер бампера',
  'Решётка радиатора и эмблема',
  'Фары (левая / правая) и ПТФ',
  'Капот и петли капота',
  'Крылья передние и подкрылки',
  'Телевизор (рамка радиатора)',
  'Радиатор охлаждения и кондиционера',
  'Бампер задний и фонари',
  'Боковые кронштейны и крепёж',
];

export function SuperStoreModules() {
  // Квиз-подбор
  const [quizStep, setQuizStep] = useState(1);
  const [quizCar, setQuizCar] = useState('');
  const [quizNeed, setQuizNeed] = useState('Кузовные детали в цвет / под покраску');
  const [quizPhone, setQuizPhone] = useState('');
  const [quizSent, setQuizSent] = useState(false);

  // Сборщик после ДТП
  const [dtpOpen, setDtpOpen] = useState(false);
  const [dtpSelected, setDtpSelected] = useState<string[]>(['Бампер передний (в цвет / под покраску)', 'Фары (левая / правая) и ПТФ']);
  const [dtpCarVin, setDtpCarVin] = useState('');
  const [dtpPhone, setDtpPhone] = useState('');
  const [dtpSent, setDtpSent] = useState(false);

  const toggleDtpPart = (item: string) => {
    setDtpSelected((prev) => (prev.includes(item) ? prev.filter((x) => x !== item) : [...prev, item]));
  };

  const handleQuizSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!quizPhone.trim()) return;
    await sendToTelegram(
      [
        '🎯 КВИЗ-ПОДБОР ЗА 30 СЕК (кузов102.рф)',
        `Автомобиль: ${quizCar || 'Не указан'}`,
        `Категория: ${quizNeed}`,
        `Контакт клиента: ${quizPhone.trim()}`,
      ].join('\n')
    );
    setQuizSent(true);
  };

  const handleDtpSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!dtpPhone.trim()) return;
    await sendToTelegram(
      [
        '💥 КОМПЛЕКТ ПОСЛЕ ДТП (кузов102.рф)',
        `Авто / VIN: ${dtpCarVin || 'Не указан'}`,
        `Нужные детали (${dtpSelected.length} шт.):`,
        ...dtpSelected.map((p) => `• ${p}`),
        `Телефон клиента: ${dtpPhone.trim()}`,
      ].join('\n')
    );
    setDtpSent(true);
  };
  return (
    <section style={{ maxWidth: 1200, margin: '24px auto', padding: '0 16px', display: 'flex', flexDirection: 'column', gap: 18 }}>
      {/* 1. Блок 4 честных гарантий КУЗОВ-102 */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 12 }}>
        {[
          { icon: '🔍', title: 'Проверка перед выдачей', text: 'Осматриваем геометрию, крепления и ЛКП на складе в Уфе до передачи клиенту.' },
          { icon: '🎨', title: 'Точный подбор по VIN и цвету', text: 'Сверяем по дилерским каталогам и 45+ заводским кодам эмали LADA.' },
          { icon: '🧾', title: 'Официальная гарантия ИП', text: 'Работаем официально с чеком, гарантией обмена и возврата при несовместимости.' },
          { icon: '📦', title: 'Доставка по Уфе и обрешётка', text: 'Доставка по Уфе в день заказа и бережная отправка в ТК по Башкирии и РФ.' },
        ].map((g) => (
          <div key={g.title} style={{ background: 'rgba(20, 24, 32, 0.9)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 14, padding: '14px 16px' }}>
            <div style={{ fontSize: 22, marginBottom: 6 }}>{g.icon}</div>
            <div style={{ fontWeight: 800, fontSize: 15, color: '#fff', marginBottom: 4 }}>{g.title}</div>
            <div style={{ fontSize: 13, color: '#94a3b8', lineHeight: 1.45 }}>{g.text}</div>
          </div>
        ))}
      </div>

      {/* 2. Два генератора заявок рядом: Квиз-подбор + Комплект после ДТП */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(310px, 1fr))', gap: 14 }}>
        {/* Левая карточка: Квиз-калькулятор за 30 секунд */}
        <div style={{ background: 'linear-gradient(135deg, rgba(37, 99, 235, 0.16), rgba(15, 23, 42, 0.95))', border: '1.5px solid rgba(59, 130, 246, 0.45)', borderRadius: 16, padding: 18 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
            <strong style={{ fontSize: 17, color: '#fff' }}>🎯 Быстрый подбор за 30 секунд</strong>
            <span style={{ fontSize: 12, background: '#2563eb', color: '#fff', padding: '2px 8px', borderRadius: 999, fontWeight: 700 }}>Шаг {quizStep}/3</span>
          </div>
          <p style={{ fontSize: 13, color: '#cbd5e1', margin: '0 0 12px' }}>Не знаете артикул или код краски? Ответьте на 3 вопроса — пришлём расчёт с ценами и сроками.</p>

          {quizSent ? (
            <div style={{ background: 'rgba(34, 197, 94, 0.14)', border: '1px solid rgba(34, 197, 94, 0.4)', borderRadius: 12, padding: 14, color: '#4ade80', fontSize: 14, fontWeight: 700 }}>
              ✅ Заявка принята! Подбираем варианты по 7 складам и свяжемся с вами в течение 10 минут.
            </div>
          ) : (
            <form onSubmit={handleQuizSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {quizStep === 1 && (
                <>
                  <input
                    type="text"
                    placeholder="Марка, модель и год авто (например: Vesta 2021 или Solaris)"
                    value={quizCar}
                    onChange={(e) => setQuizCar(e.target.value)}
                    style={{ padding: '10px 12px', borderRadius: 10, border: '1px solid rgba(255,255,255,0.2)', background: '#0b0e14', color: '#fff', fontSize: 14 }}
                  />
                  <button type="button" className="btn btn-primary" onClick={() => setQuizStep(2)}>Далее → Выбрать узел</button>
                </>
              )}
              {quizStep === 2 && (
                <>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                    {['Кузовные детали в цвет / под покраску', 'Фары, фонари, ПТФ', 'Радиатор охлаждения / печки', 'Расходники для ТО'].map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => setQuizNeed(opt)}
                        style={{
                          padding: '6px 10px',
                          borderRadius: 8,
                          border: quizNeed === opt ? '1.5px solid #60a5fa' : '1px solid rgba(255,255,255,0.16)',
                          background: quizNeed === opt ? '#2563eb' : 'rgba(15, 23, 42, 0.8)',
                          color: '#fff',
                          fontSize: 12,
                          cursor: 'pointer',
                        }}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button type="button" className="btn btn-secondary" onClick={() => setQuizStep(1)}>← Назад</button>
                    <button type="button" className="btn btn-primary" style={{ flex: 1 }} onClick={() => setQuizStep(3)}>Далее → Куда прислать расчёт</button>
                  </div>
                </>
              )}
              {quizStep === 3 && (
                <>
                  <input
                    type="tel"
                    required
                    placeholder="Ваш телефон или Telegram (+7 9__ ___-__-__)"
                    value={quizPhone}
                    onChange={(e) => setQuizPhone(e.target.value)}
                    style={{ padding: '10px 12px', borderRadius: 10, border: '1px solid rgba(255,255,255,0.2)', background: '#0b0e14', color: '#fff', fontSize: 14 }}
                  />
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button type="button" className="btn btn-secondary" onClick={() => setQuizStep(2)}>← Назад</button>
                    <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>Получить расчёт цены</button>
                  </div>
                </>
              )}
            </form>
          )}
        </div>

        {/* Правая карточка: Сборщик комплекта после ДТП */}
        <div style={{ background: 'linear-gradient(135deg, rgba(249, 115, 22, 0.16), rgba(15, 23, 42, 0.95))', border: '1.5px solid rgba(249, 115, 22, 0.45)', borderRadius: 16, padding: 18 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
            <strong style={{ fontSize: 17, color: '#fff' }}>💥 Собрать комплект после ДТП</strong>
            <span style={{ fontSize: 12, background: '#ea580c', color: '#fff', padding: '2px 8px', borderRadius: 999, fontWeight: 700 }}>Скидка на комплект</span>
          </div>
          <p style={{ fontSize: 13, color: '#cbd5e1', margin: '0 0 12px' }}>Отметьте повреждённые детали списком — соберём передок или зад в одном заказе с проверкой зазоров и крепежа.</p>

          {!dtpOpen ? (
            <button type="button" className="btn btn-primary" style={{ width: '100%' }} onClick={() => setDtpOpen(true)}>
              Открыть чек-лист деталей после ДТП ({dtpSelected.length} выбрано)
            </button>
          ) : dtpSent ? (
            <div style={{ background: 'rgba(34, 197, 94, 0.14)', border: '1px solid rgba(34, 197, 94, 0.4)', borderRadius: 12, padding: 14, color: '#4ade80', fontSize: 14, fontWeight: 700 }}>
              ✅ Список деталей после ДТП отправлен! Считаем комплект по 7 складам и скоро перезвоним.
            </div>
          ) : (
            <form onSubmit={handleDtpSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(210px, 1fr))', gap: 6, maxHeight: 150, overflowY: 'auto', padding: 4 }}>
                {ДТП_PARTS.map((item) => (
                  <label key={item} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: '#e2e8f0', cursor: 'pointer' }}>
                    <input type="checkbox" checked={dtpSelected.includes(item)} onChange={() => toggleDtpPart(item)} />
                    <span>{item}</span>
                  </label>
                ))}
              </div>
              <input
                type="text"
                placeholder="Автомобиль или VIN (например: Renault Duster 2018)"
                value={dtpCarVin}
                onChange={(e) => setDtpCarVin(e.target.value)}
                style={{ padding: '8px 12px', borderRadius: 8, border: '1px solid rgba(255,255,255,0.2)', background: '#0b0e14', color: '#fff', fontSize: 13 }}
              />
              <input
                type="tel"
                required
                placeholder="Телефон для расчёта (+7 9__ ___-__-__)"
                value={dtpPhone}
                onChange={(e) => setDtpPhone(e.target.value)}
                style={{ padding: '8px 12px', borderRadius: 8, border: '1px solid rgba(255,255,255,0.2)', background: '#0b0e14', color: '#fff', fontSize: 13 }}
              />
              <button type="submit" className="btn btn-primary">Рассчитать комплект ({dtpSelected.length} поз.)</button>
            </form>
          )}
        </div>
      </div>

      {/* 3. Живые отзывы клиентов из Уфы и Башкортостана */}
      <div style={{ background: 'rgba(20, 24, 32, 0.85)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 16, padding: 18 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>
          <strong style={{ fontSize: 16, color: '#fff' }}>⭐ Отзывы покупателей «КУЗОВ-102» (Уфа и РБ)</strong>
          <span style={{ fontSize: 12, color: '#94a3b8' }}>Проверенные заказы с выдачи на бул. Хадии Давлетшиной, 16</span>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 12 }}>
          {[
            { author: 'Айрат, Уфа', car: 'LADA Vesta (цвет 240 Белое облако)', text: 'Брал передний бампер в заводской цвет. Оттенок совпал один в один, все крепления целые, поставили в сервисе без подгонки.' },
            { author: 'Руслан, Стерлитамак', car: 'Hyundai Solaris', text: 'После мелкого ДТП заказал бампер, фару DEPO и радиатор. Отправили в Стерлитамак в обрешётке на следующий день, всё доехало идеально.' },
            { author: 'Дмитрий, Уфа', car: 'Renault Duster', text: 'Оставил ночью запрос по VIN на сайте — утром уже созвонились, подобрали окрашенный бампер и мелочёвку. Рекомендую!' },
          ].map((r) => (
            <div key={r.author} style={{ background: 'rgba(15, 23, 42, 0.75)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 12, padding: 14 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, fontWeight: 700, color: '#fff', marginBottom: 4 }}>
                <span>{r.author}</span>
                <span style={{ color: '#fbbf24' }}>★★★★★</span>
              </div>
              <div style={{ fontSize: 11, color: '#60a5fa', marginBottom: 6 }}>{r.car}</div>
              <div style={{ fontSize: 13, color: '#cbd5e1', lineHeight: 1.45 }}>{r.text}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
