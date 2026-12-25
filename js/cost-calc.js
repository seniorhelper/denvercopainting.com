/* Multiplies the visitor's area by the published national range on this page. It is not a quote. */
(function () {
  "use strict";
  var w = document.getElementById("cost-calc"); if (!w) { return; } var r = w.querySelector("#cc-sf"), v = w.querySelector("#cc-v"), o = w.querySelector(".calc-out"), g = w.querySelector("#cc-go"); w.querySelector(".calc-ui").hidden = false;
  function f(n) { return n.toLocaleString("en-US"); }
  function draw() { var n = +r.value; v.textContent = f(n); o.querySelector("b").textContent = "$" + f(n * 2) + " to $" + f(n * 6); o.querySelector("span").textContent = f(n) + " sq ft at the published $2 to $6. Not our price."; g.textContent = "Get a real bid for " + f(n) + " sq ft"; r.setAttribute("aria-valuetext", f(n) + " square feet"); }
  r.addEventListener("input", draw);
  g.addEventListener("click", function () { var s = document.querySelector("#bid [name=size]"); if (s) { s.value = f(+r.value) + " sq ft paintable"; } try { gtag("event", "cost_calc_used"); } catch (e) { /* optional */ } });
  draw();
})();
