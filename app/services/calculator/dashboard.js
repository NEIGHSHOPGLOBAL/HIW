/**
 * Tool 15 — Dashboard.
 *
 * Read-only aggregator. No new calculation logic — it just picks fields that
 * other tools have already computed and stored for a project. The service
 * layer loads: CalcProject (carpetArea), CalcRoom[] (roomsCount), and each
 * tool's stored CalcToolData.results (kitchen/wardrobe/margin/fee) plus the
 * latest CalcBoqLine total and latest Quotation.total. This pure function
 * just assembles/normalizes whatever subset exists into one summary object,
 * defaulting to null/0 for tools that haven't been filled in yet.
 *
 * Input shape:
 *   {
 *     carpetArea, roomsCount,
 *     boqTotal, quotationGrandTotal,
 *     kitchenResults, wardrobeResults, marginResults, feeResults,
 *   }
 */

export function calculate(inputs = {}) {
  const kitchenPrice = inputs.kitchenResults?.price ?? null;
  const wardrobeTotal = inputs.wardrobeResults?.totals?.price ?? null;
  const realMarginPct = inputs.marginResults?.overall?.realMarginPct ?? null;
  const designFee = inputs.feeResults?.feeWithGST ?? inputs.feeResults?.feeBeforeGST ?? null;

  return {
    carpetArea: inputs.carpetArea ?? 0,
    totalBoq: inputs.boqTotal ?? 0,
    quotationGrandTotal: inputs.quotationGrandTotal ?? 0,
    kitchenPrice,
    wardrobeTotal,
    realMarginPct,
    designFee,
    roomsCount: inputs.roomsCount ?? 0,
  };
}

export default { calculate };
