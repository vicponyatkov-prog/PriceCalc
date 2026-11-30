import { useEffect } from 'react';
import { Minus, Plus, Trash2, X } from 'lucide-react';
import { masterConfig } from '../config/masterConfig';
import { formatRubles } from '../lib/format';
import { calculateUnitPrice } from '../lib/pricing';
import type { CartItem, OrderFormData, OrderTotals } from '../types/order';
import { OrderForm } from './OrderForm';

interface CartDrawerProps {
  open: boolean;
  items: CartItem[];
  totals: OrderTotals;
  form: OrderFormData;
  copied: boolean;
  onClose: () => void;
  onQuantityChange: (id: string, delta: number) => void;
  onRemove: (id: string) => void;
  onFormChange: (patch: Partial<OrderFormData>) => void;
  onSend: (channel: 'telegram' | 'whatsapp') => void;
  onCopy: () => void;
}

function getTotalLabel(totals: OrderTotals): string {
  if (totals.cleaningTotal === null) {
    return totals.travelFee > 0
      ? `${formatRubles(totals.travelFee)} за выезд + оценка чистки по фото`
      : 'Оценка по фото';
  }
  const amount = `${totals.minimumApplied ? 'от ' : ''}${formatRubles(totals.knownTotal)}`;
  return totals.hasPhotoEstimate ? `${amount} + оценка по фото` : amount;
}

export function CartDrawer({
  open,
  items,
  totals,
  form,
  copied,
  onClose,
  onQuantityChange,
  onRemove,
  onFormChange,
  onSend,
  onCopy,
}: CartDrawerProps) {
  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="drawer-layer" role="presentation" onMouseDown={(event) => {
      if (event.target === event.currentTarget) onClose();
    }}>
      <aside className="cart-drawer" role="dialog" aria-modal="true" aria-labelledby="cart-title">
        <div className="drawer-header">
          <div>
            <p className="eyebrow">Ваш выбор</p>
            <h2 id="cart-title">Заказ <span>({totals.itemCount})</span></h2>
          </div>
          <button className="icon-button" type="button" onClick={onClose} aria-label="Закрыть заказ">
            <X size={21} />
          </button>
        </div>

        {items.length === 0 ? (
          <div className="empty-cart">
            <div className="empty-cart-icon">＋</div>
            <h3>Пока ничего нет</h3>
            <p>Выберите мебель и добавьте её в заказ. Расчёт появится здесь.</p>
            <button className="text-action" type="button" onClick={onClose}>Выбрать мебель</button>
          </div>
        ) : (
          <div className="drawer-scroll-content">
            <div className="cart-items-list">
              {items.map((item) => {
                const linePrice = item.unitBasePrice === null
                  ? null
                  : calculateUnitPrice(item.unitBasePrice, item.heavyDirt, item.secondSide, masterConfig) * item.quantity;
                return (
                  <article className="cart-item" key={item.id}>
                    <div className="cart-item-main">
                      <div>
                        <h3>{item.label}</h3>
                        <p className="cart-item-meta">
                          {item.heavyDirt ? 'Сильные загрязнения' : 'Обычная степень загрязнения'}
                          {item.secondSide ? ' · две стороны' : ''}
                        </p>
                      </div>
                      <strong className="cart-item-price">{linePrice === null ? 'По фото' : formatRubles(linePrice)}</strong>
                    </div>
                    <div className="cart-item-controls">
                      <div className="quantity-control quantity-small">
                        <button type="button" onClick={() => onQuantityChange(item.id, -1)} disabled={item.quantity <= 1} aria-label={`Уменьшить количество: ${item.label}`}>
                          <Minus size={14} />
                        </button>
                        <span>{item.quantity}</span>
                        <button type="button" onClick={() => onQuantityChange(item.id, 1)} disabled={item.quantity >= 20} aria-label={`Увеличить количество: ${item.label}`}>
                          <Plus size={14} />
                        </button>
                      </div>
                      <button className="remove-item-button" type="button" onClick={() => onRemove(item.id)}>
                        <Trash2 size={15} /> Удалить
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>

            <div className="totals-block">
              <div className="total-line">
                <span>Чистка</span>
                <strong>{totals.cleaningTotal === null ? 'Оценка по фото' : `${totals.minimumApplied ? 'от ' : ''}${formatRubles(totals.cleaningTotal)}`}</strong>
              </div>
              {totals.minimumApplied && (
                <p className="minimum-note">Сработал минимальный заказ — {formatRubles(masterConfig.rules.minOrderAmount)}. Выезд рассчитывается отдельно.</p>
              )}
              {totals.travelFee > 0 && (
                <div className="total-line">
                  <span>Выезд за город</span>
                  <strong>{formatRubles(totals.travelFee)}</strong>
                </div>
              )}
              {totals.hasPhotoEstimate && (
                <p className="estimate-note">Нестандартные позиции мастер оценит отдельно по фото.</p>
              )}
              <div className="total-line total-final">
                <span>Предварительный итог</span>
                <strong>{getTotalLabel(totals)}</strong>
              </div>
              <p className="preliminary-note">Мастер подтвердит итоговую стоимость при согласовании заявки. Фото могут понадобиться для нестандартных предметов и сложных загрязнений.</p>
            </div>

            <OrderForm
              value={form}
              onChange={onFormChange}
              onSend={onSend}
              onCopy={onCopy}
              copied={copied}
              outOfTownFee={masterConfig.rules.outOfTownFee}
            />
          </div>
        )}
      </aside>
    </div>
  );
}
