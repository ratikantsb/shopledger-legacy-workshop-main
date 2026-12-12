var test = require('node:test');
var assert = require('node:assert/strict');
var invoice = require('../lib/invoice');
var pricing = require('../lib/pricing');

function order(id, items, coupon) {
  return { id: id, items: items, coupon: coupon || '' };
}

test('CURRENT BEHAVIOUR: order #1001 calculates separate 5% and 12% line GST', function () {
  var currentOrder = order(1001, [
    { id: 1, name: 'Rice', price: 100, qty: 2, hsn: '1006', gstRate: 5 },
    { id: 2, name: 'Ghee', price: 500, qty: 1, hsn: '0405', gstRate: 12 }
  ]);
  var figures = invoice.computeInvoiceFigures(currentOrder);

  assert.deepEqual(figures, {
    subtotal: 700, discount: 0, tax: 70, cgst: 35, sgst: 35, total: 770,
    rows: [
      { name: 'Rice', sku: '-', hsn: '1006', qty: 2, price: 100, gstPercent: 5, line: 200, discount: 0, taxable: 200, lineTax: 10 },
      { name: 'Ghee', sku: '-', hsn: '0405', qty: 1, price: 500, gstPercent: 12, line: 500, discount: 0, taxable: 500, lineTax: 60 }
    ]
  });
  assert.equal(figures.total, pricing.computeTotals(currentOrder.items, currentOrder.coupon).total);
});

test('CURRENT BEHAVIOUR: order #1002 applies SAVE10 proportionally before line GST', function () {
  var currentOrder = order(1002, [
    { id: 1, name: 'Rice', price: 1000, qty: 1, hsn: '1006', gstRate: 5 },
    { id: 2, name: 'Ghee', price: 500, qty: 1, hsn: '0405', gstRate: 12 }
  ], 'SAVE10');
  var figures = invoice.computeInvoiceFigures(currentOrder);

  assert.deepEqual(figures, {
    subtotal: 1500, discount: 150, tax: 99, cgst: 49.5, sgst: 49.5, total: 1449,
    rows: [
      { name: 'Rice', sku: '-', hsn: '1006', qty: 1, price: 1000, gstPercent: 5, line: 1000, discount: 100, taxable: 900, lineTax: 45 },
      { name: 'Ghee', sku: '-', hsn: '0405', qty: 1, price: 500, gstPercent: 12, line: 500, discount: 50, taxable: 450, lineTax: 54 }
    ]
  });
  assert.equal(figures.total, pricing.computeTotals(currentOrder.items, currentOrder.coupon).total);
});

test('CURRENT BEHAVIOUR: order #1004 caps SAVE10 at 150 on a 2240 subtotal', function () {
  var currentOrder = order(1004, [
    { id: 1, name: 'Rice', price: 2240, qty: 1, hsn: '1006', gstRate: 5 }
  ], 'SAVE10');
  var figures = invoice.computeInvoiceFigures(currentOrder);

  assert.deepEqual(figures, {
    subtotal: 2240, discount: 150, tax: 104.5, cgst: 52.25, sgst: 52.25, total: 2194.5,
    rows: [
      { name: 'Rice', sku: '-', hsn: '1006', qty: 1, price: 2240, gstPercent: 5, line: 2240, discount: 150, taxable: 2090, lineTax: 104.5 }
    ]
  });
  assert.equal(figures.total, pricing.computeTotals(currentOrder.items, currentOrder.coupon).total);
});

test('CURRENT BEHAVIOUR: order #1008 calculates 18% GST on every line', function () {
  var currentOrder = order(1008, [
    { id: 1, name: 'Tea', price: 600, qty: 1, hsn: '0902', gstRate: 18 },
    { id: 2, name: 'Coffee', price: 400, qty: 1, hsn: '0901', gstRate: 18 }
  ]);
  var figures = invoice.computeInvoiceFigures(currentOrder);

  assert.deepEqual(figures, {
    subtotal: 1000, discount: 0, tax: 180, cgst: 90, sgst: 90, total: 1180,
    rows: [
      { name: 'Tea', sku: '-', hsn: '0902', qty: 1, price: 600, gstPercent: 18, line: 600, discount: 0, taxable: 600, lineTax: 108 },
      { name: 'Coffee', sku: '-', hsn: '0901', qty: 1, price: 400, gstPercent: 18, line: 400, discount: 0, taxable: 400, lineTax: 72 }
    ]
  });
  assert.equal(figures.total, pricing.computeTotals(currentOrder.items, currentOrder.coupon).total);
});
