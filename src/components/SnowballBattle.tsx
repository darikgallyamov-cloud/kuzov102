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
        @keyframes sbFlyLtr_low { 0% { left: 34px; bottom: 18px; } 50% { left: 50%; bottom: 26px; } 100% { left: calc(100% - 54px); bottom: 18px; } }
        @keyframes sbFlyLtr_mid { 0% { left: 34px; bottom: 18px; } 50% { left: 50%; bottom: 56px; } 100% { left: calc(100% - 54px); bottom: 18px; } }
        @keyframes sbFlyLtr_high { 0% { left: 34px; bottom: 18px; } 50% { left: 50%; bottom: 86px; } 100% { left: calc(100% - 54px); bottom: 18px; } }

        @keyframes sbFlyRtl_low { 0% { left: calc(100% - 54px); bottom: 18px; } 50% { left: 50%; bottom: 26px; } 100% { left: 34px; bottom: 18px; } }
        @keyframes sbFlyRtl_mid { 0% { left: calc(100% - 54px); bottom: 18px; } 50% { left: 50%; bottom: 56px; } 100% { left: 34px; bottom: 18px; } }
        @keyframes sbFlyRtl_high { 0% { left: calc(100% - 54px); bottom: 18px; } 50% { left: 50%; bottom: 86px; } 100% { left: 34px; bottom: 18px; } }

        @keyframes sbWallLtr { 0% { left: 34px; bottom: 18px; } 100% { left: calc(50% - 14px); bottom: 24px; transform: scale(1.4); opacity: 0; } }
        @keyframes sbWallRtl { 0% { left: calc(100% - 54px); bottom: 18px; } 100% { left: calc(50% + 6px); bottom: 24px; transform: scale(1.4); opacity: 0; } }

        @keyframes charIdle { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-3px); } }
        @keyframes charHitSpin { 0% { transform: rotate(0) scale(1); } 35% { transform: rotate(-25deg) translateY(-8px) scale(0.85); } 70% { transform: rotate(20deg) scale(1.05); } 100% { transform: rotate(0) scale(1); } }
        @keyframes charFreeze { 0%, 100% { transform: scale(1); filter: drop-shadow(0 0 10px #38bdf8); } 50% { transform: scale(1.1) rotate(-6deg); } }

        .sb-wrap { bottom: 0; }
        .sb-char { font-size: 30px; }
        @media (max-width: 768px) {
          .sb-wrap { bottom: 52px !important; }
          .sb-char { font-size: 22px !important; }
        }
      `}</style>

      <div
        className="sb-wrap"
        style={{
          position: 'fixed',
          left: 0,
          right: 0,
          height: 98,
          pointerEvents: 'none',
          zIndex: 85,
          overflow: 'hidden',
        }}
      >
        {/* Сугроб */}
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            bottom: 0,
            height: 8,
            background: superEffect
              ? 'linear-gradient(90deg, #38bdf8, #ffffff, #f97316, #38bdf8)'
              : 'linear-gradient(180deg, rgba(226,232,240,0.7) 0%, #ffffff 100%)',
          }}
        />

        {/* Панель управления высотой броска и счётом по центру */}
        <div
          style={{
            position: 'absolute',
            left: '50%',
            bottom: 10,
            transform: 'translateX(-50%)',
            pointerEvents: 'auto',
            display: 'flex',
            alignItems: 'center',
            gap: 4,
            background: 'rgba(15, 23, 42, 0.85)',
            border: '1px solid rgba(255,255,255,0.16)',
            borderRadius: 999,
            padding: '2px 8px',
            fontSize: 10,
            color: '#fff',
            whiteSpace: 'nowrap',
          }}
        >
          <span style={{ fontWeight: 800, color: '#93c5fd' }}>⛄ {score.left}:{score.right} 🎅</span>
          <span style={{ opacity: 0.4 }}>|</span>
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

        {/* Снежная стенка-крепость между персонажами */}
        <div
          onClick={() => setWallHp(3)}
          title={wallHp > 0 ? `Снежная стенка (прочность ${wallHp}/3). Низкий бросок бьёт в стену, высокий перелетает!` : 'Стенка разрушена! Нажми, чтобы восстановить'}
          style={{
            position: 'absolute',
            left: '50%',
            bottom: 34,
            transform: 'translateX(-50%)',
            pointerEvents: 'auto',
            cursor: 'pointer',
            fontSize: 11,
            fontWeight: 800,
            color: '#e0f2fe',
            background: wallHp > 0 ? 'rgba(56, 189, 248, 0.25)' : 'rgba(255,255,255,0.08)',
            border: wallHp > 0 ? '1.5px solid #38bdf8' : '1px dashed rgba(255,255,255,0.25)',
            borderRadius: 8,
            padding: '2px 8px',
            userSelect: 'none',
          }}
        >
          {wallHp > 0 ? `🧱❄️ Крепость ${'█'.repeat(wallHp)}` : '🔄 Восстановить стенку'}
        </div>

        {/* Левый персонаж: Снеговик */}
        <div
          onClick={() => launchShot('ltr')}
          title="Кликни для броска!"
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
              bottom: 62,
              transform: 'translateX(-50%)',
              background: superEffect === 'snowman' ? 'linear-gradient(90deg, #2563eb, #38bdf8)' : 'linear-gradient(90deg, #dc2626, #f97316)',
              color: '#fff',
              fontWeight: 900,
              fontSize: 11,
              padding: '3px 10px',
              borderRadius: 999,
              whiteSpace: 'nowrap',
            }}
          >
            {superEffect === 'snowman' ? '💥 СУПЕР-КОМ СНЕГОВИКА!' : '🔥 ТУРБО-ЗАЛП ДЕДА МОРОЗА!'}
          </div>
        )}

        {/* Правый персонаж: Дед Мороз (гарантированно виден на мобильных!) */}
        <div
          onClick={() => launchShot('rtl')}
          title="Кликни для броска!"
          style={{
            position: 'absolute',
            right: 24,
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
        </div>

        {/* Кнопка скрытия */}
        <button
          type="button"
          onClick={() => setHidden(true)}
          title="Скрыть игру"
          style={{
            position: 'absolute',
            right: 2,
            bottom: 10,
            pointerEvents: 'auto',
            background: 'rgba(15, 23, 42, 0.85)',
            color: '#cbd5e1',
            border: '1px solid rgba(255,255,255,0.2)',
            borderRadius: 4,
            fontSize: 10,
            padding: '1px 4px',
            cursor: 'pointer',
          }}
        >
          ✕
        </button>
      </div>
    </>
  );
}
