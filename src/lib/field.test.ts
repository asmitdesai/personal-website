import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CORRELATION_WINDOW, HOUR, clock, generateField, runRule } from './field';

const events = generateField();
const caught = (rule: 1 | 2 | 3) => runRule(events, rule).flat().filter((id) => events[id].malicious).length;

test('field is deterministic, ordered and inside the hour', () => {
  assert.deepEqual(generateField(), events);
  assert.equal(events.length, 6400);
  events.forEach((e, i) => {
    assert.equal(e.id, i);
    assert.ok(e.t >= 0 && e.t < HOUR);
    if (i) assert.ok(e.t >= events[i - 1].t);
  });
});

test('string rules are noisy and miss the attack', () => {
  const broad = runRule(events, 1).length;
  const narrow = runRule(events, 2).length;
  assert.ok(broad > 40, `broad rule fired ${broad} times`);
  assert.ok(narrow > 0 && narrow < broad / 3, `narrowed rule fired ${narrow} times`);
  assert.equal(caught(1), 0);
  assert.equal(caught(2), 0);
});

test('correlation raises one alert containing the whole attack', () => {
  const alerts = runRule(events, 3);
  assert.equal(alerts.length, 1);
  assert.equal(alerts[0].length, 3);
  assert.equal(caught(3), 3);
  const [first, , last] = alerts[0].map((id) => events[id].t);
  assert.ok(last - first <= CORRELATION_WINDOW);
});

test('clock formats seconds into the hour', () => {
  assert.equal(clock(0), '09:00:00');
  assert.equal(clock(2816), '09:46:56');
});
