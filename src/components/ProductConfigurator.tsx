import { Minus, Plus, Sparkles } from 'lucide-react';
import type { CSSProperties } from 'react';
import { masterConfig } from '../config/masterConfig';
import { formatRubles } from '../lib/format';
import { calculateDraftPrice } from '../lib/pricing';
import type { Category, DraftSelection } from '../types/order';

interface ProductConfiguratorProps {
  category: Category;
  draft: DraftSelection;
  onChange: (next: DraftSelection) => void;
  onAdd: () => void;
}

function getOptions(category: Category) {
  if (category === 'other') return [];
  return masterConfig.prices[category];
}

export function ProductConfigurator({ category, draft, onChange, onAdd }: ProductConfiguratorProps) {
  const options = getOptions(category);
  const selectedOption = options.find((option) => option.id === draft.optionId) ?? options[0];
  const price = calculateDraftPrice(selectedOption?.price ?? null, draft, masterConfig);
  const categoryTitle = masterConfig.categories[category].title;

  const update = (patch: Partial<DraftSelection>) => onChange({ ...draft, ...patch });
  const changeQuantity = (delta: number) => {
    update({ quantity: Math.min(20, Math.max(1, draft.quantity + delta)) });
  };

  return (
    <section className="configurator-card" aria-labelledby="configurator-title">
      <div className="configurator-heading">
        <div>
          <p className="eyebrow">Настройка услуги</p>
          <h2 id="configurator-title">{categoryTitle}</h2>
          <p className="section-description">{masterConfig.categories[category].description}</p>
        </div>
        <div className="item-symbol" aria-hidden="true">
          {category === 'sofa' && <span className="symbol-sofa"><i /><i /><i /></span>}
          {category === 'armchair' && <span className="symbol-chair"><i /><i /></span>}
          {category === 'mattress' && <span className="symbol-mattress"><i /><i /></span>}
          {category === 'chair' && <span className="symbol-stool"><i /><i /></span>}
          {category === 'other' && <Sparkles size={28} strokeWidth={1.35} />}
        </div>
      </div>

      {category === 'other' ? (
        <div className="other-field-block">
          <label className="field-label" htmlFor="custom-item-name">Что нужно почистить?</label>
          <input
            id="custom-item-name"
            className="text-input"
            type="text"
            maxLength={80}
            value={draft.customName}
            onChange={(event) => update({ customName: event.target.value })}
            placeholder="Например, ковёр 2 × 3 м"
          />
          <p className="field-hint">Стоимость мастер определит по фотографии. Загружать её на сайт не нужно.</p>
        </div>
      ) : (
        <div className="option-block">
          <p className="field-label">Вариант</p>
          <div className="option-grid">
            {options.map((option) => (
              <button
                className={`option-button ${selectedOption?.id === option.id ? 'is-selected' : ''}`}
                type="button"
                key={option.id}
                aria-pressed={selectedOption?.id === option.id}
                onClick={() => update({ optionId: option.id })}
              >
                <span>{option.label}</span>
                <strong>{formatRubles(option.price)}</strong>
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="settings-block">
        <div className="setting-row">
          <div className="setting-copy">
            <strong>Сильные загрязнения или запахи</strong>
            <span>{category === 'other' ? 'Укажите это для оценки мастером по фото' : `Доплата ${masterConfig.rules.heavyDirtPercent}% к базовой цене; итог подтвердит мастер`}</span>
          </div>
          <button
            className={`switch ${draft.heavyDirt ? 'is-on' : ''}`}
            type="button"
            role="switch"
            aria-checked={draft.heavyDirt}
            aria-label="Сильные загрязнения или запахи"
            onClick={() => update({ heavyDirt: !draft.heavyDirt })}
          >
            <span />
          </button>
        </div>

        {category === 'mattress' && (
          <div className="setting-row setting-row-separated">
            <div className="setting-copy">
              <strong>Чистка с двух сторон</strong>
              <span>Доплата {masterConfig.rules.mattressSecondSidePercent}% к базовой цене</span>
            </div>
            <button
              className={`switch ${draft.secondSide ? 'is-on' : ''}`}
              type="button"
              role="switch"
              aria-checked={draft.secondSide}
              aria-label="Чистка матраса с двух сторон"
              onClick={() => update({ secondSide: !draft.secondSide })}
            >
              <span />
            </button>
          </div>
        )}
      </div>

      <div className="configurator-bottom">
        <div className="quantity-control" aria-label="Количество">
          <button type="button" onClick={() => changeQuantity(-1)} disabled={draft.quantity <= 1} aria-label="Уменьшить количество">
            <Minus size={16} />
          </button>
          <span>{draft.quantity}</span>
          <button type="button" onClick={() => changeQuantity(1)} disabled={draft.quantity >= 20} aria-label="Увеличить количество">
            <Plus size={16} />
          </button>
        </div>
        <div className="draft-price">
          <span>Стоимость позиции</span>
          <strong>{price === null ? 'Оценка по фото' : formatRubles(price)}</strong>
        </div>
      </div>

      <button
        className="mobile-add-button"
        type="button"
        onClick={onAdd}
        disabled={category === 'other' && !draft.customName.trim()}
        style={{ '--button-accent': masterConfig.accentColor } as CSSProperties}
      >
        Добавить в заказ
      </button>
    </section>
  );
}
