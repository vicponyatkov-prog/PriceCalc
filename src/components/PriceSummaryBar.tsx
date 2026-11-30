import { Plus, ShoppingBag } from 'lucide-react';
import type { CSSProperties } from 'react';
import { masterConfig } from '../config/masterConfig';
import { formatRubles } from '../lib/format';

interface PriceSummaryBarProps {
  price: number | null;
  itemLabel: string;
  canAdd: boolean;
  cartCount: number;
  minimumRemaining: number;
  onAdd: () => void;
  onOpenCart: () => void;
}

export function PriceSummaryBar({ price, itemLabel, canAdd, cartCount, minimumRemaining, onAdd, onOpenCart }: PriceSummaryBarProps) {
  return (
    <div className="sticky-summary-wrap">
      {minimumRemaining > 0 && (
        <div className="minimum-order-hint page-width" role="status">
          До минимального заказа осталось {formatRubles(minimumRemaining)} — добавьте ещё одну позицию
        </div>
      )}
      <div className="sticky-summary page-width">
        <div className="summary-current">
          <span className="summary-caption">Предварительно · {itemLabel}</span>
          <strong>{price === null ? 'Оценка по фото' : formatRubles(price)}</strong>
        </div>
        <div className="summary-actions">
          <button
            className="add-to-order-button"
            type="button"
            onClick={onAdd}
            disabled={!canAdd}
            style={{ '--button-accent': masterConfig.accentColor } as CSSProperties}
          >
            <Plus size={18} />
            <span>Добавить в заказ</span>
          </button>
          <button className="summary-cart-button" type="button" onClick={onOpenCart} aria-label="Посмотреть заказ">
            <ShoppingBag size={18} />
            <span>{cartCount > 0 ? cartCount : 'Заказ'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
