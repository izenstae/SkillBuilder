/* ============================================================
   EASE, ON SCREEN
   The difficulty control over a drill (Guided, Easy, Medium, Full)
   and the help under the question, shared by both apps. Each app
   colours them through --ez, --ez-on and --ez-soft.
   ============================================================ */
var easeWant = {};                /* a step picked by hand for a drill that has no record yet */

/* locked: a test, a checkpoint or a rush picks the step itself */
function easeControl(tier, locked, pick) {
  var d = document.createElement("div");
  d.className = "ease" + (locked ? " locked" : ""); d.setAttribute("role", "group"); d.setAttribute("aria-label", "Difficulty");
  for (var i = 1; i <= EASE_TOP; i++) (function (n) {
    var b = document.createElement("button");
    b.type = "button"; b.textContent = EASE_NAMES[n]; b.title = EASE_ABOUT[n]; b.disabled = !!locked; b.dataset.ease = n;
    b.className = (n <= tier ? "in" : "") + (n === tier ? " on" : ""); b.setAttribute("aria-pressed", n === tier ? "true" : "false");
    b.onclick = function () { if (n !== tier) pick(n); };
    d.appendChild(b);
  })(i);
  return d;
}
/* light the control at a new step without redrawing the question */
function easeMove(host, to) {
  if (!host) return;
  host.querySelectorAll(".ease button").forEach(function (b) {
    var n = +b.dataset.ease; b.classList.toggle("in", n <= to); b.classList.toggle("on", n === to); b.classList.toggle("pop", n === to); b.setAttribute("aria-pressed", n === to ? "true" : "false");
  });
}
/* the open hints, and a button for the next one. mark: draws a hint's squares; it is called for each hint as it opens */
function easeHelp(box, q, mark) {
  box.innerHTML = "";
  var hs = q.hints || [], open = (q.open || 0) + (q.asked || 0);
  hs.slice(0, open).forEach(function (h, i) { var p = document.createElement("p"); p.innerHTML = (i ? "" : "<b>Hint.</b> ") + h.x; box.appendChild(p); });
  if (open < hs.length) {
    var b = document.createElement("button"); b.type = "button"; b.className = "easehint"; b.textContent = open ? "Show me where" : "Give me a hint";
    b.onclick = function () { q.asked = (q.asked || 0) + 1; if (mark && hs[open].mark) mark(hs[open].mark); easeHelp(box, q, mark); };
    box.appendChild(b);
  }
  box.hidden = !hs.length;
  if (typeof typeset === "function") typeset(box);      /* the hub's: a hint with LaTeX in it */
}
function easeMarks(q) { return (q.hints || []).slice(0, q.open || 0).reduce(function (a, h) { return a.concat(h.mark || []); }, []); }
