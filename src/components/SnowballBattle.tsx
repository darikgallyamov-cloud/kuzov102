import { useEffect, useRef, useState } from 'react';

export function SnowballBattle() {
  const [hidden, setHidden] = useState(false);
  const [proj, setProj] = useState<{ id: number; dir: 'ltr' | 'rtl'; superHit: boolean } | null>(null);
  const [leftHits, setLeftHits] = useState(0);
  const [rightHits, setRightHits] = useState(0);
  const [stunned, setStunned] = useState<'left' | 'right' | null>(null);
  const [superEffect, setSuperEffect] = useState<'snowman' | 'santa' | null>(null);
  const busyRef = useRef(false);

  const launchShot = (dir: 'ltr' | 'rtl') => {
    if (busyRef.current || hidden) return;
    busyRef.current = true;

    const isSuper = dir === 'ltr' ? leftHits >= 2 : rightHits >= 2;
    const shotId = Date.now() + Math.random();
    setProj({ id: shotId, dir, superHit: isSuper });

    setTimeout(() => {
      setProj(null);
      if (dir === 'ltr') {
        if (isSuper) {
          setLeftHits(0);
          setStunned('right');
          setSuperEffect('snowman');
          setTimeout(() => { setStunned(null); setSuperEffect(null); }, 2000);
        } else {
          setLeftHits((h) => h + 1);
          setStunned('right');
          setTimeout(() => setStunned(null), 700);
        }
      } else {
        if (isSuper) {
          setRightHits(0);
          setStunned('left');
          setSuperEffect('santa');
          setTimeout(() => { setStunned(null); setSuperEffect(null); }, 2000);
        } else {
          setRightHits((h) => h + 1);
          setStunned('left');
          setTimeout(() => setStunned(null), 700);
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
        launchShot(turn);
        turn = turn === 'ltr' ? 'rtl' : 'ltr';
      }
    }, 2400);
    return () => clearInterval(interval);
  });

  if (hidden) return null;

  return (
    <>
      <style>{`
        @keyframes sbFlyLtr {
          0% { left: 56px; bottom: 22px; transform: scale(0.9); }
          50% { left: 50%; bottom: 64px; transform: scale(1.2); }
          100% { left: calc(100% - 76px); bottom: 20px; transform: scale(1); }
        }
        @keyframes sbFlyRtl {
          0% { left: calc(100% - 76px); bottom: 22px; transform: scale(0.9); }
          50% { left: 50%; bottom: 64px; transform: scale(1.2); }
          100% { left: 56px; bottom: 20px; transform: scale(1); }
        }
        @keyframes charIdle {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-4px); }
        }
        @keyframes charHitSpin {
          0% { transform: rotate(0deg) scale(1); }
          30% { transform: rotate(-28deg) translateY(-10px) scale(0.85); }
          70% { transform: rotate(22deg) translateY(-4px) scale(1.05); }
          100% { transform: rotate(0deg) scale(1); }
        }
        @keyframes charSuperFreeze {
          0%, 100% { transform: scale(1) rotate(0deg); filter: drop-shadow(0 0 12px #38bdf8); }
          25% { transform: scale(1.12) rotate(-8deg); }
          75% { transform: scale(1.12) rotate(8deg); }
        }
      `}</style>

      <div
        style={{
          position: 'fixed',
          left: 0,
          right: 0,
          bottom: 0,
          height: 78,
          pointerEvents: 'none',
          zIndex: 45,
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
            height: 10,
            background: superEffect
              ? 'linear-gradient(90deg, #38bdf8, #ffffff, #f97316, #38bdf8)'
              : 'linear-gradient(180deg, rgba(226,232,240,0.65) 0%, #ffffff 100%)',
            transition: 'background 0.3s',
          }}
        />

        {/* Левый персонаж: Снеговик-механик */}
        <div
          onClick={() => launchShot('ltr')}
          title="Кликни по Снеговику, чтобы бросить снежок! (3 попадания = Супер-удар)"
          style={{
            position: 'absolute',
            left: 16,
            bottom: 6,
            pointerEvents: 'auto',
            cursor: 'pointer',
            userSelect: 'none',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
          }}
        >
          <div style={{ fontSize: 10, fontWeight: 800, color: '#fff', background: 'rgba(15,23,42,0.75)', padding: '1px 5px', borderRadius: 6, marginBottom: 2 }}>
            {stunned === 'left' ? (superEffect === 'santa' ? '🧊 ЗАМОРОЖЕН!' : '💫 ОЙ!') : `⚡ ${leftHits}/3`}
          </div>
          <div
            style={{
              fontSize: 34,
              lineHeight: 1,
              animation:
                stunned === 'left'
                  ? superEffect === 'santa'
                    ? 'charSuperFreeze 0.5s infinite'
                    : 'charHitSpin 0.65s ease'
                  : 'charIdle 1.8s ease-in-out infinite',
            }}
          >
            {stunned === 'left' && superEffect === 'santa' ? '🧊⛄🧊' : '⛄'}
            <span style={{ fontSize: 15, marginLeft: -5 }}>🔧</span>
          </div>
        </div>

        {/* Снаряд (обычный снежок или СУПЕР-УДАР) */}
        {proj && (
          <div
            key={proj.id}
            style={{
              position: 'absolute',
              fontSize: proj.superHit ? 28 : 16,
              lineHeight: 1,
              filter: proj.superHit ? 'drop-shadow(0 0 12px #38bdf8)' : 'drop-shadow(0 0 6px #fff)',
              animation: `${proj.dir === 'ltr' ? 'sbFlyLtr' : 'sbFlyRtl'} ${proj.superHit ? '1.05s' : '0.95s'} cubic-bezier(0.25, 0.8, 0.5, 1) forwards`,
            }}
          >
            {proj.superHit ? (proj.dir === 'ltr' ? '❄️🔧💥' : '☄️🎁❄️') : '⚪'}
          </div>
        )}

        {/* Баннер супер-удара по центру сугроба */}
        {superEffect && (
          <div
            style={{
              position: 'absolute',
              left: '50%',
              bottom: 22,
              transform: 'translateX(-50%)',
              background: superEffect === 'snowman' ? 'linear-gradient(90deg, #2563eb, #38bdf8)' : 'linear-gradient(90deg, #dc2626, #f97316)',
              color: '#fff',
              fontWeight: 900,
              fontSize: 12,
              padding: '4px 12px',
              borderRadius: 999,
              boxShadow: '0 4px 15px rgba(0,0,0,0.4)',
              whiteSpace: 'nowrap',
            }}
          >
            {superEffect === 'snowman' ? '💥 СУПЕР-УДАР СНЕГОВИКА: МЕГА-КОМ!' : '🔥 СУПЕР-ЗАЛП ДЕДА МОРОЗА: ТУРБО-МОРОЗ!'}
          </div>
        )}

        {/* Правый персонаж: Дед Мороз на авто */}
        <div
          onClick={() => launchShot('rtl')}
          title="Кликни по Деду Морозу, чтобы бросить снежок! (3 попадания = Супер-удар)"
          style={{
            position: 'absolute',
            right: 38,
            bottom: 6,
            pointerEvents: 'auto',
            cursor: 'pointer',
            userSelect: 'none',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
          }}
        >
          <div style={{ fontSize: 10, fontWeight: 800, color: '#fff', background: 'rgba(15,23,42,0.75)', padding: '1px 5px', borderRadius: 6, marginBottom: 2 }}>
            {stunned === 'right' ? (superEffect === 'snowman' ? '💥 СБИТ!' : '💫 УХ!') : `⚡ ${rightHits}/3`}
          </div>
          <div
            style={{
              fontSize: 34,
              lineHeight: 1,
              animation:
                stunned === 'right'
                  ? superEffect === 'snowman'
                    ? 'charHitSpin 0.45s infinite'
                    : 'charHitSpin 0.65s ease'
                  : 'charIdle 2.1s ease-in-out infinite',
            }}
          >
            <span style={{ fontSize: 17, marginRight: -4 }}>🚗</span>
            {stunned === 'right' && superEffect === 'snowman' ? '💫🎅💫' : '🎅'}
          </div>
        </div>

        {/* Кнопка скрытия */}
        <button
          type="button"
          onClick={() => setHidden(true)}
          title="Скрыть игру"
          style={{
            position: 'absolute',
            right: 8,
            bottom: 14,
            pointerEvents: 'auto',
            background: 'rgba(15, 23, 42, 0.78)',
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
