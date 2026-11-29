import type { MasterConfig } from '../config/masterConfig';
import type { CartItem, OrderFormData, OrderTotals } from '../types/order';
import { formatDate, formatRubles } from './format';
import { calculateUnitPrice } from './pricing';

export function buildOrderMessage(
  items: CartItem[],
  form: OrderFormData,
  totals: OrderTotals,
  config: MasterConfig,
): string {
  const lines = items.map((item) => {
    const priceText = item.unitBasePrice === null
      ? 'оценка по фото'
      : formatRubles(
          calculateUnitPrice(
            item.unitBasePrice,
            item.heavyDirt,
            item.secondSide,
            config,
          ) * item.quantity,
        );

    const details: string[] = [];
    if (item.heavyDirt) details.push('сильные загрязнения / запахи');
    if (item.secondSide) details.push('чистка с двух сторон');

    const detailText = details.length > 0 ? ` (${details.join(', ')})` : '';
    return `• ${item.label} — ${item.quantity} шт.${detailText}: ${priceText}`;
  });

  const priceLines: string[] = [];
  if (totals.cleaningTotal === null) {
    priceLines.push('Чистка: стоимость будет определена по фото');
  } else {
    priceLines.push(`Чистка: ${formatRubles(totals.cleaningTotal)}${totals.minimumApplied ? ' (применён минимальный заказ)' : ''}`);
  }
  if (totals.travelFee > 0) {
    priceLines.push(`Выезд за город: ${formatRubles(totals.travelFee)}`);
  }

  let totalText: string;
  if (totals.cleaningTotal === null) {
    totalText = totals.travelFee > 0
      ? `${formatRubles(totals.travelFee)} за выезд + оценка чистки по фото`
      : 'Оценка по фото';
  } else {
    totalText = `${totals.minimumApplied ? 'от ' : ''}${formatRubles(totals.knownTotal)}`;
    if (totals.hasPhotoEstimate) totalText += ' + оценка по фото';
  }

  const customerLines = [
    `Имя: ${form.name.trim()}`,
    `Адрес / район: ${form.address.trim()}`,
    `Выезд за город: ${form.outOfTown ? 'Да' : 'Нет'}`,
  ];
  if (form.date) customerLines.push(`Желаемая дата: ${formatDate(form.date)}`);
  if (form.time) customerLines.push(`Желаемое время: ${form.time}`);
  if (form.comment.trim()) customerLines.push(`Комментарий: ${form.comment.trim()}`);

  const needsPhotoFollowUp = items.some((item) => item.category === 'other' || item.heavyDirt);

  return [
    `Заявка на химчистку — ${config.brandName}`,
    `Мастер: ${config.masterName}`,
    '',
    'Состав заказа:',
    ...lines,
    '',
    ...priceLines,
    `Предварительный итог: ${totalText}`,
    '',
    ...customerLines,
    ...(needsPhotoFollowUp ? ['', 'Фото мебели отправлю следующим сообщением.'] : []),
    '',
    'Расчёт предварительный. Финальную стоимость мастер подтвердит после уточнения деталей заказа.',
  ].join('\n');
}

export function getMessengerUrl(
  channel: 'telegram' | 'whatsapp',
  message: string,
  config: MasterConfig,
): string {
  const encodedMessage = encodeURIComponent(message);
  if (channel === 'whatsapp') {
    const phone = config.whatsappPhone.replace(/\D/g, '');
    return `https://wa.me/${phone}?text=${encodedMessage}`;
  }
  const username = config.telegramUsername.replace(/^@/, '').trim();
  return `https://t.me/${username}?text=${encodedMessage}`;
}
