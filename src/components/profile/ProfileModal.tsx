import { useState, type FormEvent } from 'react';
import { supabase } from '../../lib/supabase';
import { calculateLoyaltyDiscount } from '../../lib/loyalty/discounts';

export interface GarageCar {
  id: string;
  title: string;
  year?: string;
  vin?: string;
}

export interface ProfileOrder {
  id: string;
  order_number?: number | null;
  status?: string | null;
  total_amount: number;
  created_at: string;
  vin?: string | null;
}

export interface ClientSession {
  token: string;
  phone_norm: string;
  phone_display: string;
  full_name: string;
  garage: GarageCar[];
}

const ORDER_STATUS_LABELS: Record<string, string> = {
  new: 'Принят в работу',
  confirmed: 'Подтверждён',
  waiting_payment: 'Ожидает оплаты',
  paid: 'Оплачен',
  in_delivery: 'В доставке',
  ready_for_pickup: 'Готов к выдаче',
  completed: 'Выдан (завершён)',
  cancelled: 'Отменён',
  vin_request: 'Подбор по VIN',
};

interface Props {
  isOpen: boolean;
  onClose: () => void;
  session: ClientSession | null;
  orders: ProfileOrder[];
  maxUrl: string;
  onSessionChange: (next: ClientSession | null, nextOrders: ProfileOrder[]) => void;
  onPickCar: (car: GarageCar) => void;
  onSendVin: (car: GarageCar, session: ClientSession) => void;
}

