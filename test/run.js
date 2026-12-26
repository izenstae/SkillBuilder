/* Runs the suites side by side, each under test/steady.js, and reports every failure instead of stopping at the first.
     node test/run.js                 everything
     node test/run.js poker hub       those groups
     node test/run.js sb_chess_drills one suite by name */
const { spawn } = require("child_process"), path = require("path"), os = require("os");
const { SEED, START, TICK } = require("./steady.js");
const root = path.join(__dirname, "..");
/* a new test/*.test.js joins by itself: sb_* is the hub's, the rest are PokerPro's */
const files = require("fs").readdirSync(__dirname).filter(f => f.endsWith(".test.js")).map(f => f.slice(0, -8));
const GROUPS = { poker: files.filter(f => !f.startsWith("sb_")).concat("soak"), hub: files.filter(f => f.startsWith("sb_")), school: ["check-generators", "check-app"] };
const SLOW_FIRST = ["sb_chess_drills", "ease", "sb_chess_ease", "play"];
const cmd = n => GROUPS.school.includes(n) ? ["school/math340/tools/" + n + ".js"].concat(n === "check-generators" ? ["500"] : []) : ["test/" + n + (n === "soak" ? ".js" : ".test.js")];

const all = Object.values(GROUPS).flat(), asked = process.argv.slice(2);
const names = asked.length ? asked.flatMap(a => GROUPS[a] || [a]) : all;
const unknown = names.filter(n => !all.includes(n));
if (unknown.length) { console.error("no such suite: " + unknown.join(", ")); process.exit(2); }
const queue = SLOW_FIRST.filter(n => names.includes(n)).concat(names.filter(n => !SLOW_FIRST.includes(n)));
const failed = [], t0 = performance.now();

function next() {
  const name = queue.shift(); if (!name) return Promise.resolve();
  return new Promise(done => {
    const t = performance.now(); let out = "";
    const p = spawn(process.execPath, ["--require", path.join(__dirname, "steady.js")].concat(cmd(name)), { cwd: root });
    p.stdout.on("data", d => out += d); p.stderr.on("data", d => out += d);
    p.on("error", e => { out += e.stack; });
    p.on("close", code => {
      const s = ((performance.now() - t) / 1000).toFixed(1) + "s", lines = out.trim().split("\n");
      if (code === 0) console.log("ok   " + name.padEnd(18) + s.padStart(7) + "  " + lines[lines.length - 1].slice(0, 140));
      else { failed.push(name); console.log("FAIL " + name.padEnd(18) + s.padStart(7) + (code === null ? "  (stopped by a signal)" : "") + "\n" + lines.slice(-400).map(l => "     | " + l).join("\n")); }
      done();
    });
  }).then(next);
}
const width = Math.max(1, Math.min(4, os.availableParallelism(), queue.length));
Promise.all(Array.from({ length: width }, next)).then(() => {
  console.log("\n" + (names.length - failed.length) + " of " + names.length + " suites passed in " + ((performance.now() - t0) / 1000).toFixed(0) + "s");
  if (!failed.length) return;
  console.log("Failed: " + failed.join(", ") + "\nTo repeat it: TEST_SEED=" + SEED + " TEST_NOW=" + START + " TEST_TICK=" + TICK + " node test/run.js " + failed.join(" "));
  process.exitCode = 1;
});
