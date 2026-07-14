export type CalculationResult = {
  totalMilkCost: number;
  yourMilkShare: number;
  friendMilkShare: number;
  yourFiberShare: number;
  friendFiberShare: number;
  settlement: number;
};

export function calculateSettlement(
  daysTaken: number,
  milkPerDay: number,
  milkPrice: number,
  fiberBill: number
): CalculationResult {
  const totalMilkCost = daysTaken * milkPerDay * milkPrice;

  const yourMilkShare = totalMilkCost / 2;
  const friendMilkShare = totalMilkCost / 2;

  const yourFiberShare = fiberBill / 2;
  const friendFiberShare = fiberBill / 2;

  // You already paid the full fiber bill,
  // your friend pays the milk bill.
  // Amount YOU should transfer to your friend.
  const settlement = yourMilkShare - friendFiberShare;

  return {
    totalMilkCost,
    yourMilkShare,
    friendMilkShare,
    yourFiberShare,
    friendFiberShare,
    settlement,
  };
}