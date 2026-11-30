import { useEffect, useMemo, useState, type CSSProperties } from 'react';
import { ArrowUp, Check, MessageCircle, X } from 'lucide-react';
import { CartDrawer } from './components/CartDrawer';
import { CategoryTabs } from './components/CategoryTabs';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { PriceSummaryBar } from './components/PriceSummaryBar';
import { ProductConfigurator } from './components/ProductConfigurator';
import { masterConfig } from './config/masterConfig';
import { useLocalStorage } from './hooks/useLocalStorage';
import { getMessengerUrl, buildOrderMessage } from './lib/orderMessage';
import { calculateDraftPrice, calculateOrder, makeCartItemKey } from './lib/pricing';
import type { CartItem, Category, DraftSelection, OrderFormData } from './types/order';

const initialDrafts: Record<Category, DraftSelection> = {
  sofa: { optionId: masterConfig.prices.sofa[0]?.id ?? '', heavyDirt: false, secondSide: false, quantity: 1, customName: '' },
  armchair: { optionId: masterConfig.prices.armchair[0]?.id ?? '', heavyDirt: false, secondSide: false, quantity: 1, customName: '' },
  mattress: { optionId: masterConfig.prices.mattress[0]?.id ?? '', heavyDirt: false, secondSide: false, quantity: 1, customName: '' },
  chair: { optionId: masterConfig.prices.chair[0]?.id ?? '', heavyDirt: false, secondSide: false, quantity: 1, customName: '' },
  other: { optionId: '', heavyDirt: false, secondSide: false, quantity: 1, customName: '' },
};

const initialForm: OrderFormData = {
  name: '',
  address: '',
  outOfTown: false,
  date: '',
  time: '',
  comment: '',
  consent: false,
};

function getCategoryLabel(category: Category): string {
  return masterConfig.categories[category].label;
}

