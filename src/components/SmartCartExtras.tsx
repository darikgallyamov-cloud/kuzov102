import { useState } from 'react';

export interface QuickAddon {
  id: string;
  article: string;
  brand: string;
  name: string;
  price: number;
}

const ADDONS: QuickAddon[] = [
  { id: 'addon-clips', article: '2108-8403110', brand: 'БРТ / Крепёж', name: 'Комплект клипс и пистонов бампера (10 шт.)', price: 250 },
  { id: 'addon-frame', article: 'K102-FRAME', brand: 'КУЗОВ-102', name: 'Рамка номерного знака усиленная (Уфа)', price: 200 },
  { id: 'addon-lamp-h7', article: '12972PR', brand: 'Philips / Bosch', name: 'Лампа галогенная H7 12V 55W в фару', price: 390 },
  { id: 'addon-washer', article: 'K102-ICE30', brand: 'КУЗОВ-102', name: 'Незамерзайка -30°C (5 л, без запаха)', price: 300 },
  { id: 'addon-air', article: '2112-1109080', brand: 'Big Filter / Mann', name: 'Фильтр воздушный двигателя (подбор под авто)', price: 450 },
];

export function SmartCartExtras({
  totalPrice,
  onAddAddon,
}: {
  totalPrice: number;
  onAddAddon: (item: QuickAddon) => void;
}) {
  const [city, setCity] = useState<'ufa' | 'rb' | 'rf'>('ufa');
  const bonusGoal = 5000;
  const leftForBonus = Math.max(0, bonusGoal - totalPrice);
  const progress = Math.min(100, Math.round((totalPrice / bonusGoal) * 100));

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12, margin: '12px 0', padding: '12px', background: 'rgba(15, 23, 42, 0.85)', border: '1px solid rgba(59, 130, 246, 0.35)', borderRadius: 12 }}>
      {/* Прогресс-бар до подарка */}
      <div>
        <div style={{ fontSize: 12, fontWeight: 700, color: leftForBonus === 0 ? '#4ade80' : '#e2e8f0', marginBottom: 6 }}>
          {leftForBonus === 0
            ? '🎁 Подарок разблокирован: незамерзайка -30°C или бесплатная доставка по Уфе на выбор!'
            : `🎁 Добавьте товаров ещё на ${leftForBonus.toLocaleString('ru-RU')} ₽ — получите незамерзайку -30°C или бесплатную доставку по Уфе!`}
        </div>
        <div style={{ width: '100%', height: 7, background: 'rgba(255,255,255,0.1)', borderRadius: 999, overflow: 'hidden' }}>
          <div style={{ width: `${progress}%`, height: '100%', background: leftForBonus === 0 ? '#22c55e' : '#3b82f6', transition: 'width 0.3s' }} />
        </div>
      </div>

      {/* Калькулятор доставки */}
      <div style={{ borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: 10 }}>
        <div style={{ fontSize: 12, fontWeight: 700, color: '#94a3b8', marginBottom: 6 }}>🚚 Расчёт получения заказа:</div>
        <div style={{ display: 'flex', gap: 6, marginBottom: 6 }}>
          {[
            { id: 'ufa', label: 'По Уфе' },
            { id: 'rb', label: 'Башкортостан' },
            { id: 'rf', label: 'По России (ТК)' },
          ].map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setCity(c.id as 'ufa' | 'rb' | 'rf')}
              style={{
                flex: 1,
                padding: '5px 6px',
                fontSize: 11,
                fontWeight: 700,
                borderRadius: 7,
                border: city === c.id ? '1.5px solid #3b82f6' : '1px solid rgba(255,255,255,0.15)',
                background: city === c.id ? '#2563eb' : 'rgba(30, 41, 59, 0.7)',
                color: '#fff',
                cursor: 'pointer',
              }}
            >
              {c.label}
            </button>
          ))}
        </div>
        <div style={{ fontSize: 12, color: '#cbd5e1' }}>
          {city === 'ufa' && (totalPrice >= 5000 ? '✅ Бесплатно сегодня по Уфе (или самовывоз бул. Хадии Давлетшиной, 16)' : '📍 Самовывоз бесплатно · Курьер по Уфе: 350 ₽ (от 5 000 ₽ — бесплатно)')}
          {city === 'rb' && '🚛 Стерлитамак, Салават, Нефтекамск, Октябрьский, Белорецк: от 350 ₽ (1–2 дня), доставка до ТК в Уфе — 0 ₽'}
          {city === 'rf' && '📦 СДЭК, ПЭК, Энергия, КИТ в жёсткой обрешётке: от 550 ₽ (2–5 дней), довоз до терминала в Уфе — 0 ₽'}
        </div>
      </div>

      {/* Допродажи в 1 клик */}
      <div style={{ borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: 10 }}>
        <div style={{ fontSize: 12, fontWeight: 700, color: '#fbbf24', marginBottom: 6 }}>⚡ Не забудьте добавить к заказу:</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          {ADDONS.map((a) => (
            <div key={a.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, background: 'rgba(255,255,255,0.04)', padding: '6px 8px', borderRadius: 8 }}>
              <div style={{ fontSize: 12, color: '#e2e8f0' }}>
                {a.name} — <strong>{a.price} ₽</strong>
              </div>
              <button
                type="button"
                className="btn btn-secondary"
                style={{ padding: '4px 8px', fontSize: 11, whiteSpace: 'nowrap' }}
                onClick={() => onAddAddon(a)}
              >
                + Добавить
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
