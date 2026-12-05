/*
   Trailhead Animation and Classes Lab: CSIS 1280 Module 11, the ideas of the "Bean Pop" tutorial.
   Every activity is a small Trailhead Coffee Roasters page. The HTML is given; students write script.js
   (activity 4: style.css).

   Each activity:
     id, module, topic, edit, title, story, steps[], practise[], art
     starter / solution  { html, css, js }: solution html/css null = the given files
     checks[]  { text, pts, test(c), explain, fix }
     quiz[]    two multiple-choice questions on the ideas behind the activity

   Timers and animation are graded with a fake clock, not by waiting: run(c, store) reloads the page with
   setTimeout, setInterval, clearTimeout, clearInterval, requestAnimationFrame and localStorage replaced
   (see fakeEnv below), and returns a new context. Then tick(c2, ms) moves the clock forward and runs every
   timer that is due, in order; runFrames(c2, n) runs n animation frames (16 ms each). Each check that needs it
   calls run() itself, so checks never depend on each other.
   Full guide: references/authoring-activities.md in the code-lab-builder skill.
*/

/* ---- the given page: Trailhead header, a <main>, and script.js linked at the end of <body> ---- */
const PAGE = (title, main, headerRight = '') => `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${title}</title>
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <header>
    <h1>Trailhead Coffee Roasters</h1>${headerRight ? '\n    ' + headerRight : ''}
  </header>
  <main>
${main}
  </main>
  <script src="script.js"></script>
</body>
</html>
`;

const BASE_CSS = `/* Trailhead Coffee Roasters: this file is given. You do not need to change it. */
body {
  margin: 0;
  font-family: Arial, Helvetica, sans-serif;
  background-color: #fbf7f1;
  color: #2b2b2b;
}

header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px 20px;
  background-color: #3b261a;
  color: #f4f1ec;
}

header h1 {
  margin: 0;
  font-size: 20px;
}

main {
  max-width: 560px;
  margin: 0 auto;
  padding: 16px 20px 28px;
}

h2 {
  color: #3b261a;
  text-align: center;
}

button {
  padding: 8px 16px;
  font-size: 15px;
  color: #ffffff;
  background-color: #96603a;
  border: none;
  border-radius: 6px;
  cursor: pointer;
}

button:hover {
  background-color: #7a4a2a;
}

button:disabled {
  background-color: #c9b8a6;
  cursor: not-allowed;
}

select {
  padding: 8px;
  font-size: 16px;
  border: 2px solid #c9b8a6;
  border-radius: 6px;
}

.row {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 10px;
  margin: 12px 0;
}

.note {
  text-align: center;
  color: #6b5a4e;
}

.status {
  text-align: center;
  font-size: 20px;
  font-weight: bold;
  color: #3b261a;
}
`;

/* a play area: beans are positioned inside it with left and top */
const FIELD_CSS = `
.field {
  position: relative;
  height: 240px;
  overflow: hidden;
  background-color: #efe4d3;
  border: 3px solid #96603a;
  border-radius: 12px;
}

.bean {
  position: absolute;
  left: 0;
  top: 0;
  width: 50px;
  height: 50px;
  cursor: pointer;
}
`;

/* ---- the fake clock and storage used by run(). Written as a function so it can be read; it is sent to the page as
   one line in front of the student's script, so line numbers in error messages still match the student's file.
   No // comments and every statement ends with a semicolon, because the newlines are removed. ---- */
function fakeEnv(seed) {
  var W = window, t = 0, id = 0, q = [], S = {};
  for (var k in seed) { S[k] = String(seed[k]); }
  var err = function (e) { if (W.__lab) { W.__lab.errors.push(e && e.message ? e.message : String(e)); } };
  var later = function (f, ms, every) {
    if (typeof f !== 'function') { return 0; }
    id = id + 1;
    q.push({ id: id, at: t + Math.max(+ms || 0, every ? 1 : 0), every: every ? Math.max(+ms || 0, 1) : 0, f: f });
    return id;
  };
  var cancel = function (k) { q = q.filter(function (x) { return x.id !== k; }); };
  W.setTimeout = function (f, ms) { return later(f, ms, false); };
  W.setInterval = function (f, ms) { return later(f, ms, true); };
  W.clearTimeout = cancel;
  W.clearInterval = cancel;
  W.requestAnimationFrame = function (f) { id = id + 1; q.push({ id: id, at: (Math.floor(t / 16) + 1) * 16, every: 0, f: f }); return id; };
  W.cancelAnimationFrame = cancel;
  W.__ft = {
    store: S,
    now: function () { return t; },
    pending: function () { return q.length; },
    advance: function (ms) {
      var end = t + ms, guard = 0;
      while (guard < 100000) {
        guard = guard + 1;
        q.sort(function (a, b) { return a.at - b.at || a.id - b.id; });
        var n = q[0];
        if (!n || n.at > end) { break; }
        t = n.at;
        if (n.every) { n.at = n.at + n.every; } else { q.shift(); }
        try { n.f(t); } catch (e) { err(e); }
      }
      t = end;
    }
  };
  var LS = {
    getItem: function (k) { k = String(k); return Object.prototype.hasOwnProperty.call(S, k) ? S[k] : null; },
    setItem: function (k, v) { S[String(k)] = String(v); },
    removeItem: function (k) { delete S[String(k)]; },
    clear: function () { for (var x in S) { delete S[x]; } },
    key: function (i) { return Object.keys(S)[i] || null; }
  };
  Object.defineProperty(LS, 'length', { get: function () { return Object.keys(S).length; } });
  Object.defineProperty(W, 'localStorage', { configurable: true, get: function () { return LS; } });
}
const FAKE = fakeEnv.toString().replace(/\s*\n\s*/g, ' ');

/* reload the page with the fake clock (and a localStorage holding `store`); use the returned context */
const run = (c, store = {}) => c.rerun({ js: '(' + FAKE + ')(' + JSON.stringify(store) + ');' + (c.src.js || '') });
const tick = (c, ms) => c.win.__ft.advance(ms);
const runFrames = (c, n) => c.win.__ft.advance(16 * n);
const store = c => c.win.__ft.store;

