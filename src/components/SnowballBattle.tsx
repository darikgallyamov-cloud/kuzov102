import { useEffect, useState } from 'react';

export function SnowballBattle() {
  const [hidden, setHidden] = useState(false);
  const [throwDir, setThrowDir] = useState<'ltr' | 'rtl'>('ltr');
  const [hitSide, setHitSide] = useState<'left' | 'right' | null>(null);

  useEffect(() => {
    if (hidden) return;
    const timer = setInterval(() => {
      setThrowDir((prev) => {
        const next = prev === 'ltr' ? 'rtl' : 'ltr';
        setTimeout(() => {
          setHitSide(next === 'ltr' ? 'right' : 'left');
          setTimeout(() => setHitSide(null), 400);
        }, 1250);
        return next;
      });
    }, 2600);
    return () => clearInterval(timer);
  }, [hidden]);

  if (hidden) return null;

  return (
    <>
      <style>{`
        @keyframes sbFlyLtr {
          0% { left: 74px; bottom: 26px; transform: scale(0.8); opacity: 1; }
          50% { left: 50%; bottom: 68px; transform: scale(1.15); opacity: 1; }
          100% { left: calc(100% - 86px); bottom: 26px; transform: scale(0.9); opacity: 0; }
        }
        @keyframes sbFlyRtl {
          0% { left: calc(100% - 86px); bottom: 26px; transform: scale(0.8); opacity: 1; }
          50% { left: 50%; bottom: 68px; transform: scale(1.15); opacity: 1; }
          100% { left: 74px; bottom: 26px; transform: scale(0.9); opacity: 0; }
        }
        @keyframes charBob {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          50% { transform: translateY(-4px) rotate(3deg); }
        }
      `}</style>
      <div
        aria-hidden="true"
        style={{
          position: 'fixed',
          left: 0,
          right: 0,
          bottom: 0,
          height: 54,
          pointerEvents: 'none',
          zIndex: 40,
          overflow: 'hidden',
        }}
      >
        {/* Полоска сугроба по самому низу */}
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            bottom: 0,
            height: 10,
            background: 'linear-gradient(180deg, rgba(226,232,240,0.55) 0%, rgba(255,255,255,0.85) 100%)',
            borderTopLeftRadius: 12,
            borderTopRightRadius: 12,
          }}
        />

        {/* Левый персонаж: Снеговик-механик */}
        <div
          onClick={() => setThrowDir('ltr')}
          title="Кликни, чтобы бросить снежок!"
          style={{
            position: 'absolute',
            left: 18,
            bottom: 4,
            fontSize: 34,
            lineHeight: 1,
            pointerEvents: 'auto',
            cursor: 'pointer',
            userSelect: 'none',
            animation: 'charBob 1.8s ease-in-out infinite',
            transform: hitSide === 'left' ? 'scale(0.85) rotate(-12deg)' : undefined,
            transition: 'transform 0.2s',
          }}
        >
          ⛄<span style={{ fontSize: 16, marginLeft: -6 }}>🔧</span>
        </div>

        {/* Летящий снежок */}
        <div
          key={throwDir + String(Date.now()).slice(0, 8)}
          style={{
            position: 'absolute',
            width: 14,
            height: 14,
            borderRadius: '50%',
            background: 'radial-gradient(circle at 35% 35%, #ffffff, #cbd5e1)',
            boxShadow: '0 0 8px rgba(255,255,255,0.9)',
            animation: throwDir === 'ltr' ? 'sbFlyLtr 1.35s ease-in-out forwards' : 'sbFlyRtl 1.35s ease-in-out forwards',
          }}
        />

        {/* Правый персонаж: Дед Мороз на авто */}
        <div
          onClick={() => setThrowDir('rtl')}
          title="Кликни, чтобы бросить снежок!"
          style={{
            position: 'absolute',
            right: 42,
            bottom: 4,
            fontSize: 34,
            lineHeight: 1,
            pointerEvents: 'auto',
            cursor: 'pointer',
            userSelect: 'none',
            animation: 'charBob 2.1s ease-in-out infinite',
            transform: hitSide === 'right' ? 'scale(0.85) rotate(12deg)' : undefined,
            transition: 'transform 0.2s',
          }}
        >
          <span style={{ fontSize: 18, marginRight: -4 }}>🚗</span>🎅
        </div>

        {/* Кнопка скрытия для желающих */}
        <button
          type="button"
          onClick={() => setHidden(true)}
          title="Скрыть новогоднюю анимацию"
          style={{
            position: 'absolute',
            right: 8,
            bottom: 14,
            pointerEvents: 'auto',
            background: 'rgba(15, 23, 42, 0.75)',
            color: '#cbd5e1',
            border: '1px solid rgba(255,255,255,0.2)',
            borderRadius: 6,
            fontSize: 11,
            padding: '2px 6px',
            cursor: 'pointer',
          }}
        >
          ✕
        </button>
      </div>
    </>
  );
}
