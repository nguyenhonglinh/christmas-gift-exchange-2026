import type { IconName } from './icons';

export type StepName =
  | 'invite'
  | 'welcome'
  | 'memories'
  | 'plan'
  | 'food'
  | 'cafe'
  | 'rules'
  | 'gifts'
  | 'summary'
  | 'stats';

export type ThemeMode = 'light' | 'dusk';

export interface ChoiceItem {
  id: string;
  name: string;
  image: string;
}

export interface InvitationState {
  selectedDay: number;
  guestName: string;
  selectedTime: string;
  selectedFoods: string[];
  foodPlace: string;
  selectedCafes: string[];
  cafePlace: string;
  gift1Ready: boolean;
  gift2Ready: boolean;
  submissionId: string;
}

export interface SpotPickerConfig {
  kind: 'food' | 'cafe';
  headingId: string;
  headingText: string;
  eyebrowIcon: IconName;
  eyebrowText: string;
  subHtml: string;
  gridClass: string;
  gridId: string;
  cardClass: string;
  photoClass: string;
  dataAttr: string;
  badgeId: string;
  items: ChoiceItem[];
  inputId: string;
  inputWrapId: string;
  inputLabel: string;
  inputPlaceholder: string;
  tipAnchorId: string;
  tipBtnId: string;
  tipBtnLabel: string;
  tipBubbleId: string;
  tipText: string;
  validationError: string;
  nextLabel: string;
  prevStep: StepName;
  nextStep: StepName;
}

export interface StatsTallyItem {
  label: string;
  count: number;
  pct: number;
}
