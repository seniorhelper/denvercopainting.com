/* Hero: one Denver block, closing time to opening time. Each light in the scene (sky, sun, shops, street lamps,
   the crew's work lamps) was rendered on its own; the page mixes them live for whatever hour the clock shows. */
(function () {
  "use strict";
  var hero = document.querySelector(".night"); if (!hero) { return; }
  var box = hero.querySelector(".nt-pic"), cv = box.querySelector("canvas"), clock = box.querySelector(".nt-clock"), hh = clock.querySelector(".nt-h"), mh = clock.querySelector(".nt-m"),
    tout = box.querySelector(".nt-t"), sout = box.querySelector(".nt-s"), tip = box.querySelector(".nt-tip"), cta = hero.querySelector(".nt-cta");
  if ("IntersectionObserver" in window) { var on = {}, wt = new IntersectionObserver(function (en) { en.forEach(function (x) { on[x.target.className.split(" ")[0]] = x.isIntersecting; }); document.documentElement.classList.toggle("hero-on", Object.keys(on).some(function (k) { return on[k]; })); }, { threshold: 0.2 }); wt.observe(hero); [].forEach.call(document.querySelectorAll(".hrs"), function (n) { wt.observe(n); }); }
  var A = 21, B = 32, T = A, tT = A, mode = "play", raf = 0, last = 0, seen = true, ready = false, tm = 0, stay = 0, dbg = /[?&]t=([\d.]+)/.exec(location.search);
  var calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var gl = cv.getContext("webgl", { alpha: false, antialias: false });
  var IW = 38.9, IH = IW / 2.1, X0 = -25.4, Z0 = -1.55;
  var VS = "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}";
  var FS = "precision highp float;uniform sampler2D sky,sun,shop,lamp,atl;uniform vec2 R;uniform vec4 V;uniform float t,time,cz;" +
    "uniform vec3 cSky,cSun,zen,hor;uniform float kShop,kLamp,kWork,star,trimx;" +
    "float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}" +
    "float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+1.),f.x),f.y);}" +
    "float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*vn(p);p=p*2.03+1.7;a*=.5;}return s;}" +
    "vec3 g2(vec3 c){return pow(c,vec3(2.2));}" +
    "float at(vec2 u,float c,float r){return texture2D(atl,vec2((clamp(u.x,.001,.999)+c)*.5,(clamp(u.y,.002,.998)+r)*.25)).r;}" +
    "void main(){vec2 s=gl_FragCoord.xy/R;s.y=1.-s.y;vec2 u=V.xy+s*V.zw;vec2 w=vec2(X0+u.x*IW,Z0+(1.-u.y)*IH);" +
    "float al=at(u,1.,3.),mw=at(u,1.,1.),mt=at(u,1.,2.),gr=0.;" +
    "vec3 L=g2(texture2D(sky,u).rgb)*S_SKY*cSky+g2(texture2D(sun,u).rgb)*S_SUN*cSun+g2(texture2D(shop,u).rgb)*S_SHOP*kShop+g2(texture2D(lamp,u).rgb)*S_LAMP*kLamp;" +
    /* work lamps: five rendered heights, blended to the height of the platform */
    "float a=clamp((13.3-cz)/2.35,0.,3.999);float i=floor(a),f=a-i;float w0=i<.5?at(u,0.,0.):i<1.5?at(u,0.,1.):i<2.5?at(u,0.,2.):at(u,0.,3.);float w1=i<.5?at(u,0.,1.):i<1.5?at(u,0.,2.):i<2.5?at(u,0.,3.):at(u,1.,0.);" +
    "L+=(pow(w0,2.2)*(1.-f)+pow(w1,2.2)*f)*S_WORK*kWork*vec3(1.,.86,.66);" +
    /* paint: new color above the platform, a rolled edge along it */
    "float ed=cz+.55+.55*sin(floor((w.x+8.5)/1.05)*2.4+floor(time*.8)*.0)+.12*vn(w*vec2(9.,3.));" +
    "float nw=step(ed,w.y);if(w.y<5.2)nw=smoothstep(.05,-.05,w.x-trimx+.25*vn(w*4.));if(t<21.9)nw=0.;if(t>29.65)nw=1.;" +
    "gr=fb(w*vec2(2.6,.34)+3.);float bl=fb(w*.55);vec3 ow=vec3(.40,.30,.215)*mix(.62,1.12,smoothstep(.3,.68,bl));ow*=mix(1.,.62,smoothstep(.48,.72,gr));" +
    "vec3 ot=vec3(.40,.37,.32)*mix(.6,1.05,smoothstep(.34,.62,fb(w*vec2(3.,.5)+8.)));" +
    "vec3 cw=mix(ow,vec3(.022,.105,.215),nw),ct=mix(ot,vec3(.86,.80,.68),nw);" +
    "L*=mix(vec3(1.),cw/.8,mw)*mix(vec3(1.),ct/.8,mt);" +
    /* sky */
    "float y=(w.y-6.)/11.;vec3 S=mix(hor,zen,clamp(pow(max(y,0.),.62),0.,1.));float c=fb(vec2(w.x*.075+time*.006,w.y*.24+4.));float cl=smoothstep(.50,.78,c);S=mix(S,S*.55+cSun*vec3(.62,.44,.36)*.28+cSky*.30,cl*.8);" +
    "vec2 sg=floor(w*7.);float st=h1(sg);S+=star*step(.9965,st)*(.5+.5*sin(time*2.+st*900.))*smoothstep(.45,.15,length(fract(w*7.)-.5))*(1.-cl);" +
    "S+=cSun*vec3(1.,.62,.32)*.30*exp(-length((w-vec2(-20.,8.))*vec2(.06,.14))*2.2);" +
    "vec3 C=mix(S,L,al);" +
    "C*=1.12;C=(C*(2.51*C+.03))/(C*(2.43*C+.59)+.14);C=pow(clamp(C,0.,1.),vec3(1./2.2));C+=(h1(gl_FragCoord.xy+time)-.5)*.014;gl_FragColor=vec4(C,1.);}";
  var QV = "attribute vec2 p;uniform vec4 V,q,r;varying vec2 u;void main(){vec2 k=p*.5+.5;u=r.xy+vec2(k.x,1.-k.y)*r.zw;vec2 w=q.xy+k*q.zw;vec2 s=(vec2((w.x-X0)/IW,1.-(w.y-Z0)/IH)-V.xy)/V.zw;gl_Position=vec4(s.x*2.-1.,1.-s.y*2.,0.,1.);}";
  var QF = "precision mediump float;uniform sampler2D tex;uniform vec4 tint;uniform float blur;varying vec2 u;void main(){vec4 c=vec4(0.);for(int i=0;i<7;i++){vec4 a=texture2D(tex,u+vec2((float(i)-3.)*blur,0.));c+=vec4(a.rgb*a.a,a.a);}c/=7.;gl_FragColor=vec4(c.rgb*tint.rgb,c.a)*tint.a;}";
  var main, quad, U = {}, Q = {}, X = {}, SC = window.NIGHT_SCALE || {};
  function el(n) { return n.toFixed(4); }
  function comp(ty, s) { var o = gl.createShader(ty); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) { throw new Error(gl.getShaderInfoLog(o)); } return o; }
  function prog(v, f, names, out) {
    [["X0", X0], ["Z0", Z0], ["IW", IW], ["IH", IH], ["S_SKY", SCALE.sky], ["S_SUN", SCALE.sun], ["S_SHOP", SCALE.shop], ["S_LAMP", SCALE.lamp], ["S_WORK", SCALE.work]].forEach(function (k) { v = v.split(k[0]).join("(" + el(k[1]) + ")"); f = f.split(k[0]).join("(" + el(k[1]) + ")"); });
    var p = gl.createProgram(); gl.attachShader(p, comp(gl.VERTEX_SHADER, v)); gl.attachShader(p, comp(gl.FRAGMENT_SHADER, f)); gl.bindAttribLocation(p, 0, "p"); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { throw new Error("link"); }
    names.split(",").forEach(function (n) { out[n] = gl.getUniformLocation(p, n); }); return p;
  }
  var SCALE = JSON.parse(cv.getAttribute("data-scale") || "{}");
  function tex(im) { var t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER].forEach(function (k) { gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR); }); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); return t; }
  function sign(word, bg, fg) {
    var c = document.createElement("canvas"), g = c.getContext("2d"); c.width = 512; c.height = 168; g.fillStyle = "#e9e2d2"; g.fillRect(0, 0, 512, 168); g.fillStyle = bg; g.fillRect(11, 11, 490, 146); g.strokeStyle = "rgba(255,255,255,.55)"; g.lineWidth = 3; g.strokeRect(22, 22, 468, 124);
    g.fillStyle = fg; g.font = "800 118px 'Barlow Condensed','Arial Narrow',Arial,sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; if ("letterSpacing" in g) { g.letterSpacing = "10px"; } g.fillText(word, 261, 90, 440); return tex(c);
  }
  function st(a, b, x) { x = (x - a) / (b - a); x = x < 0 ? 0 : x > 1 ? 1 : x; return x * x * (3 - 2 * x); }
  function mixv(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function stage(t) { return t < 22 ? 18.5 - 5.0 * st(21.5, 22, t) : t < 29.2 ? 13.5 - 9.4 * (t - 22) / 7.2 : 4.1 + 15 * st(29.55, 30.3, t); }
  var V = [0, 0, 1, 1];
  function size() {
    var w = box.clientWidth, h = box.clientHeight, d = Math.min(1.6, devicePixelRatio || 1); var W = Math.round(w * d), H = Math.round(h * d); if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
    var a = w / h, i = 2.1; if (a < i) { var sw = a / i, right = (9.3 - X0) / IW; if (w > 900) { right = 1; } V = [Math.max(0, Math.min(1, right) - sw), 0, sw, 1]; } else { var sh = i / a; V = [0, (1 - sh) * 0.30, 1, sh]; }
  }
  function q(t, x, z, w, h, r, tint, blur) { gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform4f(Q.q, x, z, w, h); gl.uniform4f(Q.r, r[0], r[1], r[2], r[3]); gl.uniform4f(Q.tint, tint[0], tint[1], tint[2], tint[3]); gl.uniform1f(Q.blur, blur || 0); gl.drawArrays(gl.TRIANGLES, 0, 6); }
  function render() {
    if (!ready) { return; } size(); var t = T, dusk = 1 - st(21, 22.4, t), dawn = st(28.9, 30.4, t), day = st(30, 31.8, t);
    var cs = mixv(mixv([0.030, 0.050, 0.115], [0.15, 0.20, 0.36], dusk), mixv([0.34, 0.40, 0.55], [0.50, 0.61, 0.78], day), dawn);
    var su = st(29.9, 31.2, t), sc = mixv([1.0, 0.42, 0.16], [1.0, 0.83, 0.62], st(30.2, 31.9, t)).map(function (v) { return v * su * 0.82; });
    var zen = mixv(mixv([0.006, 0.011, 0.035], [0.035, 0.085, 0.26], dusk), mixv([0.12, 0.17, 0.36], [0.16, 0.36, 0.72], day), dawn), hor = mixv(mixv([0.018, 0.024, 0.055], [0.62, 0.30, 0.22], dusk), mixv([0.85, 0.40, 0.25], [0.80, 0.80, 0.82], day), dawn);
    var shop = Math.max(1 - st(21.25, 21.5, t), st(30.55, 30.8, t) * 0.75, 0.05), lamp = 1 - st(29.9, 30.3, t), z = stage(t), work = st(21.6, 21.95, t) * (1 - st(29.55, 29.95, t));
    gl.viewport(0, 0, cv.width, cv.height); gl.disable(gl.BLEND); gl.useProgram(main);
    ["sky", "sun", "shop", "lamp", "atl"].forEach(function (n, i) { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, X[n]); gl.uniform1i(U[n], i); }); gl.activeTexture(gl.TEXTURE0);
    gl.uniform2f(U.R, cv.width, cv.height); gl.uniform4f(U.V, V[0], V[1], V[2], V[3]); gl.uniform1f(U.t, t); gl.uniform1f(U.time, tm); gl.uniform1f(U.cz, z); gl.uniform3fv(U.cSky, cs); gl.uniform3fv(U.cSun, sc); gl.uniform3fv(U.zen, zen); gl.uniform3fv(U.hor, hor);
    gl.uniform1f(U.kShop, shop * (1 + 1.5 * (1 - st(29.5, 31, t)))); gl.uniform1f(U.kLamp, lamp); gl.uniform1f(U.kWork, work * 0.7); gl.uniform1f(U.star, (1 - dusk) * (1 - dawn) * 0.8); gl.uniform1f(U.trimx, -9 + 18 * (t - 28.9) / 0.65); gl.drawArrays(gl.TRIANGLES, 0, 6);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.useProgram(quad); gl.uniform4f(Q.V, V[0], V[1], V[2], V[3]); gl.uniform1i(Q.tex, 0);
    /* the shop sign flips over at closing and at opening */
    var fl = st(21.2, 21.34, t) - st(30.95, 31.12, t), c = Math.cos(Math.PI * fl), hgt = 0.95 * Math.max(0.03, Math.abs(c)), lit = 0.10 + shop * 0.75 + lamp * 0.22 + 0.55 * dawn * day + 0.35 * dusk + work * 0.5 * Math.max(0, 1 - Math.abs(z - 4) / 4); lit = Math.min(1.05, lit);
    q(c >= 0 ? X.open : X.closed, -1.45, 3.3 - hgt / 2, 2.9, hgt, [0, 0, 1, 1], [lit, lit * 0.97, lit * 0.92, 1]);
    if (z < 17.4 && t > 21.4 && t < 30.4) {
      [-7.1, -2.4, 2.4, 7.1].forEach(function (x) { q(X.dot, x - 0.02, z + 1, 0.04, 17 - z, [0, 0, 1, 1], [0.02, 0.02, 0.025, 1]); });
      var k = Math.floor((mode === "drag" ? t * 14 : tm * 7)) % 4, br = 0.25 + 0.85 * work + 0.4 * dawn; q(X.crew, -7.6, z - 1.72, 15.2, 2.6, [0, k / 4, 1, 0.25], [br, br, br, 1]);
    }
    /* people: heading home at closing, back again at opening */
    var pp = [[0, -13, 8, 0], [1, 13, 9, 0.12], [2, -11, 10, 0.3], [3, 12, 9, 0.42], [4, -12, 13, 0.55], [5, 14, 8, 0.25]];
    if (t < 22.1) { pp.slice(0, 4).forEach(function (p, i) { var d = i % 2 ? -1 : 1, x = (i - 1.6) * 3.3 + d * (t - 21) * 15, o = 1 - st(21.7, 22.05, t), l = 0.16 + 0.32 * dusk + shop * 0.16; walker(p[0], x, o, [l, l * 0.9, l * 0.86]); }); }
    if (t > 30.9) { pp.forEach(function (p, i) { var d = i % 2 ? -1 : 1, s = 1.9 + i * 0.35, e = i % 3 === 0 ? 0 : d * 2.2, x = -d * s * 7.2 + d * (t - 30.9) * (7.2 * s - (i < 2 ? 0.4 : 2.6 + i * 0.7) * (d > 0 ? 1 : 1)) / 1.1 + e * 0, o = st(30.9, 31.15, t), l = 0.62 + 0.34 * day; walker(p[0], x, o, [l, l * 0.95, l * 0.9]); }); }
    ui();
  }
  function walker(i, x, o, tint) { var w = 1.6, v = Math.abs(tT - T) * 60 + (mode === "play" ? 0.7 : 0); q(X.walk, x - w / 2, -0.32, w, 2.1, [i / 6, 0, 1 / 6, 1], [tint[0], tint[1], tint[2], o], Math.min(0.0055, v * 0.0045)); }
  var ST = [[21, "Closing time"], [21.55, "Doors locked. Crew sets up"], [22.1, "Painting the top floor"], [24.7, "Painting the middle floor"], [27, "Painting the lower floor"], [28.9, "Storefront trim, last"], [29.7, "Reset before anyone arrives"], [30.95, "Open for business. New color."]], shown = "";
  function ui() {
    var m = Math.round(T * 60 / 5) * 5, h = Math.floor(m / 60) % 24, mi = m % 60, s = (h % 12 || 12) + ":" + (mi < 10 ? "0" : "") + mi + (h < 12 ? " AM" : " PM"), i, k = ""; for (i = 0; i < ST.length; i++) { if (T >= ST[i][0]) { k = ST[i][1]; } }
    hh.setAttribute("transform", "rotate(" + ((T % 12) * 30).toFixed(2) + " 100 100)"); mh.setAttribute("transform", "rotate(" + ((T % 1) * 360).toFixed(1) + " 100 100)");
    if (s + k !== shown) { shown = s + k; tout.textContent = s; sout.textContent = k; clock.setAttribute("aria-valuenow", String(Math.round((T - A) * 10) / 10)); clock.setAttribute("aria-valuetext", s + ". " + k); }
  }
  function frame(t) {
    raf = 0; if (!seen || document.hidden) { return; } var dt = Math.min(0.06, Math.max(0.001, (t - last) / 1000)); if (!last) { dt = 0.016; } last = t; tm += dt;
    if (mode === "play") {
      /* linger on closing time and on the opening, hurry through the small hours */
      var r = T < 22 ? 0.62 : T < 29.3 ? 1.55 : T < 30.9 ? 0.85 : 0.5; tT = Math.min(B, tT + r * dt); T = tT; if (T >= B) { mode = "rest"; stay = 0; tip.hidden = false; }
    } else { T += (tT - T) * (1 - Math.exp(-dt * 11)); stay += dt; }
    render(); if (mode === "drag" && !held && Math.abs(tT - T) < 0.002 && !(T > 21.5 && T < 30)) { if (stay > 1) { return; } } if (mode === "rest" && stay > 1) { return; }
    raf = requestAnimationFrame(frame);
  }
  function go() { if (!raf && ready) { last = 0; raf = requestAnimationFrame(frame); } }
  /* drag the hour hand: one trip around the dial is the whole night */
  var held = false, prev = 0;
  function ang(e) { var r = clock.getBoundingClientRect(); return Math.atan2(e.clientX - r.left - r.width / 2, -(e.clientY - r.top - r.height / 2)) * 6 / Math.PI; }
  function take() { mode = "drag"; stay = 0; tip.hidden = true; clock.classList.add("used"); if (cta && !cta.dataset.done) { cta.dataset.done = "1"; cta.textContent = cta.getAttribute("data-after"); try { gtag("event", "hero_clock_drag"); } catch (e) { /* optional */ } } go(); }
  clock.addEventListener("pointerdown", function (e) { held = true; prev = ang(e); try { clock.setPointerCapture(e.pointerId); } catch (z) { /* fine */ } e.preventDefault(); clock.focus({ preventScroll: true }); take(); var a = ((prev % 12) + 12) % 12, h = T % 12, d = a - h; if (d > 6) { d -= 12; } if (d < -6) { d += 12; } set(tT + d); });
  clock.addEventListener("pointermove", function (e) { if (!held) { return; } var a = ang(e), d = a - prev; if (d > 6) { d -= 12; } if (d < -6) { d += 12; } prev = a; set(tT + d); });
  function set(v) { tT = Math.max(A, Math.min(B, v)); stay = 0; go(); }
  ["pointerup", "pointercancel", "lostpointercapture"].forEach(function (n) { clock.addEventListener(n, function () { held = false; }); });
  clock.addEventListener("keydown", function (e) { var d = { ArrowRight: 0.5, ArrowUp: 0.5, ArrowLeft: -0.5, ArrowDown: -0.5, PageUp: 2, PageDown: -2, Home: -20, End: 20 }[e.key]; if (!d) { return; } e.preventDefault(); take(); set(tT + d); });
  document.addEventListener("visibilitychange", go); addEventListener("resize", function () { if (!raf) { render(); } });
  if ("IntersectionObserver" in window) { new IntersectionObserver(function (en) { seen = en[0].isIntersecting; if (seen) { go(); } }, { threshold: 0.05 }).observe(box); }
  if (!gl) { clock.hidden = true; box.querySelector(".nt-cap").hidden = true; return; }
  cv.addEventListener("webglcontextlost", function (e) { e.preventDefault(); ready = false; cv.style.opacity = 0; });
  var F = ["sky", "sun", "shop", "lamp", "atl", "crew", "walk"], left = F.length;
  function loaded() {
    try {
      main = prog(VS, FS, "sky,sun,shop,lamp,atl,R,V,t,time,cz,cSky,cSun,zen,hor,kShop,kLamp,kWork,star,trimx", U); quad = prog(QV, QF, "V,q,r,tex,tint,blur", Q);
      var b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, -1, 1, 1, -1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      X.open = sign("OPEN", "#17663a", "#fff"); X.closed = sign("CLOSED", "#a12a12", "#fff"); var d = document.createElement("canvas"); d.width = d.height = 2; d.getContext("2d").fillStyle = "#fff"; d.getContext("2d").fillRect(0, 0, 2, 2); X.dot = tex(d);
    } catch (e) { if (dbg) { console.log(String(e)); } return; }
    ready = true; clock.classList.add("live");
    if (dbg) { T = tT = +dbg[1]; mode = "dbg"; seen = false; tm = 1; render(); cv.style.opacity = 1; ready = false; return; }
    if (calm) { T = tT = B; mode = "rest"; tip.hidden = false; }
    render(); cv.style.opacity = 1; go();
  }
  F.forEach(function (n) { var im = new Image(); im.decoding = "async"; im.onload = function () { X[n] = tex(im); if (!--left) { loaded(); } }; im.src = "/hero/" + n + ".webp"; });
})();
