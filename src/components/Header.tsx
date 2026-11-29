import type { MouseEvent } from 'react';
import { MessageCircle, Phone, ShoppingBag } from 'lucide-react';
import { masterConfig } from '../config/masterConfig';
import { digitsOnly } from '../lib/format';

interface HeaderProps {
  itemCount: number;
  onOpenCart: () => void;
}

function scrollToTop(event: MouseEvent<HTMLAnchorElement>) {
  event.preventDefault();
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
  if (window.location.hash) {
    window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}`);
  }
}

export function Header({ itemCount, onOpenCart }: HeaderProps) {
  const phone = digitsOnly(masterConfig.phoneDisplay);

  return (
    <header className="site-header">
      <div className="header-inner page-width">
        <a
          className="brand-lockup"
          href="#top"
          onClick={scrollToTop}
          aria-label={`${masterConfig.brandName}. База: ${masterConfig.homeCity}. Охват: ${masterConfig.coverageArea}. Наверх страницы`}
        >
          <span className="brand-mark" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none">
              <path
                d="M12 3.2c.4.6 6.4 8.1 6.4 12.1a6.4 6.4 0 1 1-12.8 0C5.6 11.3 11.6 3.8 12 3.2Z"
                fill="currentColor"
              />
              <path
                d="M10.2 14.4c.4-1.5 1.5-2.5 2.9-2.8"
                stroke="var(--accent-color)"
                strokeWidth="1.6"
                strokeLinecap="round"
              />
            </svg>
          </span>
          <span className="brand-copy">
            <strong>{masterConfig.brandName}</strong>
            <small className="brand-geo">
              <span className="geo-home">{masterConfig.homeCity}</span>
              <span className="geo-join">и</span>
              <span className="geo-cover">{masterConfig.coverageArea}</span>
            </small>
          </span>
        </a>

        <div className="header-actions">
          <a className="header-contact" href={`tel:${phone}`}>
            <Phone size={16} strokeWidth={2} />
            <span>{masterConfig.phoneDisplay}</span>
          </a>
          <a
            className="header-message"
            href={`https://wa.me/${digitsOnly(masterConfig.whatsappPhone)}`}
            target="_blank"
            rel="noreferrer"
          >
            <MessageCircle size={17} />
            <span>Связаться</span>
          </a>
          <button className="header-cart" type="button" onClick={onOpenCart} aria-label={`Открыть заказ, позиций: ${itemCount}`}>
            <ShoppingBag size={19} />
            {itemCount > 0 && <span className="cart-count">{itemCount > 99 ? '99+' : itemCount}</span>}
          </button>
        </div>
      </div>
    </header>
  );
}
