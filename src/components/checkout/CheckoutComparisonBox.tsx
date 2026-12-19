interface Props {
  isRegistered: boolean;
  currentDiscount: number;
  onSelectMode: (mode: 'guest' | 'login') => void;
}

export function CheckoutComparisonBox({ isRegistered, currentDiscount, onSelectMode }: Props) {
  if (isRegistered) {
    return (
      <div style={{
        background: 'linear-gradient(145deg, #181d19 0%, #121513 100%)',
        border: '1px solid rgba(34, 197, 94, 0.4)',
        borderRadius: 12,
        padding: 14,
        marginBottom: 16,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
          <div>
            <div style={{ fontWeight: 700, color: '#4ade80', fontSize: 14 }}>
              ✓ Вы авторизованы как постоянный клиент
            </div>
            <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 2 }}>
              Ваша накопительная скидка: <strong style={{ color: '#fff' }}>{currentDiscount}%</strong>. Сумма пересчитана автоматически.
            </div>
          </div>
          <span style={{ fontSize: 20 }}>👑</span>
        </div>
      </div>
    );
  }

  return (
    <div style={{
      background: 'linear-gradient(145deg, #1c1f26 0%, #12141a 100%)',
      border: '1px solid var(--border)',
      borderRadius: 12,
      padding: 16,
      marginBottom: 16,
    }}>
      <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 12, color: '#fff' }}>
        Выберите способ оформления:
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 10 }}>
        <div style={{
          background: 'var(--bg)',
          border: '1px solid var(--border)',
          borderRadius: 8,
          padding: 12,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          gap: 10,
        }}>
          <div>
            <div style={{ fontWeight: 700, fontSize: 13, color: '#d1d5db' }}>⚡ Без регистрации</div>
            <ul style={{ margin: '8px 0 0', paddingLeft: 18, fontSize: 11, color: 'var(--muted)', lineHeight: 1.45 }}>
              <li>Моментальный заказ без смс и паролей</li>
              <li>Скидка: <span style={{ color: '#f87171' }}>0%</span> (накопление отключено)</li>
              <li>Статус заказа только через менеджера</li>
            </ul>
          </div>
          <button
            type="button"
            className="btn btn-secondary"
            style={{ width: '100%', fontSize: 12, padding: '6px 10px' }}
            onClick={() => onSelectMode('guest')}
          >
            Оформить как гость
          </button>
        </div>

        <div style={{
          background: 'rgba(255, 77, 0, 0.08)',
          border: '1px solid rgba(255, 77, 0, 0.45)',
          borderRadius: 8,
          padding: 12,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          gap: 10,
        }}>
          <div>
            <div style={{ fontWeight: 700, fontSize: 13, color: '#ff8b5c' }}>👑 Личный кабинет</div>
            <ul style={{ margin: '8px 0 0', paddingLeft: 18, fontSize: 11, color: '#e5e7eb', lineHeight: 1.45 }}>
              <li><strong>Накопительная скидка от 3% до 20%</strong></li>
              <li>Отслеживание статуса заказа онлайн</li>
              <li>Сохранение авто в «Гараж»</li>
            </ul>
          </div>
          <button
            type="button"
            className="btn btn-primary"
            style={{ width: '100%', fontSize: 12, padding: '6px 10px' }}
            onClick={() => onSelectMode('login')}
          >
            Войти / Копить скидку
          </button>
        </div>
      </div>
    </div>
  );
}
