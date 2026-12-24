'use strict';

const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { resolve } = require('node:path');
const { test } = require('node:test');
const { runInNewContext } = require('node:vm');

// Test the calculation code embedded in the actual offline page.
const html = readFileSync(resolve(__dirname, '../index.html'), 'utf8');
const script = html.match(/<script id="calculator-logic">([\s\S]*?)<\/script>/);
assert.ok(script, 'The standalone page should contain the calculator logic');
const calculate = runInNewContext(script[1] + '\ncalculate;');

// Inputs use cents, basis points, and whole orders.
const example = { revenue: 8000, product: 2600, shipping: 700, fees: 300, cpa: 2400, orders: 100 };

test('calculates break-even targets, actual ROAS, and profit for the example', () => {
  assert.deepEqual({ ...calculate(example) }, {
    nonAdCosts: 3540,
    breakEvenCpa: 4460,
    breakEvenRoas: 8000 / 4460,
    actualRoas: 8000 / 2400,
    profitPerOrder: 2060,
    totalProfit: 206000
  });
});

test('earns exactly zero profit when CPA equals the break-even CPA', () => {
  const result = calculate({ ...example, cpa: 4460 });
  assert.equal(result.profitPerOrder, 0);
  assert.equal(result.totalProfit, 0);
  assert.equal(result.actualRoas, result.breakEvenRoas);
});

test('shows a loss when ad costs exceed the pre-ad margin', () => {
  const result = calculate({ ...example, cpa: 5000 });
  assert.equal(result.profitPerOrder, -540);
  assert.equal(result.totalProfit, -54000);
  assert.equal(result.breakEvenCpa, 4460);
});

test('allows zero ad spend with undefined actual ROAS', () => {
  const result = calculate({ ...example, cpa: 0 });
  assert.equal(result.actualRoas, null);
  assert.equal(result.profitPerOrder, 4460);
});

test('allows only zero CPA at break-even when pre-ad margin is zero', () => {
  const result = calculate({ ...example, product: 7060, cpa: 0 });
  assert.equal(result.breakEvenCpa, 0);
  assert.equal(result.breakEvenRoas, null);
  assert.equal(result.totalProfit, 0);
});

test('has no break-even targets when the order loses money before ads', () => {
  const result = calculate({ ...example, product: 8000, cpa: 0 });
  assert.equal(result.breakEvenCpa, null);
  assert.equal(result.breakEvenRoas, null);
  assert.equal(result.profitPerOrder, -940);
});

test('accepts zero order revenue and zero order volume', () => {
  const result = calculate({ ...example, revenue: 0, orders: 0 });
  assert.equal(result.actualRoas, 0);
  assert.equal(result.nonAdCosts, 3300);
  assert.equal(result.profitPerOrder, -5700);
  assert.equal(result.totalProfit, 0);
});

test('rounds percentage fees to the nearest cent per order before scaling', () => {
  const scenario = { revenue: 10, product: 0, shipping: 0, fees: 499, cpa: 0, orders: 300 };
  assert.equal(calculate(scenario).nonAdCosts, 0);
  assert.equal(calculate({ ...scenario, fees: 500 }).nonAdCosts, 1);
  assert.equal(calculate({ ...scenario, fees: 500 }).totalProfit, 2700);
});

test('keeps totals exact at the supported input limits', () => {
  const max = 100_000_000;
  const result = calculate({ revenue: max, product: max, shipping: max, fees: 10_000, cpa: max, orders: 1_000_000 });
  assert.equal(result.totalProfit, -300_000_000_000_000);
});
