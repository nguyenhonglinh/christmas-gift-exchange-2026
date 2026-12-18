import { icon } from '../icons';
import type { ChoiceItem, SpotPickerConfig, StepName } from '../types';

export const EVENT_YEAR = 2026;
export const DEFAULT_EVENT_DAY = 23;
export const MIN_EVENT_DAY = 20;
export const DEFAULT_TIME_SLOT = 'Buổi tối';
export const BGM_SRC = '/audio/bgm.mp3';

export const STEP_TITLES: Record<StepName, string> = {
  invite: 'Christmas Gift Exchange 2026 · Double Gifts – Double Joy',
  welcome: 'Chốt kèo rồi nha | Christmas Gift Exchange 2026',
  memories: 'Kỷ niệm 1 năm | Christmas Gift Exchange 2026',
  plan: '01 The Plan | Christmas Gift Exchange 2026',
  food: 'Chọn quán Tăng 1 | Christmas Gift Exchange 2026',
  cafe: 'Chọn quán Tăng 2 | Christmas Gift Exchange 2026',
  rules: 'Gift Rules & How To Play | Christmas Gift Exchange 2026',
  gifts: 'Double Gifts – Double Joy | Christmas Gift Exchange 2026',
  summary: 'Phiếu hẹn | Christmas Gift Exchange 2026',
  stats: 'Thống kê kèo Noel | Christmas Gift Exchange 2026',
};

export const FOOD_ITEMS: ChoiceItem[] = [
  { id: 'haidilao', name: 'Haidilao', image: '/images/menu/haidilao.jpg' },
  { id: 'manwah', name: 'Manwah', image: '/images/menu/manwah.jpg' },
  { id: 'gogi', name: 'GoGi House', image: '/images/menu/gogi.jpg' },
  { id: 'kingbbq', name: 'King BBQ', image: '/images/menu/kingbbq.jpg' },
  { id: 'pizza4ps', name: "Pizza 4P's", image: '/images/menu/pizza4ps.jpg' },
  { id: 'isushi', name: 'iSushi', image: '/images/menu/isushi.jpg' },
  { id: 'thaiexpress', name: 'ThaiExpress', image: '/images/menu/thaiexpress.jpg' },
  { id: 'poseidon', name: 'Poseidon', image: '/images/menu/poseidon.jpg' },
  { id: 'crystaljade', name: 'Crystal Jade', image: '/images/menu/crystaljade.jpg' },
];

export const CAFE_ITEMS: ChoiceItem[] = [
  { id: 'katinat', name: 'Katinat', image: '/images/cafes/katinat.jpg' },
  { id: 'highlands', name: 'Highlands', image: '/images/cafes/highlands.jpg' },
  { id: 'phela', name: 'Phê La', image: '/images/cafes/phela.jpg' },
  { id: 'phuclong', name: 'Phúc Long', image: '/images/cafes/phuclong.jpg' },
  { id: 'starbucks', name: 'Starbucks', image: '/images/cafes/starbucks.jpg' },
  { id: 'cong', name: 'Cộng Cà Phê', image: '/images/cafes/cong.jpg' },
  { id: 'coffeehouse', name: 'Coffee House', image: '/images/cafes/coffeehouse.jpg' },
  { id: 'cheese', name: 'Cheese Coffee', image: '/images/cafes/cheese.jpg' },
  { id: 'trungnguyen', name: 'Trung Nguyên', image: '/images/cafes/trungnguyen.jpg' },
];

export const TIME_SLOTS = ['Buổi trưa', 'Buổi tối', 'Linh hoạt'] as const;

export const EARLY_DAY_ROASTS = [
  'Sống vội thế bạn ơi, Noel chưa tới đâu! Chọn từ 20.12 trở đi nha 🎄',
  'Khoan đã, sớm quá ông già Noel chưa kịp lên đồ! Chọn từ 20.12 nhé 🎅',
  'Háo hức khui quà quá rồi hả? Ráng đợi từ 20.12 đổ ra nha 🎁',
  'Bình tĩnh nào người đẹp, từ 20.12 trở đi mới chuẩn vibe Giáng Sinh ✨',
] as const;

