import test from 'node:test'
import assert from 'node:assert/strict'
import { daysToBirthday } from './date.js'

const d = s => { const [y, m, day] = s.split('-').map(Number); return new Date(y, m - 1, day) }

for (const [born, today, days] of [
  ['1995-06-14', '2027-06-14', 0],
  ['1995-06-14', '2027-06-13', 1],
  ['1995-01-01', '2027-12-31', 1],
  ['2004-02-29', '2027-02-28', 0], // not a leap year
  ['2004-02-29', '2027-03-01', 365], // next is 29 Feb 2028
  ['2004-02-29', '2028-02-28', 1],
]) test(`born ${born}, on ${today}`, () => assert.equal(daysToBirthday(d(born), d(today)), days))
