# Trailhead Animation and Classes Lab

Ten auto-graded practice activities for **CSIS 1280 Module 11 (Animation and Classes)**, following the
"Bean Pop" tutorial. Each activity is a small Trailhead Coffee Roasters page: the HTML is given, and
students write `script.js` (in activity 4 they write `style.css`).

| # | Activity | Practises |
|---|---|---|
| 1 | Order Up | setTimeout, milliseconds, a function name as a value, disabled |
| 2 | Espresso Shot Timer | setInterval, clearInterval, keeping the timer id, a Stop button |
| 3 | The Bouncing Bean | position and speed, bounce, requestAnimationFrame loop with a running flag |
| 4 | The Animation Corner | CSS @keyframes, animation, transform, forwards, iteration count, infinite |
| 5 | Hop the Bean | Math.random, randomNumber(min, max), random spots inside a box |
| 6 | Order Tickets | class, constructor, this, methods, new, an array of objects |
| 7 | The Bean Swarm | a Bean class with its own image, render() and move(), one loop for all |
| 8 | Golden and Burnt Beans | extends, super(), overriding pop() and calling super.pop() |
| 9 | Welcome Back | localStorage getItem / setItem / removeItem, null, Number() |
| 10 | Bean Catch | capstone: a 15-second game with a countdown, random spots, and a best score |

Each activity also has two multiple-choice questions on the ideas behind it.

**How timers are graded:** checks do not wait. `run()` in `js/activities.js` reloads the student's page with a fake
clock (setTimeout, setInterval, requestAnimationFrame) and an in-memory localStorage, then steps the clock forward,
so a 15-second game is graded in a moment and the same way every time.

**Attempts:** 3 per activity. Each attempt takes 10% off the marks (attempt 1 up to 90%, attempt 2 up to 80%, attempt 3 up to 70%), and the best attempt counts. Set in `js/config.js` (`attempts`).
Progress is saved in the student's browser (localStorage). No server, no accounts.

**To change an activity:** edit `js/activities.js`, run `verify_lab.js` (code-lab-builder skill), then redeploy.

Created by [Reza Ghaeli](https://github.com/RezaGhaeli).
