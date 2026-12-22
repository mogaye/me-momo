import type { OrderSide } from './types.js';

export function calculatePositionSize(params: {
  capital: number;
  riskPct: number;
  entryPrice: number;
  stopLoss: number;
  contractSize?: number;
}) {
  const { capital, riskPct, entryPrice, stopLoss, contractSize = 1 } = params;
  const riskAmount = capital * (riskPct / 100);
  const priceDistance = Math.abs(entryPrice - stopLoss);
  if (priceDistance <= 0 || capital <= 0 || riskPct <= 0) {
    return { riskAmount: 0, priceDistance: 0, units: 0, lots: 0, positionValue: 0 };
  }
  const units = riskAmount / priceDistance;
  const lots = units / contractSize;
  const positionValue = units * entryPrice;
  return {
    riskAmount,
    priceDistance,
    units,
    lots,
    positionValue,
  };
}

export function calculateRiskReward(params: {
  entryPrice: number;
  stopLoss: number;
  takeProfit: number;
  side: OrderSide;
}) {
  const { entryPrice, stopLoss, takeProfit, side } = params;
  const riskPerUnit = side === 'BUY' ? entryPrice - stopLoss : stopLoss - entryPrice;
  const rewardPerUnit = side === 'BUY' ? takeProfit - entryPrice : entryPrice - takeProfit;
  if (riskPerUnit <= 0 || rewardPerUnit <= 0) {
    return {
      valid: false,
      riskPerUnit,
      rewardPerUnit,
      ratio: 0,
      requiredWinRatePct: 100,
    };
  }
  const ratio = rewardPerUnit / riskPerUnit;
  const requiredWinRatePct = (1 / (1 + ratio)) * 100;
  return {
    valid: true,
    riskPerUnit,
    rewardPerUnit,
    ratio,
    requiredWinRatePct,
  };
}

export function calculatePipValue(params: {
  lots: number;
  contractSize: number;
  pipSize: number;
  quoteToAccountRate?: number;
}) {
  const { lots, contractSize, pipSize, quoteToAccountRate = 1 } = params;
  const units = lots * contractSize;
  const pipValueQuote = units * pipSize;
  const pipValueAccount = pipValueQuote * quoteToAccountRate;
  return { units, pipValueQuote, pipValueAccount };
}

export function calculateMargin(params: {
  units: number;
  price: number;
  leverage: number;
}) {
  const { units, price, leverage } = params;
  const notionalValue = units * price;
  const safeLeverage = Math.max(1, leverage);
  const marginRequired = notionalValue / safeLeverage;
  return { notionalValue, marginRequired };
}

export function calculatePnL(params: {
  side: OrderSide;
  entryPrice: number;
  exitPrice: number;
  quantity: number;
  contractSize?: number;
  fees?: number;
}) {
  const { side, entryPrice, exitPrice, quantity, contractSize = 1, fees = 0 } = params;
  const diff = side === 'BUY' ? exitPrice - entryPrice : entryPrice - exitPrice;
  const grossPnl = diff * quantity * contractSize;
  const netPnl = grossPnl - fees;
  const notional = entryPrice * quantity * contractSize;
  const returnPct = notional > 0 ? (netPnl / notional) * 100 : 0;
  return { grossPnl, netPnl, returnPct };
}

export function calculateDrawdown(params: { peakEquity: number; currentEquity: number }) {
  const { peakEquity, currentEquity } = params;
  if (peakEquity <= 0) return { drawdownAmount: 0, drawdownPct: 0, recoveryNeededPct: 0 };
  const drawdownAmount = Math.max(0, peakEquity - currentEquity);
  const drawdownPct = (drawdownAmount / peakEquity) * 100;
  const recoveryNeededPct =
    currentEquity > 0 && drawdownAmount > 0 ? ((peakEquity / currentEquity) - 1) * 100 : 0;
  return { drawdownAmount, drawdownPct, recoveryNeededPct };
}

export function calculateCompoundInterest(params: {
  principal: number;
  monthlyContribution: number;
  annualRatePct: number;
  years: number;
}) {
  const { principal, monthlyContribution, annualRatePct, years } = params;
  const monthlyRate = annualRatePct / 100 / 12;
  const totalMonths = Math.max(1, Math.round(years * 12));
  let balance = principal;
  let totalContributed = principal;
  const schedule: Array<{ year: number; balance: number; contributed: number; interestEarned: number }> = [];
  for (let m = 1; m <= totalMonths; m++) {
    balance = balance * (1 + monthlyRate) + monthlyContribution;
    totalContributed += monthlyContribution;
    if (m % 12 === 0 || m === totalMonths) {
      schedule.push({
        year: Math.ceil(m / 12),
        balance,
        contributed: totalContributed,
        interestEarned: balance - totalContributed,
      });
    }
  }
  return {
    finalBalance: balance,
    totalContributed,
    totalInterest: balance - totalContributed,
    schedule,
  };
}

export function calculateExpectancy(params: {
  wins: number;
  losses: number;
  avgWin: number;
  avgLoss: number;
}) {
  const { wins, losses, avgWin, avgLoss } = params;
  const total = wins + losses;
  if (total <= 0) {
    return { winRatePct: 0, lossRatePct: 0, expectancy: 0, profitFactor: 0 };
  }
  const winRate = wins / total;
  const lossRate = losses / total;
  const absLoss = Math.abs(avgLoss);
  const expectancy = winRate * avgWin - lossRate * absLoss;
  const grossProfit = wins * avgWin;
  const grossLoss = losses * absLoss;
  const profitFactor = grossLoss === 0 ? (grossProfit > 0 ? Infinity : 0) : grossProfit / grossLoss;
  return {
    winRatePct: winRate * 100,
    lossRatePct: lossRate * 100,
    expectancy,
    profitFactor,
  };
}
