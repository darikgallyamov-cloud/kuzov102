export interface DiscountTier {
  threshold: number;
  percent: number;
  title: string;
}

export const DISCOUNT_TIERS: DiscountTier[] = [
  { threshold: 500000, percent: 20, title: 'VIP-Клиент (20%)' },
  { threshold: 300000, percent: 15, title: 'Платиновый уровень (15%)' },
  { threshold: 200000, percent: 10, title: 'Золотой уровень (10%)' },
  { threshold: 100000, percent: 7, title: 'Серебряный уровень (7%)' },
  { threshold: 30000, percent: 5, title: 'Бронзовый уровень (5%)' },
  { threshold: 10000, percent: 3, title: 'Стартовая скидка (3%)' },
];

export interface UserLoyaltyProfile {
  totalSpentCompleted: number;
  completedOrdersCount: number;
  currentDiscountPercent: number;
  tierTitle: string;
  nextTier: {
    threshold: number;
    percent: number;
    amountNeeded: number;
  } | null;
}

export function calculateLoyaltyDiscount(totalSpentCompleted: number, completedCount: number): UserLoyaltyProfile {
  const spent = Math.max(0, Number(totalSpentCompleted || 0));

  let currentPercent = 0;
  let tierTitle = 'Базовый уровень (0%)';
  let nextTier: UserLoyaltyProfile['nextTier'] = null;

  for (let i = 0; i < DISCOUNT_TIERS.length; i++) {
    if (spent >= DISCOUNT_TIERS[i].threshold) {
      currentPercent = DISCOUNT_TIERS[i].percent;
      tierTitle = DISCOUNT_TIERS[i].title;
      if (i > 0) {
        const target = DISCOUNT_TIERS[i - 1];
        nextTier = {
          threshold: target.threshold,
          percent: target.percent,
          amountNeeded: target.threshold - spent,
        };
      }
      break;
    }
  }

  if (currentPercent === 0) {
    const firstTier = DISCOUNT_TIERS[DISCOUNT_TIERS.length - 1];
    nextTier = {
      threshold: firstTier.threshold,
      percent: firstTier.percent,
      amountNeeded: firstTier.threshold - spent,
    };
  }

  return {
    totalSpentCompleted: spent,
    completedOrdersCount: completedCount,
    currentDiscountPercent: currentPercent,
    tierTitle,
    nextTier,
  };
}

export function applyDiscount(subtotal: number, discountPercent: number): {
  discountAmount: number;
  totalAmount: number;
} {
  const safeSubtotal = Math.max(0, subtotal);
  const safePercent = Math.max(0, Math.min(30, discountPercent));

  if (safePercent === 0) {
    return { discountAmount: 0, totalAmount: safeSubtotal };
  }

  const rawDiscount = (safeSubtotal * safePercent) / 100;
  const discountAmount = Math.floor(rawDiscount);
  const totalAmount = Math.max(0, safeSubtotal - discountAmount);

  return { discountAmount, totalAmount };
}
