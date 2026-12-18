/**
 * Fixed income maths used by the yield & settlement calculator.
 * Conventions follow Nigerian market practice:
 *  - NTBs / CPs are quoted on a discount rate, Actual/365.
 *  - FGN bonds pay semi-annual coupons; prices are per 100 nominal.
 * Bond pricing assumes valuation on a coupon date (no accrued interest),
 * which is what the simulator states to the user.
 */

export interface DiscountResult {
  discountRatePct: number;
  days: number;
  faceValue: number;
  pricePer100: number;
  discount: number;
  consideration: number;
  trueYieldPct: number;
  effectiveAnnualPct: number;
}

export function priceDiscountInstrument(faceValue: number, discountRatePct: number, days: number): DiscountResult {
  const d = discountRatePct / 100;
  const t = days / 365;
  const discount = faceValue * d * t;
  const consideration = faceValue - discount;
  const trueYield = consideration > 0 ? (discount / consideration) * (365 / days) : NaN;
  const effectiveAnnual = Math.pow(1 + trueYield * t, 1 / t) - 1;
  return {
    discountRatePct,
    days,
    faceValue,
    pricePer100: 100 * (1 - d * t),
    discount,
    consideration,
    trueYieldPct: trueYield * 100,
    effectiveAnnualPct: effectiveAnnual * 100,
  };
}

export interface BondResult {
  pricePer100: number;
  consideration: number;
  annualCoupon: number;
  macaulayDuration: number;
  modifiedDuration: number;
  dv01: number;
  premiumDiscount: 'premium' | 'discount' | 'par';
}

export function priceBond(faceValue: number, couponPct: number, ytmPct: number, years: number, frequency = 2): BondResult {
  const n = Math.max(1, Math.round(years * frequency));
  const c = couponPct / 100 / frequency;
  const y = ytmPct / 100 / frequency;
  let price = 0;
  let weighted = 0;
  for (let k = 1; k <= n; k++) {
    const cf = (k === n ? 1 + c : c) * 100;
    const pv = cf / Math.pow(1 + y, k);
    price += pv;
    weighted += (k / frequency) * pv;
  }
  const macaulay = weighted / price;
  const modified = macaulay / (1 + y);
  const consideration = (faceValue * price) / 100;
  return {
    pricePer100: price,
    consideration,
    annualCoupon: (faceValue * couponPct) / 100,
    macaulayDuration: macaulay,
    modifiedDuration: modified,
    dv01: consideration * modified * 0.0001,
    premiumDiscount: Math.abs(price - 100) < 0.005 ? 'par' : price > 100 ? 'premium' : 'discount',
  };
}

export const formatMoney = (value: number, currency: 'NGN' | 'USD' = 'NGN', digits = 0) =>
  new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency,
    maximumFractionDigits: digits,
    minimumFractionDigits: digits,
  }).format(Number.isFinite(value) ? value : 0);
