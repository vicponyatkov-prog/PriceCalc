import { Clock3, MapPin, Moon, Sun, Phone } from 'lucide-react';
import { masterConfig } from '../config/masterConfig';
import { digitsOnly } from '../lib/format';

interface FooterProps {
  darkMode: boolean;
  onToggleTheme: () => void;
}

export function Footer({ darkMode, onToggleTheme }: FooterProps) {
  const phone = digitsOnly(masterConfig.phoneDisplay);

  return (
    <footer className="site-footer page-width">
      <div className="footer-main">
        <div className="footer-brand">
          <strong>{masterConfig.brandName}</strong>
          <span>Выездная химчистка мягкой мебели · мастер {masterConfig.masterName}</span>
        </div>
        <div className="footer-details">
          <span><MapPin size={15} /> {masterConfig.city}</span>
          <span><Clock3 size={15} /> {masterConfig.workHours}</span>
          <a href={`tel:${phone}`}><Phone size={15} /> {masterConfig.phoneDisplay}</a>
        </div>
        <button className="theme-toggle" type="button" onClick={onToggleTheme} aria-label={darkMode ? 'Включить светлую тему' : 'Включить тёмную тему'}>
          {darkMode ? <Sun size={17} /> : <Moon size={17} />}
          <span>{darkMode ? 'Светлая тема' : 'Тёмная тема'}</span>
        </button>
      </div>
      <div className="footer-bottom">
        <span>© {new Date().getFullYear()} {masterConfig.brandName}</span>
        <span>Расчёт предварительный. Точную стоимость подтвердит мастер.</span>
      </div>
    </footer>
  );
}
