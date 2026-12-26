/* The same test run every time. Loaded before every suite by test/run.js, this replaces chance and the clock:
     Math.random   starts from TEST_SEED (0 unless set), in this process and inside every vm context
     Date          starts at TEST_NOW and moves TEST_TICK ms each time it is read, so a generator that stops on a clock
                   stops at the same attempt on any machine
   A publish uses the defaults. The nightly run (.github/workflows/explore.yml) sets all three, so questions nobody has
   seen yet still get checked, and a failure there comes back with the same three values. */
const vm = require("vm");
const SEED = +(process.env.TEST_SEED || 0), START = +(process.env.TEST_NOW || Date.UTC(2026, 11, 26, 16)), TICK = +(process.env.TEST_TICK || 1);
if (![SEED, START, TICK].every(Number.isFinite)) throw new Error("TEST_SEED, TEST_NOW and TEST_TICK must be numbers");

/* mulberry32: a full 2^32 period */
function mulberry32(a) { return function () { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
/* a suite's own generator: the salt keeps suites apart, TEST_SEED moves them all */
const rnd = salt => mulberry32((salt + Math.imul(SEED, 0x9E3779B1)) | 0);

const RealDate = Date;
let reads = 0;
class SteadyDate extends RealDate {
  constructor(...a) { if (a.length) super(...a); else super(SteadyDate.now()); }
  static now() { return START + TICK * reads++; }
}
globalThis.Date = SteadyDate;
Math.random = rnd(1);
const create = vm.createContext;
vm.createContext = function (...a) {
  const ctx = create.apply(vm, a), g = vm.runInContext("globalThis", ctx);
  if (g.Math !== Math) g.Math.random = Math.random;
  if (g.Date !== SteadyDate) g.Date = SteadyDate;
  return ctx;
};

/* for the few checks about speed: processor time spent by this process in ms, which other work on the machine does not inflate */
const cpu = () => { const u = process.cpuUsage(); return (u.user + u.system) / 1000; };
/* run fn with the machine's own clock, as the app has it: speed only, since what it returns can differ by machine */
const realClock = fn => { SteadyDate.now = RealDate.now; try { return fn(); } finally { SteadyDate.now = () => START + TICK * reads++; } };
module.exports = { rnd, cpu, realClock, SEED, START, TICK };
