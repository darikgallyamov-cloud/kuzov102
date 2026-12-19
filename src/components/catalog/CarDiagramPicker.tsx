import { useMemo, useState } from 'react';
import type { Product } from '../../lib/supabase';

interface Hotspot {
  num: number;
  id: string;
  label: string;
  category: string;
  hint?: string;
  x: number;
  y: number;
}

const HOTSPOTS: Hotspot[] = [
  { num: 1, id: 'front-bumper', label: 'Передний бампер', category: 'Бамперы', hint: 'перед', x: 13, y: 67 },
  { num: 2, id: 'headlight', label: 'Фары / ПТФ', category: 'Фары', x: 20, y: 51 },
  { num: 3, id: 'radiator', label: 'Радиатор / Телевизор', category: 'Радиаторы основные', x: 25, y: 61 },
  { num: 4, id: 'hood', label: 'Капот', category: 'Капоты', x: 29, y: 39 },
  { num: 5, id: 'fender', label: 'Крыло', category: 'Крылья', x: 34, y: 52 },
  { num: 6, id: 'windshield', label: 'Лобовое стекло', category: 'Стёкла', x: 43, y: 27 },
  { num: 7, id: 'door', label: 'Двери', category: 'Двери', x: 55, y: 50 },
  { num: 8, id: 'brakes', label: 'Тормозные диски / колодки', category: 'Тормозные диски', x: 28, y: 75 },
  { num: 9, id: 'trunk', label: 'Крышка багажника', category: 'Крышки багажников', x: 78, y: 36 },
  { num: 10, id: 'rear-bumper', label: 'Задний бампер', category: 'Бамперы', hint: 'зад', x: 87, y: 64 },
];

interface Props {
  activeCategory: string;
  carLabel: string;
  modelKeywords: string[];
  products: Product[];
  onSelectCategory: (category: string) => void;
  onPriceArticle: (article: string) => void;
  onAddProduct: (product: Product) => void;
  onRequestVin: (partLabel: string) => void;
}

