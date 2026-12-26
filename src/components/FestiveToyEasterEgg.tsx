import { useEffect, useRef, useState } from 'react';

interface Flake {
  id: number;
  left: number;
  size: number;
  dur: number;
  char: string;
}

export function FestiveToyEasterEgg() {
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [pullsCount, setPullsCount] = useState(0);
  const [showHint, setShowHint] = useState(false);
  const [flakes, setFlakes] = useState<Flake[]>([]);
  const [snowmanModal, setSnowmanModal] = useState(false);
  const [copied, setCopied] = useState(false);

  const draggingRef = useRef(false);
  const startPosRef = useRef({ x: 0, y: 0 });
  const offsetRef = useRef({ x: 0, y: 0 });

  const spawnBlizzard = (heavy = false) => {
    const chars = ['❄️', '❅', '❆', '✨'];
    const count = heavy ? 36 : 16;
    const batch: Flake[] = Array.from({ length: count }).map((_, idx) => ({
      id: Date.now() + Math.random() + idx,
      left: Math.random() * 96 + 2,
      size: 12 + Math.round(Math.random() * 11),
      dur: 1.9 + Math.random() * 1.5,
      char: chars[Math.floor(Math.random() * chars.length)],
    }));
    setFlakes((prev) => [...prev.slice(-45), ...batch]);
  };

  const triggerPullAction = () => {
    setPullsCount((prev) => {
      const next = prev + 1;
      if (next >= 4) {
        spawnBlizzard(true);
        setSnowmanModal(true);
        return 0;
      }
      spawnBlizzard(false);
      return next;
    });
  };

  useEffect(() => {
    const onMove = (clientX: number, clientY: number) => {
      if (!draggingRef.current) return;
      const rawX = clientX - startPosRef.current.x;
      const rawY = clientY - startPosRef.current.y;
      const dist = Math.hypot(rawX, rawY);
      const maxDist = 90;
      const scale = dist > maxDist ? maxDist / dist : 1;
      const next = { x: rawX * scale, y: rawY * scale };
      offsetRef.current = next;
      setOffset(next);
    };

    const onUp = () => {
      if (!draggingRef.current) return;
      draggingRef.current = false;
      setIsDragging(false);
      const dist = Math.hypot(offsetRef.current.x, offsetRef.current.y);
      if (dist > 26) {
        triggerPullAction();
      }
      offsetRef.current = { x: 0, y: 0 };
      setOffset({ x: 0, y: 0 });
    };

    const handleMouseMove = (e: MouseEvent) => onMove(e.clientX, e.clientY);
    const handleTouchMove = (e: TouchEvent) => {
      if (e.touches[0]) onMove(e.touches[0].clientX, e.touches[0].clientY);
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

  // Расчёт длины и угла поворота ниточки при оттягивании в любую сторону
  const baseRopeLen = 26;
  const endX = offset.x;
  const endY = baseRopeLen + offset.y;
  const ropeLen = Math.max(12, Math.hypot(endX, endY));
  const ropeAngleDeg = (-Math.atan2(endX, endY) * 180) / Math.PI;
  return (
    <>
      <style>{`
        @keyframes k102SnowFall {
          0% { transform: translateY(-20px) rotate(0deg); opacity: 1; }
          100% { transform: translateY(100vh) rotate(360deg); opacity: 0; }
        }
        @keyframes toyPendulum {
          0%, 100% { transform: rotate(-3.5deg); }
          50% { transform: rotate(3.5deg); }
        }
      `}</style>

      {/* Снежинки */}
      {flakes.map((f) => (
        <div
          key={f.id}
          style={{
            position: 'fixed',
            top: 0,
            left: `${f.left}%`,
            fontSize: f.size,
            color: '#e0f2fe',
            textShadow: '0 0 6px rgba(56, 189, 248, 0.7)',
            pointerEvents: 'none',
            zIndex: 130,
            animation: `k102SnowFall ${f.dur}s linear forwards`,
          }}
        >
          {f.char}
        </div>
      ))}

      {/* Подвешенный глянцевый новогодний шар в правом верхнем углу */}
      <div
        onMouseEnter={() => setShowHint(true)}
        onMouseLeave={() => setShowHint(false)}
        style={{
          position: 'fixed',
          top: 0,
          right: 24,
          zIndex: 110,
          userSelect: 'none',
        }}
      >
        {/* Поворотная нить + шар, тянущиеся в любую сторону */}
        <div
          style={{
            transformOrigin: 'top center',
            transform: `rotate(${ropeAngleDeg}deg)`,
            transition: isDragging ? 'none' : 'transform 0.55s cubic-bezier(0.34, 1.56, 0.64, 1)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            animation: isDragging ? 'none' : 'toyPendulum 3.2s ease-in-out infinite',
          }}
        >
          {/* Нить */}
          <div
            style={{
              width: 2,
              height: ropeLen,
              background: 'linear-gradient(180deg, rgba(251,191,36,0.4), #fbbf24)',
              transition: isDragging ? 'none' : 'height 0.55s cubic-bezier(0.34, 1.56, 0.64, 1)',
            }}
          />

          {/* Золотой колпачок шара */}
          <div
            style={{
              width: 12,
              height: 6,
              background: 'linear-gradient(90deg, #b45309, #fde047, #b45309)',
              borderRadius: '3px 3px 0 0',
              marginBottom: -1,
            }}
          />

          {/* Стеклянный 3D-шар КУЗОВ-102 */}
          <div
            onMouseDown={(e) => {
              e.preventDefault();
              draggingRef.current = true;
              setIsDragging(true);
              startPosRef.current = { x: e.clientX, y: e.clientY };
            }}
            onTouchStart={(e) => {
              if (e.touches[0]) {
                draggingRef.current = true;
                setIsDragging(true);
                startPosRef.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
              }
            }}
            onClick={() => {
              if (Math.hypot(offset.x, offset.y) < 5) triggerPullAction();
            }}
            title="Потяни шарик в любую сторону!"
            style={{
              width: 44,
              height: 44,
              borderRadius: '50%',
              background: 'radial-gradient(circle at 32% 28%, #ff9e66 0%, #ea580c 42%, #9a3412 82%, #431407 100%)',
              boxShadow: 'inset -4px -6px 12px rgba(0,0,0,0.55), inset 3px 3px 8px rgba(255,255,255,0.45), 0 8px 18px rgba(234, 88, 12, 0.45)',
              border: '1px solid rgba(253, 224, 71, 0.55)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#fff',
              cursor: isDragging ? 'grabbing' : 'grab',
              position: 'relative',
            }}
          >
            {/* Глянцевый блик */}
            <div style={{ position: 'absolute', top: 6, left: 9, width: 10, height: 6, borderRadius: '50%', background: 'rgba(255,255,255,0.55)', transform: 'rotate(-28deg)' }} />
            <span style={{ fontSize: 8, fontWeight: 900, letterSpacing: 0.4, textShadow: '0 1px 2px rgba(0,0,0,0.7)' }}>КУЗОВ</span>
            <span style={{ fontSize: 10, fontWeight: 900, color: '#fde047', lineHeight: 1, textShadow: '0 1px 2px rgba(0,0,0,0.8)' }}>102</span>
          </div>
        </div>

        {/* Аккуратная подсказка */}
        {(showHint || pullsCount > 0) && !snowmanModal && (
          <div
            style={{
              position: 'absolute',
              top: 56,
              right: 0,
              background: 'rgba(15, 23, 42, 0.94)',
              color: '#f8fafc',
              padding: '6px 11px',
              borderRadius: 10,
              fontSize: 11,
              fontWeight: 700,
              boxShadow: '0 8px 24px rgba(0,0,0,0.5)',
              whiteSpace: 'nowrap',
              border: '1px solid rgba(249, 115, 22, 0.5)',
            }}
          >
            {pullsCount === 0 && '❄️ Потяни шарик в любую сторону!'}
            {pullsCount === 1 && 'Снег пошёл! Потяни ещё раз...'}
            {pullsCount === 2 && 'Ещё разок! ❄️'}
            {pullsCount === 3 && 'Осторожно, Снеговик сейчас выйдет!'}
          </div>
        )}
      </div>

      {/* Стильное тёмное окно в дизайне сайта с векторным SVG Снеговиком-маляром */}
      {snowmanModal && (
        <div
          onClick={() => setSnowmanModal(false)}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(5, 8, 15, 0.8)',
            backdropFilter: 'blur(4px)',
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
              maxWidth: 400,
              background: 'linear-gradient(180deg, #161b26 0%, #0f131a 100%)',
              color: '#f8fafc',
              borderRadius: 20,
              padding: '22px 20px',
              textAlign: 'center',
              boxShadow: '0 24px 60px rgba(0,0,0,0.75)',
              border: '1.5px solid rgba(249, 115, 22, 0.55)',
              position: 'relative',
            }}
          >
            <div style={{ fontSize: 13, fontWeight: 800, color: '#38bdf8', textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 8 }}>
              Сообщение из малярного цеха КУЗОВ-102
            </div>

            {/* Векторный SVG Снеговик-маляр с краскопультом */}
            <svg width="104" height="104" viewBox="0 0 120 120" style={{ margin: '4px auto 8px', display: 'block' }}>
              {/* Нижний ком */}
              <circle cx="60" cy="88" r="24" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="2" />
              <circle cx="60" cy="82" r="2.5" fill="#1e293b" />
              <circle cx="60" cy="92" r="2.5" fill="#1e293b" />
              {/* Средний ком */}
              <circle cx="60" cy="56" r="18" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="2" />
              {/* Оранжевый шарф КУЗОВ-102 */}
              <rect x="44" y="40" width="32" height="7" rx="3.5" fill="#ff5500" />
              <path d="M68 45 L75 62 L67 64 L63 46 Z" fill="#ea580c" />
              {/* Голова */}
              <circle cx="60" cy="30" r="13" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="2" />
              {/* Нахмуренные брови и глаза */}
              <line x1="52" y1="24" x2="58" y2="27" stroke="#0f172a" strokeWidth="2.2" strokeLinecap="round" />
              <line x1="68" y1="24" x2="62" y2="27" stroke="#0f172a" strokeWidth="2.2" strokeLinecap="round" />
              <circle cx="55" cy="28" r="1.8" fill="#0f172a" />
              <circle cx="65" cy="28" r="1.8" fill="#0f172a" />
              {/* Нос-морковка */}
              <polygon points="60,29 73,32 60,34" fill="#f97316" />
              {/* Шапка-ведёрко с логотипом */}
              <polygon points="48,19 51,6 69,6 72,19" fill="#1e293b" stroke="#ff5500" strokeWidth="1.5" />
              {/* Ветка-рука с краскопультом */}
              <line x1="77" y1="54" x2="96" y2="46" stroke="#78350f" strokeWidth="3" strokeLinecap="round" />
              <rect x="92" y="38" width="14" height="7" rx="2" fill="#38bdf8" />
              <rect x="96" y="31" width="6" height="7" rx="1" fill="#e2e8f0" />
              <line x1="95" y1="45" x2="93" y2="53" stroke="#64748b" strokeWidth="3" strokeLinecap="round" />
            </svg>

            <div style={{ fontSize: 22, fontWeight: 900, color: '#ff5500', marginBottom: 6 }}>
              ХВА-А-АТИТ ТРЯСТИ!..
            </div>
            <p style={{ fontSize: 13.5, color: '#cbd5e1', margin: '0 0 14px', lineHeight: 1.5 }}>
              Я же бампер в «Белое облако» крашу — сейчас весь снег на свежий лак сядет! Держи промокод за настойчивость:
            </p>

            <div
              onClick={() => {
                navigator.clipboard?.writeText('K102NEWYEAR');
                setCopied(true);
              }}
              style={{
                background: 'rgba(255, 85, 0, 0.12)',
                border: '1.5px dashed #ff5500',
                borderRadius: 12,
                padding: '10px 14px',
                cursor: 'pointer',
                marginBottom: 14,
              }}
            >
              <div style={{ fontSize: 18, fontWeight: 900, color: '#fb923c', letterSpacing: 0.5 }}>
                K102NEWYEAR — скидка 300 ₽
              </div>
              <div style={{ fontSize: 11, color: '#94a3b8', marginTop: 3 }}>
                {copied ? '✓ Скопировано! Назовите код менеджеру или впишите в комментарий' : 'Нажмите сюда, чтобы скопировать промокод'}
              </div>
            </div>

            <button type="button" className="btn btn-primary" style={{ width: "100%", padding: "11px 16px", fontSize: 14 }} onClick={() => { setSnowmanModal(false); setCopied(false); }}>Понял, больше не трясу!</button>
          </div>
        </div>
      )}
    </>
  );
}