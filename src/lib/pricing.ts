import type { MasterConfig } from '../config/masterConfig';
import type { CartItem, DraftSelection, OrderTotals } from '../types/order';

export function roundToTen(value: number): number {
  return Math.round(value / 10) * 10;
}

export function calculateUnitPrice(
  basePrice: number,
  heavyDirt: boolean,
  secondSide: boolean,
  config: MasterConfig,
): number {
  const dirtRate = heavyDirt ? config.rules.heavyDirtPercent : 0;
  const secondSideRate = secondSide ? config.rules.mattressSecondSidePercent : 0;
  const multiplier = 1 + (dirtRate + secondSideRate) / 100;
  return roundToTen(basePrice * multiplier);
}

export function calculateDraftPrice(
  basePrice: number | null,
  draft: DraftSelection,
  config: MasterConfig,
): number | null {
  if (basePrice === null) return null;
  return calculateUnitPrice(basePrice, draft.heavyDirt, draft.secondSide, config) * draft.quantity;
}

export function calculateOrder(
  items: CartItem[],
  outOfTown: boolean,
  config: MasterConfig,
): OrderTotals {
  const knownSubtotal = items.reduce((sum, item) => {
    if (item.unitBasePrice === null) return sum;
    const unitPrice = calculateUnitPrice(
      item.unitBasePrice,
      item.heavyDirt,
      item.secondSide,
      config,
    );
    return sum + unitPrice * item.quantity;
  }, 0);

  const hasPhotoEstimate = items.some((item) => item.unitBasePrice === null);
  const hasPricedItems = knownSubtotal > 0;
  const minimumApplied = hasPricedItems && knownSubtotal < config.rules.minOrderAmount;
  const cleaningTotal = hasPricedItems
    ? Math.max(knownSubtotal, config.rules.minOrderAmount)
    : null;
  const travelFee = outOfTown ? config.rules.outOfTownFee : 0;
  const knownTotal = (cleaningTotal ?? 0) + travelFee;
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);

  return {
    knownSubtotal,
    cleaningTotal,
    travelFee,
    knownTotal,
    minimumApplied,
    hasPhotoEstimate,
    itemCount,
  };
}

export function makeCartItemKey(item: Omit<CartItem, 'id' | 'quantity'>): string {
  const normalizedName = item.customName.trim().toLocaleLowerCase('ru-RU');
  return [
    item.category,
    item.optionId ?? '',
    item.heavyDirt ? 'dirt' : 'clean',
    item.secondSide ? 'two-sided' : 'one-sided',
    normalizedName,
  ].join('|');
}
