/* Hours plan: the visitor sets opening hours, the chart shows the closed hours a crew could use, and the plan drops into the bid form. */
(function () {
  "use strict";
  var w = document.getElementById("hours-plan"); if (!w) { return; } w.hidden = false;
  var D = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"], type = w.querySelector("#hp-type"), a = w.querySelector("#hp-open"), b = w.querySelector("#hp-close"), chart = w.querySelector(".hp-chart"), sum = w.querySelector(".hp-sum"), days = [].slice.call(w.querySelectorAll(".hp-day")), plan = "";
  /* starting points only; every value can be changed */
  var PRE = { Office: [7, 18, [5, 6]], Retail: [10, 21, []], Restaurant: [11, 22, [0]], "Medical or dental office": [8, 17, [5, 6]], "Warehouse or industrial": [6, 18, [6]] };
  function hr(h) { h = h % 24; return h === 0 ? "midnight" : h === 12 ? "noon" : (h % 12 || 12) + (h < 12 ? " AM" : " PM"); }
  function opts(s, f, t) { for (var h = f; h <= t; h++) { var o = document.createElement("option"); o.value = h; o.textContent = hr(h); s.appendChild(o); } }
  opts(a, 5, 12); opts(b, 13, 24);
  function closed(i) { return days[i].getAttribute("aria-pressed") === "true"; }
  function preset() { var p = PRE[type.value]; if (!p) { return; } a.value = p[0]; b.value = p[1]; days.forEach(function (d, i) { d.setAttribute("aria-pressed", String(p[2].indexOf(i) >= 0)); }); }
  function names(l) { return l.length < 2 ? l.join("") : l.slice(0, -1).join(", ") + " and " + l[l.length - 1]; }
  function draw() {
    var o = +a.value, c = +b.value, off = [], tot = 0; chart.textContent = "";
    D.forEach(function (n, i) {
      var row = document.createElement("div"), lab = document.createElement("span"), bar = document.createElement("div"); row.className = "hp-row"; lab.textContent = n; bar.className = "hp-bar"; if (closed(i)) { off.push(n); }
      function seg(k, f, t) { if (t <= f) { return; } var s = document.createElement("i"); s.className = "hp-" + k; s.style.left = f / 24 * 100 + "%"; s.style.width = (t - f) / 24 * 100 + "%"; bar.appendChild(s); if (k === "crew") { tot += t - f; } }
      if (closed(i)) { seg("crew", 0, 24); } else { seg("crew", 0, o - 1); seg("reset", o - 1, o); seg("open", o, c); seg("crew", c, 24); }
      row.appendChild(lab); row.appendChild(bar); chart.appendChild(row);
    });
    plan = off.length === 7 ? "any time, all week" : hr(c) + " to " + hr(o - 1) + " overnight" + (off.length ? ", plus all day " + names(off) : "");
    sum.textContent = ""; var s = document.createElement("strong"); s.textContent = tot + " hours a week"; sum.appendChild(s);
    sum.appendChild(document.createTextNode("when your doors are already closed: " + plan + "." + (off.length < 7 ? " The hour before you open is held for cleanup and reset." : "")));
  }
  type.addEventListener("change", function () { preset(); draw(); }); a.addEventListener("change", draw); b.addEventListener("change", draw);
  days.forEach(function (d) { d.addEventListener("click", function () { d.setAttribute("aria-pressed", String(d.getAttribute("aria-pressed") !== "true")); draw(); }); });
  w.querySelector(".hp-go").addEventListener("click", function () {
    var n = document.getElementById("b-msg"), p = document.getElementById("b-pt"), h = document.getElementById("b-hr"), line = "Hours plan: crew can work " + plan + ".";
    if (n) { n.value = (line + "\n" + n.value.replace(/^Hours plan:.*\n?/, "")).trim() + "\n"; } if (p) { p.value = type.value; } if (h) { h.value = "Nights or weekends only"; }
    try { gtag("event", "hours_plan_used", { property_type: type.value }); } catch (e) { /* optional */ }
    setTimeout(function () { var f = document.getElementById("b-co"); if (f) { f.focus({ preventScroll: true }); } }, 700);
  });
  preset(); draw();
  if (location.hash === "#hours-plan") { w.scrollIntoView(); }
})();
