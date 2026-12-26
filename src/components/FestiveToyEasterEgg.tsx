import { useEffect, useRef, useState } from 'react';

interface Flake {
  id: number;
  left: number;
  size: number;
  dur: number;
  char: string;
}

export function FestiveToyEasterEgg() {
  const [pullY, setPullY] = useState(0);
  const [pullsCount, setPullsCount] = useState(0);
  const [showHint, setShowHint] = useState(false);
  const [flakes, setFlakes] = useState<Flake[]>([]);
  const [snowmanModal, setSnowmanModal] = useState(false);
  const [copied, setCopied] = useState(false);

  const draggingRef = useRef(false);
  const startYRef = useRef(0);

  const spawnBlizzard = (heavy = false) => {
    const chars = ['❄️', '❅', '❆', '⚙️', '✨'];
    const count = heavy ? 32 : 14;
    const batch: Flake[] = Array.from({ length: count }).map((_, idx) => ({
      id: Date.now() + Math.random() + idx,
      left: Math.random() * 96 + 2,
      size: 13 + Math.round(Math.random() * 12),
      dur: 1.8 + Math.random() * 1.6,
      char: chars[Math.floor(Math.random() * chars.length)],
    }));
    setFlakes((prev) => [...prev.slice(-40), ...batch]);
  };

  const triggerPullAction = () => {
    const next = pullsCount + 1;
    setPullsCount(next);
    if (next >= 4) {
      spawnBlizzard(true);
      setSnowmanModal(true);
      setPullsCount(0);
    } else {
      spawnBlizzard(false);
    }
  };

  useEffect(() => {
    const onMove = (clientY: number) => {
      if (!draggingRef.current) return;
      const dy = Math.max(0, Math.min(75, clientY - startYRef.current));
      setPullY(dy);
    };

    const onUp = () => {
      if (!draggingRef.current) return;
      draggingRef.current = false;
      setPullY((curr) => {
        if (curr > 28) {
          triggerPullAction();
        }
        return 0;
      });
    };

    const handleMouseMove = (e: MouseEvent) => onMove(e.clientY);
    const handleTouchMove = (e: TouchEvent) => {
      if (e.touches[0]) onMove(e.touches[0].clientY);
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', onUp);
    window.addEventListener('touchmove', handleTouchMove, { passive: true });
    window.addEventListener('touchend', onUp);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', onUp);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('touchend', onUp);
    };
  });
  return (
    <>
      <style>{`
        @keyframes k102SnowFall {
          0% { transform: translateY(-20px) rotate(0deg); opacity: 1; }
          100% { transform: translateY(100vh) rotate(360deg); opacity: 0; }
        }
        @keyframes toySwing {
          0%, 100% { transform: rotate(-4deg); }
          50% { transform: rotate(4deg); }
        }
      `}</style>

      {/* Падающие снежинки и шестерёнки */}
      {flakes.map((f) => (
        <div
          key={f.id}
          style={{
            position: 'fixed',
            top: 0,
            left: `${f.left}%`,
            fontSize: f.size,
            pointerEvents: 'none',
            zIndex: 130,
            animation: `k102SnowFall ${f.dur}s linear forwards`,
          }}
        >
          {f.char}
        </div>
      ))}

      {/* Подвешенный новогодний шарик-шестерня в правом верхнем углу */}
      <div
        onMouseEnter={() => setShowHint(true)}
        onMouseLeave={() => setShowHint(false)}
        style={{
          position: 'fixed',
          top: 0,
          right: 18,
          zIndex: 110,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          userSelect: 'none',
        }}
      >
        {/* Ниточка, которая растягивается при оттягивании */}
        <div
          style={{
            width: 2,
            height: 22 + pullY,
            background: 'linear-gradient(180deg, #94a3b8, #fbbf24)',
            transition: draggingRef.current ? 'none' : 'height 0.35s cubic-bezier(0.34, 1.56, 0.64, 1)',
          }}
        />

        {/* Сам шарик КУЗОВ-102 */}
        <div
          onMouseDown={(e) => {
            draggingRef.current = true;
            startYRef.current = e.clientY;
          }}
          onTouchStart={(e) => {
            if (e.touches[0]) {
              draggingRef.current = true;
              startYRef.current = e.touches[0].clientY;
            }
          }}
          onClick={() => {
            if (pullY === 0) triggerPullAction();
          }}
          title="Тяни игрушку вниз! И ещё раз..."
          style={{
            width: 44,
            height: 44,
            borderRadius: '50%',
            background: 'radial-gradient(circle at 30% 30%, #ff7a33, #dc2626 65%, #7f1d1d)',
            border: '2px solid #fde047',
            boxShadow: '0 6px 16px rgba(220, 38, 38, 0.5)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#fff',
            fontWeight: 900,
            fontSize: 9,
            lineHeight: 1.05,
            cursor: 'grab',
            animation: draggingRef.current ? 'none' : 'toySwing 2.6s ease-in-out infinite',
          }}
        >
          <span>К102</span>
          <span style={{ fontSize: 11 }}>🎄</span>
        </div>

        {/* Подсказка как на скриншоте */}
        {(showHint || pullsCount > 0) && !snowmanModal && (
          <div
            style={{
              marginTop: 6,
              background: '#fff',
              color: '#0f172a',
              padding: '6px 10px',
              borderRadius: 10,
              fontSize: 11,
              fontWeight: 800,
              boxShadow: '0 8px 20px rgba(0,0,0,0.35)',
              whiteSpace: 'nowrap',
              textAlign: 'center',
              border: '1.5px solid #38bdf8',
            }}
          >
            {pullsCount === 0 && 'ОТТЯ-Я-ЯНИсь... Тяни игрушку!'}
            {pullsCount === 1 && 'Ого, пошёл снег! И ещё раз...'}
            {pullsCount === 2 && 'Ещё разок потяни! ❄️'}
            {pullsCount === 3 && 'Осторожно, Снеговик злится!'}
          </div>
        )}
      </div>

      {/* Окно "Сообщение от Снеговика-маляра!" на 4-й рывок */}
      {snowmanModal && (
        <div
          onClick={() => setSnowmanModal(false)}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.72)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 16,
            zIndex: 140,
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              width: '100%',
              maxWidth: 390,
              background: '#ffffff',
              color: '#0f172a',
              borderRadius: 18,
              padding: 22,
              textAlign: 'center',
              boxShadow: '0 20px 50px rgba(0,0,0,0.5)',
              border: '3px solid #38bdf8',
            }}
          >
            <div style={{ fontSize: 17, fontWeight: 900, color: '#0369a1', marginBottom: 8 }}>
              Сообщение от Снеговика-маляра!
            </div>
            <div style={{ fontSize: 54, lineHeight: 1.1, margin: '8px 0' }}>⛄🔧🎨</div>
            <div style={{ fontSize: 20, fontWeight: 900, color: '#dc2626', marginBottom: 6 }}>
              ХВА-А-АТИТ!..
            </div>
            <p style={{ fontSize: 14, color: '#334155', margin: '0 0 14px', lineHeight: 1.45 }}>
              Я же бампер в «Белое облако» крашу — сейчас весь снег на свежий лак сядет! Держи промокод за настойчивость:
            </p>
            <div
              onClick={() => {
                navigator.clipboard?.writeText('K102NEWYEAR');
                setCopied(true);
              }}
              style={{
                background: '#f1f5f9',
                border: '2px dashed #ff4d00',
                borderRadius: 10,
                padding: '10px 14px',
                fontSize: 18,
                fontWeight: 900,
                color: '#ff4d00',
                cursor: 'pointer',
                marginBottom: 12,
              }}
            >
              K102NEWYEAR — скидка 300 ₽
              <div style={{ fontSize: 11, color: '#64748b', fontWeight: 600, marginTop: 2 }}>
                {copied ? '✓ Промокод скопирован!' : 'Нажми, чтобы скопировать и назвать менеджеру'}
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                setSnowmanModal(false);
                setCopied(false);
              }}
              style={{
                background: '#0284c7',
                color: '#fff',
                border: 'none',
                borderRadius: 10,
                padding: '10px 24px',
                fontWeight: 800,
                fontSize: 14,
                cursor: 'pointer',
              }}
            >
              Понял, больше не трясу!
            </button>
          </div>
        </div>
      )}
    </>
  );
}
