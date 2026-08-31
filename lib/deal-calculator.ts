export interface DealInputs {
  bid: number;
  arv: number;
  rehab: number;
  closingPct: number;
  holdingCosts: number;
  desiredProfit: number;
}

export interface DealResults {
  closingCosts: number;
  totalCashIn: number;
  equity: number;
  profit: number;
  maxBid: number;
  roi: number | null;
}

export function defaultDealInputs(openingBid: number): DealInputs {
  return {
    bid: openingBid > 0 ? openingBid : 0,
    arv: 0,
    rehab: 0,
    closingPct: 3,
    holdingCosts: 0,
    desiredProfit: 0,
  };
}

export function parseMoney(raw: string): number {
  const n = Number(String(raw).replace(/[^0-9.-]/g, ""));
  return Number.isFinite(n) ? n : 0;
}

export function computeDeal(inputs: DealInputs): DealResults {
  const rate = Math.max(0, inputs.closingPct) / 100;
  const closingCosts = inputs.bid * rate;
  const totalCashIn =
    inputs.bid + inputs.rehab + closingCosts + inputs.holdingCosts;
  const equity = inputs.arv - inputs.bid;
  const profit =
    inputs.arv - inputs.bid - inputs.rehab - closingCosts - inputs.holdingCosts;
  const remainder =
    inputs.arv - inputs.rehab - inputs.holdingCosts - inputs.desiredProfit;
  const maxBid = rate >= 1 ? 0 : remainder / (1 + rate);
  const roi = totalCashIn > 0 ? profit / totalCashIn : null;
  return { closingCosts, totalCashIn, equity, profit, maxBid, roi };
}
