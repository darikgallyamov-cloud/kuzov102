import { useEffect, useRef, useState } from 'react';

type ArcHeight = 'low' | 'mid' | 'high';

export function SnowballBattle() {
  const [hidden, setHidden] = useState(false);
  const [arc, setArc] = useState<ArcHeight>('high');
  const [wallHp, setWallHp] = useState(3);
  const [score, setScore] = useState({ left: 0, right: 0 });
  const [proj, setProj] = useState<{ id: number; dir: 'ltr' | 'rtl'; superHit: boolean; height: ArcHeight; blocked: boolean } | null>(null);
  const [leftHits, setLeftHits] = useState(0);
  const [rightHits, setRightHits] = useState(0);
  const [stunned, setStunned] = useState<'left' | 'right' | null>(null);
  const [superEffect, setSuperEffect] = useState<'snowman' | 'santa' | null>(null);
  const busyRef = useRef(false);

  const launchShot = (dir: 'ltr' | 'rtl', chosenArc?: ArcHeight) => {
    if (busyRef.current || hidden) return;
    busyRef.current = true;

    const useArc = chosenArc || arc;
    const isSuper = dir === 'ltr' ? leftHits >= 2 : rightHits >= 2;
    const isBlocked = wallHp > 0 && useArc === 'low' && !isSuper;
    const shotId = Date.now() + Math.random();

    setProj({ id: shotId, dir, superHit: isSuper, height: useArc, blocked: isBlocked });

    if (isBlocked) {
      setTimeout(() => {
        setProj(null);
        setWallHp((hp) => Math.max(0, hp - 1));
        busyRef.current = false;
      }, 520);
      return;
    }

    setTimeout(() => {
      setProj(null);
      if (isSuper && wallHp > 0) setWallHp(0);

      if (dir === 'ltr') {
        setScore((s) => ({ ...s, left: s.left + (isSuper ? 3 : 1) }));
        if (isSuper) {
          setLeftHits(0);
          setStunned('right');
          setSuperEffect('snowman');
          setTimeout(() => { setStunned(null); setSuperEffect(null); }, 2000);
        } else {
          setLeftHits((h) => h + 1);
          setStunned('right');
          setTimeout(() => setStunned(null), 650);
        }
      } else {
        setScore((s) => ({ ...s, right: s.right + (isSuper ? 3 : 1) }));
        if (isSuper) {
          setRightHits(0);
          setStunned('left');
          setSuperEffect('santa');
          setTimeout(() => { setStunned(null); setSuperEffect(null); }, 2000);
        } else {
          setRightHits((h) => h + 1);
          setStunned('left');
          setTimeout(() => setStunned(null), 650);
        }
      }
      busyRef.current = false;
    }, isSuper ? 1050 : 950);
  };

  useEffect(() => {
    if (hidden) return;
    let turn: 'ltr' | 'rtl' = 'ltr';
    const interval = setInterval(() => {
      if (!busyRef.current) {
        const autoArc: ArcHeight = wallHp > 0 ? 'high' : 'mid';
        launchShot(turn, autoArc);
        turn = turn === 'ltr' ? 'rtl' : 'ltr';
      }
    }, 2600);
    return () => clearInterval(interval);
  });

  if (hidden) return null;

  const animName = proj
    ? proj.blocked
      ? proj.dir === 'ltr'
        ? 'sbWallLtr'
        : 'sbWallRtl'
      : proj.dir === 'ltr'
      ? `sbFlyLtr_${proj.height}`
      : `sbFlyRtl_${proj.height}`
    : '';
  return (
    <>
      <style>{`
        @keyframes sbFlyLtr_low { 0% { left: 26px; bottom: 18px; } 50% { left: 50%; bottom: 26px; } 100% { left: calc(100% - 34px); bottom: 18px; } }
        @keyframes sbFlyLtr_mid { 0% { left: 26px; bottom: 18px; } 50% { left: 50%; bottom: 58px; } 100% { left: calc(100% - 34px); bottom: 18px; } }
        @keyframes sbFlyLtr_high { 0% { left: 26px; bottom: 18px; } 50% { left: 50%; bottom: 92px; } 100% { left: calc(100% - 34px); bottom: 18px; } }

        @keyframes sbFlyRtl_low { 0% { left: calc(100% - 34px); bottom: 18px; } 50% { left: 50%; bottom: 26px; } 100% { left: 26px; bottom: 18px; } }
        @keyframes sbFlyRtl_mid { 0% { left: calc(100% - 34px); bottom: 18px; } 50% { left: 50%; bottom: 58px; } 100% { left: 26px; bottom: 18px; } }
        @keyframes sbFlyRtl_high { 0% { left: calc(100% - 34px); bottom: 18px; } 50% { left: 50%; bottom: 92px; } 100% { left: 26px; bottom: 18px; } }

        @keyframes sbWallLtr { 0% { left: 26px; bottom: 18px; } 100% { left: calc(50% - 18px); bottom: 28px; transform: scale(1.4); opacity: 0; } }
        @keyframes sbWallRtl { 0% { left: calc(100% - 34px); bottom: 18px; } 100% { left: calc(50% + 10px); bottom: 28px; transform: scale(1.4); opacity: 0; } }

        @keyframes charIdle { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-3px); } }
        @keyframes charHitSpin { 0% { transform: rotate(0) scale(1); } 35% { transform: rotate(-25deg) translateY(-8px) scale(0.85); } 70% { transform: rotate(20deg) scale(1.05); } 100% { transform: rotate(0) scale(1); } }
        @keyframes charFreeze { 0%, 100% { transform: scale(1); filter: drop-shadow(0 0 10px #38bdf8); } 50% { transform: scale(1.1) rotate(-6deg); } }

        .sb-wrap { bottom: 0; width: 100%; max-width: 100vw; box-sizing: border-box; }
        .sb-char { font-size: 30px; }
        @media (max-width: 768px) {
          .sb-wrap { bottom: 52px !important; }
          .sb-char { font-size: 24px !important; }
        }
      `}</style>

      <div
        className="sb-wrap"
        style={{
          position: 'fixed',
          left: 0,
          right: 0,
          height: 108,
          pointerEvents: 'none',
          zIndex: 85,
          overflow: 'hidden',
        }}
      >
        {/* Сугроб по всей ширине */}
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            bottom: 0,
            height: 8,
            background: superEffect
              ? 'linear-gradient(90deg, #38bdf8, #ffffff, #f97316, #38bdf8)'
              : 'linear-gradient(180deg, rgba(226,232,240,0.75) 0%, #ffffff 100%)',
          }}
        />

        {/* Панель счёта и высоты броска */}
        <div
          style={{
            position: 'absolute',
            left: '50%',
            bottom: 9,
            transform: 'translateX(-50%)',
            pointerEvents: 'auto',
            display: 'flex',
            alignItems: 'center',
            gap: 4,
            background: 'rgba(15, 23, 42, 0.9)',
            border: '1px solid rgba(255,255,255,0.18)',
            borderRadius: 999,
            padding: '2px 8px',
            fontSize: 10,
            color: '#fff',
            whiteSpace: 'nowrap',
            zIndex: 3,
          }}
        >
          <span style={{ fontWeight: 800, color: '#93c5fd' }}>⛄ {score.left}:{score.right} 🎅</span>
          <span style={{ opacity: 0.35 }}>|</span>
          {([
            { id: 'low', label: 'Низко' },
            { id: 'mid', label: 'Средне' },
            { id: 'high', label: 'Высоко' },
          ] as const).map((h) => (
            <button
              key={h.id}
              type="button"
              onClick={() => setArc(h.id)}
              style={{
                background: arc === h.id ? '#2563eb' : 'transparent',
                color: '#fff',
                border: 'none',
                borderRadius: 999,
                padding: '1px 6px',
                fontSize: 10,
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              {h.label}
            </button>
          ))}
        </div>

        {/* Новогодний домик-крепость по центру */}
        <div
          onClick={() => setWallHp(3)}
          title={wallHp > 0 ? `Новогодний домик (прочность ${wallHp}/3). Низкий бросок ломает стены, высокий перелетает крышу!` : 'Домик разрушен! Нажми, чтобы построить заново'}
          style={{
            position: 'absolute',
            left: '50%',
            bottom: 30,
            transform: 'translateX(-50%)',
            pointerEvents: 'auto',
            cursor: 'pointer',
            userSelect: 'none',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            opacity: wallHp === 0 ? 0.38 : 1,
            transition: 'opacity 0.25s, transform 0.2s',
          }}
        >
          <svg width="58" height="44" viewBox="0 0 64 48" style={{ filter: 'drop-shadow(0 3px 6px rgba(0,0,0,0.45))' }}>
            {/* Труба с дымком */}
            <rect x="42" y="6" width="6" height="12" rx="1" fill="#991b1b" />
            <circle cx="46" cy="3" r="2.2" fill="#e2e8f0" opacity="0.8" />
            {/* Стены деревянного домика */}
            <rect x="14" y="22" width="36" height="22" rx="2" fill={wallHp === 1 ? '#7c2d12' : '#92400e'} stroke="#451a03" strokeWidth="1.5" />
            {/* Заснеженная крыша */}
            <polygon points="8,24 32,6 56,24" fill="#1e3a8a" stroke="#ffffff" strokeWidth="2.5" strokeLinejoin="round" />
            {/* Светящиеся тёплые окошки */}
            <rect x="20" y="27" width="8" height="8" rx="1" fill={wallHp > 0 ? '#fde047' : '#334155'} stroke="#451a03" strokeWidth="1" />
            <rect x="36" y="27" width="8" height="8" rx="1" fill={wallHp > 1 ? '#fde047' : '#334155'} stroke="#451a03" strokeWidth="1" />
            {/* Дверь */}
            <rect x="29" y="33" width="6" height="11" rx="1" fill="#451a03" />
            {/* Сугроб у порога */}
            <ellipse cx="32" cy="45" rx="26" ry="3.5" fill="#f8fafc" />
          </svg>
        </div>

        {/* Левый персонаж: Снеговик */}
        <div
          onClick={() => launchShot('ltr')}
          title="Кликни по Снеговику!"
          style={{
            position: 'absolute',
            left: 6,
            bottom: 6,
            pointerEvents: 'auto',
            cursor: 'pointer',
            userSelect: 'none',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
          }}
        >
          <div style={{ fontSize: 9, fontWeight: 800, color: '#fff', background: 'rgba(15,23,42,0.85)', padding: '1px 4px', borderRadius: 4 }}>
            {stunned === 'left' ? (superEffect === 'santa' ? '🧊' : '💫') : `⚡${leftHits}/3`}
          </div>
          <div
            className="sb-char"
            style={{
              lineHeight: 1,
              animation: stunned === 'left' ? (superEffect === 'santa' ? 'charFreeze 0.5s infinite' : 'charHitSpin 0.6s') : 'charIdle 1.8s infinite',
            }}
          >
            {stunned === 'left' && superEffect === 'santa' ? '🧊⛄' : '⛄'}
          </div>
        </div>

        {/* Снаряд */}
        {proj && (
          <div
            key={proj.id}
            style={{
              position: 'absolute',
              fontSize: proj.superHit ? 22 : 14,
              lineHeight: 1,
              filter: proj.superHit ? 'drop-shadow(0 0 10px #38bdf8)' : 'drop-shadow(0 0 5px #fff)',
              animation: `${animName} ${proj.blocked ? '0.5s' : proj.superHit ? '1.05s' : '0.95s'} ease-in-out forwards`,
            }}
          >
            {proj.superHit ? (proj.dir === 'ltr' ? '❄️🔧💥' : '☄️🎁❄️') : '⚪'}
          </div>
        )}

        {/* Баннер супер-удара */}
        {superEffect && (
          <div
            style={{
              position: 'absolute',
              left: '50%',
              bottom: 76,
              transform: 'translateX(-50%)',
              background: superEffect === 'snowman' ? 'linear-gradient(90deg, #2563eb, #38bdf8)' : 'linear-gradient(90deg, #dc2626, #f97316)',
              color: '#fff',
              fontWeight: 900,
              fontSize: 11,
              padding: '3px 10px',
              borderRadius: 999,
              whiteSpace: 'nowrap',
              zIndex: 4,
            }}
          >
            {superEffect === 'snowman' ? '💥 СУПЕР-КОМ СНЕГОВИКА!' : '🔥 ТУРБО-ЗАЛП ДЕДА МОРОЗА!'}
          </div>
        )}

        {/* Правый персонаж: Дед Мороз (всегда виден на экране телефона без сдвига!) */}
        <div
          onClick={() => launchShot('rtl')}
          title="Кликни по Деду Морозу!"
          style={{
            position: 'absolute',
            right: 8,
            bottom: 6,
            pointerEvents: 'auto',
            cursor: 'pointer',
            userSelect: 'none',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
          }}
        >
          <div style={{ fontSize: 9, fontWeight: 800, color: '#fff', background: 'rgba(15,23,42,0.85)', padding: '1px 4px', borderRadius: 4 }}>
            {stunned === 'right' ? (superEffect === 'snowman' ? '💥' : '💫') : `⚡${rightHits}/3`}
          </div>
          <div
            className="sb-char"
            style={{
              lineHeight: 1,
              animation: stunned === 'right' ? (superEffect === 'snowman' ? 'charHitSpin 0.45s infinite' : 'charHitSpin 0.6s') : 'charIdle 2.1s infinite',
            }}
          >
            {stunned === 'right' && superEffect === 'snowman' ? '💫🎅' : '🎅'}
          </div>
        <button type="button" onClick={() => setHidden(true)} title="Скрыть игру" style={{ position: "absolute", right: 4, top: 4, pointerEvents: "auto", background: "rgba(15, 23, 42, 0.78)", color: "#cbd5e1", border: "1px solid rgba(255,255,255,0.2)", borderRadius: 4, fontSize: 10, padding: "1px 5px", cursor: "pointer" }}>✕</button>
        </div>
      </div>
    </>
  );
}