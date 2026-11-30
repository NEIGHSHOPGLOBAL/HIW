/**
 * Tool 09 — Full Home BOQ.
 *
 * Inputs:
 *   lines: [{ room, item, spec, unit, qty, rate, sourceTool }]  — manual lines
 *          PLUS auto-generated lines pulled from Tools 02-08's results for the
 *          same project (the service layer flattens those into this same shape
 *          before calling this pure function — qty=1, rate=<tool price>).
 *   contingencyPct, gstPct, carpetArea
 *
 * Formulas:
 *   amount         = qty x rate   (per line)
 *   boqTotal       = Sum(amount)
 *   contingency    = boqTotal x contingencyPct
 *   beforeGST      = boqTotal + contingency
 *   gstAmount      = beforeGST x gstPct
 *   grandTotal     = beforeGST + gstAmount
 *   perSqft        = beforeGST / carpetArea
 *   roomsAddUpCheck = Sum(per-room totals) === boqTotal (before GST)
 */

import { round2 } from './util.js';

export function calculate(inputs = {}) {
  const lines = Array.isArray(inputs.lines) ? inputs.lines : [];
  const contingencyPct = Number(inputs.contingencyPct) || 0;
  const gstPct = Number(inputs.gstPct) || 0;
  const carpetArea = Number(inputs.carpetArea) || 0;

  const byRoom = {};
  let boqTotal = 0;

  const lineResults = lines.map((line) => {
    const qty = Number(line.qty) || 0;
    const rate = Number(line.rate) || 0;
    const amount = qty * rate;
    boqTotal += amount;

    const roomKey = line.room || 'General';
    byRoom[roomKey] = (byRoom[roomKey] || 0) + amount;

    return {
      room: roomKey,
      item: line.item || '',
      spec: line.spec || '',
      unit: line.unit || '',
      qty,
      rate,
      amount: round2(amount),
      sourceTool: line.sourceTool || line.source_tool || 'manual',
    };
  });

  const totalsByRoom = Object.entries(byRoom).map(([room, total]) => ({ room, total: round2(total) }));
  const roomsSum = totalsByRoom.reduce((sum, r) => sum + r.total, 0);

  const contingency = boqTotal * contingencyPct;
  const beforeGST = boqTotal + contingency;
  const gstAmount = beforeGST * gstPct;
  const grandTotal = beforeGST + gstAmount;
  const perSqft = carpetArea > 0 ? beforeGST / carpetArea : 0;

  return {
    lines: lineResults,
    totalsByRoom,
    boqTotal: round2(boqTotal),
    contingency: round2(contingency),
    beforeGST: round2(beforeGST),
    gstAmount: round2(gstAmount),
    grandTotal: round2(grandTotal),
    perSqft: round2(perSqft),
    roomsAddUpCheck: Math.abs(round2(roomsSum) - round2(boqTotal)) < 0.01,
  };
}

export default { calculate };
