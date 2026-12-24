import { useMemo, useState } from 'react';
import modelsData from '../data/models-200.json';

interface CarEntry {
  make: string;
  model: string;
  to: { oil: string; air: string; cabin: string; pads: string };
  bodyParts: { name: string; article: string; price: number; category: string }[];
}

export function Models200Catalog({ onSearchArticle }: { onSearchArticle: (art: string) => void }) {
  const cars = modelsData as CarEntry[];
  const makes = useMemo(() => Array.from(new Set(cars.map((c) => c.make))), [cars]);

  const [selectedMake, setSelectedMake] = useState<string>(makes[0] || 'LADA (ВАЗ)');
  const modelsForMake = useMemo(() => cars.filter((c) => c.make === selectedMake), [cars, selectedMake]);
  const [selectedModel, setSelectedModel] = useState<string>(modelsForMake[0]?.model || '');

  const currentCar = useMemo(
    () => modelsForMake.find((c) => c.model === selectedModel) || modelsForMake[0],
    [modelsForMake, selectedModel]
  );

  const handleMakeChange = (mk: string) => {
    setSelectedMake(mk);
    const first = cars.find((c) => c.make === mk);
    if (first) setSelectedModel(first.model);
  };

  if (!currentCar) return null;

  const toRows = [
    { label: 'Фильтр масляный', code: currentCar.to.oil },
    { label: 'Фильтр воздушный', code: currentCar.to.air },
    { label: 'Фильтр салонный', code: currentCar.to.cabin },
    { label: 'Колодки тормозные передние', code: currentCar.to.pads },
  ].filter((r) => r.code);

  return (
    <section id="oem-catalog" style={{ maxWidth: 1200, margin: '20px auto', padding: '0 16px' }}>
      <div style={{ background: 'rgba(20, 24, 32, 0.92)', border: '1.5px solid rgba(59, 130, 246, 0.35)', borderRadius: 16, padding: 18 }}>
        <div style={{ marginBottom: 14 }}>
          <h2 style={{ margin: 0, fontSize: 19, color: '#fff' }}>📖 Каталог запчастей по марке и модели без VIN ({cars.length} модификаций)</h2>
          <div style={{ fontSize: 13, color: '#94a3b8', marginTop: 3 }}>
            Выберите автомобиль — покажем заводские артикулы ТО и кузовные детали с мгновенной проценкой по 7 складам
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 10, marginBottom: 16 }}>
          <div>
            <label style={{ display: 'block', fontSize: 12, color: '#94a3b8', marginBottom: 4 }}>1. Марка автомобиля</label>
            <select
              value={selectedMake}
              onChange={(e) => handleMakeChange(e.target.value)}
              style={{ width: '100%', padding: '10px 12px', borderRadius: 10, background: '#0b0e14', color: '#fff', border: '1px solid rgba(255,255,255,0.2)', fontSize: 14 }}
            >
              {makes.map((mk) => (
                <option key={mk} value={mk}>{mk}</option>
              ))}
            </select>
          </div>
          <div>
            <label style={{ display: 'block', fontSize: 12, color: '#94a3b8', marginBottom: 4 }}>2. Модель и поколение</label>
            <select
              value={currentCar.model}
              onChange={(e) => setSelectedModel(e.target.value)}
              style={{ width: '100%', padding: '10px 12px', borderRadius: 10, background: '#0b0e14', color: '#fff', border: '1px solid rgba(255,255,255,0.2)', fontSize: 14 }}
            >
              {modelsForMake.map((m) => (
                <option key={m.model} value={m.model}>{m.model}</option>
              ))}
            </select>
          </div>
        </div>

        {toRows.length > 0 && (
          <div style={{ marginBottom: 16 }}>
            <div style={{ fontSize: 14, fontWeight: 800, color: '#60a5fa', marginBottom: 8 }}>🔧 Оригинальные артикулы расходников ТО для {currentCar.make} {currentCar.model}:</div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 8 }}>
              {toRows.map((row) => (
                <div key={row.label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, background: 'rgba(15, 23, 42, 0.8)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 10, padding: '10px 12px' }}>
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 700, color: '#fff' }}>{row.label}</div>
                    <div style={{ fontSize: 12, color: '#94a3b8' }}>OEM: <code style={{ color: '#fbbf24' }}>{row.code}</code></div>
                  </div>
                  <button
                    type="button"
                    className="btn btn-primary"
                    style={{ padding: '6px 10px', fontSize: 12, whiteSpace: 'nowrap' }}
                    onClick={() => onSearchArticle(row.code)}
                  >
                    Проценить
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {currentCar.bodyParts.length > 0 && (
          <div>
            <div style={{ fontSize: 14, fontWeight: 800, color: '#4ade80', marginBottom: 8 }}>🚗 Кузовные детали и оптика в каталоге для {currentCar.make} {currentCar.model}:</div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 8 }}>
              {currentCar.bodyParts.map((bp: CarEntry["bodyParts"][number], idx: number) => (
                <div key={bp.article + '-' + idx} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, background: 'rgba(15, 23, 42, 0.72)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 10, padding: '10px 12px' }}>
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 600, color: '#e2e8f0' }}>{bp.name}</div>
                    <div style={{ fontSize: 12, color: '#94a3b8' }}>
                      {bp.article && <>Арт: <code>{bp.article}</code> · </>}
                      <strong style={{ color: '#fff' }}>{bp.price.toLocaleString('ru-RU')} ₽</strong>
                    </div>
                  </div>
                  {bp.article && (
                    <button
                      type="button"
                      className="btn btn-secondary"
                      style={{ padding: '6px 10px', fontSize: 12, whiteSpace: 'nowrap' }}
                      onClick={() => onSearchArticle(bp.article)}
                    >
                      Склады
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