export const INVITE_DECLINE_LINES = [
  'Đi đi mà, không hối hận đâu!',
  'Ê khoan, bấm nhầm đúng không?!',
  'Vũ trụ gửi tín hiệu đi chơi kìa!',
  'Bấm nữa là dỗi thật á nha!',
  'Hết đường lui rồi, chốt đơn! ♥',
] as const;

export const MEME_ASSETS = {
  catPlease: '/images/memes/cat-please.gif',
  catAngry: '/images/memes/cat-angry.gif',
  thankyou: '/images/memes/thankyou.gif',
} as const;

export const VI_WEEKDAYS = [
  'Chủ Nhật',
  'Thứ Hai',
  'Thứ Ba',
  'Thứ Tư',
  'Thứ Năm',
  'Thứ Sáu',
  'Thứ Bảy',
] as const;

export const FOOD_PICKER_CONFIG: SpotPickerConfig = {
  kind: 'food',
  headingId: 'food-heading',
  headingText: 'Tăng 1 ăn quán nào?',
  eyebrowIcon: 'utensils',
  eyebrowText: 'Tăng 1 · Ăn uống',
  subHtml: `Gì cũng được, <span class="hl-mark">phải ngon</span> mới chịu nha ${icon('sparkle', 15, 'text-gold')}`,
  gridClass: 'menu-grid',
  gridId: 'foodGrid',
  cardClass: 'menu-card',
  photoClass: 'menu-card__photo',
  dataAttr: 'data-pick-food',
  badgeId: 'foodSelectedBadge',
  items: FOOD_ITEMS,
  inputId: 'foodPlaceInput',
  inputWrapId: 'foodPlaceWrap',
  inputLabel: 'Chưa ưng quán nào? Ghi quán bạn muốn',
  inputPlaceholder: 'Ví dụ: Lẩu nấm Ashima, Bún chả Hương Liên...',
  tipAnchorId: 'foodTipAnchor',
  tipBtnId: 'foodTipBtn',
  tipBtnLabel: 'Gợi ý nhập tên quán ăn',
  tipBubbleId: 'foodTipBubble',
  tipText: 'Chọn 1 hoặc nhiều quán ở trên, hoặc tự ghi quán bạn muốn nhé!',
  validationError: 'Chọn ít nhất 1 quán ở trên hoặc ghi quán bạn muốn nhé!',
  nextLabel: 'Chọn quán Tăng 2',
  prevStep: 'plan',
  nextStep: 'cafe',
};

export const CAFE_PICKER_CONFIG: SpotPickerConfig = {
  kind: 'cafe',
  headingId: 'cafe-heading',
  headingText: 'Tăng 2 đi quán nào?',
  eyebrowIcon: 'coffee',
  eyebrowText: 'Tăng 2 · Cà phê',
  subHtml: `Nạp caffeine, buôn chuyện &amp; <span class="hl-mark hl-mark--gold">unbox quà</span> ${icon('gift', 15, 'text-primary')}`,
  gridClass: 'cafe-grid',
  gridId: 'cafeGrid',
  cardClass: 'cafe-card',
  photoClass: 'cafe-card__photo',
  dataAttr: 'data-pick-cafe',
  badgeId: 'cafeSelectedBadge',
  items: CAFE_ITEMS,
  inputId: 'cafePlaceInput',
  inputWrapId: 'cafePlaceWrap',
  inputLabel: 'Chưa ưng quán nào? Ghi quán bạn thích',
  inputPlaceholder: 'Ví dụ: Tranquil, Là Việt Coffee...',
  tipAnchorId: 'cafeTipAnchor',
  tipBtnId: 'cafeTipBtn',
  tipBtnLabel: 'Gợi ý nhập tên quán cà phê',
  tipBubbleId: 'cafeTipBubble',
  tipText: 'Chọn 1 hoặc nhiều quán ở trên, hoặc tự ghi quán bạn thích nhé!',
  validationError: 'Chọn ít nhất 1 quán ở trên hoặc ghi quán bạn thích nhé!',
  nextLabel: 'Xem luật trao quà',
  prevStep: 'food',
  nextStep: 'rules',
};