export function CarDiagramPicker({
  activeCategory,
  carLabel,
  modelKeywords,
  products,
  onSelectCategory,
  onPriceArticle,
  onAddProduct,
  onRequestVin,
}: Props) {
  const [selectedSpotId, setSelectedSpotId] = useState<string>('front-bumper');

  const activeSpot = HOTSPOTS.find((s) => s.id === selectedSpotId) || HOTSPOTS[0];

  const specItems = useMemo(() => {
    const cat = activeSpot.category;
    const hint = activeSpot.hint || '';

    const byCarAndCat = products.filter((p) => {
      if ((p.category || '') !== cat) return false;
      const low = (p.name || '').toLowerCase();
      if (!modelKeywords.some((kw) => low.includes(kw))) return false;
      if (hint && !low.includes(hint)) return false;
      return true;
    });

    if (byCarAndCat.length > 0) return byCarAndCat.slice(0, 10);

    // Если с уточнением перед/зад пусто — берём всю категорию под это авто
    return products
      .filter((p) => {
        if ((p.category || '') !== cat) return false;
        const low = (p.name || '').toLowerCase();
        return modelKeywords.some((kw) => low.includes(kw));
      })
      .slice(0, 10);
  }, [products, modelKeywords, activeSpot]);

  return (
    <div style={{
      background: '#0d0f13',
      border: '1px solid var(--border)',
      borderRadius: 12,
      padding: 14,
      marginBottom: 14,
    }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginBottom: 12 }}>
        <span style={{ fontSize: 13, fontWeight: 700, color: '#fff' }}>
          Схема узлов (Elcats-подбор) · <span style={{ color: '#ff8b5c' }}>{carLabel}</span>
        </span>
        <span style={{ fontSize: 12, color: 'var(--muted)' }}>
          Выбрано: <strong style={{ color: '#4ade80' }}>№{activeSpot.num} {activeSpot.label}</strong>
        </span>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(280px, 1.15fr) minmax(280px, 1fr)', gap: 16, alignItems: 'start' }} className="elcats-grid">
        {/* Левая колонка: чертёж машины с точками */}
        <div>
          <div style={{
            position: 'relative',
            width: '100%',
            aspectRatio: '2.5 / 1',
            backgroundImage: 'radial-gradient(rgba(255,255,255,0.06) 1px, transparent 1px)',
            backgroundSize: '16px 16px',
            borderRadius: 10,
            border: '1px solid #1f2430',
            overflow: 'hidden',
          }}>
            <svg viewBox="0 0 500 200" style={{ width: '100%', height: '100%', display: 'block' }}>
              <path
                d="M45 135 L52 102 L120 92 L185 52 L325 50 L395 86 L445 96 L454 132 L428 138 L412 138 A26 26 0 0 0 360 138 L152 138 A26 26 0 0 0 100 138 Z"
                fill="#151921"
                stroke="#475569"
                strokeWidth="2.5"
              />
              <path d="M192 58 L320 56 L372 88 L148 90 Z" fill="#0d1016" stroke="#334155" strokeWidth="1.5" />
              <line x1="255" y1="57" x2="255" y2="136" stroke="#334155" strokeWidth="1.5" />
              <line x1="340" y1="58" x2="352" y2="136" stroke="#334155" strokeWidth="1.5" />
              <circle cx="126" cy="140" r="24" fill="#0b0c0e" stroke="#64748b" strokeWidth="3" />
              <circle cx="126" cy="140" r="11" fill="#1e293b" stroke="#64748b" strokeWidth="2" />
              <circle cx="386" cy="140" r="24" fill="#0b0c0e" stroke="#64748b" strokeWidth="3" />
              <circle cx="386" cy="140" r="11" fill="#1e293b" stroke="#64748b" strokeWidth="2" />
            </svg>

            {HOTSPOTS.map((spot) => {
              const isSelected = selectedSpotId === spot.id || (activeCategory === spot.category && !spot.hint);
              return (
                <button
                  key={spot.id}
                  type="button"
                  title={spot.num + '. ' + spot.label}
                  onClick={() => {
                    setSelectedSpotId(spot.id);
                    onSelectCategory(spot.category);
                  }}
                  style={{
                    position: 'absolute',
                    left: spot.x + '%',
                    top: spot.y + '%',
                    transform: 'translate(-50%, -50%)',
                    width: 24,
                    height: 24,
                    borderRadius: '999px',
                    border: '2px solid #fff',
                    background: isSelected ? '#22c55e' : '#ff4d00',
                    color: '#fff',
                    fontSize: 11,
                    fontWeight: 800,
                    cursor: 'pointer',
                    boxShadow: isSelected ? '0 0 0 4px rgba(34, 197, 94, 0.35)' : '0 0 0 3px rgba(255, 77, 0, 0.25)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: 0,
                  }}
                >
                  {spot.num}
                </button>
              );
            })}
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 10 }}>
            {HOTSPOTS.map((spot) => (
              <button
                key={spot.id}
                type="button"
                className={selectedSpotId === spot.id ? 'cat-btn active' : 'cat-btn'}
                style={{ padding: '4px 9px', fontSize: 11 }}
                onClick={() => {
                  setSelectedSpotId(spot.id);
                  onSelectCategory(spot.category);
                }}
              >
                {spot.num + '. ' + spot.label}
              </button>
            ))}
          </div>
        </div>

        {/* Правая колонка: таблица артикулов узла с кнопкой веб-проценки */}
        <div style={{ background: '#11141a', border: '1px solid var(--border)', borderRadius: 10, padding: 12 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginBottom: 8 }}>
            <strong style={{ fontSize: 14 }}>Узел №{activeSpot.num}: {activeSpot.label}</strong>
            {specItems.length > 0 && (specItems[0].article || specItems[0].sku) && (
              <button
                type="button"
                className="btn btn-primary"
                style={{ padding: '5px 10px', fontSize: 11 }}
                onClick={() => onPriceArticle(String(specItems[0].article || specItems[0].sku))}
              >
                Проценить на 7 складах
              </button>
            )}
          </div>

          {specItems.length === 0 ? (
            <div style={{ fontSize: 13, color: 'var(--muted)', padding: '12px 0' }}>
              Для <strong>{carLabel}</strong> по узлу «{activeSpot.label}» в локальном прайсе нет готовых артикулов.
              <div style={{ marginTop: 10, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="btn btn-primary"
                  style={{ fontSize: 12, padding: '7px 12px' }}
                  onClick={() => onRequestVin(activeSpot.label)}
                >
                  Узнать точный OEM-артикул у менеджера →
                </button>
              </div>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6, maxHeight: 280, overflowY: 'auto' }}>
              {specItems.map((item) => {
                const art = item.article || item.sku || '';
                return (
                  <div
                    key={item.id}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: 8,
                      padding: '8px 10px',
                      borderRadius: 8,
                      background: 'var(--bg)',
                      border: '1px solid var(--border)',
                    }}
                  >
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontSize: 12, fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {item.name}
                      </div>
                      <div style={{ fontSize: 11, color: 'var(--muted)', fontFamily: 'monospace' }}>
                        {art ? 'Арт: ' + art : ''}{item.brand ? ' · ' + item.brand : ''} · {Number(item.price || 0).toLocaleString('ru-RU')} ₽
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: 6, flexShrink: 0 }}>
                      {art && (
                        <button
                          type="button"
                          className="btn btn-secondary"
                          style={{ padding: '5px 8px', fontSize: 11 }}
                          title="Искать аналоги и цены на 7 складах поставщиков"
                          onClick={() => onPriceArticle(art)}
                        >
                          Склады
                        </button>
                      )}
                      <button
                        type="button"
                        className="btn btn-primary"
                        style={{ padding: '5px 9px', fontSize: 11 }}
                        onClick={() => onAddProduct(item)}
                      >
                        +
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
