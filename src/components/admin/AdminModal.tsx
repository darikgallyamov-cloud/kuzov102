import { useEffect, useState, type FormEvent } from 'react';
import { supabase } from '../../lib/supabase';

interface AdminOrder {
  id: string;
  order_number?: number | null;
  customer_name: string;
  customer_phone: string;
  vin?: string | null;
  items: unknown;
  total_amount: number;
  status?: string | null;
  created_at: string;
}

interface AdminReview {
  id: string;
  author_name: string;
  rating: number;
  comment: string;
  is_approved: boolean;
  created_at: string;
}

const STATUS_OPTIONS: { value: string; label: string }[] = [
  { value: 'new', label: 'Новый' },
  { value: 'confirmed', label: 'Подтверждён' },
  { value: 'waiting_payment', label: 'Ждёт оплаты' },
  { value: 'paid', label: 'Оплачен' },
  { value: 'in_delivery', label: 'В доставке' },
  { value: 'ready_for_pickup', label: 'Готов к выдаче' },
  { value: 'completed', label: 'Выдан (засчитать скидку)' },
  { value: 'vin_request', label: 'VIN-заявка' },
  { value: 'cancelled', label: 'Отменён' },
];

function summarizeItems(raw: unknown): string {
  if (!Array.isArray(raw)) return '';
  return raw
    .map((entry) => {
      if (!entry || typeof entry !== 'object') return '';
      const r = entry as Record<string, unknown>;
      if (r.type === 'vin_request') {
        return 'VIN (' + String(r.messenger || 'MAX') + '): ' + String(r.details || '');
      }
      return String(r.name || 'Деталь') + ' × ' + String(r.quantity || 1) + ' (' + String(r.price || 0) + ' ₽)';
    })
    .filter(Boolean)
    .join(' | ');
}

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