/* ---- small helpers for the checks ---- */
const tidy = s => String(s == null ? '' : s).toLowerCase().replace(/[\s.!,:;'’"“”()|$%+-]+/g, ' ').trim();   // loose text match
const same = (a, b) => tidy(a) === tidy(b);
const q2 = s => '“' + s + '”';
const noErr = c => c.errors.length ? 'error: ' + c.errors[0] : 'no errors';
const fns = (c, names) => names.map(n => n + (c.fn(n) ? ' found' : ' missing')).join(', ');
const val = (c, name) => { const v = c.val(name); return v && v.ok ? v.value : undefined; };   // a global const/let/class of the student's page
const ev = (c, code) => c.win.eval(code);                                                    // run code in the page (sees const/let/class)
const isClass = (c, name) => { const v = val(c, name); return typeof v === 'function' && /^class\b/.test(Function.prototype.toString.call(v)); };
const leftOf = el => el ? Math.round(parseFloat(el.style.left)) : NaN;
const topOf = el => el ? Math.round(parseFloat(el.style.top)) : NaN;
const dis = (c, sel) => { const b = c.q(sel); return !!b && b.disabled; };

/* ---- CSS helpers (activity 4) ---- */
const keyframes = (c, name) => { const s = c.doc.getElementById('lab-css'); if (!s || !s.sheet) return null; return [...s.sheet.cssRules].find(r => r.type === 7 && r.name === name) || null; };
const frameAt = (k, key) => [...k.cssRules].find(r => r.keyText.split(',').map(x => x.trim()).includes(key)) || null;
/* add a class to an element, read computed styles, then put the element back as it was */
const withClass = (c, sel, cls, props) => { const e = c.q(sel); const out = {}; if (!e) { props.forEach(p => { out[p] = '(element not found)'; }); return out; }
  const had = e.classList.contains(cls); e.classList.add(cls); const cs = c.win.getComputedStyle(e);
  props.forEach(p => { out[p] = cs.getPropertyValue(p).trim(); }); if (!had) e.classList.remove(cls); return out; };

/* activity 4: the given page styles, the empty places for the animations, and the proper animations */
const CORNER_CSS = BASE_CSS.replace('this file is given. You do not need to change it.', 'the page styles are given. Write your animations at the end.') + `
.corner {
  display: flex;
  justify-content: space-around;
  margin-top: 20px;
}

.spot {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 14px;
  width: 160px;
}

.bean-big {
  width: 80px;
  height: 80px;
}

.bell,
.clock {
  display: inline-block;
  height: 80px;
  font-size: 60px;
  line-height: 80px;
  font-weight: bold;
  color: #3b261a;
}

/* ---------- your animations ---------- */
`;
const CORNER_TODO = `
/* 1. @keyframes pop (grow and fade) and the class .pop */


/* 2. @keyframes ring (tip left and right) and the class .ring */


/* 3. @keyframes pulse (bigger at 50%) and the class .hurry */

`;
const CORNER_DONE = `
/* 1. @keyframes pop (grow and fade) and the class .pop */
@keyframes pop {
  from { transform: scale(1); opacity: 1; }
  to { transform: scale(2); opacity: 0; }
}

.pop {
  animation: pop 0.4s ease-out forwards;
}

/* 2. @keyframes ring (tip left and right) and the class .ring */
@keyframes ring {
  0% { transform: rotate(0deg); }
  25% { transform: rotate(-20deg); }
  75% { transform: rotate(20deg); }
  100% { transform: rotate(0deg); }
}

.ring {
  animation: ring 0.5s ease-in-out 3;
}

/* 3. @keyframes pulse (bigger at 50%) and the class .hurry */
@keyframes pulse {
  50% { transform: scale(1.3); }
}

.hurry {
  color: #c0392b;
  animation: pulse 1s infinite;
}
`;

const ACTIVITIES = [

/* ================================================================ 1. setTimeout */
{
  id: 1, module: 'Stage 1', topic: 'setTimeout', edit: 'js', art: 'img/cappuccino.png',
  title: 'Order Up',
  story: 'A latte takes **3 seconds** to brew on the café’s order screen. When a customer orders, the button turns off and the screen says the latte is brewing. **Later**, when the 3 seconds are up, it says the latte is ready. `setTimeout` runs a function once, after a delay.',
  steps: [
    'The page and the variables are given: `orderButton`, `statusText`, `countText`, and `served` (how many lattes so far). The button is connected to `placeOrder` at the end.',
    { text: 'Write `function placeOrder()`. Turn the button off, show that the latte is brewing, and ask the browser to run `serveLatte` in 3000 milliseconds. Pass the **name** of the function, without brackets:', code: 'orderButton.disabled = true;\nstatusText.textContent = "Brewing your latte...";\nsetTimeout(serveLatte, 3000);' },
    'Write `function serveLatte()`. Add 1 to `served`, set `statusText` to `Your latte is ready!`, set `countText` to `Lattes served: 1` (with the real count), and turn the button back on (`disabled = false`).',
    'Click **Order a latte** in the preview and wait 3 seconds. Order again: the count goes up.'
  ],
  practise: ['setTimeout', 'milliseconds', 'disabled', 'a function name as a value'],
  starter: {
    html: PAGE('Order Up', `    <h2>Order Up</h2>
    <p class="note">A latte takes 3 seconds to brew.</p>
    <div class="row">
      <button id="orderButton">Order a latte</button>
    </div>
    <p id="status" class="status">Nothing ordered yet.</p>
    <p id="count" class="note">Lattes served: 0</p>`),
    css: BASE_CSS,
    js: `// Activity 1: Order Up

const orderButton = document.getElementById("orderButton");
const statusText = document.getElementById("status");
const countText = document.getElementById("count");
let served = 0;

// 1. placeOrder(): turn the button off, show "Brewing your latte...", run serveLatte in 3000 ms


// 2. serveLatte(): add 1 to served, show "Your latte is ready!" and the count, turn the button on


// ---- given: connect the button (do not change) ----
orderButton.addEventListener("click", placeOrder);
`
  },
  solution: {
    html: null, css: null,
    js: `// Activity 1: Order Up

const orderButton = document.getElementById("orderButton");
const statusText = document.getElementById("status");
const countText = document.getElementById("count");
let served = 0;

// 1. placeOrder(): turn the button off, show "Brewing your latte...", run serveLatte in 3000 ms
function placeOrder() {
  orderButton.disabled = true;
  statusText.textContent = "Brewing your latte...";
  setTimeout(serveLatte, 3000);
}

// 2. serveLatte(): add 1 to served, show "Your latte is ready!" and the count, turn the button on
function serveLatte() {
  served = served + 1;
  statusText.textContent = "Your latte is ready!";
  countText.textContent = \`Lattes served: \${served}\`;
  orderButton.disabled = false;
}

// ---- given: connect the button (do not change) ----
orderButton.addEventListener("click", placeOrder);
`
  },
  checks: [
    { text: 'The script runs with no errors and has `placeOrder` and `serveLatte`', pts: 1,
      test: c => c.ok(!c.errors.length && c.fn('placeOrder') && c.fn('serveLatte'), c.errors.length ? noErr(c) : fns(c, ['placeOrder', 'serveLatte'])),
      explain: 'The given code passes `placeOrder` to `addEventListener`, and `setTimeout` needs `serveLatte`, so both must exist.',
      fix: 'function placeOrder() {\n  …\n}\n\nfunction serveLatte() {\n  …\n}' },
    { text: 'Clicking **Order a latte** turns the button off and shows **Brewing your latte...**', pts: 2,
      test: async c => { const p = await run(c); p.click('#orderButton');
        return c.ok(dis(p, '#orderButton') && same(p.text('#status'), 'Brewing your latte...'), 'right after the click: button ' + (dis(p, '#orderButton') ? 'off' : 'still on') + ', status ' + q2(p.text('#status'))); },
      explain: 'A disabled button cannot be clicked again, so nobody orders twice while the first latte brews.',
      fix: 'orderButton.disabled = true;\nstatusText.textContent = "Brewing your latte...";' },
    { text: 'The latte is **not** ready yet after 2.9 seconds', pts: 2,
      test: async c => { const p = await run(c); p.click('#orderButton'); tick(p, 2900);
        return c.ok(same(p.text('#status'), 'Brewing your latte...'), '2.9 s after the click the status says ' + q2(p.text('#status'))); },
      explain: '`setTimeout(serveLatte, 3000)` waits 3000 **milliseconds** (3 seconds). With brackets, `setTimeout(serveLatte(), 3000)` calls `serveLatte` **right away** and gives `setTimeout` its result, so nothing waits.',
      fix: 'setTimeout(serveLatte, 3000);' },
    { text: 'After 3 seconds it says **Your latte is ready!** and the button is on again', pts: 2,
      test: async c => { const p = await run(c); p.click('#orderButton'); tick(p, 3000);
        return c.ok(same(p.text('#status'), 'Your latte is ready!') && !dis(p, '#orderButton'), '3 s after the click: status ' + q2(p.text('#status')) + ', button ' + (dis(p, '#orderButton') ? 'still off' : 'on')); },
      explain: 'The browser keeps the page running while it waits; when the time is up it calls `serveLatte` once.',
      fix: 'function serveLatte() {\n  statusText.textContent = "Your latte is ready!";\n  orderButton.disabled = false;\n}' },
    { text: 'Two orders show **Lattes served: 2**', pts: 2,
      test: async c => { const p = await run(c); p.click('#orderButton'); tick(p, 3000); p.click('#orderButton'); tick(p, 3000);
        return c.ok(same(p.text('#count'), 'Lattes served: 2'), 'after two orders #count shows ' + q2(p.text('#count'))); },
      explain: '`served` lives outside the functions, so it keeps its value between orders.',
      fix: 'served = served + 1;\ncountText.textContent = `Lattes served: ${served}`;' }
  ],
  quiz: [
    { q: 'What does `setTimeout(serveLatte, 3000)` do?',
      options: ['Runs `serveLatte` every 3 seconds', 'Runs `serveLatte` once, about 3 seconds from now', 'Stops the whole page for 3 seconds, then runs `serveLatte`', 'Runs `serveLatte` 3000 times'],
      answer: 1, explain: '`setTimeout` runs the function **once**, later. The page keeps working while it waits.' },
    { q: 'This code runs. In what order do the messages appear in the console?', code: 'console.log("A");\nsetTimeout(showB, 0);\nconsole.log("C");\n\nfunction showB() {\n  console.log("B");\n}',
      options: ['A, B, C', 'A, C, B', 'B, A, C', 'A, C (B never runs)'],
      answer: 1, explain: 'Even a delay of 0 means “after the code that is running now has finished”, so `C` is logged before `B`.' }
  ]
},

/* ================================================================ 2. setInterval + clearInterval */
{
  id: 2, module: 'Stage 1', topic: 'setInterval and clearInterval', edit: 'js', art: 'img/espresso.png',
  title: 'Espresso Shot Timer',
  story: 'A good espresso shot takes **25 seconds**. The barista wants a timer that counts down from 25, stops by itself at 0, and has a **Stop** button for a shot that runs too fast. `setInterval` runs a function again and again; `clearInterval` stops it.',
  steps: [
    'Given: the elements, `let timeLeft = 25;` and `let timerId = null;`. The buttons are connected at the end.',
    { text: 'Write `function startShot()`. Start from 25 again, show it, show `Pulling the shot...`, turn **Start** off, and start the timer. Keep the id that `setInterval` gives back: you need it to stop the timer.', code: 'timeLeft = 25;\ntimeText.textContent = timeLeft;\nmessageText.textContent = "Pulling the shot...";\nstartButton.disabled = true;\ntimerId = setInterval(tick, 1000);' },
    'Write `function tick()`: take 1 from `timeLeft` and show it in `timeText`. If `timeLeft` is **0**: `clearInterval(timerId)`, show `Shot done! Enjoy.`, and turn **Start** back on.',
    'Write `function stopShot()`: `clearInterval(timerId)`, show `Stopped at 18 seconds.` (with the real number), and turn **Start** back on.',
    'Try it: Start, then Stop. Start again and let it reach 0.'
  ],
  practise: ['setInterval', 'clearInterval', 'timer id', 'countdown'],
  starter: {
    html: PAGE('Espresso Shot Timer', `    <h2>Espresso Shot Timer</h2>
    <p id="time" class="big">25</p>
    <p id="message" class="note">Press Start to pull a shot.</p>
    <div class="row">
      <button id="startButton">Start</button>
      <button id="stopButton">Stop</button>
    </div>`),
    css: BASE_CSS + `
.big {
  margin: 10px 0;
  font-size: 64px;
  font-weight: bold;
  text-align: center;
  color: #3b261a;
}
`,
    js: `// Activity 2: Espresso Shot Timer

const timeText = document.getElementById("time");
const messageText = document.getElementById("message");
const startButton = document.getElementById("startButton");
const stopButton = document.getElementById("stopButton");
let timeLeft = 25;
let timerId = null;

// 1. startShot(): back to 25, show it, "Pulling the shot...", Start off, start the timer (keep its id)


// 2. tick(): one second less; at 0 stop the timer, "Shot done! Enjoy.", Start on


// 3. stopShot(): stop the timer, "Stopped at ... seconds.", Start on


// ---- given: connect the buttons (do not change) ----
startButton.addEventListener("click", startShot);
stopButton.addEventListener("click", stopShot);
`
  },
  solution: {
    html: null, css: null,
    js: `// Activity 2: Espresso Shot Timer

const timeText = document.getElementById("time");
const messageText = document.getElementById("message");
const startButton = document.getElementById("startButton");
const stopButton = document.getElementById("stopButton");
let timeLeft = 25;
let timerId = null;

// 1. startShot(): back to 25, show it, "Pulling the shot...", Start off, start the timer (keep its id)
function startShot() {
  timeLeft = 25;
  timeText.textContent = timeLeft;
  messageText.textContent = "Pulling the shot...";
  startButton.disabled = true;
  timerId = setInterval(tick, 1000);
}

// 2. tick(): one second less; at 0 stop the timer, "Shot done! Enjoy.", Start on
function tick() {
  timeLeft = timeLeft - 1;
  timeText.textContent = timeLeft;
  if (timeLeft === 0) {
    clearInterval(timerId);
    messageText.textContent = "Shot done! Enjoy.";
    startButton.disabled = false;
  }
}

// 3. stopShot(): stop the timer, "Stopped at ... seconds.", Start on
function stopShot() {
  clearInterval(timerId);
  messageText.textContent = \`Stopped at \${timeLeft} seconds.\`;
  startButton.disabled = false;
}

// ---- given: connect the buttons (do not change) ----
startButton.addEventListener("click", startShot);
stopButton.addEventListener("click", stopShot);
`
  },
  checks: [
    { text: 'The script runs with no errors and has `startShot`, `tick` and `stopShot`', pts: 1,
      test: c => c.ok(!c.errors.length && ['startShot', 'tick', 'stopShot'].every(n => c.fn(n)), c.errors.length ? noErr(c) : fns(c, ['startShot', 'tick', 'stopShot'])),
      explain: 'The buttons and `setInterval` need these three functions.',
      fix: 'function startShot() {\n  …\n}\n\nfunction tick() {\n  …\n}\n\nfunction stopShot() {\n  …\n}' },
    { text: '**Start** turns itself off and shows **Pulling the shot...**', pts: 1,
      test: async c => { const p = await run(c); p.click('#startButton');
        return c.ok(dis(p, '#startButton') && same(p.text('#message'), 'Pulling the shot...'), 'after Start: button ' + (dis(p, '#startButton') ? 'off' : 'still on') + ', message ' + q2(p.text('#message'))); },
      explain: 'A second click on Start would start a **second** interval, and the clock would then drop 2 every second.',
      fix: 'messageText.textContent = "Pulling the shot...";\nstartButton.disabled = true;' },
    { text: '3 seconds after Start the timer shows **22**', pts: 2,
      test: async c => { const p = await run(c); p.click('#startButton'); tick(p, 3000);
        return c.ok(p.text('#time') === '22', '3 s after Start #time shows ' + q2(p.text('#time'))); },
      explain: '`setInterval(tick, 1000)` calls `tick` once every 1000 ms, and each call takes 1 off `timeLeft` and shows it.',
      fix: 'timerId = setInterval(tick, 1000);\n\nfunction tick() {\n  timeLeft = timeLeft - 1;\n  timeText.textContent = timeLeft;\n}' },
    { text: 'At 25 seconds it shows **0**, **Shot done! Enjoy.**, and Start is on again', pts: 2,
      test: async c => { const p = await run(c); p.click('#startButton'); tick(p, 25000);
        return c.ok(p.text('#time') === '0' && same(p.text('#message'), 'Shot done! Enjoy.') && !dis(p, '#startButton'), 'after 25 s: #time ' + q2(p.text('#time')) + ', message ' + q2(p.text('#message')) + ', Start ' + (dis(p, '#startButton') ? 'off' : 'on')); },
      explain: 'The check `if (timeLeft === 0)` goes **inside** `tick`, so it is tested after every second.',
      fix: 'if (timeLeft === 0) {\n  clearInterval(timerId);\n  messageText.textContent = "Shot done! Enjoy.";\n  startButton.disabled = false;\n}' },
    { text: 'The timer really stops at 0: after 30 seconds it still shows **0**, not a minus number', pts: 2,
      test: async c => { const p = await run(c); p.click('#startButton'); tick(p, 30000);
        return c.ok(p.text('#time') === '0', 'after 30 s #time shows ' + q2(p.text('#time'))); },
      explain: 'An interval never stops by itself. `clearInterval(timerId)` stops it, and it needs the id that `setInterval` gave back, which is why `startShot` keeps it in `timerId`.',
      fix: 'timerId = setInterval(tick, 1000);   // in startShot\nclearInterval(timerId);              // in tick, at 0' },
    { text: '**Stop** after 7 seconds shows **Stopped at 18 seconds.** and the time stays at 18', pts: 2,
      test: async c => { const p = await run(c); p.click('#startButton'); tick(p, 7000); p.click('#stopButton'); tick(p, 5000);
        return c.ok(same(p.text('#message'), 'Stopped at 18 seconds.') && p.text('#time') === '18' && !dis(p, '#startButton'), 'Stop at 7 s, then 5 s more: message ' + q2(p.text('#message')) + ', #time ' + q2(p.text('#time')) + ', Start ' + (dis(p, '#startButton') ? 'off' : 'on')); },
      explain: '`stopShot` uses the same `timerId`, so it stops the very interval that `startShot` began.',
      fix: 'function stopShot() {\n  clearInterval(timerId);\n  messageText.textContent = `Stopped at ${timeLeft} seconds.`;\n  startButton.disabled = false;\n}' },
    { text: 'A second shot starts again from **25**', pts: 1,
      test: async c => { const p = await run(c); p.click('#startButton'); tick(p, 25000); p.click('#startButton'); const a = p.text('#time'); tick(p, 2000);
        return c.ok(a === '25' && p.text('#time') === '23', 'second Start shows ' + q2(a) + ', 2 s later ' + q2(p.text('#time'))); },
      explain: '`timeLeft = 25;` at the top of `startShot` resets the count for every new shot.',
      fix: 'timeLeft = 25;\ntimeText.textContent = timeLeft;' }
  ],
  quiz: [
    { q: 'Why does `startShot` save what `setInterval` returns in `timerId`?',
      options: ['So `clearInterval(timerId)` can stop that interval later', 'To make the interval run faster', 'Because `setInterval` does not work without a variable', 'To count the seconds'],
      answer: 0, explain: 'Each interval gets an id number. `clearInterval` needs that id to know which interval to stop.' },
    { q: 'Start is clicked twice and the button was **not** turned off. What happens?',
      options: ['The second click is ignored', 'Two intervals run, so the time drops by 2 every second', 'The first interval stops', 'An error appears'],
      answer: 1, explain: 'Every call to `setInterval` starts a new, separate interval. Turning Start off prevents the double count.' }
  ]
},

/* ================================================================ 3. position, speed, requestAnimationFrame */
{
  id: 3, module: 'Stage 2', topic: 'Moving with requestAnimationFrame', edit: 'js', art: 'img/roaster.png',
  title: 'The Bouncing Bean',
  story: 'The Bean Pop game starts with one bean that slides along a track and bounces off both ends. A moving thing is just a **position** (`x`) that changes by a **speed** many times a second. `requestAnimationFrame` asks the browser to run a function just before it draws the next frame, about 60 times a second.',
  steps: [
    'Given: `bean`, `track`, `xText`, `beanSize = 50`, `let x = 0;`, `let speed = 4;` and `let running = false;`. The CSS gives the bean `position: absolute`, so `left` moves it.',
    { text: 'Write `function moveBean()`. Change `x` by `speed`; if the bean is past either end, turn it round; then draw it:', code: 'x = x + speed;\nif (x < 0 || x > track.clientWidth - beanSize) {\n  speed = -speed;\n}\nbean.style.left = x + "px";\nxText.textContent = `x = ${x}`;' },
    { text: 'Write `function gameLoop()`. While `running` is true, move the bean once and ask for the next frame:', code: 'if (running) {\n  moveBean();\n  requestAnimationFrame(gameLoop);\n}' },
    'Write `function startMoving()`: only if `running` is **false**, set it to `true` and call `requestAnimationFrame(gameLoop)`. (A second loop would make the bean go twice as fast.)',
    'Write `function stopMoving()`: set `running` to `false`. The loop then stops by itself.',
    'Try Start, Stop, and Start twice in the preview.'
  ],
  practise: ['requestAnimationFrame', 'position and speed', 'bounce', 'style.left'],
  starter: {
    html: PAGE('The Bouncing Bean', `    <h2>The Bouncing Bean</h2>
    <div id="track" class="track">
      <img id="bean" class="bean" src="img/bean.png" alt="A coffee bean">
    </div>
    <p id="xText" class="note">x = 0</p>
    <div class="row">
      <button id="startButton">Start</button>
      <button id="stopButton">Stop</button>
    </div>`),
    css: BASE_CSS + `
.track {
  position: relative;
  height: 80px;
  background-color: #efe4d3;
  border: 3px solid #96603a;
  border-radius: 12px;
}

.bean {
  position: absolute;
  left: 0;
  top: 15px;
  width: 50px;
  height: 50px;
}
`,
    js: `// Activity 3: The Bouncing Bean

const bean = document.getElementById("bean");
const track = document.getElementById("track");
const xText = document.getElementById("xText");
const beanSize = 50;
let x = 0;
let speed = 4;
let running = false;

// 1. moveBean(): x changes by speed; bounce at both ends; draw the bean at x; show "x = ..."


// 2. gameLoop(): while running, move once and ask for the next frame


// 3. startMoving(): only if not running yet: running = true, start the loop


// 4. stopMoving(): running = false


// ---- given: connect the buttons (do not change) ----
document.getElementById("startButton").addEventListener("click", startMoving);
document.getElementById("stopButton").addEventListener("click", stopMoving);
`
  },
  solution: {
    html: null, css: null,
    js: `// Activity 3: The Bouncing Bean

const bean = document.getElementById("bean");
const track = document.getElementById("track");
const xText = document.getElementById("xText");
const beanSize = 50;
let x = 0;
let speed = 4;
let running = false;

// 1. moveBean(): x changes by speed; bounce at both ends; draw the bean at x; show "x = ..."
function moveBean() {
  x = x + speed;
  if (x < 0 || x > track.clientWidth - beanSize) {
    speed = -speed;
  }
  bean.style.left = x + "px";
  xText.textContent = \`x = \${x}\`;
}

// 2. gameLoop(): while running, move once and ask for the next frame
function gameLoop() {
  if (running) {
    moveBean();
    requestAnimationFrame(gameLoop);
  }
}

// 3. startMoving(): only if not running yet: running = true, start the loop
function startMoving() {
  if (!running) {
    running = true;
    requestAnimationFrame(gameLoop);
  }
}

// 4. stopMoving(): running = false
function stopMoving() {
  running = false;
}

// ---- given: connect the buttons (do not change) ----
document.getElementById("startButton").addEventListener("click", startMoving);
document.getElementById("stopButton").addEventListener("click", stopMoving);
`
  },
  checks: [
    { text: 'The script runs with no errors and has `moveBean`, `gameLoop`, `startMoving` and `stopMoving`', pts: 1,
      test: c => { const n = ['moveBean', 'gameLoop', 'startMoving', 'stopMoving']; return c.ok(!c.errors.length && n.every(f => c.fn(f)), c.errors.length ? noErr(c) : fns(c, n)); },
      explain: 'The buttons call `startMoving` and `stopMoving`, and the loop needs `gameLoop` and `moveBean`.',
      fix: 'function moveBean() {\n  …\n}\n\nfunction gameLoop() {\n  …\n}' },
    { text: 'One `moveBean()` moves the bean to **x = 4**: `left` is `4px` and the text says `x = 4`', pts: 2,
      test: async c => { const p = await run(c); if (!p.fn('moveBean')) return c.ok(false, 'no function named moveBean'); p.call('moveBean');
        return c.ok(leftOf(p.q('#bean')) === 4 && same(p.text('#xText'), 'x = 4'), 'after one move: left ' + (p.q('#bean').style.left || 'not set') + ', text ' + q2(p.text('#xText'))); },
      explain: 'With `position: absolute`, `left` is the distance from the track’s left edge. A style value needs its unit, so `x + "px"`.',
      fix: 'x = x + speed;\nbean.style.left = x + "px";\nxText.textContent = `x = ${x}`;' },
    { text: 'The bean bounces at the **right** end of the track', pts: 2,
      test: async c => { const p = await run(c); if (!p.fn('moveBean')) return c.ok(false, 'no function named moveBean');
        const w = p.q('#track').clientWidth - 50; ev(p, 'x = ' + (w - 2) + '; speed = 4;'); p.call('moveBean'); p.call('moveBean');
        const sp = ev(p, 'speed'); return c.ok(sp === -4 && leftOf(p.q('#bean')) === w - 2, 'start 2px before the end, 2 moves: speed ' + sp + ', left ' + p.q('#bean').style.left + ' (expected speed -4, left ' + (w - 2) + 'px)'); },
      explain: 'Past the end, `speed = -speed` turns 4 into -4, so the next moves take `x` back. The far end is `track.clientWidth - beanSize`, because `x` is the bean’s **left** edge.',
      fix: 'if (x < 0 || x > track.clientWidth - beanSize) {\n  speed = -speed;\n}' },
    { text: 'The bean bounces at the **left** end too', pts: 1,
      test: async c => { const p = await run(c); if (!p.fn('moveBean')) return c.ok(false, 'no function named moveBean');
        ev(p, 'x = 2; speed = -4;'); p.call('moveBean'); p.call('moveBean'); p.call('moveBean'); const sp = ev(p, 'speed');
        return c.ok(sp === 4 && leftOf(p.q('#bean')) === 6, 'start at x = 2 going left, 3 moves: speed ' + sp + ', left ' + p.q('#bean').style.left + ' (expected speed 4, left 6px)'); },
      explain: '`x < 0` catches the left end; `||` means “either end”.',
      fix: 'if (x < 0 || x > track.clientWidth - beanSize) {' },
    { text: '**Start** animates: 10 frames later the bean is at **x = 40**', pts: 2,
      test: async c => { const p = await run(c); p.click('#startButton'); runFrames(p, 10);
        return c.ok(leftOf(p.q('#bean')) === 40, '10 frames after Start: left ' + (p.q('#bean').style.left || 'not set')); },
      explain: '`requestAnimationFrame(gameLoop)` runs `gameLoop` once, at the next frame. `gameLoop` asks for the frame after that, so the loop keeps going, one move per frame.',
      fix: 'function gameLoop() {\n  if (running) {\n    moveBean();\n    requestAnimationFrame(gameLoop);\n  }\n}' },
    { text: '**Stop** stops the bean where it is', pts: 2,
      test: async c => { const p = await run(c); p.click('#startButton'); runFrames(p, 5); p.click('#stopButton'); const a = leftOf(p.q('#bean')); runFrames(p, 10);
        return c.ok(a === 20 && leftOf(p.q('#bean')) === 20, 'Start, 5 frames, Stop, 10 more frames: left ' + (p.q('#bean').style.left || 'not set') + ' (expected 20px)'); },
      explain: 'With `running` false, `gameLoop` neither moves the bean nor asks for another frame, so the loop ends.',
      fix: 'function stopMoving() {\n  running = false;\n}' },
    { text: 'Clicking **Start** twice does not make the bean go twice as fast', pts: 1,
      test: async c => { const p = await run(c); p.click('#startButton'); p.click('#startButton'); runFrames(p, 10);
        return c.ok(leftOf(p.q('#bean')) === 40, 'Start twice, 10 frames: left ' + (p.q('#bean').style.left || 'not set') + ' (expected 40px)'); },
      explain: 'Each `requestAnimationFrame(gameLoop)` from Start begins its own loop. `if (!running)` lets only the first click start one.',
      fix: 'if (!running) {\n  running = true;\n  requestAnimationFrame(gameLoop);\n}' }
  ],
  quiz: [
    { q: 'Why is `requestAnimationFrame` better than `setInterval(moveBean, 16)` for animation?',
      options: ['It runs in step with the screen’s drawing and pauses in a hidden tab', 'It moves the bean further each time', 'It does not need a function', 'It runs exactly once'],
      answer: 0, explain: 'The browser calls it just before each new frame, so the motion is smooth, and it stops when the tab is not visible.' },
    { q: '`x` is 468, `speed` is 4 and the far end is 470. What are `x` and `speed` after one `moveBean()`?',
      options: ['`472` and `4`', '`468` and `-4`', '`472` and `-4`', '`470` and `0`'],
      answer: 2, explain: '`x` becomes 472, which is past 470, so `speed` flips to -4. The next move brings `x` back to 468.' }
  ]
},

/* ================================================================ 4. CSS @keyframes (students write style.css) */
{
  id: 4, module: 'Stage 3', topic: 'CSS @keyframes and animation', edit: 'css', art: 'img/maple.png',
  title: 'The Animation Corner',
  story: 'Bean Pop needs three small animations: a bean that **pops** (grows and fades away), an order bell that **rings** three times, and a clock that **pulses** red when time is nearly up. CSS draws them; JavaScript only adds a class. This time the JavaScript is given and **you write the CSS**.',
  steps: [
    'The given script adds the class `pop` to the bean, `ring` to the bell, and toggles `hurry` on the clock when you click the buttons. Nothing moves yet, because the CSS for those classes is missing.',
    { text: 'Write the **pop** animation: the bean grows to twice its size and fades to nothing. Then `.pop` plays it once in 0.4 seconds, and `forwards` keeps the last frame, so the bean stays gone:', code: '@keyframes pop {\n  from { transform: scale(1); opacity: 1; }\n  to { transform: scale(2); opacity: 0; }\n}\n\n.pop {\n  animation: pop 0.4s ease-out forwards;\n}' },
    'Write `@keyframes ring` with **four** steps that tip the bell: `0%` `rotate(0deg)`, `25%` `rotate(-20deg)`, `75%` `rotate(20deg)`, `100%` `rotate(0deg)`. Then give `.ring` the animation `ring 0.5s ease-in-out 3` (the 3 means three times).',
    'Write `@keyframes pulse` with one step: at `50%` the clock is `transform: scale(1.3)`. Give `.hurry` the colour `#c0392b` and the animation `pulse 1s infinite`.',
    'Click the three buttons in the preview. The bean comes back after a second (the script removes `pop` again).'
  ],
  practise: ['@keyframes', 'animation', 'transform', 'forwards', 'infinite'],
  starter: {
    html: PAGE('The Animation Corner', `    <h2>The Animation Corner</h2>
    <p class="note">Click a button to play its animation.</p>
    <div class="corner">
      <div class="spot">
        <img id="popBean" class="bean-big" src="img/bean.png" alt="A coffee bean">
        <button id="popButton">Pop the bean</button>
      </div>
      <div class="spot">
        <span id="bell" class="bell">🔔</span>
        <button id="ringButton">Ring the bell</button>
      </div>
      <div class="spot">
        <span id="clock" class="clock">5</span>
        <button id="hurryButton">Hurry up!</button>
      </div>
    </div>`),
    css: CORNER_CSS + CORNER_TODO,
    js: `// Activity 4: The Animation Corner (given: you write style.css)

const popBean = document.getElementById("popBean");
const bell = document.getElementById("bell");
const clock = document.getElementById("clock");

function popIt() {
  popBean.classList.add("pop");
  setTimeout(bringBack, 1000);
}

function bringBack() {
  popBean.classList.remove("pop");
}

function ringBell() {
  bell.classList.add("ring");
}

function stopRinging() {
  bell.classList.remove("ring");
}

function toggleHurry() {
  clock.classList.toggle("hurry");
}

document.getElementById("popButton").addEventListener("click", popIt);
document.getElementById("ringButton").addEventListener("click", ringBell);
bell.addEventListener("animationend", stopRinging);
document.getElementById("hurryButton").addEventListener("click", toggleHurry);
`
  },
  solution: {
    html: null, js: null,
    css: CORNER_CSS + CORNER_DONE
  },
  checks: [
    { text: '`@keyframes pop` ends with the bean **bigger** (`scale`) and **invisible** (`opacity: 0`)', pts: 2,
      test: c => { const k = keyframes(c, 'pop'); if (!k) return c.ok(false, 'no @keyframes pop found');
        const end = frameAt(k, '100%'); const ok = !!end && /scale\(\s*(1\.[5-9]|[2-9])/.test(end.style.transform) && end.style.opacity === '0';
        return c.ok(ok, end ? 'last frame: transform ' + (end.style.transform || 'none') + ', opacity ' + (end.style.opacity || 'not set') : 'no to / 100% frame'); },
      explain: '`@keyframes` names an animation and lists how the element looks at each point: `from` is 0%, `to` is 100%. The browser fills in every frame in between.',
      fix: '@keyframes pop {\n  from { transform: scale(1); opacity: 1; }\n  to { transform: scale(2); opacity: 0; }\n}' },
    { text: '`.pop` plays **pop** in **0.4s**', pts: 2,
      test: c => { const s = withClass(c, '#popBean', 'pop', ['animation-name', 'animation-duration']);
        return c.ok(s['animation-name'] === 'pop' && s['animation-duration'] === '0.4s', 'with class pop: animation-name ' + s['animation-name'] + ', duration ' + s['animation-duration']); },
      explain: 'The `animation` property connects a class to a `@keyframes` by name and says how long one run takes. JavaScript adding the class is what starts it.',
      fix: '.pop {\n  animation: pop 0.4s ease-out forwards;\n}' },
    { text: '`.pop` keeps the last frame (`forwards`), so the popped bean stays gone', pts: 1,
      test: c => { const s = withClass(c, '#popBean', 'pop', ['animation-fill-mode']);
        return c.ok(s['animation-fill-mode'] === 'forwards', 'with class pop: animation-fill-mode ' + s['animation-fill-mode']); },
      explain: 'Without `forwards`, the element jumps back to how it looked before the animation: the bean would grow, fade, and then reappear.',
      fix: 'animation: pop 0.4s ease-out forwards;' },
    { text: '`@keyframes ring` has **four** steps (0%, 25%, 75%, 100%) that `rotate` the bell', pts: 2,
      test: c => { const k = keyframes(c, 'ring'); if (!k) return c.ok(false, 'no @keyframes ring found');
        const keys = [...k.cssRules].map(r => r.keyText); const rot = [...k.cssRules].filter(r => /rotate\(/.test(r.style.transform)).length;
        return c.ok(['0%', '25%', '75%', '100%'].every(x => keys.includes(x)) && rot >= 3, 'steps: ' + keys.join(', ') + '; ' + rot + ' use rotate'); },
      explain: 'A keyframes rule can have as many steps as you like. Left at 25% and right at 75% makes the bell swing.',
      fix: '@keyframes ring {\n  0% { transform: rotate(0deg); }\n  25% { transform: rotate(-20deg); }\n  75% { transform: rotate(20deg); }\n  100% { transform: rotate(0deg); }\n}' },
    { text: '`.ring` plays **ring** in 0.5s, **3** times', pts: 2,
      test: c => { const s = withClass(c, '#bell', 'ring', ['animation-name', 'animation-duration', 'animation-iteration-count']);
        return c.ok(s['animation-name'] === 'ring' && s['animation-duration'] === '0.5s' && s['animation-iteration-count'] === '3', 'with class ring: name ' + s['animation-name'] + ', duration ' + s['animation-duration'] + ', count ' + s['animation-iteration-count']); },
      explain: 'A plain number in `animation` is the **iteration count**: how many times it plays. The given script removes `ring` on `animationend`, after the last time.',
      fix: '.ring {\n  animation: ring 0.5s ease-in-out 3;\n}' },
    { text: '`@keyframes pulse` makes the clock bigger (`scale`) at 50%', pts: 1,
      test: c => { const k = keyframes(c, 'pulse'); if (!k) return c.ok(false, 'no @keyframes pulse found'); const m = frameAt(k, '50%');
        return c.ok(!!m && /scale\(/.test(m.style.transform), m ? '50%: transform ' + (m.style.transform || 'none') : 'no 50% step'); },
      explain: 'With only a 50% step, the browser starts and ends at the element’s normal look, so it grows and shrinks back: a pulse.',
      fix: '@keyframes pulse {\n  50% { transform: scale(1.3); }\n}' },
    { text: '`.hurry` is red (`#c0392b`) and pulses for ever (`infinite`)', pts: 2,
      test: c => { const s = withClass(c, '#clock', 'hurry', ['color', 'animation-name', 'animation-iteration-count']);
        return c.ok(s.color === 'rgb(192, 57, 43)' && s['animation-name'] === 'pulse' && s['animation-iteration-count'] === 'infinite', 'with class hurry: colour ' + s.color + ', animation ' + s['animation-name'] + ', count ' + s['animation-iteration-count']); },
      explain: '`infinite` repeats the animation until the class is removed, which is exactly what a warning should do.',
      fix: '.hurry {\n  color: #c0392b;\n  animation: pulse 1s infinite;\n}' }
  ],
  quiz: [
    { q: 'The JavaScript adds the class `pop`, but nothing moves. Which is the most likely cause?',
      options: ['`@keyframes` cannot be started by JavaScript', 'The name in `animation: pop …` does not match the name after `@keyframes`', 'Images cannot be animated', 'The class must be added twice'],
      answer: 1, explain: 'The animation is found by its name. `@keyframes popp` and `animation: pop` do not match, so nothing plays.' },
    { q: 'What does `animation: ring 0.5s ease-in-out 3;` mean?',
      options: ['Play `ring` 3 times, 0.5 seconds each', 'Play `ring` for 3 seconds', 'Wait 3 seconds, then play `ring`', 'Rotate 3 degrees'],
      answer: 0, explain: 'Name, duration, timing, then the iteration count: 3 runs of half a second.' }
  ]
},

/* ================================================================ 5. random numbers */
{
  id: 5, module: 'Stage 3', topic: 'Random numbers', edit: 'js', art: 'img/beans.png',
  title: 'Hop the Bean',
  story: 'In Bean Pop every new bean appears in a **random** place. `Math.random()` gives a number from 0 up to (but not including) 1; with a little arithmetic it becomes a whole number in any range. The café also wants a **random daily discount** between 5% and 20%.',
  steps: [
    'Given: `field`, `bean`, `spotText`, `hopsText`, `discountText`, `beanSize = 50` and `let hops = 0;`. The bean has `position: absolute`.',
    { text: 'Write `function randomNumber(min, max)`: a random **whole** number from `min` to `max`, both included:', code: 'function randomNumber(min, max) {\n  return Math.floor(Math.random() * (max - min + 1)) + min;\n}' },
    { text: 'Write `function hop()`. Pick `x` and `y` so the whole bean stays inside the field, move the bean there, and show where:', code: 'const x = randomNumber(0, field.clientWidth - beanSize);\nconst y = randomNumber(0, field.clientHeight - beanSize);\nbean.style.left = x + "px";\nbean.style.top = y + "px";\nspotText.textContent = `x = ${x}, y = ${y}`;' },
    'At the end of `hop`, add 1 to `hops` and show `Hops: 1` (the real count) in `hopsText`.',
    'Write `function rollDiscount()`: a random number from **5 to 20**, shown as `Today: 12% off` in `discountText`.',
    'Click **Hop!** and **Roll** several times.'
  ],
  practise: ['Math.random', 'Math.floor', 'a range from min to max', 'clientWidth'],
  starter: {
    html: PAGE('Hop the Bean', `    <h2>Hop the Bean</h2>
    <div id="field" class="field">
      <img id="bean" class="bean" src="img/bean.png" alt="A coffee bean">
    </div>
    <p id="spot" class="note">x = 0, y = 0</p>
    <p id="hops" class="note">Hops: 0</p>
    <div class="row">
      <button id="hopButton">Hop!</button>
      <button id="rollButton">Roll today’s discount</button>
    </div>
    <p id="discount" class="status">Today: no discount yet</p>`),
    css: BASE_CSS + FIELD_CSS,
    js: `// Activity 5: Hop the Bean

const field = document.getElementById("field");
const bean = document.getElementById("bean");
const spotText = document.getElementById("spot");
const hopsText = document.getElementById("hops");
const discountText = document.getElementById("discount");
const beanSize = 50;
let hops = 0;

// 1. randomNumber(min, max): a random whole number from min to max


// 2-3. hop(): a random x and y inside the field; move the bean; show "x = ..., y = ..." and "Hops: ..."


// 4. rollDiscount(): a random number from 5 to 20; show "Today: ...% off"


// ---- given: connect the buttons (do not change) ----
document.getElementById("hopButton").addEventListener("click", hop);
document.getElementById("rollButton").addEventListener("click", rollDiscount);
`
  },
  solution: {
    html: null, css: null,
    js: `// Activity 5: Hop the Bean

const field = document.getElementById("field");
const bean = document.getElementById("bean");
const spotText = document.getElementById("spot");
const hopsText = document.getElementById("hops");
const discountText = document.getElementById("discount");
const beanSize = 50;
let hops = 0;

// 1. randomNumber(min, max): a random whole number from min to max
function randomNumber(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

// 2-3. hop(): a random x and y inside the field; move the bean; show "x = ..., y = ..." and "Hops: ..."
function hop() {
  const x = randomNumber(0, field.clientWidth - beanSize);
  const y = randomNumber(0, field.clientHeight - beanSize);
  bean.style.left = x + "px";
  bean.style.top = y + "px";
  spotText.textContent = \`x = \${x}, y = \${y}\`;
  hops = hops + 1;
  hopsText.textContent = \`Hops: \${hops}\`;
}

// 4. rollDiscount(): a random number from 5 to 20; show "Today: ...% off"
function rollDiscount() {
  const percent = randomNumber(5, 20);
  discountText.textContent = \`Today: \${percent}% off\`;
}

// ---- given: connect the buttons (do not change) ----
document.getElementById("hopButton").addEventListener("click", hop);
document.getElementById("rollButton").addEventListener("click", rollDiscount);
`
  },
  checks: [
    { text: 'The script runs with no errors and has `randomNumber`, `hop` and `rollDiscount`', pts: 1,
      test: c => { const n = ['randomNumber', 'hop', 'rollDiscount']; return c.ok(!c.errors.length && n.every(f => c.fn(f)), c.errors.length ? noErr(c) : fns(c, n)); },
      explain: 'The buttons need `hop` and `rollDiscount`, and both use `randomNumber`.',
      fix: 'function randomNumber(min, max) {\n  …\n}' },
    { text: '`randomNumber(1, 6)` can give **1** and **6**, the smallest and the largest', pts: 2,
      test: c => { if (!c.fn('randomNumber')) return c.ok(false, 'no function named randomNumber'); c.random(0); const a = c.call('randomNumber', 1, 6); c.random(0.9999); const b = c.call('randomNumber', 1, 6);
        return c.ok(a === 1 && b === 6, 'when Math.random() gives 0: ' + JSON.stringify(a) + '; when it gives 0.9999: ' + JSON.stringify(b)); },
      explain: '`Math.random()` is never 1, so `Math.random() * 6` is below 6. `Math.floor` turns it into 0 to 5, and `+ 1` makes it 1 to 6. Without the `+ 1` inside the brackets, 6 could never come up.',
      fix: 'return Math.floor(Math.random() * (max - min + 1)) + min;' },
    { text: '`randomNumber` gives **whole** numbers spread evenly (it uses `Math.floor`, not `Math.round`)', pts: 1,
      test: c => { if (!c.fn('randomNumber')) return c.ok(false, 'no function named randomNumber'); c.random(0.15); const a = c.call('randomNumber', 1, 6); c.random(0.45); const b = c.call('randomNumber', 1, 6);
        return c.ok(a === 1 && b === 3, 'when Math.random() gives 0.15 and 0.45, randomNumber(1, 6) gave ' + JSON.stringify(a) + ' and ' + JSON.stringify(b) + ' (expected 1 and 3)'); },
      explain: '`Math.round` would give the end numbers only half as often as the middle ones (and can go one too high). `Math.floor` gives every number the same chance.',
      fix: 'Math.floor(Math.random() * (max - min + 1)) + min' },
    { text: '`randomNumber(5, 20)` stays between **5** and **20**', pts: 2,
      test: c => { if (!c.fn('randomNumber')) return c.ok(false, 'no function named randomNumber'); c.random(0); const a = c.call('randomNumber', 5, 20); c.random(0.9999); const b = c.call('randomNumber', 5, 20);
        return c.ok(a === 5 && b === 20, 'lowest ' + JSON.stringify(a) + ', highest ' + JSON.stringify(b)); },
      explain: '`(max - min + 1)` is how many numbers are in the range (16 here), and `+ min` moves the range up so it starts at 5.',
      fix: 'return Math.floor(Math.random() * (max - min + 1)) + min;' },
    { text: '**Hop!** keeps the whole bean inside the field, even at the far corner', pts: 2,
      test: c => { const f = c.q('#field'); c.random(0.9999); c.click('#hopButton'); const b = c.q('#bean'); const wx = f.clientWidth - 50, wy = f.clientHeight - 50;
        return c.ok(leftOf(b) === wx && topOf(b) === wy, 'highest random spot: left ' + (b.style.left || 'not set') + ', top ' + (b.style.top || 'not set') + ' (expected ' + wx + 'px, ' + wy + 'px)'); },
      explain: '`left` and `top` place the bean’s top-left corner, so the largest `x` is the field width **minus** the bean size; otherwise half the bean would hang outside.',
      fix: 'const x = randomNumber(0, field.clientWidth - beanSize);\nconst y = randomNumber(0, field.clientHeight - beanSize);' },
    { text: 'The text shows the spot, e.g. **x = 252, y = 95**, and **Hops:** counts the hops', pts: 1,
      test: c => { const f = c.q('#field'); ev(c, 'hops = 0'); c.random(0.5); c.click('#hopButton'); c.click('#hopButton'); c.click('#hopButton');
        const x = Math.floor(0.5 * (f.clientWidth - 49)), y = Math.floor(0.5 * (f.clientHeight - 49));
        return c.ok(same(c.text('#spot'), 'x = ' + x + ', y = ' + y) && same(c.text('#hops'), 'Hops: 3'), 'after 3 hops: ' + q2(c.text('#spot')) + ', ' + q2(c.text('#hops')) + ' (expected x = ' + x + ', y = ' + y + ' and Hops: 3)'); },
      explain: 'Keep the random numbers in `x` and `y`, then use them both to move the bean and to write the text, so the two always agree.',
      fix: 'spotText.textContent = `x = ${x}, y = ${y}`;\nhops = hops + 1;\nhopsText.textContent = `Hops: ${hops}`;' },
    { text: '**Roll** shows a discount from **5%** to **20%**', pts: 2,
      test: c => { c.random(0); c.click('#rollButton'); const a = c.text('#discount'); c.random(0.9999); c.click('#rollButton'); const b = c.text('#discount');
        return c.ok(same(a, 'Today: 5% off') && same(b, 'Today: 20% off'), 'lowest roll ' + q2(a) + ', highest ' + q2(b)); },
      explain: 'One general `randomNumber(min, max)` works for spots, discounts, and dice: write it once, use it everywhere.',
      fix: 'const percent = randomNumber(5, 20);\ndiscountText.textContent = `Today: ${percent}% off`;' }
  ],
  quiz: [
    { q: 'Which values can `Math.floor(Math.random() * 3)` give?',
      options: ['`1`, `2`, `3`', '`0`, `1`, `2`', '`0`, `1`, `2`, `3`', 'Any number from 0 to 3, like `1.7`'],
      answer: 1, explain: '`Math.random() * 3` is from 0 up to (not including) 3, and `Math.floor` cuts off the decimals: 0, 1 or 2.' },
    { q: 'The field is 554 px wide and the bean is 50 px. What is the largest `left` that keeps the bean fully inside?',
      options: ['`554`', '`529`', '`504`', '`50`'],
      answer: 2, explain: '`left` is the bean’s left edge; its right edge is 50 px further, so 554 − 50 = 504.' }
  ]
},

/* ================================================================ 6. class basics */
{
  id: 6, module: 'Stage 4', topic: 'Classes: constructor, this, methods', edit: 'js', art: 'img/barista.png',
  title: 'Order Tickets',
  story: 'Every order at the counter has the same parts: a **name**, a **drink**, and a **size**, and every order can work out its **price** and print its **ticket**. A `class` is the blueprint for that kind of object; `new Order(...)` builds one. Prices: small **$3.50**, medium **$4.25**, large **$5.00**.',
  steps: [
    { text: 'Write `class Order`. Its `constructor` stores the three values on the new object with `this`, and every order starts not ready:', code: 'class Order {\n  constructor(name, drink, size) {\n    this.name = name;\n    this.drink = drink;\n    this.size = size;\n    this.ready = false;\n  }\n}' },
    'Inside the class, add the method `price()`: return `3.5` if `this.size` is `"small"`, `4.25` if it is `"medium"`, and `5` otherwise.',
    { text: 'Add the method `ticket()`. It returns the order as text; a method can call another method with `this`:', code: 'ticket() {\n  return `${this.name}: ${this.size} ${this.drink} ($${this.price().toFixed(2)})`;\n}' },
    'Below the class, make `const orders`: an array of three orders, `new Order("Sam", "latte", "large")`, `new Order("Priya", "mocha", "small")` and `new Order("Leo", "chai", "medium")`.',
    'Write `function showTickets()`: for each order, add an `<li>` with `order.ticket()` to `ticketList`, and add `order.price()` to a total. Then show `Total: $12.75` (with `toFixed(2)`) in `totalText`. Call `showTickets()` at the end.'
  ],
  practise: ['class', 'constructor', 'this', 'methods', 'new'],
  starter: {
    html: PAGE('Order Tickets', `    <h2>Order Tickets</h2>
    <ul id="tickets" class="tickets"></ul>
    <p id="total" class="status">Total: $0.00</p>`),
    css: BASE_CSS + `
.tickets {
  padding: 0;
  list-style: none;
}

.tickets li {
  margin-bottom: 8px;
  padding: 10px 14px;
  background-color: #ffffff;
  border: 2px dashed #c9b8a6;
  border-radius: 8px;
  font-family: "Courier New", monospace;
}
`,
    js: `// Activity 6: Order Tickets

const ticketList = document.getElementById("tickets");
const totalText = document.getElementById("total");

// 1-3. class Order: constructor(name, drink, size), price(), ticket()


// 4. const orders: three orders made with new


// 5. showTickets(): one <li> per order, then the total; call it

`
  },
  solution: {
    html: null, css: null,
    js: `// Activity 6: Order Tickets

const ticketList = document.getElementById("tickets");
const totalText = document.getElementById("total");

// 1-3. class Order: constructor(name, drink, size), price(), ticket()
class Order {
  constructor(name, drink, size) {
    this.name = name;
    this.drink = drink;
    this.size = size;
    this.ready = false;
  }

  price() {
    if (this.size === "small") {
      return 3.5;
    } else if (this.size === "medium") {
      return 4.25;
    }
    return 5;
  }

  ticket() {
    return \`\${this.name}: \${this.size} \${this.drink} ($\${this.price().toFixed(2)})\`;
  }
}

// 4. const orders: three orders made with new
const orders = [
  new Order("Sam", "latte", "large"),
  new Order("Priya", "mocha", "small"),
  new Order("Leo", "chai", "medium")
];

// 5. showTickets(): one <li> per order, then the total; call it
function showTickets() {
  let total = 0;
  for (const order of orders) {
    const item = document.createElement("li");
    item.textContent = order.ticket();
    ticketList.appendChild(item);
    total = total + order.price();
  }
  totalText.textContent = \`Total: $\${total.toFixed(2)}\`;
}

showTickets();
`
  },
  checks: [
    { text: 'The script runs with no errors, and `Order` is a **class**', pts: 1,
      test: c => c.ok(!c.errors.length && isClass(c, 'Order'), c.errors.length ? noErr(c) : isClass(c, 'Order') ? 'class Order found' : 'no class named Order'),
      explain: '`class Order { … }` makes a blueprint. Every object built from it gets the same properties and methods.',
      fix: 'class Order {\n  constructor(name, drink, size) {\n    …\n  }\n}' },
    { text: '`new Order("Ana", "latte", "small")` has `name`, `drink`, `size`, and `ready` is `false`', pts: 2,
      test: c => { if (!isClass(c, 'Order')) return c.ok(false, 'no class named Order'); const o = ev(c, 'new Order("Ana", "latte", "small")');
        return c.ok(o.name === 'Ana' && o.drink === 'latte' && o.size === 'small' && o.ready === false, 'the new order: ' + JSON.stringify(o)); },
      explain: '`new` makes an empty object and runs the `constructor`, where `this` **is** that new object. `this.name = name` stores the value on it.',
      fix: 'constructor(name, drink, size) {\n  this.name = name;\n  this.drink = drink;\n  this.size = size;\n  this.ready = false;\n}' },
    { text: '`price()` gives **3.5**, **4.25** and **5** for small, medium and large', pts: 2,
      test: c => { if (!isClass(c, 'Order')) return c.ok(false, 'no class named Order'); const p = ev(c, '["small", "medium", "large"].map(s => { const o = new Order("Ana", "latte", s); return typeof o.price === "function" ? o.price() : "no price()"; })');
        return c.ok(p[0] === 3.5 && p[1] === 4.25 && p[2] === 5, 'small, medium, large: ' + p.map(x => JSON.stringify(x)).join(', ')); },
      explain: 'A method is a function that belongs to the object; `this.size` reads the size of **the order it was called on**.',
      fix: 'price() {\n  if (this.size === "small") {\n    return 3.5;\n  } else if (this.size === "medium") {\n    return 4.25;\n  }\n  return 5;\n}' },
    { text: '`ticket()` gives **Ana: small latte ($3.50)**', pts: 2,
      test: c => { if (!isClass(c, 'Order')) return c.ok(false, 'no class named Order'); const t = ev(c, '(() => { const o = new Order("Ana", "latte", "small"); return typeof o.ticket === "function" ? o.ticket() : "no ticket()"; })()');
        return c.ok(same(t, 'Ana: small latte ($3.50)') && /3\.50/.test(t), 'ticket(): ' + q2(t)); },
      explain: 'Inside a method, `this.price()` calls another method of the same object. `toFixed(2)` writes the price with two decimals: `3.50`.',
      fix: 'ticket() {\n  return `${this.name}: ${this.size} ${this.drink} ($${this.price().toFixed(2)})`;\n}' },
    { text: '`orders` holds the **three** orders, each made with `new Order`', pts: 1,
      test: c => { const o = val(c, 'orders'), K = val(c, 'Order'); const n = Array.isArray(o) && typeof K === 'function' ? o.filter(x => x instanceof K).length : 0;
        return c.ok(Array.isArray(o) && o.length === 3 && n === 3 && o.map(x => x.name).join() === 'Sam,Priya,Leo', Array.isArray(o) ? o.length + ' item(s), ' + n + ' made from Order: ' + o.map(x => x && x.name).join(', ') : 'no array named orders'); },
      explain: 'An array of objects is how a program keeps “many of the same thing”. Each `new Order(...)` is a separate object with its own values.',
      fix: 'const orders = [\n  new Order("Sam", "latte", "large"),\n  new Order("Priya", "mocha", "small"),\n  new Order("Leo", "chai", "medium")\n];' },
    { text: 'The page lists the three tickets, the first **Sam: large latte ($5.00)**', pts: 1,
      test: c => { const li = c.qa('#tickets li').map(l => l.textContent.trim());
        return c.ok(li.length === 3 && same(li[0], 'Sam: large latte ($5.00)') && same(li[2], 'Leo: medium chai ($4.25)'), li.length + ' ticket(s): ' + (li.join(' | ') || 'none')); },
      explain: 'The loop calls the **same** method on every object, and each answers with its own values.',
      fix: 'for (const order of orders) {\n  const item = document.createElement("li");\n  item.textContent = order.ticket();\n  ticketList.appendChild(item);\n}' },
    { text: 'The total says **Total: $12.75**', pts: 1,
      test: c => c.ok(same(c.text('#total'), 'Total: $12.75') && /12\.75/.test(c.text('#total')), '#total shows ' + q2(c.text('#total'))),
      explain: 'Add each `order.price()` to a running total inside the same loop, then show it once after the loop.',
      fix: 'total = total + order.price();\n…\ntotalText.textContent = `Total: $${total.toFixed(2)}`;' }
  ],
  quiz: [
    { q: 'Inside `constructor(name, drink, size)`, what is `this`?',
      options: ['The class `Order` itself', 'The new object that `new` is building', 'The page’s `window`', 'The first argument, `name`'],
      answer: 1, explain: '`new Order(...)` creates a fresh object and runs the constructor with `this` set to it.' },
    { q: 'What is the difference between `order.price` and `order.price()`?',
      options: ['None', '`order.price` is the method itself; `order.price()` calls it and gives the number', '`order.price()` is a property', '`order.price` gives the price with two decimals'],
      answer: 1, explain: 'Without brackets you get the function; with brackets it runs and returns its result.' }
  ]
},

/* ================================================================ 7. class + array + animation */
{
  id: 7, module: 'Stage 4', topic: 'Objects that move', edit: 'js', art: 'img/pourover.png',
  title: 'The Bean Swarm',
  story: 'One bean needed `x`, `y`, two speeds, and an image. Four beans would need sixteen variables… unless each bean is an **object** that keeps its own values. A `Bean` class makes every bean, and one loop moves them all.',
  steps: [
    { text: 'Write `class Bean`. The `constructor(x, y, speedX, speedY)` stores the four values and makes the bean’s own `<img>`:', code: 'this.img = document.createElement("img");\nthis.img.src = "img/bean.png";\nthis.img.alt = "A coffee bean";\nthis.img.className = "bean";\nfield.appendChild(this.img);\nthis.render();' },
    'Add the method `render()`: set `this.img.style.left` to `this.x` px and `this.img.style.top` to `this.y` px.',
    'Add the method `move()`: add `speedX` to `x` and `speedY` to `y`; flip `speedX` if `x` is below 0 or above `field.clientWidth - beanSize`; flip `speedY` the same way with `field.clientHeight`; then `this.render()`.',
    'Make `const beans`: `new Bean(10, 10, 3, 2)`, `new Bean(200, 60, -2, 3)`, `new Bean(400, 150, 4, -2)` and `new Bean(100, 180, -3, -3)`. Show `Beans: 4` (use `beans.length`) in `countText`.',
    'In the given `gameLoop`, where the comment is, move **every** bean: `for (const bean of beans) { bean.move(); }`.',
    'Click Start: four beans bounce around on their own.'
  ],
  practise: ['class', 'methods', 'an array of objects', 'for...of', 'requestAnimationFrame'],
  starter: {
    html: PAGE('The Bean Swarm', `    <h2>The Bean Swarm</h2>
    <div id="field" class="field"></div>
    <p id="count" class="note">Beans: 0</p>
    <div class="row">
      <button id="startButton">Start</button>
      <button id="stopButton">Stop</button>
    </div>`),
    css: BASE_CSS + FIELD_CSS,
    js: `// Activity 7: The Bean Swarm

const field = document.getElementById("field");
const countText = document.getElementById("count");
const beanSize = 50;
let running = false;

// 1-3. class Bean: constructor(x, y, speedX, speedY) with its own <img>, render(), move()


// 4. const beans: four beans; show "Beans: 4"


// ---- the loop: fill in the marked line ----
function gameLoop() {
  if (running) {
    // 5. move every bean

    requestAnimationFrame(gameLoop);
  }
}

// ---- given: Start and Stop (do not change) ----
function startMoving() {
  if (!running) {
    running = true;
    requestAnimationFrame(gameLoop);
  }
}

function stopMoving() {
  running = false;
}

document.getElementById("startButton").addEventListener("click", startMoving);
document.getElementById("stopButton").addEventListener("click", stopMoving);
`
  },
  solution: {
    html: null, css: null,
    js: `// Activity 7: The Bean Swarm

const field = document.getElementById("field");
const countText = document.getElementById("count");
const beanSize = 50;
let running = false;

// 1-3. class Bean: constructor(x, y, speedX, speedY) with its own <img>, render(), move()
class Bean {
  constructor(x, y, speedX, speedY) {
    this.x = x;
    this.y = y;
    this.speedX = speedX;
    this.speedY = speedY;
    this.img = document.createElement("img");
    this.img.src = "img/bean.png";
    this.img.alt = "A coffee bean";
    this.img.className = "bean";
    field.appendChild(this.img);
    this.render();
  }

  render() {
    this.img.style.left = this.x + "px";
    this.img.style.top = this.y + "px";
  }

  move() {
    this.x = this.x + this.speedX;
    this.y = this.y + this.speedY;
    if (this.x < 0 || this.x > field.clientWidth - beanSize) {
      this.speedX = -this.speedX;
    }
    if (this.y < 0 || this.y > field.clientHeight - beanSize) {
      this.speedY = -this.speedY;
    }
    this.render();
  }
}

// 4. const beans: four beans; show "Beans: 4"
const beans = [
  new Bean(10, 10, 3, 2),
  new Bean(200, 60, -2, 3),
  new Bean(400, 150, 4, -2),
  new Bean(100, 180, -3, -3)
];
countText.textContent = \`Beans: \${beans.length}\`;

// ---- the loop: fill in the marked line ----
function gameLoop() {
  if (running) {
    // 5. move every bean
    for (const bean of beans) {
      bean.move();
    }
    requestAnimationFrame(gameLoop);
  }
}

// ---- given: Start and Stop (do not change) ----
function startMoving() {
  if (!running) {
    running = true;
    requestAnimationFrame(gameLoop);
  }
}

function stopMoving() {
  running = false;
}

document.getElementById("startButton").addEventListener("click", startMoving);
document.getElementById("stopButton").addEventListener("click", stopMoving);
`
  },
  checks: [
    { text: 'The script runs with no errors, and `Bean` is a **class**', pts: 1,
      test: c => c.ok(!c.errors.length && isClass(c, 'Bean'), c.errors.length ? noErr(c) : isClass(c, 'Bean') ? 'class Bean found' : 'no class named Bean'),
      explain: 'A class must be written **before** the line that uses `new Bean(...)`: unlike a function, a class cannot be used above its definition.',
      fix: 'class Bean {\n  constructor(x, y, speedX, speedY) {\n    …\n  }\n}' },
    { text: 'The page starts with **4** bean images in the field and says **Beans: 4**', pts: 2,
      test: c => { const n = c.qa('#field img.bean').length; return c.ok(n === 4 && same(c.text('#count'), 'Beans: 4'), n + ' bean image(s) in #field; #count shows ' + q2(c.text('#count'))); },
      explain: 'Each `new Bean(...)` runs the constructor once, so each bean makes and adds its **own** image.',
      fix: 'this.img = document.createElement("img");\n…\nfield.appendChild(this.img);' },
    { text: '`new Bean(30, 40, 1, 1)` keeps its values and draws its image at left **30px**, top **40px**', pts: 2,
      test: async c => { const p = await run(c); if (!isClass(p, 'Bean')) return c.ok(false, 'no class named Bean'); const b = ev(p, 'new Bean(30, 40, 1, 1)'); const img = b && b.img;
        const ok = b.x === 30 && b.y === 40 && b.speedX === 1 && b.speedY === 1 && !!img && img.parentElement === p.q('#field') && leftOf(img) === 30 && topOf(img) === 40;
        return c.ok(ok, 'x ' + b.x + ', y ' + b.y + ', speeds ' + b.speedX + '/' + b.speedY + '; img ' + (img ? (img.parentElement === p.q('#field') ? 'in the field' : 'not in the field') + ' at ' + (img.style.left || '?') + ', ' + (img.style.top || '?') : 'missing')); },
      explain: '`render()` copies the object’s `x` and `y` onto its image. Calling it at the end of the constructor shows the bean in the right place straight away.',
      fix: 'render() {\n  this.img.style.left = this.x + "px";\n  this.img.style.top = this.y + "px";\n}' },
    { text: '`move()` changes `x` and `y` by the speeds and redraws the bean', pts: 2,
      test: async c => { const p = await run(c); if (!isClass(p, 'Bean')) return c.ok(false, 'no class named Bean');
        const r = ev(p, '(() => { const b = new Bean(30, 40, 5, -2); if (typeof b.move !== "function") return null; b.move(); return [b.x, b.y, b.img.style.left, b.img.style.top]; })()');
        return c.ok(!!r && r[0] === 35 && r[1] === 38 && r[2] === '35px' && r[3] === '38px', r ? 'after move(): x ' + r[0] + ', y ' + r[1] + ', img at ' + r[2] + ', ' + r[3] : 'no move() method'); },
      explain: '`this.x = this.x + this.speedX` changes **this** bean only; the other beans keep their own values.',
      fix: 'move() {\n  this.x = this.x + this.speedX;\n  this.y = this.y + this.speedY;\n  …\n  this.render();\n}' },
    { text: 'A bean bounces off the sides **and** off the top and bottom', pts: 2,
      test: async c => { const p = await run(c); if (!isClass(p, 'Bean')) return c.ok(false, 'no class named Bean'); const f = p.q('#field');
        const r = ev(p, '(() => { const b = new Bean(' + (f.clientWidth - 52) + ', 1, 4, -4); if (typeof b.move !== "function") return null; b.move(); return [b.speedX, b.speedY]; })()');
        return c.ok(!!r && r[0] === -4 && r[1] === 4, r ? 'a bean near the right edge and the top, after one move: speedX ' + r[0] + ', speedY ' + r[1] + ' (expected -4 and 4)' : 'no move() method'); },
      explain: 'The two directions are separate: `speedX` flips at the left and right walls (`clientWidth`), `speedY` at the top and bottom (`clientHeight`).',
      fix: 'if (this.x < 0 || this.x > field.clientWidth - beanSize) {\n  this.speedX = -this.speedX;\n}\nif (this.y < 0 || this.y > field.clientHeight - beanSize) {\n  this.speedY = -this.speedY;\n}' },
    { text: '**Start** moves **every** bean: 10 frames later the first is at (40, 30) and the third at (440, 130)', pts: 2,
      test: async c => { const p = await run(c); p.click('#startButton'); runFrames(p, 10); const im = p.qa('#field img');
        const at = i => im[i] ? '(' + leftOf(im[i]) + ', ' + topOf(im[i]) + ')' : 'missing';
        return c.ok(!!im[2] && leftOf(im[0]) === 40 && topOf(im[0]) === 30 && leftOf(im[2]) === 440 && topOf(im[2]) === 130, '10 frames after Start: first bean ' + at(0) + ', third bean ' + at(2)); },
      explain: 'Each frame, `for (const bean of beans)` calls `move()` on every object in the array, so adding a fifth bean needs no new loop code.',
      fix: 'for (const bean of beans) {\n  bean.move();\n}' }
  ],
  quiz: [
    { q: 'Two beans are made with `new Bean(...)`. One of them calls `move()`. What happens to the other one?',
      options: ['It moves too, because they share the class', 'Nothing: each object has its own `x`, `y` and speeds', 'It moves back', 'It is removed'],
      answer: 1, explain: 'The class is shared, but the values are not: `this` inside `move()` is only the bean it was called on.' },
    { q: 'The script uses `new Bean(10, 10, 3, 2)` on line 5, but `class Bean` is written on line 20. What happens?',
      options: ['It works, like a function', 'An error: the class cannot be used before it is defined', 'The bean is made without an image', 'The browser waits for line 20'],
      answer: 1, explain: 'Function declarations are hoisted; classes are not. Write the class first, then use it.' }
  ]
},

/* ================================================================ 8. extends + super */
{
  id: 8, module: 'Stage 5', topic: 'Inheritance: extends and super', edit: 'js', art: 'img/cupping.png',
  title: 'Golden and Burnt Beans',
  story: 'Bean Pop has two special beans. A **golden** bean is worth **5** points; a **burnt** bean **costs 3**. Each is still a bean (same image, same place, same pop), with a few changes. `extends` makes a new class from an existing one, and `super` reaches the parent’s version.',
  steps: [
    'The `Bean` class is given: it stores `x` and `y`, has `points = 1`, makes its image, and its `pop()` adds the class `popped`, shows `+1`, and **returns** the points. The click handler at the end adds what `pop()` returns to the score.',
    { text: 'Write `class GoldenBean extends Bean`. Its constructor first runs the parent’s constructor with `super(x, y)`; only after that may it use `this`:', code: 'class GoldenBean extends Bean {\n  constructor(x, y) {\n    super(x, y);\n    this.points = 5;\n    this.img.src = "img/golden-bean.png";\n    this.img.alt = "A golden coffee bean";\n  }\n}' },
    { text: 'Give `GoldenBean` its own `pop()`. It does everything a normal pop does (`super.pop()`), then changes the message:', code: 'pop() {\n  const points = super.pop();\n  messageText.textContent = "Golden bean! +5";\n  return points;\n}' },
    'Write `class BurntBean extends Bean` the same way: `points` is `-3`, the picture is `img/burnt-bean.png` (alt `A burnt coffee bean`), and its `pop()` shows `Burnt bean! -3`.',
    'In `const beans`, make the **second** bean a `GoldenBean` and the **third** a `BurntBean` (same x and y). Click the beans in the preview.'
  ],
  practise: ['extends', 'super()', 'super.pop()', 'overriding a method'],
  starter: {
    html: PAGE('Golden and Burnt Beans', `    <h2>Golden and Burnt Beans</h2>
    <p class="note">Click the beans. Golden beans are worth 5; burnt beans cost 3.</p>
    <div id="field" class="field"></div>
    <p id="score" class="status">Score: 0</p>
    <p id="message" class="note">&nbsp;</p>`),
    css: BASE_CSS + FIELD_CSS + `
.bean.popped {
  opacity: 0;
  transform: scale(2);
  transition: all 0.3s;
  cursor: default;
}
`,
    js: `// Activity 8: Golden and Burnt Beans

const field = document.getElementById("field");
const scoreText = document.getElementById("score");
const messageText = document.getElementById("message");
let score = 0;

// ---- given: the plain bean (do not change) ----
class Bean {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.points = 1;
    this.img = document.createElement("img");
    this.img.src = "img/bean.png";
    this.img.alt = "A coffee bean";
    this.img.className = "bean";
    this.img.style.left = x + "px";
    this.img.style.top = y + "px";
    field.appendChild(this.img);
  }

  pop() {
    this.img.classList.add("popped");
    messageText.textContent = \`+\${this.points}\`;
    return this.points;
  }
}

// 1-2. class GoldenBean extends Bean: points 5, golden picture, its own pop()


// 3. class BurntBean extends Bean: points -3, burnt picture, its own pop()


// 4. the beans: make the second a GoldenBean and the third a BurntBean
const beans = [
  new Bean(30, 30),
  new Bean(160, 120),
  new Bean(300, 40),
  new Bean(440, 150)
];

// ---- given: one listener for the whole field (do not change) ----
function handleFieldClick(event) {
  for (const bean of beans) {
    if (bean.img === event.target && !bean.img.classList.contains("popped")) {
      score = score + bean.pop();
      scoreText.textContent = \`Score: \${score}\`;
    }
  }
}

field.addEventListener("click", handleFieldClick);
`
  },
  solution: {
    html: null, css: null,
    js: `// Activity 8: Golden and Burnt Beans

const field = document.getElementById("field");
const scoreText = document.getElementById("score");
const messageText = document.getElementById("message");
let score = 0;

// ---- given: the plain bean (do not change) ----
class Bean {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.points = 1;
    this.img = document.createElement("img");
    this.img.src = "img/bean.png";
    this.img.alt = "A coffee bean";
    this.img.className = "bean";
    this.img.style.left = x + "px";
    this.img.style.top = y + "px";
    field.appendChild(this.img);
  }

  pop() {
    this.img.classList.add("popped");
    messageText.textContent = \`+\${this.points}\`;
    return this.points;
  }
}

// 1-2. class GoldenBean extends Bean: points 5, golden picture, its own pop()
class GoldenBean extends Bean {
  constructor(x, y) {
    super(x, y);
    this.points = 5;
    this.img.src = "img/golden-bean.png";
    this.img.alt = "A golden coffee bean";
  }

  pop() {
    const points = super.pop();
    messageText.textContent = "Golden bean! +5";
    return points;
  }
}

// 3. class BurntBean extends Bean: points -3, burnt picture, its own pop()
class BurntBean extends Bean {
  constructor(x, y) {
    super(x, y);
    this.points = -3;
    this.img.src = "img/burnt-bean.png";
    this.img.alt = "A burnt coffee bean";
  }

  pop() {
    const points = super.pop();
    messageText.textContent = "Burnt bean! -3";
    return points;
  }
}

// 4. the beans: make the second a GoldenBean and the third a BurntBean
const beans = [
  new Bean(30, 30),
  new GoldenBean(160, 120),
  new BurntBean(300, 40),
  new Bean(440, 150)
];

// ---- given: one listener for the whole field (do not change) ----
function handleFieldClick(event) {
  for (const bean of beans) {
    if (bean.img === event.target && !bean.img.classList.contains("popped")) {
      score = score + bean.pop();
      scoreText.textContent = \`Score: \${score}\`;
    }
  }
}

field.addEventListener("click", handleFieldClick);
`
  },
  checks: [
    { text: 'The script runs with no errors, and `GoldenBean` and `BurntBean` are classes', pts: 1,
      test: c => c.ok(!c.errors.length && isClass(c, 'GoldenBean') && isClass(c, 'BurntBean'), c.errors.length ? noErr(c) : ['GoldenBean', 'BurntBean'].map(n => n + (isClass(c, n) ? ' found' : ' missing')).join(', ')),
      explain: 'Forgetting `super(x, y)` gives the error “Must call super constructor … before accessing this”: the parent has to build the object first.',
      fix: 'class GoldenBean extends Bean {\n  constructor(x, y) {\n    super(x, y);\n    …\n  }\n}' },
    { text: 'A `GoldenBean` **is a** `Bean`, worth **5**, with the golden picture in the field', pts: 2,
      test: async c => { const p = await run(c); if (!isClass(p, 'GoldenBean')) return c.ok(false, 'no class named GoldenBean');
        const b = ev(p, 'new GoldenBean(10, 20)'), B = val(p, 'Bean'); const img = b.img;
        const ok = b instanceof B && b.points === 5 && !!img && /golden-bean\.png$/.test(img.getAttribute('src') || '') && img.parentElement === p.q('#field') && leftOf(img) === 10;
        return c.ok(ok, (b instanceof B ? 'is a Bean' : 'not a Bean (no extends?)') + ', points ' + JSON.stringify(b.points) + ', picture ' + (img ? img.getAttribute('src') : 'none') + (img && img.parentElement === p.q('#field') ? ', in the field' : ', not in the field')); },
      explain: '`extends Bean` gives `GoldenBean` everything `Bean` has. `super(x, y)` runs the parent’s constructor (which makes the image); then the child changes `points` and the picture.',
      fix: 'constructor(x, y) {\n  super(x, y);\n  this.points = 5;\n  this.img.src = "img/golden-bean.png";\n}' },
    { text: 'A `BurntBean` **is a** `Bean`, worth **-3**, with the burnt picture', pts: 1,
      test: async c => { const p = await run(c); if (!isClass(p, 'BurntBean')) return c.ok(false, 'no class named BurntBean');
        const b = ev(p, 'new BurntBean(10, 20)'), B = val(p, 'Bean'); const img = b.img;
        return c.ok(b instanceof B && b.points === -3 && !!img && /burnt-bean\.png$/.test(img.getAttribute('src') || ''), (b instanceof B ? 'is a Bean' : 'not a Bean') + ', points ' + JSON.stringify(b.points) + ', picture ' + (img ? img.getAttribute('src') : 'none')); },
      explain: 'A negative number of points works with the same `score = score + bean.pop()`: adding -3 takes 3 away.',
      fix: 'class BurntBean extends Bean {\n  constructor(x, y) {\n    super(x, y);\n    this.points = -3;\n    this.img.src = "img/burnt-bean.png";\n  }\n}' },
    { text: '`beans` has a `GoldenBean` second and a `BurntBean` third; the others are plain beans', pts: 1,
      test: c => { const a = val(c, 'beans'); if (!Array.isArray(a)) return c.ok(false, 'no array named beans'); const names = a.map(b => b && b.constructor ? b.constructor.name : typeof b);
        return c.ok(names.join() === 'Bean,GoldenBean,BurntBean,Bean', 'the beans are: ' + names.join(', ')); },
      explain: 'All four live in one array because they are all beans: the loop in `handleFieldClick` treats them the same way.',
      fix: 'const beans = [\n  new Bean(30, 30),\n  new GoldenBean(160, 120),\n  new BurntBean(300, 40),\n  new Bean(440, 150)\n];' },
    { text: 'Clicking the golden bean adds **5**, says **Golden bean! +5**, and pops it', pts: 2,
      test: async c => { const p = await run(c); const a = ev(p, 'typeof beans !== "undefined" ? beans : []'); if (!a[1]) return c.ok(false, 'no second bean');
        p.click(a[1].img); return c.ok(same(p.text('#score'), 'Score: 5') && same(p.text('#message'), 'Golden bean! +5') && a[1].img.classList.contains('popped'), 'after clicking the second bean: ' + q2(p.text('#score')) + ', message ' + q2(p.text('#message')) + ', ' + (a[1].img.classList.contains('popped') ? 'popped' : 'not popped')); },
      explain: 'A child’s method with the same name **replaces** the parent’s. `super.pop()` runs the parent’s version too, so the bean still gets `popped` and returns its points.',
      fix: 'pop() {\n  const points = super.pop();\n  messageText.textContent = "Golden bean! +5";\n  return points;\n}' },
    { text: 'Clicking the burnt bean takes **3** away and says **Burnt bean! -3**', pts: 1,
      test: async c => { const p = await run(c); const a = ev(p, 'typeof beans !== "undefined" ? beans : []'); if (!a[2]) return c.ok(false, 'no third bean');
        p.click(a[2].img); return c.ok(same(p.text('#score'), 'Score: -3') && same(p.text('#message'), 'Burnt bean! -3'), 'after clicking the third bean: ' + q2(p.text('#score')) + ', message ' + q2(p.text('#message'))); },
      explain: 'The message is set **after** `super.pop()`, because the parent’s `pop()` writes `+-3` first.',
      fix: 'pop() {\n  const points = super.pop();\n  messageText.textContent = "Burnt bean! -3";\n  return points;\n}' },
    { text: 'A popped golden bean cannot be scored twice', pts: 1,
      test: async c => { const p = await run(c); const a = ev(p, 'typeof beans !== "undefined" ? beans : []'); if (!a[1]) return c.ok(false, 'no second bean');
        p.click(a[1].img); p.click(a[1].img); return c.ok(same(p.text('#score'), 'Score: 5'), 'after clicking the golden bean twice: ' + q2(p.text('#score'))); },
      explain: 'The click handler skips beans with the class `popped`, which only the parent’s `pop()` adds. Without `super.pop()`, the golden bean would never be marked.',
      fix: 'const points = super.pop();' }
  ],
  quiz: [
    { q: 'In a child class’s constructor, why must `super(x, y)` come before `this.points = 5`?',
      options: ['It is only a style rule', 'The parent’s constructor builds the object; `this` does not exist until it has run', '`super` resets `points` to 1 afterwards', 'So the image loads faster'],
      answer: 1, explain: 'In a class that `extends` another, using `this` before `super()` is an error.' },
    { q: '`GoldenBean` has its own `pop()`. A golden bean is clicked. Which `pop()` runs?',
      options: ['Only `Bean`’s', 'Only `GoldenBean`’s, unless it calls `super.pop()`', 'Both, always, in that order', 'Neither'],
      answer: 1, explain: 'The child’s method overrides the parent’s. `super.pop()` is how the child runs the parent’s version as well.' }
  ]
},

/* ================================================================ 9. localStorage */
{
  id: 9, module: 'Stage 6', topic: 'localStorage', edit: 'js', art: 'img/chai.png',
  title: 'Welcome Back',
  story: 'Variables are forgotten when the page reloads. The café’s welcome page should **remember** how many times you have visited and your favourite drink, even tomorrow. `localStorage` keeps text in the browser for this website: `setItem(key, value)` saves, `getItem(key)` reads (or gives `null`), and `removeItem(key)` deletes.',
  steps: [
    { text: 'At the top, count this visit. `getItem` always gives **text** (or `null`), so turn it into a number first:', code: 'let visits = Number(localStorage.getItem("visits"));\nvisits = visits + 1;\nlocalStorage.setItem("visits", visits);\nvisitsText.textContent = `Visit number ${visits}`;' },
    'Write `function showFavourite()`: read `localStorage.getItem("favourite")`. If it is `null`, show `Your favourite: none yet`; otherwise `Your favourite: Mocha` (the saved drink).',
    'Write `function saveFavourite()`: save `drinkSelect.value` under the key `"favourite"`, then call `showFavourite()`.',
    'Write `function forgetMe()`: `removeItem` both `"visits"` and `"favourite"`, show `Visits reset` in `visitsText`, and call `showFavourite()`. Use `removeItem`, not `clear()`: `clear()` would delete **everything** this website saved, even other pages’ data.',
    'Call `showFavourite()` once when the page opens. Then save a drink and reload the preview (edit and undo a space): the page remembers.'
  ],
  practise: ['localStorage', 'getItem / setItem / removeItem', 'null', 'Number()'],
  starter: {
    html: PAGE('Welcome Back', `    <h2>Welcome Back</h2>
    <p id="visits" class="status">Visit number 1</p>
    <div class="row">
      <label for="drink">Your favourite drink:</label>
      <select id="drink">
        <option>Latte</option>
        <option>Mocha</option>
        <option>Chai</option>
        <option>Cold brew</option>
      </select>
      <button id="saveButton">Save</button>
    </div>
    <p id="favourite" class="note">Your favourite: none yet</p>
    <div class="row">
      <button id="forgetButton">Forget me</button>
    </div>`),
    css: BASE_CSS,
    js: `// Activity 9: Welcome Back

const visitsText = document.getElementById("visits");
const drinkSelect = document.getElementById("drink");
const favouriteText = document.getElementById("favourite");

// 1. count this visit: read "visits" (as a number), add 1, save it, show "Visit number ..."


// 2. showFavourite(): "Your favourite: none yet" or "Your favourite: ..."


// 3. saveFavourite(): save the chosen drink as "favourite", then show it


// 4. forgetMe(): remove "visits" and "favourite", show "Visits reset", show the favourite


// 5. show the saved favourite when the page opens


// ---- given: connect the buttons (do not change) ----
document.getElementById("saveButton").addEventListener("click", saveFavourite);
document.getElementById("forgetButton").addEventListener("click", forgetMe);
`
  },
  solution: {
    html: null, css: null,
    js: `// Activity 9: Welcome Back

const visitsText = document.getElementById("visits");
const drinkSelect = document.getElementById("drink");
const favouriteText = document.getElementById("favourite");

// 1. count this visit: read "visits" (as a number), add 1, save it, show "Visit number ..."
let visits = Number(localStorage.getItem("visits"));
visits = visits + 1;
localStorage.setItem("visits", visits);
visitsText.textContent = \`Visit number \${visits}\`;

// 2. showFavourite(): "Your favourite: none yet" or "Your favourite: ..."
function showFavourite() {
  const favourite = localStorage.getItem("favourite");
  if (favourite === null) {
    favouriteText.textContent = "Your favourite: none yet";
  } else {
    favouriteText.textContent = \`Your favourite: \${favourite}\`;
  }
}

// 3. saveFavourite(): save the chosen drink as "favourite", then show it
function saveFavourite() {
  localStorage.setItem("favourite", drinkSelect.value);
  showFavourite();
}

// 4. forgetMe(): remove "visits" and "favourite", show "Visits reset", show the favourite
function forgetMe() {
  localStorage.removeItem("visits");
  localStorage.removeItem("favourite");
  visitsText.textContent = "Visits reset";
  showFavourite();
}

// 5. show the saved favourite when the page opens
showFavourite();

// ---- given: connect the buttons (do not change) ----
document.getElementById("saveButton").addEventListener("click", saveFavourite);
document.getElementById("forgetButton").addEventListener("click", forgetMe);
`
  },
  checks: [
    { text: 'The script runs with no errors and has `showFavourite`, `saveFavourite` and `forgetMe`', pts: 1,
      test: c => { const n = ['showFavourite', 'saveFavourite', 'forgetMe']; return c.ok(!c.errors.length && n.every(f => c.fn(f)), c.errors.length ? noErr(c) : fns(c, n)); },
      explain: 'The two buttons need `saveFavourite` and `forgetMe`, and both use `showFavourite`.',
      fix: 'function showFavourite() {\n  …\n}' },
    { text: 'A first visit (nothing saved) shows **Visit number 1** and saves `visits` as `1`', pts: 1,
      test: async c => { const p = await run(c, {}); const s = store(p);
        return c.ok(same(p.text('#visits'), 'Visit number 1') && s.visits === '1', 'with nothing saved: ' + q2(p.text('#visits')) + ', saved visits = ' + JSON.stringify(s.visits === undefined ? null : s.visits)); },
      explain: '`getItem` gives `null` for a key that was never saved, and `Number(null)` is `0`, so the first visit becomes 1.',
      fix: 'let visits = Number(localStorage.getItem("visits"));\nvisits = visits + 1;\nlocalStorage.setItem("visits", visits);' },
    { text: 'A fifth visit (4 saved) shows **Visit number 5**, not 41', pts: 2,
      test: async c => { const p = await run(c, { visits: '4' }); const s = store(p);
        return c.ok(same(p.text('#visits'), 'Visit number 5') && s.visits === '5', 'with visits = "4" saved: ' + q2(p.text('#visits')) + ', saved visits = ' + JSON.stringify(s.visits)); },
      explain: 'localStorage only stores **text**. `"4" + 1` joins two pieces of text into `"41"`; `Number("4") + 1` is 5.',
      fix: 'let visits = Number(localStorage.getItem("visits"));' },
    { text: 'The saved favourite is shown when the page opens (**Your favourite: Mocha**), or **none yet**', pts: 2,
      test: async c => { const p = await run(c, { favourite: 'Mocha' }); const a = p.text('#favourite'); const p2 = await run(c, {}); const b = p2.text('#favourite');
        return c.ok(same(a, 'Your favourite: Mocha') && same(b, 'Your favourite: none yet'), 'with Mocha saved: ' + q2(a) + '; with nothing saved: ' + q2(b)); },
      explain: 'Compare with `null` to tell “nothing saved” from a saved drink, and call `showFavourite()` once at the start so a returning visitor sees it straight away.',
      fix: 'const favourite = localStorage.getItem("favourite");\nif (favourite === null) {\n  favouriteText.textContent = "Your favourite: none yet";\n} else {\n  favouriteText.textContent = `Your favourite: ${favourite}`;\n}' },
    { text: '**Save** stores the chosen drink (Chai) and shows it', pts: 2,
      test: async c => { const p = await run(c, {}); p.type('#drink', 'Chai'); p.click('#saveButton'); const s = store(p);
        return c.ok(s.favourite === 'Chai' && same(p.text('#favourite'), 'Your favourite: Chai'), 'after choosing Chai and Save: saved favourite = ' + JSON.stringify(s.favourite === undefined ? null : s.favourite) + ', text ' + q2(p.text('#favourite'))); },
      explain: '`drinkSelect.value` is the chosen option’s text. `setItem("favourite", …)` keeps it for the next visit; `showFavourite()` updates the page now.',
      fix: 'function saveFavourite() {\n  localStorage.setItem("favourite", drinkSelect.value);\n  showFavourite();\n}' },
    { text: '**Forget me** removes **only** `visits` and `favourite`, and the page says so', pts: 2,
      test: async c => { const p = await run(c, { visits: '3', favourite: 'Latte', cartItems: '2' }); p.click('#forgetButton'); const s = store(p);
        const ok = !('visits' in s) && !('favourite' in s) && s.cartItems === '2' && same(p.text('#visits'), 'Visits reset') && same(p.text('#favourite'), 'Your favourite: none yet');
        return c.ok(ok, 'left in storage: ' + (Object.keys(s).join(', ') || 'nothing') + ' (expected only cartItems); texts ' + q2(p.text('#visits')) + ', ' + q2(p.text('#favourite'))); },
      explain: '`removeItem(key)` deletes one key. `clear()` deletes every key of the website, including data that other pages (a shopping cart, a saved game) still need.',
      fix: 'localStorage.removeItem("visits");\nlocalStorage.removeItem("favourite");\nvisitsText.textContent = "Visits reset";\nshowFavourite();' }
  ],
  quiz: [
    { q: 'What does `localStorage.getItem("best")` give when nothing was ever saved under `"best"`?',
      options: ['`0`', '`""` (empty text)', '`null`', '`undefined`'],
      answer: 2, explain: '`getItem` returns `null` for a missing key. `Number(null)` is 0, which is handy for scores and counters.' },
    { q: '`localStorage.setItem("score", 12)` runs. What type does `getItem("score")` give back?',
      options: ['the number `12`', 'the text `"12"`', 'an array', '`null`'],
      answer: 1, explain: 'localStorage stores everything as text, so numbers need `Number(...)` when they are read back.' }
  ]
},

/* ================================================================ 10. capstone: Bean Catch */
{
  id: 10, module: 'Stages 1–6', topic: 'Capstone: a timed game', edit: 'js', art: 'img/coldbrew.png',
  title: 'Bean Catch',
  story: 'Put it together: a **15-second** game. Start begins a countdown and puts the bean in a random spot; every click on the bean scores a point and makes it jump; at 0 the game ends, and a new **best score** is remembered in localStorage.',
  steps: [
    'Given: the elements, `beanSize`, `randomNumber(min, max)`, and `let score = 0; let timeLeft = 15; let timerId = null; let running = false;`. The buttons are connected at the end.',
    'Read the best score: `let best = Number(localStorage.getItem("beanCatchBest"));` and show it in `bestText`.',
    'Write `function placeBean()`: random `x` from 0 to `field.clientWidth - beanSize`, random `y` from 0 to `field.clientHeight - beanSize`; set the bean’s `left` and `top`.',
    'Write `function startGame()`: `score = 0`, `timeLeft = 15`, `running = true`; show both; message `Catch the bean!`; Start off; `placeBean()`; `timerId = setInterval(tick, 1000)`.',
    'Write `function tick()`: one second less, show it; at **0** call `endGame()`.',
    'Write `function catchBean()`: **only if `running`**, add 1 to `score`, show it, and `placeBean()`.',
    { text: 'Write `function endGame()`: stop everything, then check for a new best:', code: 'running = false;\nclearInterval(timerId);\nstartButton.disabled = false;\nif (score > best) {\n  best = score;\n  localStorage.setItem("beanCatchBest", best);\n  bestText.textContent = best;\n  messageText.textContent = `New best: ${best}!`;\n} else {\n  messageText.textContent = `Time! You caught ${score} beans.`;\n}' }
  ],
  practise: ['setInterval', 'clearInterval', 'random positions', 'a running flag', 'localStorage'],
  starter: {
    html: PAGE('Bean Catch', `    <h2>Bean Catch</h2>
    <div class="stats">
      <p>Score: <span id="score">0</span></p>
      <p>Time: <span id="time">15</span></p>
      <p>Best: <span id="best">0</span></p>
    </div>
    <div id="field" class="field">
      <img id="bean" class="bean" src="img/bean.png" alt="A coffee bean">
    </div>
    <p id="message" class="note">Press Start, then click the bean as often as you can in 15 seconds.</p>
    <div class="row">
      <button id="startButton">Start</button>
    </div>`),
    css: BASE_CSS + FIELD_CSS + `
.stats {
  display: flex;
  justify-content: space-around;
  font-size: 18px;
  font-weight: bold;
  color: #3b261a;
}

.stats p {
  margin: 0 0 10px;
}
`,
    js: `// Activity 10: Bean Catch

const field = document.getElementById("field");
const bean = document.getElementById("bean");
const scoreText = document.getElementById("score");
const timeText = document.getElementById("time");
const bestText = document.getElementById("best");
const messageText = document.getElementById("message");
const startButton = document.getElementById("startButton");
const beanSize = 50;
let score = 0;
let timeLeft = 15;
let timerId = null;
let running = false;

// ---- given ----
function randomNumber(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

// 1. the best score from localStorage ("beanCatchBest"), shown in bestText


// 2. placeBean(): a random spot inside the field


// 3. startGame()


// 4. tick()


// 5. catchBean(): only while running


// 6. endGame()


// ---- given: connect the button and the bean (do not change) ----
startButton.addEventListener("click", startGame);
bean.addEventListener("click", catchBean);
`
  },
  solution: {
    html: null, css: null,
    js: `// Activity 10: Bean Catch

const field = document.getElementById("field");
const bean = document.getElementById("bean");
const scoreText = document.getElementById("score");
const timeText = document.getElementById("time");
const bestText = document.getElementById("best");
const messageText = document.getElementById("message");
const startButton = document.getElementById("startButton");
const beanSize = 50;
let score = 0;
let timeLeft = 15;
let timerId = null;
let running = false;

// ---- given ----
function randomNumber(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

// 1. the best score from localStorage ("beanCatchBest"), shown in bestText
let best = Number(localStorage.getItem("beanCatchBest"));
bestText.textContent = best;

// 2. placeBean(): a random spot inside the field
function placeBean() {
  const x = randomNumber(0, field.clientWidth - beanSize);
  const y = randomNumber(0, field.clientHeight - beanSize);
  bean.style.left = x + "px";
  bean.style.top = y + "px";
}

// 3. startGame()
function startGame() {
  score = 0;
  timeLeft = 15;
  running = true;
  scoreText.textContent = score;
  timeText.textContent = timeLeft;
  messageText.textContent = "Catch the bean!";
  startButton.disabled = true;
  placeBean();
  timerId = setInterval(tick, 1000);
}

// 4. tick()
function tick() {
  timeLeft = timeLeft - 1;
  timeText.textContent = timeLeft;
  if (timeLeft === 0) {
    endGame();
  }
}

// 5. catchBean(): only while running
function catchBean() {
  if (running) {
    score = score + 1;
    scoreText.textContent = score;
    placeBean();
  }
}

// 6. endGame()
function endGame() {
  running = false;
  clearInterval(timerId);
  startButton.disabled = false;
  if (score > best) {
    best = score;
    localStorage.setItem("beanCatchBest", best);
    bestText.textContent = best;
    messageText.textContent = \`New best: \${best}!\`;
  } else {
    messageText.textContent = \`Time! You caught \${score} beans.\`;
  }
}

// ---- given: connect the button and the bean (do not change) ----
startButton.addEventListener("click", startGame);
bean.addEventListener("click", catchBean);
`
  },
  checks: [
    { text: 'The script runs with no errors and has `placeBean`, `startGame`, `tick`, `catchBean` and `endGame`', pts: 1,
      test: c => { const n = ['placeBean', 'startGame', 'tick', 'catchBean', 'endGame']; return c.ok(!c.errors.length && n.every(f => c.fn(f)), c.errors.length ? noErr(c) : fns(c, n)); },
      explain: 'The button and the bean are connected to `startGame` and `catchBean`; the others are called from inside them.',
      fix: 'function startGame() {\n  …\n}' },
    { text: 'The best score is read from localStorage as a number (7 saved shows **7**; nothing saved shows **0**)', pts: 1,
      test: async c => { const p = await run(c, { beanCatchBest: '7' }); const a = p.text('#best'); const p2 = await run(c, {}); const b = p2.text('#best');
        return c.ok(a === '7' && b === '0', 'with 7 saved: ' + q2(a) + '; with nothing saved: ' + q2(b)); },
      explain: '`Number(null)` is 0, so a first-time player starts with a best of 0.',
      fix: 'let best = Number(localStorage.getItem("beanCatchBest"));\nbestText.textContent = best;' },
    { text: '**Start** sets score 0 and time 15, turns Start off, says **Catch the bean!**, and places the bean', pts: 1,
      test: async c => { const p = await run(c); p.random(0.5); p.click('#startButton'); const f = p.q('#field'); const x = Math.floor(0.5 * (f.clientWidth - 49));
        return c.ok(p.text('#score') === '0' && p.text('#time') === '15' && dis(p, '#startButton') && same(p.text('#message'), 'Catch the bean!') && leftOf(p.q('#bean')) === x, 'after Start: score ' + q2(p.text('#score')) + ', time ' + q2(p.text('#time')) + ', Start ' + (dis(p, '#startButton') ? 'off' : 'on') + ', message ' + q2(p.text('#message')) + ', bean left ' + (p.q('#bean').style.left || 'not set')); },
      explain: 'Resetting at the start of `startGame` lets the same page play game after game.',
      fix: 'score = 0;\ntimeLeft = 15;\nrunning = true;\n…\nplaceBean();\ntimerId = setInterval(tick, 1000);' },
    { text: 'Clicking the bean **before** Start scores nothing', pts: 1,
      test: async c => { const p = await run(c); if (!p.fn('catchBean')) return c.ok(false, 'no function named catchBean'); p.click('#bean'); p.click('#bean');
        return c.ok(p.text('#score') === '0', 'two clicks before Start: score ' + q2(p.text('#score'))); },
      explain: 'The `running` flag says whether a game is on. `catchBean` checks it, so clicks outside a game do nothing.',
      fix: 'function catchBean() {\n  if (running) {\n    …\n  }\n}' },
    { text: 'Three catches give **3** points, and the bean jumps to a new random spot', pts: 2,
      test: async c => { const p = await run(c); p.random(0); p.click('#startButton'); p.random(0.9999); p.click('#bean'); p.click('#bean'); p.click('#bean');
        const f = p.q('#field'); return c.ok(p.text('#score') === '3' && leftOf(p.q('#bean')) === f.clientWidth - 50, 'after 3 catches: score ' + q2(p.text('#score')) + ', bean left ' + (p.q('#bean').style.left || 'not set')); },
      explain: 'Calling `placeBean()` after each catch moves the bean, so the player has to chase it.',
      fix: 'score = score + 1;\nscoreText.textContent = score;\nplaceBean();' },
    { text: 'After 15 seconds the game ends: time **0**, Start on, the bean scores nothing, and the clock stops', pts: 2,
      test: async c => { const p = await run(c); p.click('#startButton'); tick(p, 15000); const t = p.text('#time'), on = !dis(p, '#startButton'); p.click('#bean'); tick(p, 5000);
        return c.ok(t === '0' && on && p.text('#score') === '0' && p.text('#time') === '0', 'at 15 s: time ' + q2(t) + ', Start ' + (on ? 'on' : 'off') + '; then a click and 5 s more: score ' + q2(p.text('#score')) + ', time ' + q2(p.text('#time'))); },
      explain: '`endGame` must both stop the clock (`clearInterval(timerId)`) and end the game (`running = false`).',
      fix: 'running = false;\nclearInterval(timerId);\nstartButton.disabled = false;' },
    { text: 'A new best is saved and shown (best 2, then 3 catches: **New best: 3!**)', pts: 2,
      test: async c => { const p = await run(c, { beanCatchBest: '2' }); p.click('#startButton'); p.click('#bean'); p.click('#bean'); p.click('#bean'); tick(p, 15000); const s = store(p);
        return c.ok(s.beanCatchBest === '3' && p.text('#best') === '3' && same(p.text('#message'), 'New best: 3!'), 'saved best ' + JSON.stringify(s.beanCatchBest) + ', #best ' + q2(p.text('#best')) + ', message ' + q2(p.text('#message'))); },
      explain: 'Only a **higher** score replaces the best, so it is compared before saving.',
      fix: 'if (score > best) {\n  best = score;\n  localStorage.setItem("beanCatchBest", best);\n  bestText.textContent = best;\n  messageText.textContent = `New best: ${best}!`;\n}' },
    { text: 'A lower score keeps the old best (best 9, then 1 catch: **Time! You caught 1 beans.**)', pts: 1,
      test: async c => { const p = await run(c, { beanCatchBest: '9' }); p.click('#startButton'); p.click('#bean'); tick(p, 15000); const s = store(p);
        return c.ok(s.beanCatchBest === '9' && p.text('#best') === '9' && same(p.text('#message'), 'Time! You caught 1 beans.'), 'saved best ' + JSON.stringify(s.beanCatchBest) + ', #best ' + q2(p.text('#best')) + ', message ' + q2(p.text('#message'))); },
      explain: 'Without the `if`, every game would overwrite the best, even a bad one.',
      fix: '} else {\n  messageText.textContent = `Time! You caught ${score} beans.`;\n}' }
  ],
  quiz: [
    { q: 'Why does `catchBean` check `running`?',
      options: ['So the bean only scores during a game', 'To make the bean move faster', 'Because `score` is a `let`', 'It is needed to call `placeBean`'],
      answer: 0, explain: 'The bean stays on the page between games; the flag decides whether a click counts.' },
    { q: 'Where does a new best score survive a page reload?',
      options: ['In the `best` variable', 'In `localStorage`, under `"beanCatchBest"`', 'In `bestText`', 'Nowhere: it is lost'],
      answer: 1, explain: 'Variables and the page are rebuilt on reload; localStorage keeps the value until it is removed.' }
  ]
}

];

/* Files the student does not edit are the same in starter and solution. */
ACTIVITIES.forEach(a => {
  for (const f of ['html', 'css', 'js']) if (a.solution[f] == null && a.starter[f] != null) a.solution[f] = a.starter[f];
});