export default function App() {
  const [activeCategory, setActiveCategory] = useState<Category>('sofa');
  const [drafts, setDrafts] = useLocalStorage<Record<Category, DraftSelection>>('pricecalc:v1:drafts', initialDrafts);
  const [cart, setCart] = useLocalStorage<CartItem[]>('pricecalc:v1:cart', []);
  const [form, setForm] = useLocalStorage<OrderFormData>('pricecalc:v1:form', initialForm);
  const [darkMode, setDarkMode] = useLocalStorage<boolean>('pricecalc:v1:dark-mode', false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [showBackToTop, setShowBackToTop] = useState(false);

  const activeDraft = drafts[activeCategory] ?? initialDrafts[activeCategory];
  const options = activeCategory === 'other' ? [] : masterConfig.prices[activeCategory];
  const activeOption = options.find((option) => option.id === activeDraft.optionId) ?? options[0];
  const activePrice = calculateDraftPrice(activeOption?.price ?? null, activeDraft, masterConfig);
  const activeLabel = activeCategory === 'other'
    ? (activeDraft.customName.trim() || getCategoryLabel(activeCategory))
    : `${getCategoryLabel(activeCategory)} · ${activeOption?.label ?? ''}`;

  const totals = useMemo(
    () => calculateOrder(cart, form.outOfTown, masterConfig),
    [cart, form.outOfTown],
  );
  const cartItemCount = totals.itemCount;

  useEffect(() => {
    document.title = `${masterConfig.brandName} — расчёт химчистки`;
    document.documentElement.classList.toggle('dark', darkMode);
    document.documentElement.style.colorScheme = darkMode ? 'dark' : 'light';
  }, [darkMode]);

  useEffect(() => {
    const updateScroll = () => setShowBackToTop(window.scrollY > 300);
    updateScroll();
    window.addEventListener('scroll', updateScroll, { passive: true });
    return () => window.removeEventListener('scroll', updateScroll);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 2600);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const updateDraft = (next: DraftSelection) => {
    setDrafts((previous) => ({ ...previous, [activeCategory]: next }));
  };

  const addCurrentItem = () => {
    if (activeCategory === 'other' && !activeDraft.customName.trim()) {
      setToast('Укажите название предмета');
      return;
    }

    const itemOption = activeOption;
    const customName = activeCategory === 'other' ? activeDraft.customName.trim() : '';
    const itemLabel = activeCategory === 'other'
      ? customName
      : `${getCategoryLabel(activeCategory)} — ${itemOption?.label ?? ''}`;
    const itemWithoutId: Omit<CartItem, 'id' | 'quantity'> = {
      category: activeCategory,
      optionId: itemOption?.id ?? null,
      label: itemLabel,
      unitBasePrice: itemOption?.price ?? null,
      heavyDirt: activeDraft.heavyDirt,
      secondSide: activeCategory === 'mattress' && activeDraft.secondSide,
      customName,
    };
    const key = makeCartItemKey(itemWithoutId);

    setCart((previous) => {
      const existing = previous.find((item) => item.id === key);
      if (existing) {
        return previous.map((item) => item.id === key
          ? { ...item, quantity: Math.min(99, item.quantity + activeDraft.quantity) }
          : item);
      }
      return [...previous, { ...itemWithoutId, id: key, quantity: activeDraft.quantity }];
    });

    setDrafts((previous) => ({
      ...previous,
      [activeCategory]: { ...previous[activeCategory], quantity: 1 },
    }));
    setToast('Добавлено в заказ');
  };

  const changeCartQuantity = (id: string, delta: number) => {
    setCart((previous) => previous
      .map((item) => item.id === id ? { ...item, quantity: Math.max(1, Math.min(99, item.quantity + delta)) } : item));
  };

  const removeCartItem = (id: string) => {
    setCart((previous) => previous.filter((item) => item.id !== id));
  };

  const updateForm = (patch: Partial<OrderFormData>) => {
    setForm((previous) => ({ ...previous, ...patch }));
  };

  const createMessage = () => buildOrderMessage(cart, form, totals, masterConfig);

  const copyMessage = async () => {
    if (cart.length === 0) {
      setToast('Сначала добавьте мебель в заказ');
      return;
    }
    const message = createMessage();
    try {
      await navigator.clipboard.writeText(message);
    } catch {
      const textArea = document.createElement('textarea');
      textArea.value = message;
      textArea.setAttribute('readonly', '');
      textArea.style.position = 'fixed';
      textArea.style.opacity = '0';
      document.body.appendChild(textArea);
      textArea.select();
      const copiedSuccessfully = document.execCommand('copy');
      document.body.removeChild(textArea);
      if (!copiedSuccessfully) {
        setToast('Не удалось скопировать. Выделите и скопируйте текст вручную.');
        return;
      }
    }
    setCopied(true);
    setToast('Текст заявки скопирован');
    window.setTimeout(() => setCopied(false), 3000);
  };

  const sendMessage = (channel: 'telegram' | 'whatsapp') => {
    if (cart.length === 0) {
      setToast('Сначала добавьте мебель в заказ');
      return;
    }
    if (!form.name.trim() || !form.address.trim() || !form.consent) {
      setToast('Заполните имя, адрес и подтвердите согласие');
      return;
    }
    const url = getMessengerUrl(channel, createMessage(), masterConfig);
    const newWindow = window.open(url, '_blank');
    if (!newWindow) {
      setToast('Браузер заблокировал переход. Скопируйте текст заявки.');
      return;
    }
    newWindow.opener = null;
    setToast(`Открываем ${channel === 'telegram' ? 'Telegram' : 'WhatsApp'}`);
  };

  const themeToggle = () => setDarkMode((previous) => !previous);
  const rootStyle = { '--accent-color': masterConfig.accentColor } as CSSProperties;

  return (
    <div className="app-shell" style={rootStyle} id="top">
      <Header itemCount={cartItemCount} onOpenCart={() => setDrawerOpen(true)} />

      <main className="page-width main-content">
        <section className="intro-section">
          <div>
            <p className="intro-location">Выездная химчистка · {masterConfig.city}</p>
            <h1>Вернём мебели<br className="desktop-break" /> свежий вид</h1>
            <p className="intro-description">Выберите предметы, настройте параметры и узнайте предварительную стоимость. Фото отправите мастеру в мессенджере.</p>
          </div>
          <div className="intro-note">
            <span className="intro-note-dot" />
            <span>Без звонков и регистрации</span>
          </div>
        </section>

        <section className="calculator-section" aria-label="Калькулятор химчистки">
          <div className="section-topline">
            <div>
              <h2>Что будем чистить?</h2>
              <p>Выберите категорию мебели</p>
            </div>
            {cartItemCount > 0 && (
              <button className="inline-cart-link" type="button" onClick={() => setDrawerOpen(true)}>
                Заказ · {cartItemCount}
              </button>
            )}
          </div>

          <p className="minimum-order-note">Минимальная стоимость чистки — {masterConfig.rules.minOrderAmount.toLocaleString('ru-RU')} ₽. Выезд за город рассчитывается отдельно.</p>
          <CategoryTabs activeCategory={activeCategory} onChange={setActiveCategory} />
          <ProductConfigurator
            category={activeCategory}
            draft={activeDraft}
            onChange={updateDraft}
            onAdd={addCurrentItem}
          />
        </section>

        <section className="how-it-works" aria-label="Как это работает">
          <div className="how-item">
            <span className="how-icon"><Check size={17} /></span>
            <div><strong>Соберите заказ</strong><p>Добавьте всю мебель, которую нужно почистить</p></div>
          </div>
          <div className="how-item">
            <span className="how-icon"><SendIcon /></span>
            <div><strong>Отправьте заявку</strong><p>Откроется чат с уже готовым сообщением</p></div>
          </div>
          <div className="how-item">
            <span className="how-icon"><span className="photo-icon">▧</span></span>
            <div><strong>Фото — по запросу</strong><p>Мастер подскажет, если нужно показать загрязнения или предмет</p></div>
          </div>
        </section>
      </main>

      <PriceSummaryBar
        price={activePrice}
        itemLabel={activeLabel}
        canAdd={activeCategory !== 'other' || Boolean(activeDraft.customName.trim())}
        cartCount={cartItemCount}
        onAdd={addCurrentItem}
        onOpenCart={() => setDrawerOpen(true)}
      />

      <Footer darkMode={darkMode} onToggleTheme={themeToggle} />

      {showBackToTop && (
        <button
          className="back-to-top"
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })}
          aria-label="Вернуться наверх"
          title="Наверх"
        >
          <ArrowUp size={19} />
        </button>
      )}

      <CartDrawer
        open={drawerOpen}
        items={cart}
        totals={totals}
        form={form}
        copied={copied}
        onClose={() => setDrawerOpen(false)}
        onQuantityChange={changeCartQuantity}
        onRemove={removeCartItem}
        onFormChange={updateForm}
        onSend={sendMessage}
        onCopy={copyMessage}
      />

      {toast && (
        <div className="toast-message" role="status" aria-live="polite">
          <span>{toast}</span>
          <button type="button" onClick={() => setToast(null)} aria-label="Закрыть уведомление"><X size={15} /></button>
        </div>
      )}
    </div>
  );
}

function SendIcon() {
  return <MessageCircle size={17} />;
}
