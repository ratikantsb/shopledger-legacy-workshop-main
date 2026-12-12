var test = require('node:test');
var assert = require('node:assert/strict');
var orders = require('../lib/orders');
var dates = require('../lib/dates');
var ledger = require('../lib/ledger');

function orderDb() {
  return {
    orders: [
      { id: 1, date: '15/03/2022' },
      { id: 2, date: '30/01/2022' },
      { id: 3, date: '28/12/2021' }
    ]
  };
}

function customerDb() {
  return {
    nextSettlementId: 10,
    customers: [{ id: 7, name: 'Meera', openingBalance: 0, totalBilled: 2432.01, totalSettled: 1200 }],
    settlements: []
  };
}

test('CURRENT BEHAVIOUR: orders.list returns mixed dates newest first', function () {
  var result = orders.list(orderDb());
  assert.deepEqual(result.map(function (order) { return order.date; }), [
    '15/03/2022', '30/01/2022', '28/12/2021'
  ]);
});

test('CURRENT BEHAVIOUR: orders.list applies YYYY-MM-DD from/to filters inclusively', function () {
  var db = orderDb();
  assert.deepEqual(orders.list(db, { from: '2022-01-01' }).map(function (order) { return order.date; }), [
    '15/03/2022', '30/01/2022'
  ]);
  assert.deepEqual(orders.list(db, { to: '2022-01-30' }).map(function (order) { return order.date; }), [
    '30/01/2022', '28/12/2021'
  ]);
  assert.deepEqual(orders.list(db, { from: '2021-12-28', to: '2022-01-30' }).map(function (order) { return order.date; }), [
    '30/01/2022', '28/12/2021'
  ]);
});

test('CURRENT BEHAVIOUR: dates.normalizeDateKey converts date-picker input and preserves stored format', function () {
  assert.equal(dates.normalizeDateKey('2022-03-15'), '15/03/2022');
  assert.equal(dates.normalizeDateKey(' 15/03/2022 '), '15/03/2022');
  assert.equal(dates.normalizeDateKey(''), '');
});

test('CURRENT BEHAVIOUR: numeric settlement reduces Meera balance and records a number', function () {
  var db = customerDb();
  var result = ledger.recordSettlement(db, 7, 500, 'cash');
  assert.equal(result.ok, true);
  assert.equal(result.customer.balance, 732.01);
  assert.equal(result.customer.totalSettled, 1700);
  assert.equal(result.settlement.amount, 500);
  assert.equal(typeof result.settlement.amount, 'number');
});

test('CURRENT BEHAVIOUR: string settlement reduces Meera balance and records a number', function () {
  var db = customerDb();
  var result = ledger.recordSettlement(db, 7, '500', 'upi');
  assert.equal(result.ok, true);
  assert.equal(result.customer.balance, 732.01);
  assert.equal(result.customer.totalSettled, 1700);
  assert.equal(result.settlement.amount, 500);
  assert.equal(typeof result.settlement.amount, 'number');
});

test('CURRENT BEHAVIOUR: zero, negative, and non-numeric settlements are rejected without mutation', function () {
  [0, -1, 'not-a-number'].forEach(function (amount) {
    var db = customerDb();
    var result = ledger.recordSettlement(db, 7, amount, 'cash');
    assert.equal(result.ok, false);
    assert.equal(result.error, 'Settlement amount must be greater than zero');
    assert.equal(db.customers[0].totalSettled, 1200);
    assert.equal(db.settlements.length, 0);
    assert.equal(db.nextSettlementId, 10);
  });
});

test('CORRECT BEHAVIOUR: Meera settles 500 and her balance becomes 732.01', function () {
  var db = customerDb();
  var result = ledger.recordSettlement(db, 7, '500', 'upi');
  assert.equal(result.ok, true);
  assert.equal(result.customer.balance, 732.01);
  assert.equal(typeof result.settlement.amount, 'number');
});