export function AdminModal({ isOpen, onClose }: Props) {
  const [secret, setSecret] = useState(() => {
    try {
      return sessionStorage.getItem('kuzov102_admin_key') || '';
    } catch {
      return '';
    }
  });
  const [authed, setAuthed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [tab, setTab] = useState<'orders' | 'reviews' | 'clients'>('orders');
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [reviews, setReviews] = useState<AdminReview[]>([]);

  const [resetPhone, setResetPhone] = useState('');
  const [resetPass, setResetPass] = useState('');
  const [resetMsg, setResetMsg] = useState('');

  async function loadAll(keyToUse: string) {
    const clean = keyToUse.trim();
    if (!clean) return;
    setBusy(true);
    setError('');
    try {
      const [ordRes, revRes] = await Promise.all([
        supabase.rpc('admin_list_orders', { p_secret: clean }),
        supabase.rpc('admin_list_reviews', { p_secret: clean }),
      ]);
      if (ordRes.error) throw ordRes.error;
      if (revRes.error) throw revRes.error;
      setOrders((ordRes.data as AdminOrder[]) || []);
      setReviews((revRes.data as AdminReview[]) || []);
      setAuthed(true);
      try {
        sessionStorage.setItem('kuzov102_admin_key', clean);
      } catch {}
    } catch (err) {
      setAuthed(false);
      setError(err && typeof err === 'object' && 'message' in err ? String((err as { message: unknown }).message) : 'Неверный пароль');
    } finally {
      setBusy(false);
    }
  }

  useEffect(() => {
    if (isOpen && secret && !authed) {
      loadAll(secret);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  async function updateStatus(orderId: string, nextStatus: string) {
    try {
      const { error: err } = await supabase.rpc('admin_update_order_status', {
        p_secret: secret.trim(),
        p_order_id: orderId,
        p_status: nextStatus,
      });
      if (err) throw err;
      setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, status: nextStatus } : o)));
    } catch (err) {
      alert('Ошибка: ' + (err && typeof err === 'object' && 'message' in err ? String((err as { message: unknown }).message) : 'сбой'));
    }
  }

  async function toggleReview(reviewId: string, approved: boolean) {
    try {
      const { error: err } = await supabase.rpc('admin_set_review_approved', {
        p_secret: secret.trim(),
        p_review_id: reviewId,
        p_approved: approved,
      });
      if (err) throw err;
      setReviews((prev) => prev.map((r) => (r.id === reviewId ? { ...r, is_approved: approved } : r)));
    } catch (err) {
      alert('Ошибка: ' + (err && typeof err === 'object' && 'message' in err ? String((err as { message: unknown }).message) : 'сбой'));
    }
  }

  async function resetClientPassword(e: FormEvent) {
    e.preventDefault();
    setResetMsg('');
    try {
      const { data, error: err } = await supabase.rpc('admin_reset_client_password', {
        p_secret: secret.trim(),
        p_phone: resetPhone,
        p_new_password: resetPass,
      });
      if (err) throw err;
      setResetMsg(data ? 'Пароль обновлён! Сообщите его клиенту.' : 'Аккаунт с таким номером не найден.');
      if (data) {
        setResetPhone('');
        setResetPass('');
      }
    } catch (err) {
      setResetMsg('Ошибка: ' + (err && typeof err === 'object' && 'message' in err ? String((err as { message: unknown }).message) : 'сбой'));
    }
  }

  return (
    <div className="modal-backdrop" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="modal" style={{ maxWidth: 880 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <h2 style={{ margin: 0, fontSize: 20, color: '#fff' }}>Панель менеджера (Кузов-102)</h2>
          <button type="button" className="btn btn-secondary" onClick={onClose}>Закрыть ✕</button>
        </div>

        {!authed ? (
          <form
            className="panel"
            style={{ background: 'var(--bg)', maxWidth: 400, margin: '0 auto' }}
            onSubmit={(e) => { e.preventDefault(); loadAll(secret); }}
          >
            <div style={{ fontSize: 14, marginBottom: 10 }}>Введите пароль администратора:</div>
            <input type="password" className="field" required value={secret} onChange={(e) => setSecret(e.target.value)} placeholder="Пароль" />
            {error && <div style={{ color: '#f87171', fontSize: 13, marginBottom: 10 }}>{error}</div>}
            <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={busy}>
              {busy ? 'Вход...' : 'Войти в админку'}
            </button>
          </form>
        ) : (
          <div>
            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 10, marginBottom: 14 }}>
              <div style={{ display: 'flex', gap: 8 }}>
                <button type="button" className={tab === 'orders' ? 'cat-btn active' : 'cat-btn'} onClick={() => setTab('orders')}>
                  Заказы ({orders.length})
                </button>
                <button type="button" className={tab === 'reviews' ? 'cat-btn active' : 'cat-btn'} onClick={() => setTab('reviews')}>
                  Отзывы ({reviews.length})
                </button>
                <button type="button" className={tab === 'clients' ? 'cat-btn active' : 'cat-btn'} onClick={() => setTab('clients')}>
                  Сброс пароля клиента
                </button>
              </div>
              <button type="button" className="btn btn-secondary" style={{ padding: '6px 12px', fontSize: 12 }} onClick={() => loadAll(secret)} disabled={busy}>
                {busy ? 'Обновление...' : 'Обновить'}
              </button>
            </div>

            {tab === 'orders' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10, maxHeight: '60vh', overflowY: 'auto' }}>
                {orders.map((o) => (
                  <div key={o.id} className="panel" style={{ background: 'var(--bg)', padding: 12 }}>
                    <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                      <div>
                        <strong>Заказ №{o.order_number || String(o.id).slice(0, 6)}</strong> ·{' '}
                        <span>{o.customer_name}</span> ·{' '}
                        <a href={'tel:' + o.customer_phone} style={{ color: '#ff8b5c', textDecoration: 'underline' }}>{o.customer_phone}</a>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <strong>{Number(o.total_amount || 0).toLocaleString('ru-RU')} ₽</strong>
                        <select
                          className="select-sm"
                          value={o.status || 'new'}
                          onChange={(e) => updateStatus(o.id, e.target.value)}
                        >
                          {STATUS_OPTIONS.map((opt) => (
                            <option key={opt.value} value={opt.value}>{opt.label}</option>
                          ))}
                        </select>
                      </div>
                    </div>
                    <div style={{ fontSize: 12, color: 'var(--muted)' }}>
                      {new Date(o.created_at).toLocaleString('ru-RU')}
                      {o.vin ? ' · Авто/VIN: ' + o.vin : ''}
                    </div>
                    <div style={{ fontSize: 13, color: '#e5e7eb', marginTop: 6 }}>{summarizeItems(o.items)}</div>
                  </div>
                ))}
              </div>
            )}

            {tab === 'reviews' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10, maxHeight: '60vh', overflowY: 'auto' }}>
                {reviews.map((r) => (
                  <div key={r.id} className="panel" style={{ background: 'var(--bg)', padding: 12, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
                    <div>
                      <strong>{r.author_name}</strong> · {'★'.repeat(r.rating)}
                      <div style={{ fontSize: 13, color: '#d1d5db', marginTop: 4 }}>{r.comment}</div>
                    </div>
                    <button
                      type="button"
                      className={r.is_approved ? 'btn btn-secondary' : 'btn btn-primary'}
                      onClick={() => toggleReview(r.id, !r.is_approved)}
                    >
                      {r.is_approved ? 'Скрыть' : 'Опубликовать'}
                    </button>
                  </div>
                ))}
              </div>
            )}

            {tab === 'clients' && (
              <form className="panel" style={{ background: 'var(--bg)', maxWidth: 420 }} onSubmit={resetClientPassword}>
                <div style={{ fontSize: 14, marginBottom: 10 }}>Сбросить забытый пароль покупателя:</div>
                <input type="tel" className="field" required value={resetPhone} onChange={(e) => setResetPhone(e.target.value)} placeholder="Телефон клиента *" />
                <input type="text" className="field" required minLength={4} value={resetPass} onChange={(e) => setResetPass(e.target.value)} placeholder="Новый временный пароль *" />
                <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>Обновить пароль</button>
                {resetMsg && <div style={{ marginTop: 10, fontSize: 13, color: '#86efac' }}>{resetMsg}</div>}
              </form>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
