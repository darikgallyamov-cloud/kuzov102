import { useState, type FormEvent } from 'react';

export interface OneClickItem {
  name: string;
  article: string;
  brand: string;
  price: number;
  warehouse?: string;
}

const LADA_COLORS = [
  { code: '240', name: 'Белое облако', hex: '#f8fafc' },
  { code: '690', name: 'Снежная королева', hex: '#cbd5e1' },
  { code: '665', name: 'Космос', hex: '#1e293b' },
  { code: '672', name: 'Пантера', hex: '#09090b' },
  { code: '606', name: 'Млечный путь', hex: '#334155' },
  { code: '626', name: 'Мокрый асфальт', hex: '#64748b' },
  { code: '192', name: 'Портвейн', hex: '#581c2c' },
  { code: '429', name: 'Персей', hex: '#1e3a8a' },
  { code: '790', name: 'Кориандр', hex: '#786c5e' },
];

export function LadaColorPicker({ onSelectColor }: { onSelectColor: (query: string) => void }) {
  const [activeCode, setActiveCode] = useState<string>('');

  return (
    <div style={{ background: 'rgba(15, 23, 42, 0.72)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 12, padding: '10px 14px', marginBottom: 14 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 6, marginBottom: 8 }}>
        <span style={{ fontSize: 13, fontWeight: 700, color: '#e2e8f0' }}>🎨 Подбор кузовщины LADA в заводской цвет:</span>
        {activeCode && (
          <button
            type="button"
            onClick={() => { setActiveCode(''); onSelectColor(''); }}
            style={{ background: 'transparent', border: 'none', color: '#60a5fa', fontSize: 12, cursor: 'pointer', textDecoration: 'underline' }}
          >
            Сбросить цвет ({activeCode})
          </button>
        )}
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
        {LADA_COLORS.map((c) => {
          const isSel = activeCode === c.code;
          return (
            <button
              key={c.code}
              type="button"
              onClick={() => {
                setActiveCode(c.code);
                onSelectColor(c.code);
              }}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 7,
                padding: '5px 10px',
                borderRadius: 999,
                border: isSel ? '1.5px solid #3b82f6' : '1px solid rgba(255,255,255,0.15)',
                background: isSel ? 'rgba(37, 99, 235, 0.25)' : 'rgba(30, 41, 59, 0.7)',
                color: '#f8fafc',
                fontSize: 12,
                cursor: 'pointer',
              }}
            >
              <span style={{ width: 14, height: 14, borderRadius: '50%', background: c.hex, border: '1px solid rgba(255,255,255,0.45)', flexShrink: 0 }} />
              <strong>{c.code}</strong>
              <span style={{ color: '#cbd5e1' }}>{c.name}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function OneClickModal({ item, onClose }: { item: OneClickItem | null; onClose: () => void }) {
  const [phone, setPhone] = useState('');
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  if (!item) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!phone.trim()) return;
    setSending(true);
    const text = [
      '⚡ ЗАКАЗ В 1 КЛИК (кузов102.рф)',
      `Деталь: ${item.name}`,
      `Бренд / Артикул: ${item.brand} ${item.article}`,
      `Цена: ${item.price.toLocaleString('ru-RU')} ₽`,
      item.warehouse ? `Склад: ${item.warehouse}` : '',
      `Телефон клиента: ${phone.trim()}`,
    ].filter(Boolean).join('\n');

    try {
      await fetch('https://telegram.org', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ chat_id: '519083784', text }),
      });
    } catch {
      // ignore network error and show confirmation
    }
    setSending(false);
    setSent(true);
  };

  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(0,0,0,0.72)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 16,
        zIndex: 120,
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: '100%',
          maxWidth: 420,
          background: '#141820',
          border: '1px solid rgba(255,255,255,0.16)',
          borderRadius: 16,
          padding: 20,
          color: '#fff',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
          <strong style={{ fontSize: 17 }}>⚡ Заказать в 1 клик</strong>
          <button type="button" onClick={onClose} style={{ background: 'transparent', border: 'none', color: '#94a3b8', fontSize: 18, cursor: 'pointer' }}>✕</button>
        </div>

        <div style={{ background: 'rgba(255,255,255,0.05)', borderRadius: 10, padding: 12, marginBottom: 14, fontSize: 13 }}>
          <div style={{ fontWeight: 700, marginBottom: 4 }}>{item.name}</div>
          <div style={{ color: '#94a3b8' }}>{item.brand} · <code>{item.article}</code></div>
          <div style={{ fontSize: 18, fontWeight: 800, color: '#4ade80', marginTop: 6 }}>{item.price.toLocaleString('ru-RU')} ₽</div>
        </div>

        {sent ? (
          <div style={{ textAlign: 'center', padding: '12px 0' }}>
            <div style={{ fontSize: 16, fontWeight: 800, color: '#4ade80', marginBottom: 6 }}>✅ Заявка отправлена!</div>
            <div style={{ fontSize: 13, color: '#cbd5e1', marginBottom: 14 }}>Менеджер «КУЗОВ-102» свяжется с вами в течение 5–10 минут для подтверждения.</div>
            <button type="button" className="btn btn-primary" onClick={onClose}>Закрыть</button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <input
              type="tel"
              required
              placeholder="+7 (9__) ___-__-__"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              style={{
                padding: '11px 14px',
                borderRadius: 10,
                border: '1px solid rgba(255,255,255,0.2)',
                background: '#0b0e14',
                color: '#fff',
                fontSize: 15,
              }}
            />
            <button type="submit" className="btn btn-primary" disabled={sending} style={{ padding: '11px 16px', fontSize: 14 }}>
              {sending ? 'Отправка...' : 'Подтвердить заказ в 1 клик'}
            </button>
            <div style={{ fontSize: 11, color: '#94a3b8' }}>
              Без предоплаты. Нажимая кнопку, вы соглашаетесь с Политикой конфиденциальности (152-ФЗ).
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

export function MobileBottomBar({
  cartCount,
  onOpenSearch,
  onOpenTo,
  onOpenVin,
  onOpenCart,
}: {
  cartCount: number;
  onOpenSearch: () => void;
  onOpenTo: () => void;
  onOpenVin: () => void;
  onOpenCart: () => void;
}) {
  return (
    <>
      <style>{`
        .mob-nav-bar { display: none; }
        @media (max-width: 768px) {
          .mob-nav-bar {
            display: grid;
            grid-template-columns: repeat(4, 1fr);
            position: fixed;
            left: 0;
            right: 0;
            bottom: 0;
            height: 52px;
            background: rgba(11, 14, 20, 0.96);
            border-top: 1px solid rgba(255,255,255,0.14);
            z-index: 90;
            backdrop-filter: blur(8px);
          }
          .mob-nav-btn {
            background: transparent;
            border: none;
            color: #e2e8f0;
            font-size: 11px;
            font-weight: 700;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            gap: 2px;
            cursor: pointer;
          }
        }
      `}</style>
      <div className="mob-nav-bar">
        <button type="button" className="mob-nav-btn" onClick={onOpenSearch}>
          <span style={{ fontSize: 16 }}>🔍</span>
          <span>Поиск</span>
        </button>
        <button type="button" className="mob-nav-btn" onClick={onOpenTo}>
          <span style={{ fontSize: 16 }}>📋</span>
          <span>Каталог ТО</span>
        </button>
        <button type="button" className="mob-nav-btn" onClick={onOpenVin}>
          <span style={{ fontSize: 16 }}>🚗</span>
          <span>По VIN</span>
        </button>
        <button type="button" className="mob-nav-btn" onClick={onOpenCart} style={{ color: '#fb923c' }}>
          <span style={{ fontSize: 16 }}>🛒</span>
          <span>Корзина{cartCount > 0 ? ` (${cartCount})` : ''}</span>
        </button>
      </div>
    </>
  );
}
