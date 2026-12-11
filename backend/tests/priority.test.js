const { test } = require('node:test');
const assert = require('node:assert/strict');
const calculatePriority = require('../utils/calculatePriority');

const cases = [
  ['Low', 'Low', 'Low'],
  ['Low', 'Medium', 'Medium'],
  ['Low', 'High', 'High'],
  ['Medium', 'Low', 'Medium'],
  ['Medium', 'Medium', 'Medium'],
  ['Medium', 'High', 'High'],
  ['High', 'Low', 'High'],
  ['High', 'Medium', 'High'],
  ['High', 'High', 'Critical']
];

for (const [impact, urgency, expected] of cases) {
  test(`${impact} impact + ${urgency} urgency = ${expected}`, () => {
    assert.equal(calculatePriority(impact, urgency), expected);
  });
}