export function ProfileModal({
  isOpen,
  onClose,
  session,
  orders,
  maxUrl,
  onSessionChange,
  onPickCar,
  onSendVin,
}: Props) {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [busy, setBusy] = useState(false);
  const [errMsg, setErrMsg] = useState('');

  const [carTitle, setCarTitle] = useState('');
  const [carYear, setCarYear] = useState('');
  const [carVin, setCarVin] = useState('');
  const [garageBusy, setGarageBusy] = useState(false);

  if (!isOpen) return null;

  async function handleAuth(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setErrMsg('');
    try {
      const rpcName = mode === 'register' ? 'client_register' : 'client_login';
      const params = mode === 'register'
        ? { p_phone: phone, p_password: password, p_name: fullName }
        : { p_phone: phone, p_password: password };

      const { data: authRes, error: authErr } = await supabase.rpc(rpcName, params);
      if (authErr) throw authErr;

      const token = String(authRes.token || '');
      const { data: dash, error: dashErr } = await supabase.rpc('client_get_dashboard', { p_token: token });
      if (dashErr) throw dashErr;

      const nextSession: ClientSession = {
        token,
        phone_norm: String(dash.phone_norm || authRes.phone_norm),
        phone_display: String(dash.phone_display || authRes.phone_display),
        full_name: String(dash.full_name || authRes.full_name),
        garage: Array.isArray(dash.garage) ? dash.garage : [],
      };
      const nextOrders: ProfileOrder[] = Array.isArray(dash.orders) ? dash.orders : [];
      try {
        localStorage.setItem('kuzov102_session', token);
      } catch {}
      onSessionChange(nextSession, nextOrders);
      setPassword('');
    } catch (err) {
      const msg = err && typeof err === 'object' && 'message' in err ? String((err as { message: unknown }).message) : 'Ошибка входа';
      setErrMsg(msg);
    } finally {
      setBusy(false);
    }
  }

  async function saveGarageList(nextGarage: GarageCar[]) {
    if (!session) return;
    setGarageBusy(true);
    try {
      const { error } = await supabase.rpc('client_save_garage', {
        p_token: session.token,
        p_garage: nextGarage,
      });
      if (error) throw error;
      onSessionChange({ ...session, garage: nextGarage }, orders);
    } catch (err) {
      alert('Ошибка сохранения гаража: ' + (err && typeof err === 'object' && 'message' in err ? String((err as { message: unknown }).message) : 'ошибка'));
    } finally {
      setGarageBusy(false);
    }
  }

  async function addCarToGarage(e: FormEvent) {
    e.preventDefault();
    if (!session || !carTitle.trim()) return;
    const newCar: GarageCar = {
      id: String(Date.now()),
      title: carTitle.trim(),
      year: carYear.trim() || undefined,
      vin: carVin.trim().toUpperCase().replace(/[^A-Z0-9]/g, '') || undefined,
    };
    await saveGarageList([newCar, ...session.garage]);
    setCarTitle('');
    setCarYear('');
    setCarVin('');
  }

  function logout() {
    try {
      localStorage.removeItem('kuzov102_session');
    } catch {}
    onSessionChange(null, []);
  }

  const completed = orders.filter((o) => o.status === 'completed');
  const totalSpent = completed.reduce((acc, o) => acc + Number(o.total_amount || 0), 0);
  const loyalty = calculateLoyaltyDiscount(totalSpent, completed.length);

  return (
    <div className="modal-backdrop" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="modal" style={{ maxWidth: 660 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <h2 style={{ margin: 0, fontSize: 20, color: '#fff' }}>
            {session ? 'Личный кабинет · ' + session.full_name : 'Вход в Личный кабинет'}
          </h2>
          <button type="button" className="btn btn-secondary" onClick={onClose}>Закрыть ✕</button>
        </div>

        {!session ? (
          <div className="panel" style={{ background: 'var(--bg)' }}>
            <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
              <button
                type="button"
                className={mode === 'login' ? 'cat-btn active' : 'cat-btn'}
                onClick={() => { setMode('login'); setErrMsg(''); }}
              >
                Вход по паролю
              </button>
              <button
                type="button"
                className={mode === 'register' ? 'cat-btn active' : 'cat-btn'}
                onClick={() => { setMode('register'); setErrMsg(''); }}
              >
                Регистрация (копить скидку)
              </button>
            </div>

            <form onSubmit={handleAuth}>
              {mode === 'register' && (
                <input
                  type="text"
                  className="field"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Ваше имя (например: Алексей) *"
                />
              )}
              <input
                type="tel"
                className="field"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="Телефон (например: +7 917 000-00-00) *"
              />
              <input
                type="password"
                className="field"
                required
                minLength={4}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Пароль (минимум 4 символа) *"
              />
              {errMsg && <div style={{ color: '#f87171', fontSize: 13, marginBottom: 10 }}>{errMsg}</div>}
              <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={busy}>
                {busy ? 'Проверка...' : mode === 'register' ? 'Создать кабинет и привязать заказы' : 'Войти в кабинет'}
              </button>
            </form>

            <div style={{ marginTop: 12, fontSize: 12, color: 'var(--muted)', display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
              <span>Все прошлые заказы по вашему номеру подтянутся автоматически.</span>
              <a href={maxUrl} target="_blank" rel="noreferrer" style={{ color: '#ff8b5c', textDecoration: 'underline' }}>
                Забыли пароль? Сбросить в MAX
              </a>
            </div>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            {/* Шкала накопительной скидки */}
            <div style={{
              background: 'linear-gradient(145deg, #1c1f26 0%, #12141a 100%)',
              border: '1px solid rgba(255, 77, 0, 0.45)',
              borderRadius: 12,
              padding: 16,
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
                <div>
                  <div style={{ fontSize: 12, color: 'var(--muted)' }}>{session.phone_display} · Текущий статус:</div>
                  <div style={{ fontSize: 19, fontWeight: 800, color: '#ff8b5c', marginTop: 2 }}>{loyalty.tierTitle}</div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: 12, color: 'var(--muted)' }}>Ваша скидка:</div>
                  <div style={{ fontSize: 24, fontWeight: 800, color: '#4ade80' }}>{loyalty.currentDiscountPercent}%</div>
                </div>
              </div>
              <div style={{ fontSize: 13, color: '#d1d5db', borderTop: '1px solid var(--border)', paddingTop: 10, marginTop: 10, display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
                <span>Выкуплено на сумму: <strong>{totalSpent.toLocaleString('ru-RU')} ₽</strong></span>
                <span>Завершённых заказов: <strong>{completed.length}</strong> (всего: {orders.length})</span>
              </div>
              {loyalty.nextTier && (
                <div style={{ background: 'var(--bg)', borderRadius: 8, padding: 10, marginTop: 10, fontSize: 13 }}>
                  До скидки <strong>{loyalty.nextTier.percent}%</strong> осталось выкупить на{' '}
                  <strong style={{ color: '#fbbf24' }}>{loyalty.nextTier.amountNeeded.toLocaleString('ru-RU')} ₽</strong>
                </div>
              )}
            </div>

            {/* Гараж клиента */}
            <div className="panel" style={{ background: 'var(--bg)' }}>
              <h3 style={{ margin: '0 0 10px', fontSize: 16, color: '#fff' }}>Мой Гараж</h3>
              {session.garage.length === 0 ? (
                <div style={{ fontSize: 13, color: 'var(--muted)', marginBottom: 12 }}>
                  Добавьте свой автомобиль, чтобы подбирать детали в 1 клик.
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 12 }}>
                  {session.garage.map((car) => (
                    <div key={car.id} className="panel" style={{ padding: 10, display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                      <div>
                        <strong style={{ fontSize: 14 }}>{car.title}{car.year ? ' (' + car.year + ')' : ''}</strong>
                        {car.vin && <div style={{ fontSize: 12, color: 'var(--muted)', fontFamily: 'monospace' }}>VIN: {car.vin}</div>}
                      </div>
                      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                        <button type="button" className="btn btn-primary" style={{ padding: '6px 10px', fontSize: 12 }} onClick={() => onPickCar(car)}>
                          Подобрать детали
                        </button>
                        <button type="button" className="btn btn-secondary" style={{ padding: '6px 10px', fontSize: 12 }} onClick={() => onSendVin(car, session)}>
                          Запрос по VIN
                        </button>
                        <button
                          type="button"
                          className="btn btn-secondary"
                          style={{ padding: '6px 10px', fontSize: 12 }}
                          disabled={garageBusy}
                          onClick={() => saveGarageList(session.garage.filter((c) => c.id !== car.id))}
                        >
                          ✕
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <form onSubmit={addCarToGarage} style={{ display: 'grid', gridTemplateColumns: 'minmax(140px, 1.5fr) minmax(80px, 0.7fr) minmax(140px, 1.3fr) auto', gap: 8 }}>
                <input type="text" className="field" style={{ margin: 0 }} required value={carTitle} onChange={(e) => setCarTitle(e.target.value)} placeholder="Марка и модель (LADA Vesta)" />
                <input type="text" className="field" style={{ margin: 0 }} value={carYear} onChange={(e) => setCarYear(e.target.value)} placeholder="Год" />
                <input type="text" className="field" style={{ margin: 0 }} value={carVin} onChange={(e) => setCarVin(e.target.value)} placeholder="VIN (необяз.)" />
                <button type="submit" className="btn btn-secondary" disabled={garageBusy}>+ Добавить</button>
              </form>
            </div>

            {/* История заказов */}
            <div>
              <h3 style={{ margin: '0 0 10px', fontSize: 16, color: '#fff' }}>История заказов</h3>
              {orders.length === 0 ? (
                <div className="panel" style={{ color: 'var(--muted)', textAlign: 'center' }}>Заказов пока нет.</div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8, maxHeight: 220, overflowY: 'auto' }}>
                  {orders.map((ord) => (
                    <div key={ord.id} className="panel" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: 10 }}>
                      <div>
                        <div style={{ fontWeight: 700, fontSize: 14 }}>Заказ №{ord.order_number || String(ord.id).slice(0, 6)}</div>
                        <div style={{ fontSize: 12, color: 'var(--muted)' }}>
                          {new Date(ord.created_at).toLocaleDateString('ru-RU')} ·{' '}
                          <span style={{ color: ord.status === 'completed' ? '#4ade80' : '#fbbf24' }}>
                            {ORDER_STATUS_LABELS[ord.status || 'new'] || ord.status}
                          </span>
                        </div>
                      </div>
                      <div style={{ fontWeight: 700, fontSize: 15 }}>
                        {Number(ord.total_amount || 0).toLocaleString('ru-RU')} ₽
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <button type="button" className="btn btn-secondary" onClick={logout}>Выйти из аккаунта</button>
          </div>
        )}
      </div>
    </div>
  );
}
