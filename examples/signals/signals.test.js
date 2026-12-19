'use strict';

const {test} = require('node:test');
const assert = require('node:assert/strict');
const {sample, response} = require('./signals.js');

function close(actual, expected, tolerance = 1e-10) {
  assert.ok(Math.abs(actual - expected) < tolerance, `${actual} differs from ${expected}`);
}

test('A one-second record yields 501 bins including DC and Nyquist', () => {
  const {x, spectrum} = sample(0);
  assert.equal(x.length, 1000);
  assert.equal(spectrum.length, 501);
  close(spectrum[0], 0);
  close(spectrum[500], 0);
});

test('The clean spectrum recovers all three specified amplitudes', () => {
  const {spectrum} = sample(0);
  close(spectrum[50], 1);
  close(spectrum[120], 0.6);
  close(spectrum[200], 0.3);
  close(spectrum[310], 0);
});

test('The clean added tone has amplitude 0.25', () => {
  close(sample(0, true).spectrum[310], 0.25);
});

test('The web defaults reproduce the 310 Hz readouts with fixed noise', () => {
  assert.equal(sample().spectrum[310].toFixed(3), '0.036');
  assert.equal(sample(0.35, true).spectrum[310].toFixed(3), '0.244');
});

test('Adding the 310 Hz tone leaves all other bins unchanged', () => {
  const before = sample().spectrum;
  const after = sample(0.35, true).spectrum;
  before.forEach((amplitude, k) => {
    if (k !== 310) close(after[k], amplitude);
  });
});

test('The RC filter passes DC at unity gain without phase lag', () => {
  const {gain, phase} = response(4.7, 100, 0);
  close(gain, 1);
  close(phase, 0);
});

test('At cutoff the RC gain is one over root two with 45 degrees of lag', () => {
  const {gain, phase} = response(4.7, 100, 1 / (2 * Math.PI * 4700 * 100e-9));
  close(gain, Math.SQRT1_2);
  close(phase, -Math.PI / 4);
});

test('The public RC example matches the displayed voltage and phase', () => {
  const {fc, gain, phase} = response(4.7, 100, 500);
  assert.equal(fc.toFixed(1), '338.6');
  assert.equal(gain.toFixed(3), '0.561');
  assert.equal((-phase * 180 / Math.PI).toFixed(1), '55.9');
});
