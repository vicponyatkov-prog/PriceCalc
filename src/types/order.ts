export type Category = 'sofa' | 'armchair' | 'mattress' | 'chair' | 'other';

export interface DraftSelection {
  optionId: string;
  heavyDirt: boolean;
  secondSide: boolean;
  quantity: number;
  customName: string;
}

export interface CartItem {
  id: string;
  category: Category;
  optionId: string | null;
  label: string;
  unitBasePrice: number | null;
  heavyDirt: boolean;
  secondSide: boolean;
  customName: string;
  quantity: number;
}

export interface OrderFormData {
  name: string;
  address: string;
  outOfTown: boolean;
  date: string;
  time: string;
  comment: string;
  consent: boolean;
}

export interface OrderTotals {
  knownSubtotal: number;
  cleaningTotal: number | null;
  travelFee: number;
  knownTotal: number;
  minimumApplied: boolean;
  hasPhotoEstimate: boolean;
  itemCount: number;
}
