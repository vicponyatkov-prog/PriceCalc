import { useRef, useState, type FormEvent } from 'react';
import { Copy, Send } from 'lucide-react';
import type { OrderFormData } from '../types/order';
import { formatRubles } from '../lib/format';
import { PrivacyPolicyModal } from './PrivacyPolicyModal';

interface OrderFormProps {
  value: OrderFormData;
  onChange: (patch: Partial<OrderFormData>) => void;
  onSend: (channel: 'telegram' | 'whatsapp') => void;
  onCopy: () => void;
  copied: boolean;
  outOfTownFee: number;
}

export function OrderForm({ value, onChange, onSend, onCopy, copied, outOfTownFee }: OrderFormProps) {
  const formRef = useRef<HTMLFormElement>(null);
  const [policyOpen, setPolicyOpen] = useState(false);

  const dateBounds = (() => {
    const today = new Date();
    const toInputDate = (date: Date) => {
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      return `${year}-${month}-${day}`;
    };
    const targetMonth = today.getMonth() + 3;
    const targetYear = today.getFullYear() + Math.floor(targetMonth / 12);
    const normalizedMonth = targetMonth % 12;
    const lastDayOfTargetMonth = new Date(targetYear, normalizedMonth + 1, 0).getDate();
    const maxDate = new Date(targetYear, normalizedMonth, Math.min(today.getDate(), lastDayOfTargetMonth));
    return { min: toInputDate(today), max: toInputDate(maxDate) };
  })();

  const submitTo = (channel: 'telegram' | 'whatsapp') => {
    const form = formRef.current;
    if (!form) return;
    if (!form.reportValidity()) return;
    onSend(channel);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => event.preventDefault();

  const copyValidatedRequest = () => {
    if (!formRef.current?.reportValidity()) return;
    onCopy();
  };

  return (
    <section className="order-form-section" aria-labelledby="order-form-title">
      <div className="form-heading">
        <div>
          <p className="eyebrow">Остался последний шаг</p>
          <h3 id="order-form-title">Куда и когда приехать?</h3>
        </div>
        <span className="form-step-icon"><Send size={18} /></span>
      </div>

      <form ref={formRef} onSubmit={handleSubmit} className="order-form">
        <div className="form-field">
          <label htmlFor="customer-name">Ваше имя</label>
          <input
            id="customer-name"
            className="text-input"
            type="text"
            autoComplete="name"
            maxLength={80}
            required
            value={value.name}
            onChange={(event) => onChange({ name: event.target.value })}
            placeholder="Как к вам обращаться?"
          />
        </div>

        <div className="form-field">
          <label htmlFor="customer-address">Адрес или район</label>
          <input
            id="customer-address"
            className="text-input"
            type="text"
            autoComplete="street-address"
            maxLength={180}
            required
            value={value.address}
            onChange={(event) => onChange({ address: event.target.value })}
            placeholder="Например, Химки, улица Ленина"
          />
        </div>

        <label className="out-of-town-option">
          <input
            type="checkbox"
            checked={value.outOfTown}
            onChange={(event) => onChange({ outOfTown: event.target.checked })}
          />
          <span className="custom-checkbox" aria-hidden="true" />
          <span className="out-of-town-copy">
            <strong>Нужен выезд за город</strong>
            <small>Доплата {formatRubles(outOfTownFee)} — точную сумму подтвердит мастер</small>
          </span>
        </label>

        <div className="form-grid-two">
          <div className="form-field">
            <label htmlFor="desired-date">Желаемая дата <span>необязательно</span></label>
            <input
              id="desired-date"
              className="text-input"
              type="date"
              min={dateBounds.min}
              max={dateBounds.max}
              value={value.date}
              onChange={(event) => onChange({ date: event.target.value })}
            />
          </div>
          <div className="form-field">
            <label htmlFor="desired-time">Время <span>необязательно</span></label>
            <input
              id="desired-time"
              className="text-input"
              type="time"
              value={value.time}
              onChange={(event) => onChange({ time: event.target.value })}
            />
          </div>
        </div>

        <div className="form-field">
          <label htmlFor="customer-comment">Комментарий <span>необязательно</span></label>
          <textarea
            id="customer-comment"
            className="text-input text-area"
            rows={3}
            maxLength={600}
            value={value.comment}
            onChange={(event) => onChange({ comment: event.target.value })}
            placeholder="Например, есть домашние животные или нужен подъём на этаж"
          />
        </div>

        <div className="consent-option">
          <input
            id="personal-data-consent"
            type="checkbox"
            required
            checked={value.consent}
            onChange={(event) => onChange({ consent: event.target.checked })}
          />
          <label className="custom-checkbox" htmlFor="personal-data-consent" aria-hidden="true" />
          <span>Я согласен на обработку данных. <button className="policy-link" type="button" onClick={() => setPolicyOpen(true)}>Политика конфиденциальности</button>.</span>
        </div>

        <div className="messenger-actions">
          <button className="send-button send-telegram" type="button" onClick={() => submitTo('telegram')}>
            <Send size={17} />
            Отправить в Telegram
          </button>
          <button className="send-button send-whatsapp" type="button" onClick={() => submitTo('whatsapp')}>
            <Send size={17} />
            Отправить в WhatsApp
          </button>
          <button className="copy-request-button" type="button" onClick={copyValidatedRequest}>
            <Copy size={16} />
            {copied ? 'Скопировано' : 'Скопировать текст заявки'}
          </button>
        </div>
        <p className="privacy-note">
          Данные останутся в этом браузере до очистки корзины или хранилища сайта. При отправке они передаются выбранному вами мессенджеру. Фотографии на сайт не загружаются.
        </p>
      </form>

      {policyOpen && <PrivacyPolicyModal onClose={() => setPolicyOpen(false)} />}
    </section>
  );
}
