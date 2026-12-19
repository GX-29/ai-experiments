'use strict';
const PI2 = 2 * Math.PI;
const FS = 1000;
// A mixed-radix FFT keeps the bin spacing at exactly 1 Hz for a 1 s record.
function fft(x) {
  const n = x.length;
  if (n === 1) return [[x[0], 0]];
  const r = n % 2 ? 5 : 2;
  const m = n / r;
  const parts = Array.from({length:r}, (_, j) =>
    fft(Array.from({length:m}, (_, i) => x[i*r+j])));
  return Array.from({length:n}, (_, k) => {
    let re=0, im=0;
    for (let j=0; j<r; j++) {
      const [a,b]=parts[j][k % m];
      const angle=-PI2*j*k/n, c=Math.cos(angle), s=Math.sin(angle);
      re += a*c - b*s;
      im += b*c + a*s;
    }
    return [re,im];
  });
}
function sample(noise = 0.35, addedTone = false) {
  // Fixed noise seed makes changes to the 310 Hz component directly comparable.
  let seed=6703;
  function random(){
    seed=(1664525*seed+1013904223)>>>0;
    return (seed+1)/4294967297;
  }
  const x=Array.from({length:FS}, (_,i)=>{
    const w=PI2*i/FS;
    const z=Math.sqrt(-2*Math.log(random()))*Math.cos(PI2*random());
    return Math.sin(w*50)+0.6*Math.sin(w*120)+0.3*Math.sin(w*200)
      + (addedTone ? 0.25*Math.sin(w*310) : 0) + noise*z;
  });
  const spectrum=fft(x).slice(0,501).map(([a,b],k) =>
    Math.hypot(a,b)/FS*(k===0||k===FS/2?1:2));
  return {x,spectrum};
}
function response(kOhm, nF, hz) {
  const fc=1/(PI2*kOhm*nF*1e-6);
  return {fc,gain:1/Math.hypot(1,hz/fc),phase:-Math.atan(hz/fc)};
}

if (require.main === module) {
  const baseline = sample().spectrum;
  const changed = sample(0.35, true).spectrum;
  console.log('Single-sided amplitudes at 1 Hz spacing, noise level 0.35');
  console.log('Frequency     Baseline     Added 310 Hz');
  for (const k of [50, 120, 200, 310]) {
    console.log(`${String(k).padStart(4)} Hz        ${baseline[k].toFixed(3)}          ${changed[k].toFixed(3)}`);
  }
  const {fc, gain, phase} = response(4.7, 100, 500);
  console.log('\nRC low-pass filter | 4.7 kΩ, 100 nF, 500 Hz input at 1 V amplitude');
  console.log(`Cutoff ${fc.toFixed(1)} Hz | Output ${gain.toFixed(3)} V | Lag ${(-phase * 360 / PI2).toFixed(1)}°`);
}

module.exports = {sample, response};
