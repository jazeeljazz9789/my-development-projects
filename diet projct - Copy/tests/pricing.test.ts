import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateCartTotals, calculateServerOrderTotal } from '../src/lib/pricing';
import { INITIAL_PRODUCTS } from '../src/data/mockData';

test('calculateCartTotals computes accurate subtotal without coupon', () => {
  const prod1 = INITIAL_PRODUCTS[0]; // sellingPrice: 499
  const prod2 = INITIAL_PRODUCTS[1]; // sellingPrice: 999

  const res = calculateCartTotals([
    { product: prod1, quantity: 1 },
    { product: prod2, quantity: 1 },
  ]);

  assert.equal(res.subtotal, prod1.sellingPrice + prod2.sellingPrice);
  assert.equal(res.discount, 0);
  assert.equal(res.total, prod1.sellingPrice + prod2.sellingPrice);
  assert.equal(res.appliedCoupon, null);
});

test('calculateCartTotals applies VITAL20 discount and respects maxDiscount cap', () => {
  const highValue1 = INITIAL_PRODUCTS.find((p) => p.id === 'prod-wg-05') ?? INITIAL_PRODUCTS[0];
  const highValue2 = INITIAL_PRODUCTS.find((p) => p.id === 'prod-rc-02') ?? INITIAL_PRODUCTS[1];
  const highValueProducts = [
    { product: highValue1, quantity: 1 },
    { product: highValue2, quantity: 1 },
  ];
  const expectedSubtotal = highValue1.sellingPrice + highValue2.sellingPrice;

  const res = calculateCartTotals(highValueProducts, 'vital20');
  assert.equal(res.subtotal, expectedSubtotal);
  assert.equal(res.appliedCoupon?.code, 'VITAL20');
  const expectedDiscount = Math.min(expectedSubtotal * 0.2, 500);
  assert.equal(res.discount, Number(expectedDiscount.toFixed(2)));
  assert.equal(res.total, Number((expectedSubtotal - expectedDiscount).toFixed(2)));
});

test('calculateCartTotals rejects coupon below minOrderAmount', () => {
  const prod1 = INITIAL_PRODUCTS[0]; // sellingPrice: 499 (< RAMADAN50 minOrderAmount 799)
  const res = calculateCartTotals([{ product: prod1, quantity: 1 }], 'RAMADAN50');

  assert.equal(res.appliedCoupon, null);
  assert.equal(res.discount, 0);
  assert.equal(res.total, prod1.sellingPrice);
});

test('calculateServerOrderTotal detects missing/unknown product IDs and resolves catalog pricing', () => {
  const knownProduct = INITIAL_PRODUCTS[0];

  const missingCheck = calculateServerOrderTotal([{ productId: 'non-existent-id', quantity: 1 }]);
  assert.deepEqual(missingCheck.missingIds, ['non-existent-id']);

  const validCheck = calculateServerOrderTotal(
    [{ productId: knownProduct.id, quantity: 1 }],
    'NEWFIT10'
  );
  assert.equal(validCheck.missingIds.length, 0);
  assert.equal(validCheck.subtotal, knownProduct.sellingPrice);
  assert.equal(validCheck.discount, Number((knownProduct.sellingPrice * 0.1).toFixed(2)));
});
