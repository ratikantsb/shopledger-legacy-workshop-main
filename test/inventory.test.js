var test = require('node:test');
var assert = require('node:assert/strict');
var inventory = require('../lib/inventory');
var orders = require('../lib/orders');

test('CURRENT BEHAVIOUR: check accepts exactly the last sellable unit', function () {
  var products = [{ id: 1, name: 'Widget', stock: 1, reserved: 0 }];

  assert.deepEqual(inventory.check(products, [{ id: 1, qty: 1 }]), { ok: true });
});

test('CURRENT BEHAVIOUR: check rejects more than sellable stock', function () {
  var products = [{ id: 1, name: 'Widget', stock: 1, reserved: 0 }];

  assert.deepEqual(inventory.check(products, [{ id: 1, qty: 2 }]), {
    ok: false,
    msg: 'Widget is out of stock (1 sellable available)'
  });
});

test('check rejects a zero quantity', function () {
  var products = [{ id: 1, name: 'Widget', stock: 1, reserved: 0 }];

  assert.deepEqual(inventory.check(products, [{ id: 1, qty: 0 }]), {
    ok: false,
    msg: 'Invalid quantity for Widget'
  });
});

test('CURRENT BEHAVIOUR: check subtracts reserved units from physical stock', function () {
  var products = [{ id: 1, name: 'Widget', stock: 4, reserved: 3 }];

  assert.deepEqual(inventory.check(products, [{ id: 1, qty: 1 }]), { ok: true });
  assert.deepEqual(inventory.check(products, [{ id: 1, qty: 2 }]), {
    ok: false,
    msg: 'Widget is out of stock (1 sellable available)'
  });
});

test('CURRENT BEHAVIOUR: reserving then cancelling a pending order restores physical stock once', function () {
  var product = { id: 7, sku: 'SKU-7', name: 'Widget', hsn: '1234', price: 12, stock: 5, reserved: 2 };
  var items = [{ id: product.id, sku: product.sku, name: product.name, hsn: product.hsn, price: product.price, qty: 2 }];
  var db = {
    products: [product],
    orders: [{ id: 1001, status: 'pending', paymentMode: 'cash', items: items, total: 24 }]
  };

  var before = { stock: product.stock, reserved: product.reserved };
  inventory.reserve(db.products, items);
  var afterReserve = { stock: product.stock, reserved: product.reserved };
  var result = orders.cancel(db, 1001, 'Test cancellation');
  var afterCancel = { stock: product.stock, reserved: product.reserved };
  var secondCancel = orders.cancel(db, 1001, 'Repeated cancellation');

  assert.deepEqual(before, { stock: 5, reserved: 2 });
  assert.deepEqual(afterReserve, { stock: 3, reserved: 2 });
  assert.equal(result.ok, true);
  assert.deepEqual(afterCancel, { stock: 5, reserved: 2 });
  assert.deepEqual(secondCancel, { ok: false, error: 'Order #1001 is already cancelled' });
  assert.deepEqual({ stock: product.stock, reserved: product.reserved }, afterCancel);
});
