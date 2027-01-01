import assert from 'node:assert/strict'
import test from 'node:test'
import { parseNumber } from './number.js'

const cases = [
  ['8.5', 8.5], ['8,5', 8.5], ['0,125', 0.125], [',5', 0.5], ['5.', 5], ['-3,2', -3.2],
  ['1,234', 1234], ['2,500,000', 2500000], ['25,00,000', 2500000], ['1,234.5', 1234.5],
  ['1.234,5', 1234.5], ['1.234.567,8', 1234567.8], ['1 234,5', 1234.5], ['1e3', 1000],
  ['', NaN], ['abc', NaN], ['-', NaN], ['1,2,3', NaN], ['1,2.3', NaN], ['1.2.3', NaN], ['1e999', NaN],
]

for (const [text, want] of cases) test(`"${text}" → ${want}`, () => assert.equal(parseNumber(text), want))
