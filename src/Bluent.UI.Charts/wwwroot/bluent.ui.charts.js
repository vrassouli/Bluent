function zt(i) {
  return i + 0.5 | 0;
}
var Lt = (i, t, e) => Math.max(Math.min(i, e), t);
function de(i) {
  return Lt(zt(i * 255 / 100), 0, 255);
}
function tt(i) {
  return Lt(zt(i * 255), 0, 255);
}
function gt(i) {
  return Lt(zt(i / 2.55) / 100, 0, 1);
}
function rn(i) {
  return Lt(zt(i * 100), 0, 100);
}
function zs(i, t) {
  if (i === void 0)
    return 255;
  const e = i === "none" ? 0 : +i;
  return t ? de(e) : tt(e);
}
var st = {
  0: 0,
  1: 1,
  2: 2,
  3: 3,
  4: 4,
  5: 5,
  6: 6,
  7: 7,
  8: 8,
  9: 9,
  A: 10,
  a: 10,
  B: 11,
  b: 11,
  C: 12,
  c: 12,
  D: 13,
  d: 13,
  E: 14,
  e: 14,
  F: 15,
  f: 15
}, Ci = [..."0123456789ABCDEF"], Uo = (i) => Ci[i & 15], Yo = (i) => Ci[(i & 240) >> 4] + Ci[i & 15], ke = (i) => (i & 240) >> 4 === (i & 15), Go = (i) => ke(i.r) && ke(i.g) && ke(i.b) && ke(i.a);
function qo(i) {
  if (i[0] !== "#")
    return;
  const t = i.length;
  if (t === 4 || t === 5)
    return {
      a: t === 5 ? st[i[4]] << 4 | st[i[4]] : 255,
      b: st[i[3]] << 4 | st[i[3]],
      g: st[i[2]] << 4 | st[i[2]],
      r: st[i[1]] << 4 | st[i[1]]
    };
  if (t === 7 || t === 9)
    return {
      a: t === 9 ? st[i[7]] << 4 | st[i[8]] : 255,
      b: st[i[5]] << 4 | st[i[6]],
      g: st[i[3]] << 4 | st[i[4]],
      r: st[i[1]] << 4 | st[i[2]]
    };
}
var Xo = (i, t) => i < 255 ? t(i) : "";
function Ko(i) {
  const t = i && Go(i) ? Uo : Yo;
  return i ? `#${t(i.r)}${t(i.g)}${t(i.b)}${Xo(i.a, t)}` : void 0;
}
var Qo = /^(hsla?|hwb|hsv)\(\s*([-+.e\d]+)(?:deg)?[\s,]+([-+.e\d]+)%[\s,]+([-+.e\d]+)%(?:[\s,/]+([-+.e\d]+)(%)?)?\s*\)$/;
function Je(i, t, e) {
  const n = t * Math.min(e, 1 - e), s = (o, r = (o + i / 30) % 12) => e - n * Math.max(Math.min(r - 3, 9 - r, 1), -1);
  return [s(0), s(8), s(4)];
}
function Jo(i, t, e) {
  const n = (s, o = (s + i / 60) % 6) => e - e * t * Math.max(Math.min(o, 4 - o, 1), 0);
  return [n(5), n(3), n(1)];
}
function Zo(i, t, e) {
  const n = Je(i, 1, 0.5);
  let s;
  for (t + e > 1 && (s = 1 / (t + e), t *= s, e *= s), s = 0; s < 3; s++)
    n[s] *= 1 - t - e, n[s] += t;
  return n;
}
function tr(i, t, e, n, s) {
  return i === s ? (t - e) / n + (t < e ? 6 : 0) : t === s ? (e - i) / n + 2 : (i - t) / n + 4;
}
function Ni(i) {
  const e = i.r / 255, n = i.g / 255, s = i.b / 255, o = Math.max(e, n, s), r = Math.min(e, n, s), a = (o + r) / 2;
  let l = 0, c = 0, h;
  return o !== r && (h = o - r, c = a > 0.5 ? h / (2 - o - r) : h / (o + r), l = tr(e, n, s, h, o), l = l * 60 + 0.5), [l | 0, c || 0, a];
}
function Wi(i, t, e, n) {
  return (Array.isArray(t) ? i(t[0], t[1], t[2]) : i(t, e, n)).map(tt);
}
function er(i, t, e) {
  return Wi(Je, i, t, e);
}
function ir(i, t, e) {
  return Wi(Zo, i, t, e);
}
function nr(i, t, e) {
  return Wi(Jo, i, t, e);
}
function Bs(i) {
  return (i % 360 + 360) % 360;
}
function sr(i) {
  const t = Qo.exec(i);
  let e;
  if (!t)
    return;
  const n = zs(t[5], t[6]), s = Bs(+t[2]), o = +t[3] / 100, r = +t[4] / 100;
  return t[1] === "hwb" ? e = ir(s, o, r) : t[1] === "hsv" ? e = nr(s, o, r) : e = er(s, o, r), {
    a: n,
    b: e[2],
    g: e[1],
    r: e[0]
  };
}
function or(i, t) {
  const e = Ni(i), n = Je(Bs(e[0] + t), e[1], e[2]);
  i.r = tt(n[0]), i.g = tt(n[1]), i.b = tt(n[2]);
}
function rr(i) {
  if (!i)
    return;
  const t = Ni(i), e = t[0], n = rn(t[1]), s = rn(t[2]);
  return i.a < 255 ? `hsla(${e}, ${n}%, ${s}%, ${gt(i.a)})` : `hsl(${e}, ${n}%, ${s}%)`;
}
var ar = "alicebluef0f8ff antiquewhitefaebd7 aqua00ffff aquamarine7fffd4 azuref0ffff beigef5f5dc bisqueffe4c4 black000000 blanchedalmondffebcd blue0000ff blueviolet8a2be2 browna52a2a burlywooddeb887 cadetblue5f9ea0 chartreuse7fff00 chocolated2691e coralff7f50 cornflowerblue6495ed cornsilkfff8dc crimsondc143c cyan00ffff darkblue00008b darkcyan008b8b darkgoldenrodb8860b darkgraya9a9a9 darkgreen006400 darkgreya9a9a9 darkkhakibdb76b darkmagenta8b008b darkolivegreen556b2f darkorangeff8c00 darkorchid9932cc darkred8b0000 darksalmone9967a darkseagreen8fbc8f darkslateblue483d8b darkslategray2f4f4f darkslategrey2f4f4f darkturquoise00ced1 darkviolet9400d3 deeppinkff1493 deepskyblue00bfff dimgray696969 dimgrey696969 dodgerblue1e90ff firebrickb22222 floralwhitefffaf0 forestgreen228b22 fuchsiaff00ff gainsborodcdcdc ghostwhitef8f8ff goldffd700 goldenroddaa520 gray808080 green008000 greenyellowadff2f grey808080 honeydewf0fff0 hotpinkff69b4 indianredcd5c5c indigo4b0082 ivoryfffff0 khakif0e68c lavendere6e6fa lavenderblushfff0f5 lawngreen7cfc00 lemonchiffonfffacd lightblueadd8e6 lightcoralf08080 lightcyane0ffff lightgoldenrodyellowfafad2 lightgrayd3d3d3 lightgreen90ee90 lightgreyd3d3d3 lightpinkffb6c1 lightsalmonffa07a lightseagreen20b2aa lightskyblue87cefa lightslategray778899 lightslategrey778899 lightsteelblueb0c4de lightyellowffffe0 lime00ff00 limegreen32cd32 linenfaf0e6 magentaff00ff maroon800000 mediumaquamarine66cdaa mediumblue0000cd mediumorchidba55d3 mediumpurple9370db mediumseagreen3cb371 mediumslateblue7b68ee mediumspringgreen00fa9a mediumturquoise48d1cc mediumvioletredc71585 midnightblue191970 mintcreamf5fffa mistyroseffe4e1 moccasinffe4b5 navajowhiteffdead navy000080 oldlacefdf5e6 olive808000 olivedrab6b8e23 orangeffa500 orangeredff4500 orchidda70d6 palegoldenrodeee8aa palegreen98fb98 paleturquoiseafeeee palevioletreddb7093 papayawhipffefd5 peachpuffffdab9 perucd853f pinkffc0cb plumdda0dd powderblueb0e0e6 purple800080 rebeccapurple663399 redff0000 rosybrownbc8f8f royalblue4169e1 saddlebrown8b4513 salmonfa8072 sandybrownf4a460 seagreen2e8b57 seashellfff5ee siennaa0522d silverc0c0c0 skyblue87ceeb slateblue6a5acd slategray708090 slategrey708090 snowfffafa springgreen00ff7f steelblue4682b4 tand2b48c teal008080 thistled8bfd8 tomatoff6347 turquoise40e0d0 violetee82ee wheatf5deb3 whiteffffff whitesmokef5f5f5 yellowffff00 yellowgreen9acd32";
function lr() {
  const i = {};
  for (const t of ar.split(" ")) {
    const e = parseInt(t.slice(-6), 16);
    i[t.slice(0, -6)] = [e >> 16 & 255, e >> 8 & 255, e & 255];
  }
  return i;
}
var Ce;
function cr(i) {
  Ce || (Ce = lr(), Ce.transparent = [0, 0, 0, 0]);
  const t = Ce[i.toLowerCase()];
  return t && {
    a: t.length === 4 ? t[3] : 255,
    b: t[2],
    g: t[1],
    r: t[0]
  };
}
function te(i) {
  return i <= 31308e-7 ? i * 12.92 : i ** (1 / 2.4) * 1.055 - 0.055;
}
function Ot(i) {
  return i <= 0.04045 ? i / 12.92 : ((i + 0.055) / 1.055) ** 2.4;
}
function hr(i, t, e) {
  const n = Ot(gt(i.r)), s = Ot(gt(i.g)), o = Ot(gt(i.b));
  return {
    a: i.a + e * (t.a - i.a),
    b: tt(te(o + e * (Ot(gt(t.b)) - o))),
    g: tt(te(s + e * (Ot(gt(t.g)) - s))),
    r: tt(te(n + e * (Ot(gt(t.r)) - n)))
  };
}
var dr = /^oklch\(\s*([-+.e\d]+|none)(%)?[\s,]+([-+.e\d]+|none)(%)?[\s,]+([-+.e\d]+|none)(deg|rad|grad|turn)?(?:[\s,/]+([-+.e\d]+|none)(%)?)?\s*\)$/, ur = {
  deg: 1,
  grad: 0.9,
  rad: 180 / Math.PI,
  turn: 360
};
function fr(i, t, e) {
  const n = Ot(i / 255), s = Ot(t / 255), o = Ot(e / 255), r = Math.cbrt(0.4122214708 * n + 0.5363325363 * s + 0.0514459929 * o), a = Math.cbrt(0.2119034982 * n + 0.6806995451 * s + 0.1073969566 * o), l = Math.cbrt(0.0883024619 * n + 0.2817188376 * s + 0.6299787005 * o);
  return [
    0.2104542553 * r + 0.793617785 * a - 0.0040720468 * l,
    1.9779984951 * r - 2.428592205 * a + 0.4505937099 * l,
    0.0259040371 * r + 0.7827717662 * a - 0.808675766 * l
  ];
}
function gr(i, t, e) {
  const n = i + 0.3963377774 * t + 0.2158037573 * e, s = i - 0.1055613458 * t - 0.0638541728 * e, o = i - 0.0894841775 * t - 1.291485548 * e, r = n * n * n, a = s * s * s, l = o * o * o;
  return [
    te(4.0767416621 * r - 3.3077115913 * a + 0.2309699292 * l),
    te(-1.2684380046 * r + 2.6097574011 * a - 0.3413193965 * l),
    te(-0.0041960863 * r - 0.7034186147 * a + 1.707614701 * l)
  ];
}
function pr(i) {
  const [t, e, n] = fr(i.r, i.g, i.b), s = Math.hypot(e, n);
  let o = 0;
  return s >= 1e-4 && (o = Math.atan2(n, e) * 180 / Math.PI, o < 0 && (o += 360)), [t, s, o];
}
function mr(i, t, e) {
  let n, s, o;
  Array.isArray(i) ? (n = i[0], s = i[1], o = i[2]) : (n = i, s = t, o = e);
  const r = o * Math.PI / 180, a = gr(n, s * Math.cos(r), s * Math.sin(r));
  return a[0] = tt(a[0]), a[1] = tt(a[1]), a[2] = tt(a[2]), a;
}
function li(i) {
  return i === "none" ? 0 : +i;
}
function br(i) {
  const t = dr.exec(i);
  if (!t)
    return;
  const e = li(t[1]), n = Lt(t[2] ? e / 100 : e, 0, 1), s = li(t[3]), o = Math.max(t[4] ? s / 100 * 0.4 : s, 0), r = li(t[5]) * (t[6] ? ur[t[6]] : 1), a = zs(t[7], !!t[8]), l = mr(n, o, r);
  return {
    a,
    b: l[2],
    g: l[1],
    r: l[0]
  };
}
function _r(i) {
  if (!i)
    return;
  const [t, e, n] = pr(i), s = Math.round(t * 1e4) / 1e4, o = Math.round(e * 1e4) / 1e4, r = Math.round(n * 100) / 100;
  return i.a < 255 ? `oklch(${s} ${o} ${r} / ${gt(i.a)})` : `oklch(${s} ${o} ${r})`;
}
var Ae = String.raw`([-+]?(?:\d*\.\d+|\d+)(?:[eE][-+]?\d+)?)`, xr = new RegExp(
  String.raw`^rgba?\(\s*${Ae}(%)?[\s,]+${Ae}(%)?[\s,]+${Ae}(%)?(?:[\s,/]+${Ae}(%)?)?\s*\)$`
);
function yr(i) {
  const t = xr.exec(i);
  let e = 255, n, s, o;
  if (t) {
    if (t[7] !== void 0) {
      const r = +t[7];
      e = t[8] ? de(r) : Lt(r * 255, 0, 255);
    }
    return n = +t[1], s = +t[3], o = +t[5], n = t[2] ? de(n) : zt(Lt(n, 0, 255)), s = t[4] ? de(s) : zt(Lt(s, 0, 255)), o = t[6] ? de(o) : zt(Lt(o, 0, 255)), {
      a: e,
      b: o,
      g: s,
      r: n
    };
  }
}
function vr(i) {
  return i && (i.a < 255 ? `rgba(${i.r}, ${i.g}, ${i.b}, ${gt(i.a)})` : `rgb(${i.r}, ${i.g}, ${i.b})`);
}
var Mr = /\/\*[\s\S]*?\*\//g;
function De(i, t, e) {
  if (i) {
    const n = Ni(i);
    n[t] = Math.max(0, Math.min(n[t] + n[t] * e, t === 0 ? 360 : 1));
    const s = Je(n[0], n[1], n[2]);
    i.r = tt(s[0]), i.g = tt(s[1]), i.b = tt(s[2]);
  }
}
function Vs(i, t) {
  return i && Object.assign(t || {}, i);
}
function an(i) {
  let t = { a: 255, b: 0, g: 0, r: 0 };
  return Array.isArray(i) ? i.length >= 3 && (t = { a: 255, b: i[2], g: i[1], r: i[0] }, i.length > 3 && (t.a = tt(i[3]))) : (t = Vs(i, { a: 1, b: 0, g: 0, r: 0 }), t.a = tt(t.a)), t;
}
function wr(i) {
  const t = (i.indexOf("/*") === -1 ? i : i.replace(Mr, "")).trim(), e = t.charAt(0);
  return e === "r" ? yr(t) : e === "o" ? br(t) : sr(t);
}
var Ns = class Ai {
  /**
   * constructor
   * @param input
   */
  constructor(t) {
    if (t instanceof Ai)
      return t;
    const e = typeof t;
    let n;
    e === "object" ? n = an(t) : e === "string" && (n = qo(t) || cr(t) || wr(t)), this.h = n, this.i = !!n;
  }
  /**
   * `true` if this is a valid color
   * @returns {boolean}
   */
  get valid() {
    return this.i;
  }
  /**
   * @returns {RGBA} - the color
   */
  get rgb() {
    const t = Vs(this.h);
    return t && (t.a = gt(t.a)), t;
  }
  /**
   * @param obj - the color
   */
  set rgb(t) {
    this.h = an(t);
  }
  /**
   * rgb(a) string
   * @return {string|undefined}
   */
  rgbString() {
    return this.i ? vr(this.h) : void 0;
  }
  /**
   * hex string
   * @return {string|undefined}
   */
  hexString() {
    return this.i ? Ko(this.h) : void 0;
  }
  /**
   * hsl(a) string
   * @return {string|undefined}
   */
  hslString() {
    return this.i ? rr(this.h) : void 0;
  }
  /**
   * oklch string
   * @return {string|undefined}
   */
  oklchString() {
    return this.i ? _r(this.h) : void 0;
  }
  /**
   * Mix another color to this color.
   * @param color - Color to mix in
   * @param weight - 0..1
   * @returns {Color}
   */
  mix(t, e = 0.5) {
    if (t) {
      const n = this.h, s = t.h, o = gt(n.a), r = gt(s.a), a = 2 * e - 1, l = o - r, c = ((a * l === -1 ? a : (a + l) / (1 + a * l)) + 1) / 2, h = 1 - c;
      n.r = 255 & c * n.r + h * s.r + 0.5, n.g = 255 & c * n.g + h * s.g + 0.5, n.b = 255 & c * n.b + h * s.b + 0.5, n.a = tt(e * o + (1 - e) * r);
    }
    return this;
  }
  /**
   * Interpolate a color value between this and `color`
   * @param color
   * @param t - 0..1
   * @returns {Color}
   */
  interpolate(t, e) {
    return t && (this.h = hr(this.h, t.h, e)), this;
  }
  /**
   * Clone
   * @returns {Color}
   */
  clone() {
    return new Ai(this.rgb);
  }
  /**
   * Set alpha
   * @param a - the alpha [0..1]
   * @returns {Color}
   */
  alpha(t) {
    return this.h.a = tt(t), this;
  }
  /**
   * Make clearer
   * @param ratio - ratio [0..1]
   * @returns {Color}
   */
  clearer(t) {
    const e = this.h;
    return e.a *= 1 - t, this;
  }
  /**
   * Convert to grayscale
   * @returns {Color}
   */
  greyscale() {
    const t = this.h, e = zt(t.r * 0.3 + t.g * 0.59 + t.b * 0.11);
    return t.r = t.g = t.b = e, this;
  }
  /**
   * Opaquer
   * @param ratio - ratio [0..1]
   * @returns {Color}
   */
  opaquer(t) {
    const e = this.h;
    return e.a *= 1 + t, this;
  }
  /**
   * Negates the rgb value
   * @returns {Color}
   */
  negate() {
    const t = this.h;
    return t.r = 255 - t.r, t.g = 255 - t.g, t.b = 255 - t.b, this;
  }
  /**
   * Lighten
   * @param ratio - ratio [0..1]
   * @returns {Color}
   */
  lighten(t) {
    return De(this.h, 2, t), this;
  }
  /**
   * Darken
   * @param ratio - ratio [0..1]
   * @returns {Color}
   */
  darken(t) {
    return De(this.h, 2, -t), this;
  }
  /**
   * Saturate
   * @param ratio - ratio [0..1]
   * @returns {Color}
   */
  saturate(t) {
    return De(this.h, 1, t), this;
  }
  /**
   * Desaturate
   * @param ratio - ratio [0..1]
   * @returns {Color}
   */
  desaturate(t) {
    return De(this.h, 1, -t), this;
  }
  /**
   * Rotate
   * @param deg - degrees to rotate
   * @returns {Color}
   */
  rotate(t) {
    return or(this.h, t), this;
  }
};
function Hi(i) {
  if (i && typeof i == "object") {
    const t = i.toString();
    return t === "[object CanvasPattern]" || t === "[object CanvasGradient]";
  }
  return !1;
}
function ln(i) {
  return Hi(i) ? i : new Ns(i);
}
function ci(i) {
  return Hi(i) ? i : new Ns(i).saturate(0.5).darken(0.1).hexString();
}
function At() {
}
const Sr = /* @__PURE__ */ (() => {
  let i = 0;
  return () => i++;
})();
function E(i) {
  return i == null;
}
function R(i) {
  if (Array.isArray && Array.isArray(i))
    return !0;
  const t = Object.prototype.toString.call(i);
  return t.slice(0, 7) === "[object" && t.slice(-6) === "Array]";
}
function O(i) {
  return i !== null && Object.prototype.toString.call(i) === "[object Object]";
}
function j(i) {
  return (typeof i == "number" || i instanceof Number) && isFinite(+i);
}
function at(i, t) {
  return j(i) ? i : t;
}
function P(i, t) {
  return typeof i > "u" ? t : i;
}
const kr = (i, t) => typeof i == "string" && i.endsWith("%") ? parseFloat(i) / 100 : +i / t, Ws = (i, t) => typeof i == "string" && i.endsWith("%") ? parseFloat(i) / 100 * t : +i;
function $(i, t, e) {
  if (i && typeof i.call == "function")
    return i.apply(e, t);
}
function H(i, t, e, n) {
  let s, o, r;
  if (R(i))
    for (o = i.length, s = 0; s < o; s++)
      t.call(e, i[s], s);
  else if (O(i))
    for (r = Object.keys(i), o = r.length, s = 0; s < o; s++)
      t.call(e, i[r[s]], r[s]);
}
function He(i, t) {
  let e, n, s, o;
  if (!i || !t || i.length !== t.length)
    return !1;
  for (e = 0, n = i.length; e < n; ++e)
    if (s = i[e], o = t[e], s.datasetIndex !== o.datasetIndex || s.index !== o.index)
      return !1;
  return !0;
}
function je(i) {
  if (R(i))
    return i.map(je);
  if (O(i)) {
    const t = /* @__PURE__ */ Object.create(null), e = Object.keys(i), n = e.length;
    let s = 0;
    for (; s < n; ++s)
      t[e[s]] = je(i[e[s]]);
    return t;
  }
  return i;
}
function Hs(i) {
  return [
    "__proto__",
    "prototype",
    "constructor"
  ].indexOf(i) === -1;
}
function js(i, t, e, n) {
  if (!Hs(i))
    return;
  const s = t[i], o = e[i];
  O(s) && O(o) ? be(s, o, n) : t[i] = je(o);
}
function be(i, t, e) {
  const n = R(t) ? t : [
    t
  ], s = n.length;
  if (!O(i))
    return i;
  e = e || {};
  const o = e.merger || js;
  let r;
  for (let a = 0; a < s; ++a) {
    if (r = n[a], !O(r))
      continue;
    const l = Object.keys(r);
    for (let c = 0, h = l.length; c < h; ++c)
      o(l[c], i, r, e);
  }
  return i;
}
function wt(i, t) {
  return be(i, t, {
    merger: Cr
  });
}
function Cr(i, t, e) {
  if (!Hs(i))
    return;
  const n = t[i], s = e[i];
  O(n) && O(s) ? wt(n, s) : Object.prototype.hasOwnProperty.call(t, i) || (t[i] = je(s));
}
const _e = /* @__PURE__ */ Object.create(null);
_e[""] = (i) => i;
_e.x = (i) => i.x;
_e.y = (i) => i.y;
function Ar(i) {
  const t = i.split("."), e = [];
  let n = "";
  for (const s of t)
    n += s, n.endsWith("\\") ? n = n.slice(0, -1) + "." : (e.push(n), n = "");
  return e;
}
function Dr(i) {
  const t = Ar(i);
  return (e) => {
    for (const n of t) {
      if (n === "")
        break;
      e = e && e[n];
    }
    return e;
  };
}
function Bt(i, t) {
  return (_e[t] || (_e[t] = Dr(t)))(i);
}
function ji(i) {
  return i.charAt(0).toUpperCase() + i.slice(1);
}
const xe = (i) => typeof i < "u", kt = (i) => typeof i == "function", cn = (i, t) => {
  if (i.size !== t.size)
    return !1;
  for (const e of i)
    if (!t.has(e))
      return !1;
  return !0;
};
function $s(i, t) {
  return i.type === "mouseup" ? !t || !t.includes("click") : i.type === "click" || i.type === "contextmenu";
}
function Us(i, t, e) {
  return i && (!t || e);
}
function $i(i, t) {
  return Object.prototype.hasOwnProperty.call(i, t);
}
function Ze(i) {
  return !!i && kt(i.getPointPositionForValue);
}
const I = Math.PI, N = 2 * I, Pr = N + I, $e = Number.POSITIVE_INFINITY, Or = I / 180, q = I / 2, Wt = I / 4, hn = I * 2 / 3, Tt = Math.log10, St = Math.sign;
function Ue(i, t, e) {
  return Math.abs(i - t) < e;
}
function dn(i) {
  const t = Math.round(i);
  i = Ue(i, t, i / 1e3) ? t : i;
  const e = Math.pow(10, Math.floor(Tt(i))), n = i / e;
  return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10) * e;
}
function Tr(i) {
  const t = [], e = Math.sqrt(i);
  let n;
  for (n = 1; n < e; n++)
    i % n === 0 && (t.push(n), t.push(i / n));
  return e === (e | 0) && t.push(e), t.sort((s, o) => s - o).pop(), t;
}
function Lr(i) {
  return typeof i == "symbol" || typeof i == "object" && i !== null && !(Symbol.toPrimitive in i || "toString" in i || "valueOf" in i);
}
function ie(i) {
  return !Lr(i) && !isNaN(parseFloat(i)) && isFinite(i);
}
function Er(i, t) {
  const e = Math.round(i);
  return e - t <= i && e + t >= i;
}
function Ys(i, t, e) {
  let n, s, o;
  for (n = 0, s = i.length; n < s; n++)
    o = i[n][e], isNaN(o) || (t.min = Math.min(t.min, o), t.max = Math.max(t.max, o));
}
function _t(i) {
  return i * (I / 180);
}
function Ui(i) {
  return i * (180 / I);
}
function hi(i) {
  if (!j(i))
    return;
  let t = 1, e = 0;
  for (; Math.round(i * t) / t !== i; )
    if (t *= 10, e++, !isFinite(t))
      return;
  return e;
}
function Gs(i, t) {
  const e = t.x - i.x, n = t.y - i.y, s = Math.sqrt(e * e + n * n);
  let o = Math.atan2(n, e);
  return o < -0.5 * I && (o += N), {
    angle: o,
    distance: s
  };
}
function Di(i, t) {
  return Math.sqrt(Math.pow(t.x - i.x, 2) + Math.pow(t.y - i.y, 2));
}
function Rr(i, t) {
  return (i - t + Pr) % N - I;
}
function ot(i) {
  return (i % N + N) % N;
}
function ye(i, t, e, n) {
  const s = ot(i), o = ot(t), r = ot(e), a = ot(o - s), l = ot(r - s), c = ot(s - o), h = ot(s - r);
  return s === o || s === r || n && o === r || a > l && c < h;
}
function Z(i, t, e) {
  return Math.max(t, Math.min(e, i));
}
function Ir(i) {
  return Z(i, -32768, 32767);
}
function Et(i, t, e, n = 1e-6) {
  return i >= Math.min(t, e) - n && i <= Math.max(t, e) + n;
}
function Fr(i) {
  return !i || E(i.size) || E(i.family) ? null : (i.style ? i.style + " " : "") + (i.weight ? i.weight + " " : "") + i.size + "px " + i.family;
}
function Ye(i, t, e, n, s) {
  let o = t[s];
  return o || (o = t[s] = i.measureText(s).width, e.push(s)), o > n && (n = o), n;
}
function zr(i, t, e, n) {
  n = n || {};
  let s = n.data = n.data || {}, o = n.garbageCollect = n.garbageCollect || [];
  n.font !== t && (s = n.data = {}, o = n.garbageCollect = [], n.font = t), i.save(), i.font = t;
  let r = 0;
  const a = e.length;
  let l, c, h, d, u;
  for (l = 0; l < a; l++)
    if (d = e[l], d != null && !R(d))
      r = Ye(i, s, o, r, d);
    else if (R(d))
      for (c = 0, h = d.length; c < h; c++)
        u = d[c], u != null && !R(u) && (r = Ye(i, s, o, r, u));
  i.restore();
  const f = o.length / 2;
  if (f > e.length) {
    for (l = 0; l < f; l++)
      delete s[o[l]];
    o.splice(0, f);
  }
  return r;
}
function Ht(i, t, e) {
  const n = i.currentDevicePixelRatio, s = e !== 0 ? Math.max(e / 2, 0.5) : 0;
  return Math.round((t - s) * n) / n + s;
}
function un(i, t) {
  !t && !i || (t = t || i.getContext("2d"), t.save(), t.resetTransform(), t.clearRect(0, 0, i.width, i.height), t.restore());
}
function Pi(i, t, e, n) {
  qs(i, t, e, n, null);
}
function qs(i, t, e, n, s) {
  let o, r, a, l, c, h, d, u;
  const f = t.pointStyle, g = t.rotation, p = t.radius;
  let m = (g || 0) * Or;
  if (f && typeof f == "object" && (o = f.toString(), o === "[object HTMLImageElement]" || o === "[object HTMLCanvasElement]")) {
    i.save(), i.translate(e, n), i.rotate(m), i.drawImage(f, -f.width / 2, -f.height / 2, f.width, f.height), i.restore();
    return;
  }
  if (!(isNaN(p) || p <= 0)) {
    switch (i.beginPath(), f) {
      default:
        s ? i.ellipse(e, n, s / 2, p, 0, 0, N) : i.arc(e, n, p, 0, N), i.closePath();
        break;
      case "triangle":
        h = s ? s / 2 : p, i.moveTo(e + Math.sin(m) * h, n - Math.cos(m) * p), m += hn, i.lineTo(e + Math.sin(m) * h, n - Math.cos(m) * p), m += hn, i.lineTo(e + Math.sin(m) * h, n - Math.cos(m) * p), i.closePath();
        break;
      case "rectRounded":
        c = p * 0.516, l = p - c, r = Math.cos(m + Wt) * l, d = Math.cos(m + Wt) * (s ? s / 2 - c : l), a = Math.sin(m + Wt) * l, u = Math.sin(m + Wt) * (s ? s / 2 - c : l), i.arc(e - d, n - a, c, m - I, m - q), i.arc(e + u, n - r, c, m - q, m), i.arc(e + d, n + a, c, m, m + q), i.arc(e - u, n + r, c, m + q, m + I), i.closePath();
        break;
      case "rect":
      case "rectRot":
        if (f === "rect") {
          if (!g) {
            l = Math.SQRT1_2 * p, h = s ? s / 2 : l, i.rect(e - h, n - l, 2 * h, 2 * l);
            break;
          }
          m += Wt;
        }
        d = Math.cos(m) * (s ? s / 2 : p), r = Math.cos(m) * p, a = Math.sin(m) * p, u = Math.sin(m) * (s ? s / 2 : p), i.moveTo(e - d, n - a), i.lineTo(e + u, n - r), i.lineTo(e + d, n + a), i.lineTo(e - u, n + r), i.closePath();
        break;
      case "crossRot":
      case "cross":
        f === "crossRot" && (m += Wt), d = Math.cos(m) * (s ? s / 2 : p), r = Math.cos(m) * p, a = Math.sin(m) * p, u = Math.sin(m) * (s ? s / 2 : p), i.moveTo(e - d, n - a), i.lineTo(e + d, n + a), i.moveTo(e + u, n - r), i.lineTo(e - u, n + r);
        break;
      case "star":
        d = Math.cos(m) * (s ? s / 2 : p), r = Math.cos(m) * p, a = Math.sin(m) * p, u = Math.sin(m) * (s ? s / 2 : p), i.moveTo(e - d, n - a), i.lineTo(e + d, n + a), i.moveTo(e + u, n - r), i.lineTo(e - u, n + r), m += Wt, d = Math.cos(m) * (s ? s / 2 : p), r = Math.cos(m) * p, a = Math.sin(m) * p, u = Math.sin(m) * (s ? s / 2 : p), i.moveTo(e - d, n - a), i.lineTo(e + d, n + a), i.moveTo(e + u, n - r), i.lineTo(e - u, n + r);
        break;
      case "line":
        r = s ? s / 2 : Math.cos(m) * p, a = Math.sin(m) * p, i.moveTo(e - r, n - a), i.lineTo(e + r, n + a);
        break;
      case "dash":
        i.moveTo(e, n), i.lineTo(e + Math.cos(m) * (s ? s / 2 : p), n + Math.sin(m) * p);
        break;
      case !1:
        i.closePath();
        break;
    }
    i.fill(), t.borderWidth > 0 && i.stroke();
  }
}
function xt(i, t, e) {
  return e = e || 0.5, !t || i && i.x > t.left - e && i.x < t.right + e && i.y > t.top - e && i.y < t.bottom + e;
}
function ti(i, t) {
  i.save(), i.beginPath(), i.rect(t.left, t.top, t.right - t.left, t.bottom - t.top), i.clip();
}
function ei(i) {
  i.restore();
}
function Br(i, t, e, n, s) {
  if (!t)
    return i.lineTo(e.x, e.y);
  if (s === "middle") {
    const o = (t.x + e.x) / 2;
    i.lineTo(o, t.y), i.lineTo(o, e.y);
  } else s === "after" != !!n ? i.lineTo(t.x, e.y) : i.lineTo(e.x, t.y);
  i.lineTo(e.x, e.y);
}
function Vr(i, t, e, n) {
  if (!t)
    return i.lineTo(e.x, e.y);
  i.bezierCurveTo(n ? t.cp1x : t.cp2x, n ? t.cp1y : t.cp2y, n ? e.cp2x : e.cp1x, n ? e.cp2y : e.cp1y, e.x, e.y);
}
function Nr(i, t) {
  t.translation && i.translate(t.translation[0], t.translation[1]), E(t.rotation) || i.rotate(t.rotation), t.color && (i.fillStyle = t.color), t.textAlign && (i.textAlign = t.textAlign), t.textBaseline && (i.textBaseline = t.textBaseline);
}
function Wr(i, t, e, n, s) {
  if (s.strikethrough || s.underline) {
    const o = i.measureText(n), r = t - o.actualBoundingBoxLeft, a = t + o.actualBoundingBoxRight, l = e - o.actualBoundingBoxAscent, c = e + o.actualBoundingBoxDescent, h = s.strikethrough ? (l + c) / 2 : c;
    i.strokeStyle = i.fillStyle, i.beginPath(), i.lineWidth = s.decorationWidth || 2, i.moveTo(r, h), i.lineTo(a, h), i.stroke();
  }
}
function Hr(i, t) {
  const e = i.fillStyle;
  i.fillStyle = t.color, i.fillRect(t.left, t.top, t.width, t.height), i.fillStyle = e;
}
function Xt(i, t, e, n, s, o = {}) {
  const r = R(t) ? t : [
    t
  ], a = o.strokeWidth > 0 && o.strokeColor !== "";
  let l, c;
  for (i.save(), i.font = s.string, Nr(i, o), l = 0; l < r.length; ++l)
    c = r[l], o.backdrop && Hr(i, o.backdrop), a && (o.strokeColor && (i.strokeStyle = o.strokeColor), E(o.strokeWidth) || (i.lineWidth = o.strokeWidth), i.strokeText(c, e, n, o.maxWidth)), i.fillText(c, e, n, o.maxWidth), Wr(i, e, n, c, o), n += Number(s.lineHeight);
  i.restore();
}
function ve(i, t) {
  const { x: e, y: n, w: s, h: o, radius: r } = t;
  i.arc(e + r.topLeft, n + r.topLeft, r.topLeft, 1.5 * I, I, !0), i.lineTo(e, n + o - r.bottomLeft), i.arc(e + r.bottomLeft, n + o - r.bottomLeft, r.bottomLeft, I, q, !0), i.lineTo(e + s - r.bottomRight, n + o), i.arc(e + s - r.bottomRight, n + o - r.bottomRight, r.bottomRight, q, 0, !0), i.lineTo(e + s, n + r.topRight), i.arc(e + s - r.topRight, n + r.topRight, r.topRight, 0, -q, !0), i.lineTo(e + r.topLeft, n);
}
function jr(i, t, e) {
  let n = i.length - 1, s = 0;
  for (; n - s > 1; ) {
    const o = s + n >> 1;
    i[o] < t ? s = o : n = o;
  }
  return {
    lo: s,
    hi: n
  };
}
function Mt(i, t, e, n) {
  let s = i.length - 1, o = 0;
  for (; s - o > 1; ) {
    const r = o + s >> 1, a = i[r][t];
    a < e || n && a === e && i[r + 1][t] === e ? o = r : s = r;
  }
  return {
    lo: o,
    hi: s
  };
}
function $r(i, t, e) {
  let n = i.length - 1, s = 0;
  for (; n - s > 1; ) {
    const o = s + n >> 1;
    i[o][t] >= e ? s = o : n = o;
  }
  return {
    lo: s,
    hi: n
  };
}
function Ur(i, t, e) {
  let n = 0, s = i.length;
  for (; n < s && i[n] < t; )
    n++;
  for (; s > n && i[s - 1] > e; )
    s--;
  return n > 0 || s < i.length ? i.slice(n, s) : i;
}
const Xs = [
  "push",
  "pop",
  "shift",
  "splice",
  "unshift"
];
function Yr(i, t, e) {
  const n = i.length, s = e[0], o = () => {
    const l = Math.trunc(+s) || 0;
    return e[0] = l < 0 ? Math.max(n + l, 0) : Math.min(l, n), e[0];
  }, r = t === Array.prototype.splice;
  if (r && s !== null && (typeof s == "object" || typeof s == "function") ? e[0] = {
    valueOf: o
  } : o(), !r) {
    const l = n - e[0];
    e[1] = e.length === 1 ? l : Math.min(Math.max(Math.trunc(+e[1]) || 0, 0), l);
  }
  const a = t.apply(i, e);
  return r && (e[1] = a.length), a;
}
function Gr(i, t) {
  if (i._chartjs) {
    i._chartjs.listeners.push(t);
    return;
  }
  Object.defineProperty(i, "_chartjs", {
    configurable: !0,
    enumerable: !1,
    value: {
      listeners: [
        t
      ]
    }
  }), Xs.forEach((e) => {
    const n = "_onData" + ji(e), s = i[e];
    Object.defineProperty(i, e, {
      configurable: !0,
      enumerable: !1,
      value(...o) {
        const r = e === "splice" && o.length ? Yr(this, s, o) : s.apply(this, o);
        return i._chartjs.listeners.forEach((a) => {
          typeof a[n] == "function" && a[n](...o);
        }), r;
      }
    });
  });
}
function fn(i, t) {
  const e = i._chartjs;
  if (!e)
    return;
  const n = e.listeners, s = n.indexOf(t);
  s !== -1 && n.splice(s, 1), !(n.length > 0) && (Xs.forEach((o) => {
    delete i[o];
  }), delete i._chartjs);
}
function Ks(i) {
  const t = new Set(i);
  return t.size === i.length ? i : Array.from(t);
}
function Yi(i, t = [
  ""
], e, n, s = () => i[0]) {
  const o = e || i;
  typeof n > "u" && (n = to("_fallback", i));
  const r = {
    [Symbol.toStringTag]: "Object",
    _cacheable: !0,
    _scopes: i,
    _rootScopes: o,
    _fallback: n,
    _getTarget: s,
    override: (a) => Yi([
      a,
      ...i
    ], t, o, n)
  };
  return new Proxy(r, {
    deleteProperty(a, l) {
      return delete a[l], delete a._keys, delete i[0][l], !0;
    },
    get(a, l) {
      return Qs(a, l) ? a[l] : Js(a, l, ea(l, t, i, a));
    },
    getOwnPropertyDescriptor(a, l) {
      return Reflect.getOwnPropertyDescriptor(a._scopes[0], l);
    },
    getPrototypeOf() {
      return Reflect.getPrototypeOf(i[0]);
    },
    has(a, l) {
      return pn(a).includes(l);
    },
    ownKeys(a) {
      return pn(a);
    },
    set(a, l, c) {
      const h = a._storage || (a._storage = s());
      return a[l] = h[l] = c, delete a._keys, !0;
    }
  });
}
function ne(i, t, e, n) {
  const s = {
    _cacheable: !1,
    _proxy: i,
    _context: t,
    _subProxy: e,
    _stack: /* @__PURE__ */ new Set(),
    _descriptors: ge(i, n),
    setContext: (o) => ne(i, o, e && e.setContext(o), n),
    override: (o) => ne(i.override(o), t, e && e.override(o), n)
  };
  return new Proxy(s, {
    deleteProperty(o, r) {
      return delete o[r], delete i[r], !0;
    },
    get(o, r, a) {
      return Qs(o, r) ? o[r] : Js(o, r, Xr(o, r, a));
    },
    getOwnPropertyDescriptor(o, r) {
      return o._descriptors.allKeys ? Reflect.has(i, r) ? {
        enumerable: !0,
        configurable: !0
      } : void 0 : Reflect.getOwnPropertyDescriptor(i, r);
    },
    getPrototypeOf() {
      return Reflect.getPrototypeOf(i);
    },
    has(o, r) {
      return Reflect.has(i, r);
    },
    ownKeys() {
      return Reflect.ownKeys(i);
    },
    set(o, r, a) {
      return i[r] = a, delete o[r], !0;
    }
  });
}
function ge(i, t = {
  scriptable: !0,
  indexable: !0
}) {
  const { _scriptable: e = t.scriptable, _indexable: n = t.indexable, _allKeys: s = t.allKeys } = i;
  return {
    allKeys: s,
    scriptable: e,
    indexable: n,
    isScriptable: kt(e) ? e : () => e,
    isIndexable: kt(n) ? n : () => n
  };
}
const qr = (i, t) => i ? i + ji(t) : t, Gi = (i, t) => O(t) && i !== "adapters" && (Object.getPrototypeOf(t) === null || t.constructor === Object);
function Qs(i, t) {
  return Object.prototype.hasOwnProperty.call(i, t) || t === "constructor";
}
function Js(i, t, e) {
  return i[t] = e, e;
}
function Xr(i, t, e) {
  const { _proxy: n, _context: s, _subProxy: o, _descriptors: r } = i;
  let a = n[t];
  return kt(a) && r.isScriptable(t) && (a = Kr(t, a, i, e)), R(a) && a.length && (a = Qr(t, a, i, r.isIndexable)), Gi(t, a) && (a = ne(a, s, o && o[t], r)), a;
}
function Kr(i, t, e, n) {
  const { _proxy: s, _context: o, _subProxy: r, _stack: a } = e;
  if (a.has(i))
    throw new Error("Recursion detected: " + Array.from(a).join("->") + "->" + i);
  a.add(i);
  let l = t(o, r || n);
  return a.delete(i), Gi(i, l) && (l = qi(s._scopes, s, i, l)), l;
}
function Qr(i, t, e, n) {
  const { _proxy: s, _context: o, _descriptors: r } = e;
  if (typeof o.index < "u" && n(i))
    return t[o.index % t.length];
  if (O(t[0])) {
    const a = t, l = s._scopes.filter((c) => c !== a);
    t = [];
    for (const c of a) {
      const h = qi(l, s, i, c);
      t.push(ne(h, o, void 0, r));
    }
  }
  return t;
}
function Zs(i, t, e) {
  return kt(i) ? i(t, e) : i;
}
const Jr = (i, t) => i === !0 ? t : typeof i == "string" ? Bt(t, i) : void 0;
function Zr(i, t, e, n, s) {
  for (const o of t) {
    const r = Jr(e, o);
    if (!R(r)) {
      if (r) {
        i.add(r);
        const a = Zs(r._fallback, e, s);
        if (typeof a < "u" && a !== e && a !== n)
          return a;
      } else if (r === !1 && typeof n < "u" && e !== n)
        return null;
    }
  }
  return !1;
}
function qi(i, t, e, n) {
  const s = t._rootScopes, o = Zs(t._fallback, e, n), r = [
    ...i,
    ...s
  ], a = /* @__PURE__ */ new Set();
  a.add(n);
  let l = gn(a, r, e, o || e, n);
  return l === null || typeof o < "u" && o !== e && (l = gn(a, r, o, l, n), l === null) ? !1 : Yi(Array.from(a), [
    ""
  ], s, o, () => ta(t, e, n));
}
function gn(i, t, e, n, s) {
  for (; e; )
    e = Zr(i, t, e, n, s);
  return e;
}
function ta(i, t, e) {
  const n = i._getTarget();
  t in n || (n[t] = {});
  const s = n[t];
  return R(s) && O(e) ? e : s || {};
}
function ea(i, t, e, n) {
  let s;
  for (const o of t)
    if (s = to(qr(o, i), e), typeof s < "u")
      return Gi(i, s) ? qi(e, n, i, s) : s;
}
function to(i, t) {
  for (const e of t) {
    if (!e)
      continue;
    const n = e[i];
    if (typeof n < "u")
      return n;
  }
}
function pn(i) {
  let t = i._keys;
  return t || (t = i._keys = ia(i._scopes)), t;
}
function ia(i) {
  const t = /* @__PURE__ */ new Set();
  for (const e of i)
    for (const n of Object.keys(e).filter((s) => !s.startsWith("_")))
      t.add(n);
  return Array.from(t);
}
function eo(i, t, e, n) {
  const { iScale: s } = i, { key: o = "r" } = this._parsing, r = new Array(n);
  let a, l, c, h;
  for (a = 0, l = n; a < l; ++a)
    c = a + e, h = t[c], r[a] = {
      r: s.parse(Bt(h, o), c)
    };
  return r;
}
const na = Number.EPSILON || 1e-14, se = (i, t) => t < i.length && !i[t].skip && i[t], io = (i) => i === "x" ? "y" : "x";
function sa(i, t, e, n) {
  const s = i.skip ? t : i, o = t, r = e.skip ? t : e, a = Di(o, s), l = Di(r, o);
  let c = a / (a + l), h = l / (a + l);
  c = isNaN(c) ? 0 : c, h = isNaN(h) ? 0 : h;
  const d = n * c, u = n * h;
  return {
    previous: {
      x: o.x - d * (r.x - s.x),
      y: o.y - d * (r.y - s.y)
    },
    next: {
      x: o.x + u * (r.x - s.x),
      y: o.y + u * (r.y - s.y)
    }
  };
}
function oa(i, t, e) {
  const n = i.length;
  let s, o, r, a, l, c = se(i, 0);
  for (let h = 0; h < n - 1; ++h)
    if (l = c, c = se(i, h + 1), !(!l || !c)) {
      if (Ue(t[h], 0, na)) {
        e[h] = e[h + 1] = 0;
        continue;
      }
      s = e[h] / t[h], o = e[h + 1] / t[h], a = Math.pow(s, 2) + Math.pow(o, 2), !(a <= 9) && (r = 3 / Math.sqrt(a), e[h] = s * r * t[h], e[h + 1] = o * r * t[h]);
    }
}
function ra(i, t, e = "x") {
  const n = io(e), s = i.length;
  let o, r, a, l = se(i, 0);
  for (let c = 0; c < s; ++c) {
    if (r = a, a = l, l = se(i, c + 1), !a)
      continue;
    const h = a[e], d = a[n];
    r && (o = (h - r[e]) / 3, a[`cp1${e}`] = h - o, a[`cp1${n}`] = d - o * t[c]), l && (o = (l[e] - h) / 3, a[`cp2${e}`] = h + o, a[`cp2${n}`] = d + o * t[c]);
  }
}
function aa(i, t = "x") {
  const e = io(t), n = i.length, s = Array(n).fill(0), o = Array(n);
  let r, a, l, c = se(i, 0);
  for (r = 0; r < n; ++r)
    if (a = l, l = c, c = se(i, r + 1), !!l) {
      if (c) {
        const h = c[t] - l[t];
        s[r] = h !== 0 ? (c[e] - l[e]) / h : 0;
      }
      o[r] = a ? c ? St(s[r - 1]) !== St(s[r]) ? 0 : (s[r - 1] + s[r]) / 2 : s[r - 1] : s[r];
    }
  oa(i, s, o), ra(i, o, t);
}
function Pe(i, t, e) {
  return Math.max(Math.min(i, e), t);
}
function la(i, t) {
  let e, n, s, o, r, a = xt(i[0], t);
  for (e = 0, n = i.length; e < n; ++e)
    r = o, o = a, a = e < n - 1 && xt(i[e + 1], t), o && (s = i[e], r && (s.cp1x = Pe(s.cp1x, t.left, t.right), s.cp1y = Pe(s.cp1y, t.top, t.bottom)), a && (s.cp2x = Pe(s.cp2x, t.left, t.right), s.cp2y = Pe(s.cp2y, t.top, t.bottom)));
}
function ca(i, t, e, n, s) {
  let o, r, a, l;
  if (t.spanGaps && (i = i.filter((c) => !c.skip)), t.cubicInterpolationMode === "monotone")
    aa(i, s);
  else {
    let c = n ? i[i.length - 1] : i[0];
    for (o = 0, r = i.length; o < r; ++o)
      a = i[o], l = sa(c, a, i[Math.min(o + 1, r - (n ? 0 : 1)) % r], t.tension), a.cp1x = l.previous.x, a.cp1y = l.previous.y, a.cp2x = l.next.x, a.cp2y = l.next.y, c = a;
  }
  t.capBezierPoints && la(i, e);
}
function Xi() {
  return typeof window < "u" && typeof document < "u";
}
function ii(i) {
  let t = i.parentNode;
  return t && t.toString() === "[object ShadowRoot]" && (t = t.host), t;
}
function Ge(i, t, e) {
  let n;
  return typeof i == "string" ? (n = parseInt(i, 10), i.indexOf("%") !== -1 && (n = n / 100 * t.parentNode[e])) : n = i, n;
}
const no = {}, Se = (i) => {
  const t = i.ownerDocument.defaultView;
  return t ? t.getComputedStyle(i, null) : no;
};
function ha(i, t) {
  const e = Se(i);
  return e === no ? "" : e.getPropertyValue(t);
}
const da = [
  "top",
  "right",
  "bottom",
  "left"
];
function Rt(i, t, e) {
  const n = {};
  e = e ? "-" + e : "";
  for (let s = 0; s < 4; s++) {
    const o = da[s];
    n[o] = parseFloat(i[t + "-" + o + e]) || 0;
  }
  return n.width = n.left + n.right, n.height = n.top + n.bottom, n;
}
const ua = (i, t, e) => (i > 0 || t > 0) && (!e || !e.shadowRoot);
function fa(i, t) {
  const e = i.touches, n = e && e.length ? e[0] : i, { offsetX: s, offsetY: o } = n;
  let r = !1, a, l;
  if (ua(s, o, i.target))
    a = s, l = o;
  else {
    const c = t.getBoundingClientRect();
    a = n.clientX - c.left, l = n.clientY - c.top, r = !0;
  }
  return {
    x: a,
    y: l,
    box: r
  };
}
function Ut(i, t) {
  if ("native" in i)
    return i;
  const { canvas: e, currentDevicePixelRatio: n } = t, s = Se(e), o = s.boxSizing === "border-box", r = Rt(s, "padding"), a = Rt(s, "border", "width"), { x: l, y: c, box: h } = fa(i, e), d = r.left + (h && a.left), u = r.top + (h && a.top);
  let { width: f, height: g } = t;
  return o && (f -= r.width + a.width, g -= r.height + a.height), {
    x: Math.round((l - d) / f * e.width / n),
    y: Math.round((c - u) / g * e.height / n)
  };
}
function ga(i, t, e) {
  let n, s;
  if (t === void 0 || e === void 0) {
    const o = i && ii(i);
    if (!o)
      t = i.clientWidth, e = i.clientHeight;
    else {
      const r = o.getBoundingClientRect(), a = Se(o), l = Rt(a, "border", "width"), c = Rt(a, "padding");
      t = r.width - c.width - l.width, e = r.height - c.height - l.height, n = Ge(a.maxWidth, o, "clientWidth"), s = Ge(a.maxHeight, o, "clientHeight");
    }
  }
  return {
    width: t,
    height: e,
    maxWidth: n || $e,
    maxHeight: s || $e
  };
}
const vt = (i) => Math.round(i * 10) / 10;
function pa(i, t) {
  const e = ii(i), n = i.style;
  if (!e || !n)
    return;
  const s = n.height;
  n.height = `${t}px`;
  const o = Se(e);
  let r = parseFloat(o.height);
  return o.boxSizing === "border-box" && (r -= Rt(o, "padding").height + Rt(o, "border", "width").height), n.height = s, isNaN(r) ? void 0 : r;
}
function ma(i, t, e, n) {
  const s = Se(i), o = Rt(s, "margin"), r = Ge(s.maxWidth, i, "clientWidth") || $e, a = Ge(s.maxHeight, i, "clientHeight") || $e, l = ga(i, t, e);
  let { width: c, height: h } = l;
  if (s.boxSizing === "content-box") {
    const u = Rt(s, "border", "width"), f = Rt(s, "padding");
    c -= f.width + u.width, h -= f.height + u.height;
  }
  if (c = Math.max(0, c - o.width), h = Math.max(0, n ? c / n : h - o.height), c = vt(Math.min(c, r, l.maxWidth)), h = vt(Math.min(h, a, l.maxHeight)), c && !h && (h = vt(c / 2)), (t !== void 0 || e !== void 0) && n && l.height && h > l.height) {
    const u = pa(i, h);
    u === void 0 ? (h = l.height, c = vt(Math.floor(h * n))) : u < h - 0.5 && (h = vt(u), c = vt(Math.floor(h * n)));
  }
  return {
    width: c,
    height: h
  };
}
function mn(i, t, e) {
  const n = t || 1, s = vt(i.height * n), o = vt(i.width * n);
  i.height = vt(i.height), i.width = vt(i.width);
  const r = i.canvas;
  r.style && (e || !r.style.height && !r.style.width) && (r.style.height = `${i.height}px`, r.style.width = `${i.width}px`);
  const a = Math.floor(s), l = Math.floor(o);
  return i.currentDevicePixelRatio !== n || r.height !== a || r.width !== l ? (i.currentDevicePixelRatio = n, r.height = a, r.width = l, i.ctx.setTransform(n, 0, 0, n, 0, 0), !0) : !1;
}
const ba = (function() {
  let i = !1;
  try {
    const t = {
      get passive() {
        return i = !0, !1;
      }
    };
    Xi() && (window.addEventListener("test", null, t), window.removeEventListener("test", null, t));
  } catch {
  }
  return i;
})();
function bn(i, t) {
  const e = ha(i, t), n = e && e.match(/^(\d+)(\.\d+)?px$/);
  return n ? +n[1] : void 0;
}
const Oe = (i) => i === 0 || i === 1, _n = (i, t, e) => -(Math.pow(2, 10 * (i -= 1)) * Math.sin((i - t) * N / e)), xn = (i, t, e) => Math.pow(2, -10 * i) * Math.sin((i - t) * N / e) + 1, pe = {
  linear: (i) => i,
  easeInQuad: (i) => i * i,
  easeOutQuad: (i) => -i * (i - 2),
  easeInOutQuad: (i) => (i /= 0.5) < 1 ? 0.5 * i * i : -0.5 * (--i * (i - 2) - 1),
  easeInCubic: (i) => i * i * i,
  easeOutCubic: (i) => (i -= 1) * i * i + 1,
  easeInOutCubic: (i) => (i /= 0.5) < 1 ? 0.5 * i * i * i : 0.5 * ((i -= 2) * i * i + 2),
  easeInQuart: (i) => i * i * i * i,
  easeOutQuart: (i) => -((i -= 1) * i * i * i - 1),
  easeInOutQuart: (i) => (i /= 0.5) < 1 ? 0.5 * i * i * i * i : -0.5 * ((i -= 2) * i * i * i - 2),
  easeInQuint: (i) => i * i * i * i * i,
  easeOutQuint: (i) => (i -= 1) * i * i * i * i + 1,
  easeInOutQuint: (i) => (i /= 0.5) < 1 ? 0.5 * i * i * i * i * i : 0.5 * ((i -= 2) * i * i * i * i + 2),
  easeInSine: (i) => -Math.cos(i * q) + 1,
  easeOutSine: (i) => Math.sin(i * q),
  easeInOutSine: (i) => -0.5 * (Math.cos(I * i) - 1),
  easeInExpo: (i) => i === 0 ? 0 : Math.pow(2, 10 * (i - 1)),
  easeOutExpo: (i) => i === 1 ? 1 : -Math.pow(2, -10 * i) + 1,
  easeInOutExpo: (i) => Oe(i) ? i : i < 0.5 ? 0.5 * Math.pow(2, 10 * (i * 2 - 1)) : 0.5 * (-Math.pow(2, -10 * (i * 2 - 1)) + 2),
  easeInCirc: (i) => i >= 1 ? i : -(Math.sqrt(1 - i * i) - 1),
  easeOutCirc: (i) => Math.sqrt(1 - (i -= 1) * i),
  easeInOutCirc: (i) => (i /= 0.5) < 1 ? -0.5 * (Math.sqrt(1 - i * i) - 1) : 0.5 * (Math.sqrt(1 - (i -= 2) * i) + 1),
  easeInElastic: (i) => Oe(i) ? i : _n(i, 0.075, 0.3),
  easeOutElastic: (i) => Oe(i) ? i : xn(i, 0.075, 0.3),
  easeInOutElastic(i) {
    return Oe(i) ? i : i < 0.5 ? 0.5 * _n(i * 2, 0.1125, 0.45) : 0.5 + 0.5 * xn(i * 2 - 1, 0.1125, 0.45);
  },
  easeInBack(i) {
    return i * i * ((1.70158 + 1) * i - 1.70158);
  },
  easeOutBack(i) {
    return (i -= 1) * i * ((1.70158 + 1) * i + 1.70158) + 1;
  },
  easeInOutBack(i) {
    let t = 1.70158;
    return (i /= 0.5) < 1 ? 0.5 * (i * i * (((t *= 1.525) + 1) * i - t)) : 0.5 * ((i -= 2) * i * (((t *= 1.525) + 1) * i + t) + 2);
  },
  easeInBounce: (i) => 1 - pe.easeOutBounce(1 - i),
  easeOutBounce(i) {
    return i < 1 / 2.75 ? 7.5625 * i * i : i < 2 / 2.75 ? 7.5625 * (i -= 1.5 / 2.75) * i + 0.75 : i < 2.5 / 2.75 ? 7.5625 * (i -= 2.25 / 2.75) * i + 0.9375 : 7.5625 * (i -= 2.625 / 2.75) * i + 0.984375;
  },
  easeInOutBounce: (i) => i < 0.5 ? pe.easeInBounce(i * 2) * 0.5 : pe.easeOutBounce(i * 2 - 1) * 0.5 + 0.5
}, so = (function() {
  return typeof window > "u" ? function(i) {
    return i();
  } : window.requestAnimationFrame;
})();
function oo(i, t) {
  let e = [], n = !1;
  return function(...s) {
    e = s, n || (n = !0, so.call(window, () => {
      n = !1, i.apply(t, e);
    }));
  };
}
function _a(i, t) {
  let e;
  const n = function(...s) {
    return t ? (clearTimeout(e), e = setTimeout(i, t, ...s)) : i.apply(this, s), t;
  };
  return n.cancel = () => clearTimeout(e), n;
}
const Ki = (i) => i === "start" ? "left" : i === "end" ? "right" : "center", ft = (i, t, e) => i === "start" ? t : i === "end" ? e : (t + e) / 2, ro = (i, t, e, n) => i === (n ? "left" : "right") ? e : i === "center" ? (t + e) / 2 : t;
function ao(i, t, e) {
  const n = t.length;
  let s = 0, o = n;
  if (i._sorted) {
    const { iScale: r, vScale: a, _parsed: l } = i, c = i.dataset && i.dataset.options ? i.dataset.options.spanGaps : null, h = r.axis, { min: d, max: u, minDefined: f, maxDefined: g } = r.getUserBounds();
    if (f) {
      if (s = Math.min(
        Mt(l, h, d).lo,
        e ? n : Mt(t, h, r.getPixelForValue(d)).lo
      ), c) {
        const p = l.slice(0, s + 1).reverse().findIndex((m) => !E(m[a.axis]));
        s -= Math.max(0, p);
      }
      s = Z(s, 0, n - 1);
    }
    if (g) {
      let p = Math.max(
        Mt(l, r.axis, u, !0).hi + 1,
        e ? 0 : Mt(t, h, r.getPixelForValue(u), !0).hi + 1
      );
      if (c) {
        const m = l.slice(p - 1).findIndex((_) => !E(_[a.axis]));
        p += Math.max(0, m);
      }
      o = Z(p, s, n) - s;
    } else
      o = n - s;
  }
  return {
    start: s,
    count: o
  };
}
function lo(i) {
  const { xScale: t, yScale: e, _scaleRanges: n } = i, s = {
    xmin: t.min,
    xmax: t.max,
    ymin: e.min,
    ymax: e.max
  };
  if (!n)
    return i._scaleRanges = s, !0;
  const o = n.xmin !== t.min || n.xmax !== t.max || n.ymin !== e.min || n.ymax !== e.max;
  return Object.assign(n, s), o;
}
function Yt(i, t, e, n) {
  return {
    x: i.x + e * (t.x - i.x),
    y: i.y + e * (t.y - i.y)
  };
}
function xa(i, t, e, n) {
  return {
    x: i.x + e * (t.x - i.x),
    y: n === "middle" ? e < 0.5 ? i.y : t.y : n === "after" ? e < 1 ? i.y : t.y : e > 0 ? t.y : i.y
  };
}
function ya(i, t, e, n) {
  const s = {
    x: i.cp2x,
    y: i.cp2y
  }, o = {
    x: t.cp1x,
    y: t.cp1y
  }, r = Yt(i, s, e), a = Yt(s, o, e), l = Yt(o, t, e), c = Yt(r, a, e), h = Yt(a, l, e);
  return Yt(c, h, e);
}
const yn = /* @__PURE__ */ new Map();
function va(i, t) {
  t = t || {};
  const e = i + JSON.stringify(t);
  let n = yn.get(e);
  return n || (n = new Intl.NumberFormat(i, t), yn.set(e, n)), n;
}
function oe(i, t, e) {
  return va(t, e).format(i);
}
const Ma = [
  "x",
  "y",
  "borderWidth",
  "radius",
  "tension"
], wa = [
  "color",
  "borderColor",
  "backgroundColor"
];
function Sa(i) {
  i.set("animation", {
    delay: void 0,
    duration: 1e3,
    easing: "easeOutQuart",
    fn: void 0,
    from: void 0,
    loop: void 0,
    to: void 0,
    type: void 0
  }), i.describe("animation", {
    _fallback: !1,
    _indexable: !1,
    _scriptable: (t) => t !== "onProgress" && t !== "onComplete" && t !== "fn"
  }), i.set("animations", {
    colors: {
      type: "color",
      properties: wa
    },
    numbers: {
      type: "number",
      properties: Ma
    }
  }), i.describe("animations", {
    _fallback: "animation"
  }), i.set("transitions", {
    active: {
      animation: {
        duration: 400
      }
    },
    resize: {
      animation: {
        duration: 0
      }
    },
    show: {
      animations: {
        colors: {
          from: "transparent"
        },
        visible: {
          type: "boolean",
          duration: 0
        }
      }
    },
    hide: {
      animations: {
        colors: {
          to: "transparent"
        },
        visible: {
          type: "boolean",
          easing: "linear",
          fn: (t) => t | 0
        }
      }
    }
  });
}
function ka(i) {
  i.set("layout", {
    autoPadding: !0,
    padding: {
      top: 0,
      right: 0,
      bottom: 0,
      left: 0
    }
  });
}
function vn(i, t) {
  return Object.assign(i, t), i.minimumFractionDigits > i.maximumFractionDigits && (t.minimumFractionDigits === void 0 ? i.minimumFractionDigits = i.maximumFractionDigits : t.maximumFractionDigits === void 0 && (i.maximumFractionDigits = i.minimumFractionDigits)), i;
}
const co = {
  values(i) {
    return R(i) ? i : "" + i;
  },
  numeric(i, t, e) {
    const n = this.chart.options.locale;
    if (i === 0)
      return oe(0, n, vn({
        minimumFractionDigits: 0,
        maximumFractionDigits: 0
      }, this.options.ticks.format));
    let s, o = i;
    if (e.length > 1) {
      const c = Math.max(Math.abs(e[0].value), Math.abs(e[e.length - 1].value));
      (c < 1e-4 || c > 1e15) && (s = "scientific"), o = Ca(i, e);
    }
    const r = Tt(Math.abs(o)), a = isNaN(r) ? 1 : Math.max(Math.min(-1 * Math.floor(r), 20), 0);
    return oe(i, n, vn({
      notation: s,
      minimumFractionDigits: a,
      maximumFractionDigits: a
    }, this.options.ticks.format));
  },
  logarithmic(i, t, e) {
    if (i === 0)
      return "0";
    const n = e[t].significand || i / Math.pow(10, Math.floor(Tt(i)));
    return [
      1,
      2,
      3,
      5,
      10,
      15
    ].includes(n) || t > 0.8 * e.length ? co.numeric.call(this, i, t, e) : "";
  }
};
function Ca(i, t) {
  let e = t.length > 3 ? t[2].value - t[1].value : t[1].value - t[0].value;
  return Math.abs(e) >= 1 && i !== Math.floor(i) && (e = i - Math.floor(i)), e;
}
var ni = {
  formatters: co
};
function Aa(i) {
  i.set("scale", {
    display: !0,
    offset: !1,
    reverse: !1,
    beginAtZero: !1,
    bounds: "ticks",
    clip: !0,
    grace: 0,
    grid: {
      display: !0,
      lineWidth: 1,
      drawOnChartArea: !0,
      drawTicks: !0,
      tickLength: 8,
      tickWidth: (t, e) => e.lineWidth,
      tickColor: (t, e) => e.color,
      offset: !1
    },
    border: {
      display: !0,
      dash: [],
      dashOffset: 0,
      width: 1
    },
    title: {
      display: !1,
      text: "",
      padding: {
        top: 4,
        bottom: 4
      }
    },
    ticks: {
      minRotation: 0,
      maxRotation: 50,
      mirror: !1,
      textStrokeWidth: 0,
      textStrokeColor: "",
      padding: 3,
      display: !0,
      autoSkip: !0,
      autoSkipPadding: 3,
      labelOffset: 0,
      callback: ni.formatters.values,
      minor: {},
      major: {},
      align: "center",
      crossAlign: "near",
      showLabelBackdrop: !1,
      backdropColor: "rgba(255, 255, 255, 0.75)",
      backdropPadding: 2
    }
  }), i.route("scale.ticks", "color", "", "color"), i.route("scale.grid", "color", "", "borderColor"), i.route("scale.border", "color", "", "borderColor"), i.route("scale.title", "color", "", "color"), i.describe("scale", {
    _fallback: !1,
    _scriptable: (t) => !t.startsWith("before") && !t.startsWith("after") && t !== "callback" && t !== "parser",
    _indexable: (t) => t !== "borderDash" && t !== "tickBorderDash" && t !== "dash"
  }), i.describe("scales", {
    _fallback: "scale"
  }), i.describe("scale.ticks", {
    _scriptable: (t) => t !== "backdropPadding" && t !== "callback",
    _indexable: (t) => t !== "backdropPadding"
  });
}
const Kt = /* @__PURE__ */ Object.create(null), Oi = /* @__PURE__ */ Object.create(null), Da = [
  "__proto__",
  "prototype",
  "constructor"
];
function Pa(i, t, e) {
  if (Da.includes(t) || i && !$i(i, t) && t in Object(i))
    throw new Error(`Invalid defaults scope: ${e}`);
}
function ho(i, t, e) {
  for (const n of t)
    Pa(i, n, e), i = i && i[n];
}
const Be = (i) => i ? i.split(".") : [];
function me(i, t) {
  const e = Be(t);
  ho(i, e, t);
  for (const n of e)
    i = i[n] || (i[n] = /* @__PURE__ */ Object.create(null));
  return i;
}
function Mn(i, t, e, n) {
  ($i(t, i) || !(i in t)) && js(i, t, e, n);
}
function di(i, t, e) {
  return typeof t == "string" ? be(me(i, t), e, {
    merger: Mn
  }) : be(me(i, ""), t, {
    merger: Mn
  });
}
class Oa {
  constructor(t, e) {
    this.animation = void 0, this.backgroundColor = "rgba(0,0,0,0.1)", this.borderColor = "rgba(0,0,0,0.1)", this.color = "#666", this.datasets = {}, this.devicePixelRatio = (n) => n.chart.platform.getDevicePixelRatio(), this.elements = {}, this.events = [
      "mousemove",
      "mouseout",
      "click",
      "touchstart",
      "touchmove"
    ], this.font = {
      family: "'Helvetica Neue', 'Helvetica', 'Arial', sans-serif",
      size: 12,
      style: "normal",
      lineHeight: 1.2,
      weight: null
    }, this.hover = {}, this.hoverBackgroundColor = (n, s) => ci(s.backgroundColor), this.hoverBorderColor = (n, s) => ci(s.borderColor), this.hoverColor = (n, s) => ci(s.color), this.indexAxis = "x", this.interaction = {
      mode: "nearest",
      intersect: !0,
      includeInvisible: !1
    }, this.maintainAspectRatio = !0, this.onHover = null, this.onClick = null, this.parsing = !0, this.plugins = {}, this.responsive = !0, this.scale = void 0, this.scales = {}, this.showLine = !0, this.drawActiveElementsOnTop = !0, this.describe(t), this.apply(e);
  }
  set(t, e) {
    return di(this, t, e);
  }
  get(t) {
    return me(this, t);
  }
  describe(t, e) {
    return di(Oi, t, e);
  }
  override(t, e) {
    return di(Kt, t, e);
  }
  route(t, e, n, s) {
    const o = "_" + e;
    [
      Be(t).concat(e),
      Be(t).concat(o),
      Be(n).concat(s)
    ].forEach((h) => ho(this, h, h.join(".")));
    const a = me(this, t), l = me(this, n), c = function() {
      const h = this[o], d = l[s];
      return O(h) ? Object.assign({}, d, h) : P(h, d);
    };
    c.route = Object.freeze({
      scope: t,
      name: e,
      targetScope: n,
      targetName: s
    }), Object.defineProperties(a, {
      [o]: {
        value: a[e],
        writable: !0
      },
      [e]: {
        enumerable: !0,
        get: c,
        set(h) {
          this[o] = h;
        }
      }
    });
  }
  apply(t) {
    t.forEach((e) => e(this));
  }
}
const U = /* @__PURE__ */ new Oa({
  _scriptable: (i) => !i.startsWith("on"),
  _indexable: (i) => i !== "events",
  hover: {
    _fallback: "interaction"
  },
  interaction: {
    _scriptable: !1,
    _indexable: !1
  }
}, [
  Sa,
  ka,
  Aa
]), Ta = /^(normal|(\d+(?:\.\d+)?)(px|em|%)?)$/, La = /^(normal|italic|initial|inherit|unset|(oblique( -?[0-9]?[0-9]deg)?))$/;
function Ea(i, t) {
  const e = ("" + i).match(Ta);
  if (!e || e[1] === "normal")
    return t * 1.2;
  switch (i = +e[2], e[3]) {
    case "px":
      return i;
    case "%":
      i /= 100;
      break;
  }
  return t * i;
}
const Ra = (i) => +i || 0;
function Qi(i, t) {
  const e = {}, n = O(t), s = n ? Object.keys(t) : t, o = O(i) ? n ? (r) => P(i[r], i[t[r]]) : (r) => i[r] : () => i;
  for (const r of s)
    e[r] = Ra(o(r));
  return e;
}
function uo(i) {
  return Qi(i, {
    top: "y",
    right: "x",
    bottom: "y",
    left: "x"
  });
}
function qt(i) {
  return Qi(i, [
    "topLeft",
    "topRight",
    "bottomLeft",
    "bottomRight"
  ]);
}
function et(i) {
  const t = uo(i);
  return t.width = t.left + t.right, t.height = t.top + t.bottom, t;
}
function Q(i, t) {
  i = i || {}, t = t || U.font;
  let e = P(i.size, t.size);
  typeof e == "string" && (e = parseInt(e, 10));
  let n = P(i.style, t.style);
  n && !("" + n).match(La) && (console.warn('Invalid font style specified: "' + n + '"'), n = void 0);
  const s = {
    family: P(i.family, t.family),
    lineHeight: Ea(P(i.lineHeight, t.lineHeight), e),
    size: e,
    style: n,
    weight: P(i.weight, t.weight),
    string: ""
  };
  return s.string = Fr(s), s;
}
function ue(i, t, e, n) {
  let s, o, r;
  for (s = 0, o = i.length; s < o; ++s)
    if (r = i[s], r !== void 0 && r !== void 0)
      return r;
}
function Ia(i, t, e) {
  const { min: n, max: s } = i, o = Ws(t, (s - n) / 2), r = (a, l) => e && a === 0 ? 0 : a + l;
  return {
    min: r(n, -Math.abs(o)),
    max: r(s, o)
  };
}
function Vt(i, t) {
  return Object.assign(Object.create(i), t);
}
const Fa = function(i, t) {
  return {
    x(e) {
      return i + i + t - e;
    },
    setWidth(e) {
      t = e;
    },
    textAlign(e) {
      return e === "center" ? e : e === "right" ? "left" : "right";
    },
    xPlus(e, n) {
      return e - n;
    },
    leftForLtr(e, n) {
      return e - n;
    }
  };
}, za = function() {
  return {
    x(i) {
      return i;
    },
    setWidth(i) {
    },
    textAlign(i) {
      return i;
    },
    xPlus(i, t) {
      return i + t;
    },
    leftForLtr(i, t) {
      return i;
    }
  };
};
function ee(i, t, e) {
  return i ? Fa(t, e) : za();
}
function fo(i, t) {
  (t === "ltr" || t === "rtl") && (i.prevTextDirection = i.direction, i.direction = t);
}
function go(i, t) {
  const e = i.prevTextDirection;
  e !== void 0 && (delete i.prevTextDirection, i.direction = e);
}
const Ba = {
  between: ye,
  compare: Rr,
  normalize: ot
}, Va = {
  between: Et,
  compare: (i, t) => i - t,
  normalize: (i) => i
};
function po(i) {
  return i === "angle" ? Ba : Va;
}
function Na({ between: i, compare: t }, e, n, s, o) {
  return e || i(n, s, o) && t(n, s) !== 0;
}
function Wa({ between: i, compare: t }, e, n, s, o) {
  return !e || t(n, o) === 0 || i(n, s, o);
}
function wn({ start: i, end: t, count: e, loop: n, style: s }) {
  return {
    start: i % e,
    end: t % e,
    loop: n && (t - i + 1) % e === 0,
    style: s
  };
}
function Ha(i, t, e) {
  const { property: n, start: s, end: o } = e, { between: r, normalize: a } = po(n), l = t.length;
  let { start: c, end: h, loop: d } = i, u, f;
  if (d) {
    for (c += l, h += l, u = 0, f = l; u < f && r(a(t[c % l][n]), s, o); ++u)
      c--, h--;
    c %= l, h %= l;
  }
  return h < c && (h += l), {
    start: c,
    end: h,
    loop: d,
    style: i.style
  };
}
function mo(i, t, e) {
  if (!e)
    return [
      i
    ];
  const { property: n, start: s, end: o } = e, r = t.length, a = po(n), { compare: l, between: c, normalize: h } = a, { start: d, end: u, loop: f, style: g } = Ha(i, t, e), p = [];
  let m = !1, _ = null, b, v, x;
  for (let y = d, M = d; y <= u; ++y)
    v = t[y % r], !v.skip && (b = h(v[n]), b !== x && (m = c(b, s, o), _ === null && Na(a, m, s, x, b) && (_ = l(b, s) === 0 ? y : M), _ !== null && Wa(a, m, o, x, b) && (p.push(wn({
      start: _,
      end: y,
      loop: f,
      count: r,
      style: g
    })), _ = null), M = y, x = b));
  return _ !== null && p.push(wn({
    start: _,
    end: u,
    loop: f,
    count: r,
    style: g
  })), p;
}
function bo(i, t) {
  const e = [], n = i.segments;
  for (let s = 0; s < n.length; s++) {
    const o = mo(n[s], i.points, t);
    o.length && e.push(...o);
  }
  return e;
}
function ja(i, t, e, n) {
  let s = 0, o = t - 1;
  if (e && !n)
    for (; s < t && !i[s].skip; )
      s++;
  for (; s < t && i[s].skip; )
    s++;
  for (s %= t, e && (o += s); o > s && i[o % t].skip; )
    o--;
  return o %= t, {
    start: s,
    end: o
  };
}
function $a(i, t, e, n) {
  const s = i.length, o = [];
  let r = t, a = i[t], l;
  for (l = t + 1; l <= e; ++l) {
    const c = i[l % s];
    c.skip || c.stop ? a.skip || (n = !1, o.push({
      start: t % s,
      end: (l - 1) % s,
      loop: n
    }), t = r = c.stop ? l : null) : (r = l, a.skip && (t = l)), a = c;
  }
  return r !== null && o.push({
    start: t % s,
    end: r % s,
    loop: n
  }), o;
}
function Ua(i, t) {
  const e = i.points, n = i.options.spanGaps, s = e.length;
  if (!s)
    return [];
  const o = !!i._loop, { start: r, end: a } = ja(e, s, o, n);
  if (n === !0)
    return Sn(i, [
      {
        start: r,
        end: a,
        loop: o
      }
    ], e, t);
  const l = a < r ? a + s : a, c = !!i._fullLoop && r === 0 && a === s - 1;
  return Sn(i, $a(e, r, l, c), e, t);
}
function Sn(i, t, e, n) {
  return !n || !n.setContext || !e ? t : Ya(i, t, e, n);
}
function Ya(i, t, e, n) {
  const s = i._chart.getContext(), o = kn(i.options), { _datasetIndex: r, options: { spanGaps: a } } = i, l = e.length, c = [];
  let h = o, d = t[0].start, u = d;
  function f(g, p, m, _) {
    const b = a ? -1 : 1;
    if (g !== p) {
      for (g += l; e[g % l].skip; )
        g -= b;
      for (; e[p % l].skip; )
        p += b;
      g % l !== p % l && (c.push({
        start: g % l,
        end: p % l,
        loop: m,
        style: _
      }), h = _, d = p % l);
    }
  }
  for (const g of t) {
    d = a ? d : g.start;
    let p = e[d % l], m;
    for (u = d + 1; u <= g.end; u++) {
      const _ = e[u % l];
      m = kn(n.setContext(Vt(s, {
        type: "segment",
        p0: p,
        p1: _,
        p0DataIndex: (u - 1) % l,
        p1DataIndex: u % l,
        datasetIndex: r
      }))), Ga(m, h) && f(d, u - 1, g.loop, h), p = _, h = m;
    }
    d < u - 1 && f(d, u - 1, g.loop, h);
  }
  return c;
}
function kn(i) {
  return {
    backgroundColor: i.backgroundColor,
    borderCapStyle: i.borderCapStyle,
    borderDash: i.borderDash,
    borderDashOffset: i.borderDashOffset,
    borderJoinStyle: i.borderJoinStyle,
    borderWidth: i.borderWidth,
    borderColor: i.borderColor
  };
}
function Ga(i, t) {
  if (!t)
    return !1;
  const e = [], n = function(s, o) {
    return Hi(o) ? (e.includes(o) || e.push(o), e.indexOf(o)) : o;
  };
  return JSON.stringify(i, n) !== JSON.stringify(t, n);
}
function Te(i, t, e) {
  return i.options.clip ? i[e] : t[e];
}
function qa(i, t) {
  const { xScale: e, yScale: n } = i;
  return e && n ? {
    left: Te(e, t, "left"),
    right: Te(e, t, "right"),
    top: Te(n, t, "top"),
    bottom: Te(n, t, "bottom")
  } : t;
}
function _o(i, t) {
  const e = t._clip;
  if (e.disabled)
    return !1;
  const n = qa(t, i.chartArea);
  return {
    left: e.left === !1 ? 0 : n.left - (e.left === !0 ? 0 : e.left),
    right: e.right === !1 ? i.width : n.right + (e.right === !0 ? 0 : e.right),
    top: e.top === !1 ? 0 : n.top - (e.top === !0 ? 0 : e.top),
    bottom: e.bottom === !1 ? i.height : n.bottom + (e.bottom === !0 ? 0 : e.bottom)
  };
}
class Xa {
  constructor() {
    this._request = null, this._charts = /* @__PURE__ */ new Map(), this._running = !1, this._lastDate = void 0;
  }
  _notify(t, e, n, s) {
    const o = e.listeners[s], r = e.duration;
    o.forEach((a) => a({
      chart: t,
      initial: e.initial,
      numSteps: r,
      currentStep: Math.min(n - e.start, r)
    }));
  }
  _refresh() {
    this._request || (this._running = !0, this._request = so.call(window, () => {
      this._update(), this._request = null, this._running && this._refresh();
    }));
  }
  _update(t = Date.now()) {
    let e = 0;
    this._charts.forEach((n, s) => {
      if (!n.running || !n.items.length)
        return;
      const o = n.items;
      let r = o.length - 1, a = !1, l;
      for (; r >= 0; --r)
        l = o[r], l._active ? (l._total > n.duration && (n.duration = l._total), l.tick(t), a = !0) : (o[r] = o[o.length - 1], o.pop());
      a && (s.draw(), this._notify(s, n, t, "progress")), o.length || (n.running = !1, this._notify(s, n, t, "complete"), n.initial = !1), e += o.length;
    }), this._lastDate = t, e === 0 && (this._running = !1);
  }
  _getAnims(t) {
    const e = this._charts;
    let n = e.get(t);
    return n || (n = {
      running: !1,
      initial: !0,
      items: [],
      listeners: {
        complete: [],
        progress: []
      }
    }, e.set(t, n)), n;
  }
  listen(t, e, n) {
    this._getAnims(t).listeners[e].push(n);
  }
  add(t, e) {
    !e || !e.length || this._getAnims(t).items.push(...e);
  }
  has(t) {
    return this._getAnims(t).items.length > 0;
  }
  start(t) {
    const e = this._charts.get(t);
    e && (e.running = !0, e.start = Date.now(), e.duration = e.items.reduce((n, s) => Math.max(n, s._duration), 0), this._refresh());
  }
  running(t) {
    if (!this._running)
      return !1;
    const e = this._charts.get(t);
    return !(!e || !e.running || !e.items.length);
  }
  stop(t) {
    const e = this._charts.get(t);
    if (!e || !e.items.length)
      return;
    const n = e.items;
    let s = n.length - 1;
    for (; s >= 0; --s)
      n[s].cancel();
    e.items = [], this._notify(t, e, Date.now(), "complete");
  }
  remove(t) {
    return this._charts.delete(t);
  }
}
var Dt = /* @__PURE__ */ new Xa();
const Cn = "transparent", Ka = {
  boolean(i, t, e) {
    return e > 0.5 ? t : i;
  },
  color(i, t, e) {
    const n = ln(i || Cn), s = n.valid && ln(t || Cn);
    return s && s.valid ? s.mix(n, e).hexString() : t;
  },
  number(i, t, e) {
    return i + (t - i) * e;
  }
};
class Qa {
  constructor(t, e, n, s) {
    const o = e[n];
    s = ue([
      t.to,
      s,
      o,
      t.from
    ]);
    const r = ue([
      t.from,
      o,
      s
    ]);
    this._active = !0, this._fn = t.fn || Ka[t.type || typeof r], this._easing = pe[t.easing] || pe.linear, this._start = Math.floor(Date.now() + (t.delay || 0)), this._duration = this._total = Math.floor(t.duration), this._loop = !!t.loop, this._target = e, this._prop = n, this._from = r, this._to = s, this._promises = void 0;
  }
  active() {
    return this._active;
  }
  update(t, e, n) {
    if (this._active) {
      this._notify(!1);
      const s = this._target[this._prop], o = n - this._start, r = this._duration - o;
      this._start = n, this._duration = Math.floor(Math.max(r, t.duration)), this._total += o, this._loop = !!t.loop, this._to = ue([
        t.to,
        e,
        s,
        t.from
      ]), this._from = ue([
        t.from,
        s,
        e
      ]);
    }
  }
  cancel() {
    this._active && (this.tick(Date.now()), this._active = !1, this._notify(!1));
  }
  tick(t) {
    const e = t - this._start, n = this._duration, s = this._prop, o = this._from, r = this._loop, a = this._to;
    let l;
    if (this._active = o !== a && (r || e < n), !this._active) {
      this._target[s] = a, this._notify(!0);
      return;
    }
    if (e < 0) {
      this._target[s] = o;
      return;
    }
    l = e / n % 2, l = r && l > 1 ? 2 - l : l, l = this._easing(Math.min(1, Math.max(0, l))), this._target[s] = this._fn(o, a, l);
  }
  wait() {
    const t = this._promises || (this._promises = []);
    return new Promise((e, n) => {
      t.push({
        res: e,
        rej: n
      });
    });
  }
  _notify(t) {
    const e = t ? "res" : "rej", n = this._promises || [];
    for (let s = 0; s < n.length; s++)
      n[s][e]();
  }
}
class xo {
  constructor(t, e) {
    this._chart = t, this._properties = /* @__PURE__ */ new Map(), this.configure(e);
  }
  configure(t) {
    if (!O(t))
      return;
    const e = Object.keys(U.animation), n = this._properties;
    Object.getOwnPropertyNames(t).forEach((s) => {
      const o = t[s];
      if (!O(o))
        return;
      const r = {};
      for (const a of e)
        r[a] = o[a];
      (R(o.properties) && o.properties || [
        s
      ]).forEach((a) => {
        (a === s || !n.has(a)) && n.set(a, r);
      });
    });
  }
  _animateOptions(t, e) {
    const n = e.options, s = tl(t, n);
    if (!s)
      return [];
    const o = this._createAnimations(s, n);
    return n.$shared && Za(t.options.$animations, n).then(() => {
      t.options = n;
    }, () => {
    }), o;
  }
  _createAnimations(t, e) {
    const n = this._properties, s = [], o = t.$animations || (t.$animations = {}), r = Object.keys(e), a = Date.now();
    let l;
    for (l = r.length - 1; l >= 0; --l) {
      const c = r[l];
      if (c.charAt(0) === "$")
        continue;
      if (c === "options") {
        s.push(...this._animateOptions(t, e));
        continue;
      }
      const h = e[c];
      let d = o[c];
      const u = n.get(c);
      if (d)
        if (u && d.active()) {
          d.update(u, h, a);
          continue;
        } else
          d.cancel();
      if (!u || !u.duration) {
        t[c] = h;
        continue;
      }
      o[c] = d = new Qa(u, t, c, h), s.push(d);
    }
    return s;
  }
  update(t, e) {
    if (this._properties.size === 0) {
      Object.assign(t, e);
      return;
    }
    const n = this._createAnimations(t, e);
    if (n.length)
      return Dt.add(this._chart, n), !0;
  }
}
function ui(i, t, e) {
  return i.isScriptable(t) && kt(e) || i.isIndexable(t) && R(e);
}
function Ja(i) {
  const t = ge(i), e = i.animations;
  if (ui(t, "animations", e))
    return !0;
  if (!O(e))
    return !1;
  const n = ge(e, t), s = [
    ...Object.keys(U.animation),
    "properties"
  ];
  for (const o of Object.getOwnPropertyNames(e)) {
    const r = e[o];
    if (ui(n, o, r))
      return !0;
    if (!O(r))
      continue;
    const a = ge(r, n);
    for (const l of s)
      if (ui(a, l, r[l]))
        return !0;
  }
  return !1;
}
function Za(i, t) {
  const e = [], n = Object.keys(t);
  for (let s = 0; s < n.length; s++) {
    const o = i[n[s]];
    o && o.active() && e.push(o.wait());
  }
  return Promise.all(e);
}
function tl(i, t) {
  if (!t)
    return;
  let e = i.options;
  if (!e) {
    i.options = t;
    return;
  }
  return e.$shared && (i.options = e = Object.assign({}, e, {
    $shared: !1,
    $animations: {}
  })), e;
}
function An(i, t) {
  const e = i && i.options || {}, n = e.reverse, s = e.min === void 0 ? t : 0, o = e.max === void 0 ? t : 0;
  return {
    start: n ? o : s,
    end: n ? s : o
  };
}
function el(i, t, e) {
  if (e === !1)
    return !1;
  const n = An(i, e), s = An(t, e);
  return {
    top: s.end,
    right: n.end,
    bottom: s.start,
    left: n.start
  };
}
function il(i) {
  let t, e, n, s;
  return O(i) ? (t = i.top, e = i.right, n = i.bottom, s = i.left) : t = e = n = s = i, {
    top: t,
    right: e,
    bottom: n,
    left: s,
    disabled: i === !1
  };
}
function yo(i, t) {
  const e = [], n = i._getSortedDatasetMetas(t);
  let s, o;
  for (s = 0, o = n.length; s < o; ++s)
    e.push(n[s].index);
  return e;
}
function Dn(i, t, e, n = {}) {
  const s = i.keys, o = n.mode === "single";
  let r, a, l, c;
  if (t === null)
    return;
  let h = !1;
  for (r = 0, a = s.length; r < a; ++r) {
    if (l = +s[r], l === e) {
      if (h = !0, n.all)
        continue;
      break;
    }
    c = i.values[l], j(c) && (o || t === 0 || St(t) === St(c)) && (t += c);
  }
  return !h && !n.all ? 0 : t;
}
function nl(i, t) {
  const { iScale: e, vScale: n } = t, s = e.axis === "x" ? "x" : "y", o = n.axis === "x" ? "x" : "y", r = Object.keys(i), a = new Array(r.length);
  let l, c, h;
  for (l = 0, c = r.length; l < c; ++l)
    h = r[l], a[l] = {
      [s]: h,
      [o]: i[h]
    };
  return a;
}
function fi(i, t) {
  const e = i && i.options.stacked;
  return e || e === void 0 && t.stack !== void 0;
}
function sl(i, t, e) {
  return `${i.id}.${t.id}.${e.stack || e.type}`;
}
function ol(i) {
  const { min: t, max: e, minDefined: n, maxDefined: s } = i.getUserBounds();
  return {
    min: n ? t : Number.NEGATIVE_INFINITY,
    max: s ? e : Number.POSITIVE_INFINITY
  };
}
function rl(i, t, e) {
  const n = i[t] || (i[t] = {});
  return n[e] || (n[e] = {});
}
function Pn(i, t, e, n) {
  for (const s of t.getMatchingVisibleMetas(n).reverse()) {
    const o = i[s.index];
    if (e && o > 0 || !e && o < 0)
      return s.index;
  }
  return null;
}
function On(i, t) {
  const { chart: e, _cachedMeta: n } = i, s = e._stacks || (e._stacks = {}), { iScale: o, vScale: r, index: a } = n, l = o.axis, c = r.axis, h = sl(o, r, n), d = t.length;
  let u;
  for (let f = 0; f < d; ++f) {
    const g = t[f], { [l]: p, [c]: m } = g, _ = g._stacks || (g._stacks = {});
    u = _[c] = rl(s, h, p), u[a] = m, u._top = Pn(u, r, !0, n.type), u._bottom = Pn(u, r, !1, n.type);
    const b = u._visualValues || (u._visualValues = {});
    b[a] = m;
  }
}
function gi(i, t) {
  const e = i.scales;
  return Object.keys(e).filter((n) => e[n].axis === t).shift();
}
function al(i, t) {
  return Vt(i, {
    active: !1,
    dataset: void 0,
    datasetIndex: t,
    index: t,
    mode: "default",
    type: "dataset"
  });
}
function ll(i, t, e) {
  return Vt(i, {
    active: !1,
    dataIndex: t,
    parsed: void 0,
    raw: void 0,
    element: e,
    index: t,
    mode: "default",
    type: "data"
  });
}
function re(i, t) {
  const e = i.controller.index, n = i.vScale && i.vScale.axis;
  if (n) {
    t = t || i._parsed;
    for (let s = 0, o = t.length; s < o; ++s) {
      const r = t[s];
      r && cl(r._stacks, n, e);
    }
  }
}
function cl(i, t, e) {
  !i || i[t] === void 0 || i[t][e] === void 0 || (delete i[t][e], i[t]._visualValues !== void 0 && i[t]._visualValues[e] !== void 0 && delete i[t]._visualValues[e]);
}
function hl(i, t, e) {
  return i[e] === null || t && i[e] < t[e];
}
const pi = (i) => i === "reset" || i === "none", Tn = (i, t) => t ? i : Object.assign({}, i), dl = (i, t, e) => i && !t.hidden && t._stacked && {
  keys: yo(e, !0),
  values: null
};
class Nt {
  static defaults = {};
  static datasetElementType = null;
  static dataElementType = null;
  constructor(t, e) {
    this.chart = t, this._ctx = t.ctx, this.index = e, this._cachedDataOpts = {}, this._cachedMeta = this.getMeta(), this._type = this._cachedMeta.type, this.options = void 0, this._parsing = !1, this._data = void 0, this._objectData = void 0, this._sharedOptions = void 0, this._drawStart = void 0, this._drawCount = void 0, this.enableOptionSharing = !1, this.supportsDecimation = !1, this.$context = void 0, this._syncList = [], this.datasetElementType = new.target.datasetElementType, this.dataElementType = new.target.dataElementType, this.initialize();
  }
  initialize() {
    const t = this._cachedMeta;
    this.configure(), this.linkScales(), t._stacked = fi(t.vScale, t), this.addElements(), this.options.fill && !this.chart.isPluginEnabled("filler") && console.warn("Tried to use the 'fill' option without the 'Filler' plugin enabled. Please import and register the 'Filler' plugin and make sure it is not disabled in the options");
  }
  updateIndex(t) {
    this.index !== t && re(this._cachedMeta), this.index = t;
  }
  linkScales() {
    const t = this.chart, e = this._cachedMeta, n = this.getDataset(), s = (d, u, f, g) => d === "x" ? u : d === "r" ? g : f, o = e.xAxisID = P(n.xAxisID, gi(t, "x")), r = e.yAxisID = P(n.yAxisID, gi(t, "y")), a = e.rAxisID = P(n.rAxisID, gi(t, "r")), l = e.indexAxis, c = e.iAxisID = s(l, o, r, a), h = e.vAxisID = s(l, r, o, a);
    e.xScale = this.getScaleForId(o), e.yScale = this.getScaleForId(r), e.rScale = this.getScaleForId(a), e.iScale = this.getScaleForId(c), e.vScale = this.getScaleForId(h);
  }
  getDataset() {
    return this.chart.data.datasets[this.index];
  }
  getMeta() {
    return this.chart.getDatasetMeta(this.index);
  }
  getScaleForId(t) {
    return this.chart.scales[t];
  }
  _getOtherScale(t) {
    const e = this._cachedMeta;
    return t === e.iScale ? e.vScale : e.iScale;
  }
  reset() {
    this._update("reset");
  }
  _destroy() {
    const t = this._cachedMeta;
    this._data && fn(this._data, this), t._stacked && re(t);
  }
  _dataCheck() {
    const t = this.getDataset(), e = t.data || (t.data = []), n = this._data;
    if (O(e)) {
      const s = this._cachedMeta;
      this._data = nl(e, s);
    } else if (n !== e) {
      if (n) {
        fn(n, this);
        const s = this._cachedMeta;
        re(s), s._parsed = [];
      }
      e && Object.isExtensible(e) && Gr(e, this), this._syncList = [], this._data = e;
    }
  }
  addElements() {
    const t = this._cachedMeta;
    this._dataCheck(), this.datasetElementType && (t.dataset = new this.datasetElementType());
  }
  buildOrUpdateElements(t) {
    const e = this._cachedMeta, n = this.getDataset();
    let s = !1;
    this._dataCheck();
    const o = e._stacked;
    e._stacked = fi(e.vScale, e), e.stack !== n.stack && (s = !0, re(e), e.stack = n.stack), this._resyncElements(t), (s || o !== e._stacked) && (On(this, e._parsed), e._stacked = fi(e.vScale, e));
  }
  configure() {
    const t = this.chart.config, e = t.datasetScopeKeys(this._type), n = t.getOptionScopes(this.getDataset(), e, !0);
    this.options = t.createResolver(n, this.getContext()), this._parsing = this.options.parsing, this._cachedDataOpts = {};
  }
  parse(t, e) {
    const { _cachedMeta: n, _data: s } = this, { iScale: o, _stacked: r } = n, a = o.axis;
    let l = t === 0 && e === s.length ? !0 : n._sorted, c = t > 0 && n._parsed[t - 1], h, d, u;
    if (this._parsing === !1)
      n._parsed = s, n._sorted = !0, u = s;
    else {
      R(s[t]) ? u = this.parseArrayData(n, s, t, e) : O(s[t]) ? u = this.parseObjectData(n, s, t, e) : u = this.parsePrimitiveData(n, s, t, e);
      const f = n._parsed;
      for (f.length < t + e && (f.length = t + e), h = 0; h < e; ++h)
        f[h + t] = d = u[h], l && (hl(d, c, a) && (l = !1), c = d);
      n._sorted = l;
    }
    r && On(this, u);
  }
  parsePrimitiveData(t, e, n, s) {
    const { iScale: o, vScale: r } = t, a = o.axis, l = r.axis, c = o.getLabels(), h = o === r, d = new Array(s);
    let u, f, g;
    for (u = 0, f = s; u < f; ++u)
      g = u + n, d[u] = {
        [a]: h || o.parse(c[g], g),
        [l]: r.parse(e[g], g)
      };
    return d;
  }
  parseArrayData(t, e, n, s) {
    const { xScale: o, yScale: r } = t, a = new Array(s);
    let l, c, h, d;
    for (l = 0, c = s; l < c; ++l)
      h = l + n, d = e[h], a[l] = {
        x: o.parse(d[0], h),
        y: r.parse(d[1], h)
      };
    return a;
  }
  parseObjectData(t, e, n, s) {
    const { xScale: o, yScale: r } = t, { xAxisKey: a = "x", yAxisKey: l = "y" } = this._parsing, c = new Array(s);
    let h, d, u, f;
    for (h = 0, d = s; h < d; ++h)
      u = h + n, f = e[u], c[h] = {
        x: o.parse(Bt(f, a), u),
        y: r.parse(Bt(f, l), u)
      };
    return c;
  }
  getParsed(t) {
    return this._cachedMeta._parsed[t];
  }
  getDataElement(t) {
    return this._cachedMeta.data[t];
  }
  applyStack(t, e, n) {
    const s = this.chart, o = this._cachedMeta, r = e[t.axis], a = {
      keys: yo(s, !0),
      values: e._stacks[t.axis]._visualValues
    };
    return Dn(a, r, o.index, {
      mode: n
    });
  }
  updateRangeFromParsed(t, e, n, s) {
    const o = n[e.axis];
    let r = o === null ? NaN : o;
    const a = s && n._stacks[e.axis];
    s && a && (s.values = a, r = Dn(s, o, this._cachedMeta.index)), t.min = Math.min(t.min, r), t.max = Math.max(t.max, r);
  }
  getMinMax(t, e) {
    const n = this._cachedMeta, s = n._parsed, o = n._sorted && t === n.iScale, r = s.length, a = this._getOtherScale(t), l = dl(e, n, this.chart), c = {
      min: Number.POSITIVE_INFINITY,
      max: Number.NEGATIVE_INFINITY
    }, { min: h, max: d } = ol(a);
    let u, f;
    function g() {
      f = s[u];
      const p = f[a.axis];
      return !j(f[t.axis]) || h > p || d < p;
    }
    for (u = 0; u < r && !(!g() && (this.updateRangeFromParsed(c, t, f, l), o)); ++u)
      ;
    if (o) {
      for (u = r - 1; u >= 0; --u)
        if (!g()) {
          this.updateRangeFromParsed(c, t, f, l);
          break;
        }
    }
    return c;
  }
  getAllParsedValues(t) {
    const e = this._cachedMeta._parsed, n = [];
    let s, o, r;
    for (s = 0, o = e.length; s < o; ++s)
      r = e[s][t.axis], j(r) && n.push(r);
    return n;
  }
  getMaxOverflow() {
    return !1;
  }
  getLabelAndValue(t) {
    const e = this._cachedMeta, n = e.iScale, s = e.vScale, o = this.getParsed(t);
    return {
      label: n ? "" + n.getLabelForValue(o[n.axis]) : "",
      value: s ? "" + s.getLabelForValue(o[s.axis]) : ""
    };
  }
  _update(t) {
    const e = this._cachedMeta;
    this.update(t || "default"), e._clip = il(P(this.options.clip, el(e.xScale, e.yScale, this.getMaxOverflow())));
  }
  update(t) {
  }
  draw() {
    const t = this._ctx, e = this.chart, n = this._cachedMeta, s = n.data || [], o = e.chartArea, r = [], a = this._drawStart || 0, l = this._drawCount || s.length - a, c = this.options.drawActiveElementsOnTop;
    let h;
    for (n.dataset && n.dataset.draw(t, o, a, l), h = a; h < a + l; ++h) {
      const d = s[h];
      d.hidden || (d.active && c ? r.push(d) : d.draw(t, o));
    }
    for (h = 0; h < r.length; ++h)
      r[h].draw(t, o);
  }
  _isDataVisible(t) {
    const e = this._cachedMeta.data[t];
    return !(e && e.hidden);
  }
  getStyle(t, e) {
    const n = e ? "active" : "default";
    return t === void 0 && this._cachedMeta.dataset ? this.resolveDatasetElementOptions(n) : this.resolveDataElementOptions(t || 0, n);
  }
  getContext(t, e, n) {
    const s = this.getDataset();
    let o;
    if (t >= 0 && t < this._cachedMeta.data.length) {
      const r = this._cachedMeta.data[t];
      o = r.$context || (r.$context = ll(this.getContext(), t, r)), o.parsed = this.getParsed(t), o.raw = s.data[t], o.index = o.dataIndex = t;
    } else
      o = this.$context || (this.$context = al(this.chart.getContext(), this.index)), o.dataset = s, o.index = o.datasetIndex = this.index;
    return o.active = !!e, o.mode = n, o;
  }
  resolveDatasetElementOptions(t) {
    return this._resolveElementOptions(this.datasetElementType.id, t);
  }
  resolveDataElementOptions(t, e) {
    return this._resolveElementOptions(this.dataElementType.id, e, t);
  }
  _resolveElementOptions(t, e = "default", n) {
    const s = e === "active", o = this._cachedDataOpts, r = t + "-" + e, a = o[r], l = this.enableOptionSharing && xe(n);
    if (a)
      return Tn(a, l);
    const c = this.chart.config, h = c.datasetElementScopeKeys(this._type, t), d = s ? [
      `${t}Hover`,
      "hover",
      t,
      ""
    ] : [
      t,
      ""
    ], u = c.getOptionScopes(this.getDataset(), h), f = Object.keys(U.elements[t]), g = () => this.getContext(n, s, e), p = c.resolveNamedOptions(u, f, g, d);
    return p.$shared && (p.$shared = l, o[r] = Object.freeze(Tn(p, l))), p;
  }
  _resolveAnimations(t, e, n) {
    const s = this.chart, o = this._cachedDataOpts, r = `animation-${e}`, a = o[r];
    if (a)
      return a;
    let l, c = !0;
    if (s.options.animation !== !1) {
      const d = this.chart.config, u = d.datasetAnimationScopeKeys(this._type, e), f = d.getOptionScopes(this.getDataset(), u);
      l = d.createResolver(f), (a === !1 || Ja(l)) && (c = !1, o[r] = !1, l = d.createResolver(f, this.getContext(t, n, e)));
    }
    const h = new xo(s, l && l.animations);
    return c && (o[r] = Object.freeze(h)), h;
  }
  getSharedOptions(t) {
    if (t.$shared)
      return this._sharedOptions || (this._sharedOptions = Object.assign({}, t));
  }
  includeOptions(t, e) {
    return !e || pi(t) || this.chart._animationsDisabled;
  }
  _getSharedOptions(t, e) {
    const n = this.resolveDataElementOptions(t, e), s = this._sharedOptions, o = this.getSharedOptions(n), r = this.includeOptions(e, o) || o !== s;
    return this.updateSharedOptions(o, e, n), {
      sharedOptions: o,
      includeOptions: r
    };
  }
  updateElement(t, e, n, s) {
    pi(s) ? Object.assign(t, n) : this._resolveAnimations(e, s).update(t, n);
  }
  updateSharedOptions(t, e, n) {
    t && !pi(e) && this._resolveAnimations(void 0, e).update(t, n);
  }
  _setStyle(t, e, n, s) {
    t.active = s;
    const o = this.getStyle(e, s);
    this._resolveAnimations(e, n, s).update(t, {
      options: !s && this.getSharedOptions(o) || o
    });
  }
  _clearHoverStyle(t, e) {
    if (t.active = !1, e >= this._cachedMeta.data.length)
      return;
    const n = this.getSharedOptions(this.getStyle(e, !1));
    n && (t.options = n);
  }
  removeHoverStyle(t, e, n) {
    this._setStyle(t, n, "active", !1);
  }
  setHoverStyle(t, e, n) {
    this._setStyle(t, n, "active", !0);
  }
  _removeDatasetHoverStyle() {
    const t = this._cachedMeta.dataset;
    t && this._setStyle(t, void 0, "active", !1);
  }
  _setDatasetHoverStyle() {
    const t = this._cachedMeta.dataset;
    t && this._setStyle(t, void 0, "active", !0);
  }
  _resyncElements(t) {
    const e = this._data, n = this._cachedMeta.data, s = this._newElements = [];
    for (const [l, c, h] of this._syncList)
      this[l](c, h);
    this._syncList = [], this._newElements = void 0;
    const o = n.length, r = e.length, a = Math.min(r, o);
    a && this.parse(0, a), r > o ? this._insertElements(o, r - o, t) : r < o && this._removeElements(r, o - r), this._resetElements(s);
  }
  _resetElements(t) {
    if (!t.length)
      return;
    const e = this._cachedMeta.data, n = new Set(t);
    let s = -1;
    for (let o = 0; o <= e.length; o++) {
      const r = o < e.length && n.has(e[o]);
      r && s < 0 ? s = o : !r && s >= 0 && (this.updateElements(e, s, o - s, "reset"), s = -1);
    }
  }
  _insertElements(t, e, n = !0) {
    const s = this._cachedMeta, o = s.data, r = t + e;
    let a;
    const l = (c) => {
      for (c.length += e, a = c.length - 1; a >= r; a--)
        c[a] = c[a - e];
    };
    for (l(o), a = t; a < r; ++a)
      o[a] = new this.dataElementType();
    if (this._parsing && l(s._parsed), this._newElements) {
      this._newElements.push(...o.slice(t, r));
      return;
    }
    this.parse(t, e), n && this.updateElements(o, t, e, "reset");
  }
  updateElements(t, e, n, s) {
  }
  _removeElements(t, e) {
    const n = this._cachedMeta;
    if (this._parsing) {
      const s = n._parsed.splice(t, e);
      n._stacked && re(n, s);
    }
    n.data.splice(t, e);
  }
  _sync(t) {
    if (this._parsing)
      this._syncList.push(t);
    else {
      const [e, n, s] = t;
      this[e](n, s);
    }
    this.chart._dataChanges.push([
      this.index,
      ...t
    ]);
  }
  _onDataPush() {
    const t = arguments.length;
    this._sync([
      "_insertElements",
      this.getDataset().data.length - t,
      t
    ]);
  }
  _onDataPop() {
    this._sync([
      "_removeElements",
      this.getDataset().data.length,
      1
    ]);
  }
  _onDataShift() {
    this._sync([
      "_removeElements",
      0,
      1
    ]);
  }
  _onDataSplice(t, e) {
    e && this._sync([
      "_removeElements",
      t,
      e
    ]);
    const n = arguments.length - 2;
    n > 0 && this._sync([
      "_insertElements",
      t,
      n
    ]);
  }
  _onDataUnshift() {
    this._sync([
      "_insertElements",
      0,
      arguments.length
    ]);
  }
}
function ul(i, t) {
  if (!i._cache.$bar) {
    const e = i.getMatchingVisibleMetas(t);
    let n = [];
    for (let s = 0, o = e.length; s < o; s++)
      n = n.concat(e[s].controller.getAllParsedValues(i));
    i._cache.$bar = Ks(n.sort((s, o) => s - o));
  }
  return i._cache.$bar;
}
function fl(i, t, e, n) {
  const s = t.axis + "AxisID", o = i._getSortedDatasetMetas().filter((a) => a[s] === t.id && a.type === e && a.controller.options.grouped);
  if (t.options.stacked === !1)
    return o.filter((a) => a.visible);
  if (o.every((a) => a.visible))
    return o;
  const r = new Set(o.filter((a) => a.visible && n(a)).map((a) => a.stack));
  return o.filter((a) => a.visible || a.stack !== void 0 && r.has(a.stack));
}
function gl(i, t, e, n) {
  const s = i._parsed;
  if (!i._sorted)
    return s.find((c) => c[t] === e);
  const o = s[n], r = n === 0 || s[n - 1] && s[n - 1][t] !== e;
  if (o && o[t] === e && r)
    return o;
  const { lo: a, hi: l } = Mt(s, t, e);
  for (const c of [
    s[a],
    s[l]
  ])
    if (c && c[t] === e)
      return c;
}
function pl(i) {
  const t = i.iScale, e = ul(t, i.type);
  let n = t._length, s, o, r, a;
  const l = () => {
    r === 32767 || r === -32768 || (xe(a) && (n = Math.min(n, Math.abs(r - a) || n)), a = r);
  };
  for (s = 0, o = e.length; s < o; ++s)
    r = t.getPixelForValue(e[s]), l();
  for (a = void 0, s = 0, o = t.ticks.length; s < o; ++s)
    r = t.getPixelForTick(s), l();
  return n;
}
function ml(i, t, e, n) {
  const s = e.barThickness;
  let o, r;
  return E(s) ? (o = t.min * e.categoryPercentage, r = e.barPercentage) : (o = s * n, r = 1), {
    chunk: o / n,
    ratio: r,
    start: t.pixels[i] - o / 2
  };
}
function bl(i, t, e, n) {
  const s = t.pixels, o = s[i];
  let r = i > 0 ? s[i - 1] : null, a = i < s.length - 1 ? s[i + 1] : null;
  const l = e.categoryPercentage;
  r === null && (r = o - (a === null ? t.end - t.start : a - o)), a === null && (a = o + o - r);
  const c = o - (o - Math.min(r, a)) / 2 * l;
  return {
    chunk: Math.abs(a - r) / 2 * l / n,
    ratio: e.barPercentage,
    start: c
  };
}
function _l(i, t, e, n) {
  const s = e.parse(i[0], n), o = e.parse(i[1], n), r = Math.min(s, o), a = Math.max(s, o);
  let l = r, c = a;
  Math.abs(r) > Math.abs(a) && (l = a, c = r), t[e.axis] = c, t._custom = {
    barStart: l,
    barEnd: c,
    start: s,
    end: o,
    min: r,
    max: a
  };
}
function vo(i, t, e, n) {
  return R(i) ? _l(i, t, e, n) : t[e.axis] = e.parse(i, n), t;
}
function Ln(i, t, e, n) {
  const s = i.iScale, o = i.vScale, r = s.getLabels(), a = s === o, l = [];
  let c, h, d, u;
  for (c = e, h = e + n; c < h; ++c)
    u = t[c], d = {}, d[s.axis] = a || s.parse(r[c], c), l.push(vo(u, d, o, c));
  return l;
}
function mi(i) {
  return i && i.barStart !== void 0 && i.barEnd !== void 0;
}
function xl(i, t, e) {
  return i !== 0 ? St(i) : (t.isHorizontal() ? 1 : -1) * (t.min >= e ? 1 : -1);
}
function yl(i) {
  let t, e, n, s, o;
  return i.horizontal ? (t = i.base > i.x, e = "left", n = "right") : (t = i.base < i.y, e = "bottom", n = "top"), t ? (s = "end", o = "start") : (s = "start", o = "end"), {
    start: e,
    end: n,
    reverse: t,
    top: s,
    bottom: o
  };
}
function vl(i, t, e, n) {
  let s = t.borderSkipped;
  const o = {};
  if (!s) {
    i.borderSkipped = o;
    return;
  }
  if (s === !0) {
    i.borderSkipped = {
      top: !0,
      right: !0,
      bottom: !0,
      left: !0
    };
    return;
  }
  const { start: r, end: a, reverse: l, top: c, bottom: h } = yl(i);
  s === "middle" && e && (i.enableBorderRadius = !0, (e._top || 0) === n ? s = c : (e._bottom || 0) === n ? s = h : (o[En(h, r, a, l)] = !0, s = c)), o[En(s, r, a, l)] = !0, i.borderSkipped = o;
}
function En(i, t, e, n) {
  return n ? (i = Ml(i, t, e), i = Rn(i, e, t)) : i = Rn(i, t, e), i;
}
function Ml(i, t, e) {
  return i === t ? e : i === e ? t : i;
}
function Rn(i, t, e) {
  return i === "start" ? t : i === "end" ? e : i;
}
function wl(i, { inflateAmount: t }, e) {
  i.inflateAmount = t === "auto" ? e === 1 ? 0.33 : 0 : t;
}
class Sl extends Nt {
  static id = "bar";
  static defaults = {
    datasetElementType: !1,
    dataElementType: "bar",
    categoryPercentage: 0.8,
    barPercentage: 0.9,
    grouped: !0,
    animations: {
      numbers: {
        type: "number",
        properties: [
          "x",
          "y",
          "base",
          "width",
          "height"
        ]
      }
    }
  };
  static overrides = {
    scales: {
      _index_: {
        type: "category",
        offset: !0,
        grid: {
          offset: !0
        }
      },
      _value_: {
        type: "linear",
        beginAtZero: !0
      }
    }
  };
  parsePrimitiveData(t, e, n, s) {
    return Ln(t, e, n, s);
  }
  parseArrayData(t, e, n, s) {
    return Ln(t, e, n, s);
  }
  parseObjectData(t, e, n, s) {
    const { iScale: o, vScale: r } = t, { xAxisKey: a = "x", yAxisKey: l = "y" } = this._parsing, c = o.axis === "x" ? a : l, h = r.axis === "x" ? a : l, d = [];
    let u, f, g, p;
    for (u = n, f = n + s; u < f; ++u)
      p = e[u], g = {}, g[o.axis] = o.parse(Bt(p, c), u), d.push(vo(Bt(p, h), g, r, u));
    return d;
  }
  updateRangeFromParsed(t, e, n, s) {
    super.updateRangeFromParsed(t, e, n, s);
    const o = n._custom;
    o && e === this._cachedMeta.vScale && (t.min = Math.min(t.min, o.min), t.max = Math.max(t.max, o.max));
  }
  getMaxOverflow() {
    return 0;
  }
  getLabelAndValue(t) {
    const e = this._cachedMeta, { iScale: n, vScale: s } = e, o = this.getParsed(t), r = o._custom, a = mi(r) ? "[" + r.start + ", " + r.end + "]" : "" + s.getLabelForValue(o[s.axis]);
    return {
      label: "" + n.getLabelForValue(o[n.axis]),
      value: a
    };
  }
  _isDataVisible(t) {
    return this.chart.getDataVisibility(t) && super._isDataVisible(t);
  }
  initialize() {
    this.enableOptionSharing = !0, super.initialize();
    const t = this._cachedMeta;
    t.stack = this.getDataset().stack;
  }
  update(t) {
    const e = this._cachedMeta;
    this.updateElements(e.data, 0, e.data.length, t);
  }
  updateElements(t, e, n, s) {
    const o = s === "reset", { index: r, _cachedMeta: { vScale: a } } = this, l = a.getBasePixel(), c = a.isHorizontal(), h = this._getRuler(), { sharedOptions: d, includeOptions: u } = this._getSharedOptions(e, s);
    for (let f = e; f < e + n; f++) {
      const g = this.getParsed(f), p = o || E(g[a.axis]) ? {
        base: l,
        head: l
      } : this._calculateBarValuePixels(f), m = this._calculateBarIndexPixels(f, h), _ = (g._stacks || {})[a.axis], b = {
        horizontal: c,
        base: p.base,
        enableBorderRadius: !_ || mi(g._custom) || r === _._top || r === _._bottom,
        x: c ? p.head : m.center,
        y: c ? m.center : p.head,
        height: c ? m.size : Math.abs(p.size),
        width: c ? Math.abs(p.size) : m.size
      };
      u && (b.options = d || this.resolveDataElementOptions(f, t[f].active ? "active" : s));
      const v = b.options || t[f].options;
      vl(b, v, _, r), wl(b, v, h.ratio), this.updateElement(t[f], f, b, s);
    }
  }
  _getStacks(t, e) {
    const { iScale: n } = this._cachedMeta, s = n.options.stacked, o = [], r = this._cachedMeta.controller.getParsed(e), a = r && r[n.axis], l = (h) => {
      const d = gl(h, n.axis, a, e), u = d && d[h.vScale.axis];
      if (E(u) || isNaN(u))
        return !0;
    }, c = fl(this.chart, n, this._type, (h) => e === void 0 || !l(h));
    for (const h of c)
      if (!(e !== void 0 && l(h)) && ((s === !1 || o.indexOf(h.stack) === -1 || s === void 0 && h.stack === void 0) && o.push(h.stack), h.index === t))
        break;
    return o.length || o.push(void 0), o;
  }
  _getStackCount(t) {
    return this._getStacks(void 0, t).length;
  }
  _getAxisCount() {
    return this._getAxis().length;
  }
  getFirstScaleIdForIndexAxis() {
    const t = this.chart.scales, e = this.chart.options.indexAxis;
    return Object.keys(t).filter((n) => t[n].axis === e).shift();
  }
  _getAxis() {
    const t = {}, e = this.getFirstScaleIdForIndexAxis(), n = this.chart.config.type;
    for (const s of this.chart.data.datasets)
      (s.type || n) === this._type && (t[P(this.chart.options.indexAxis === "x" ? s.xAxisID : s.yAxisID, e)] = !0);
    return Object.keys(t);
  }
  _getStackIndex(t, e, n) {
    const s = this._getStacks(t, n), o = e !== void 0 ? s.indexOf(e) : -1;
    return o === -1 ? s.length - 1 : o;
  }
  _getRuler() {
    const t = this.options, e = this._cachedMeta, n = e.iScale, s = [];
    let o, r;
    for (o = 0, r = e.data.length; o < r; ++o)
      s.push(n.getPixelForValue(this.getParsed(o)[n.axis], o));
    const a = t.barThickness;
    return {
      min: a || pl(e),
      pixels: s,
      start: n._startPixel,
      end: n._endPixel,
      stackCount: this._getStackCount(),
      scale: n,
      grouped: t.grouped,
      ratio: a ? 1 : t.categoryPercentage * t.barPercentage
    };
  }
  _resolveBase(t) {
    const e = this._cachedDataOpts;
    if (e.$base)
      return e.$base.base;
    const n = this.chart.config, s = n.getOptionScopes(this.getDataset(), n.datasetScopeKeys(this._type)), o = n.resolveNamedOptions(s, [
      "base"
    ], () => this.getContext(t));
    return o.$shared && (e.$base = o), o.base;
  }
  _calculateBarValuePixels(t) {
    const { _cachedMeta: { vScale: e, _stacked: n, index: s }, options: { minBarLength: o } } = this, r = this._resolveBase(t), a = r || 0, l = this.getParsed(t), c = l._custom, h = mi(c);
    let d = l[e.axis], u = 0, f = n ? this.applyStack(e, l, n) : d, g, p;
    f !== d && (u = f - d, f = d), h && (d = c.barStart, f = c.barEnd - c.barStart, d !== 0 && St(d) !== St(c.barEnd) && (u = 0), u += d);
    const m = !E(r) && !h ? r : u;
    let _ = e.getPixelForValue(m);
    if (this.chart.getDataVisibility(t) ? g = e.getPixelForValue(u + f) : g = _, p = g - _, Math.abs(p) < o) {
      p = xl(p, e, a) * o, d === a && (_ -= p / 2);
      const b = e.getPixelForDecimal(0), v = e.getPixelForDecimal(1), x = Math.min(b, v), y = Math.max(b, v);
      _ = Math.max(Math.min(_, y), x), g = _ + p, n && !h && (l._stacks[e.axis]._visualValues[s] = e.getValueForPixel(g) - e.getValueForPixel(_));
    }
    if (_ === e.getPixelForValue(a)) {
      const b = St(p) * e.getLineWidthForValue(a) / 2;
      _ += b, p -= b;
    }
    return {
      size: p,
      base: _,
      head: g
    };
  }
  _calculateBarIndexPixels(t, e) {
    const n = e.scale, s = this.options, o = s.skipNull, r = P(s.maxBarThickness, 1 / 0);
    let a, l;
    const c = this._getAxisCount();
    if (e.grouped) {
      const h = o ? this._getStackCount(t) : e.stackCount, d = s.barThickness === "flex" ? bl(t, e, s, h * c) : ml(t, e, s, h * c), u = this.chart.options.indexAxis === "x" ? this.getDataset().xAxisID : this.getDataset().yAxisID, f = this._getAxis().indexOf(P(u, this.getFirstScaleIdForIndexAxis())), g = this._getStackIndex(this.index, this._cachedMeta.stack, o ? t : void 0) + f;
      a = d.start + d.chunk * g + d.chunk / 2, l = Math.min(r, d.chunk * d.ratio);
    } else
      a = n.getPixelForValue(this.getParsed(t)[n.axis], t), l = Math.min(r, e.min * e.ratio);
    return {
      base: a - l / 2,
      head: a + l / 2,
      center: a,
      size: l
    };
  }
  draw() {
    const t = this._cachedMeta, e = t.vScale, n = t.data, s = n.length;
    let o = 0;
    for (; o < s; ++o)
      this.getParsed(o)[e.axis] !== null && !n[o].hidden && n[o].draw(this._ctx);
  }
}
function kl({ iScale: i, vScale: t }, e) {
  const n = i.type === "category" ? i : t.type === "category" ? t : null, s = n ? e[n.axis] : null;
  return j(s) ? n.getLabelForValue(s) : "";
}
class Cl extends Nt {
  static id = "bubble";
  static defaults = {
    datasetElementType: !1,
    dataElementType: "point",
    animations: {
      numbers: {
        type: "number",
        properties: [
          "x",
          "y",
          "borderWidth",
          "radius"
        ]
      }
    }
  };
  static overrides = {
    scales: {
      x: {
        type: "linear"
      },
      y: {
        type: "linear"
      }
    }
  };
  initialize() {
    this.enableOptionSharing = !0, super.initialize();
  }
  parsePrimitiveData(t, e, n, s) {
    const o = super.parsePrimitiveData(t, e, n, s);
    for (let r = 0; r < o.length; r++)
      o[r]._custom = this.resolveDataElementOptions(r + n).radius;
    return o;
  }
  parseArrayData(t, e, n, s) {
    const o = super.parseArrayData(t, e, n, s);
    for (let r = 0; r < o.length; r++) {
      const a = e[n + r];
      o[r]._custom = P(a[2], this.resolveDataElementOptions(r + n).radius);
    }
    return o;
  }
  parseObjectData(t, e, n, s) {
    const o = super.parseObjectData(t, e, n, s);
    for (let r = 0; r < o.length; r++) {
      const a = e[n + r];
      o[r]._custom = P(a && a.r && +a.r, this.resolveDataElementOptions(r + n).radius);
    }
    return o;
  }
  getMaxOverflow() {
    const t = this._cachedMeta.data;
    let e = 0;
    for (let n = t.length - 1; n >= 0; --n)
      e = Math.max(e, t[n].size(this.resolveDataElementOptions(n)) / 2);
    return e > 0 && e;
  }
  getLabelAndValue(t) {
    const e = this._cachedMeta, n = this.chart.data.labels || [], { xScale: s, yScale: o } = e, r = this.getParsed(t), a = s.getLabelForValue(r.x), l = o.getLabelForValue(r.y), c = r._custom;
    return {
      label: n[t] || kl(e, r),
      value: "(" + a + ", " + l + (c ? ", " + c : "") + ")"
    };
  }
  update(t) {
    const e = this._cachedMeta.data;
    this.updateElements(e, 0, e.length, t);
  }
  updateElements(t, e, n, s) {
    const o = s === "reset", { iScale: r, vScale: a } = this._cachedMeta, { sharedOptions: l, includeOptions: c } = this._getSharedOptions(e, s), h = r.axis, d = a.axis;
    for (let u = e; u < e + n; u++) {
      const f = t[u], g = !o && this.getParsed(u), p = {}, m = p[h] = o ? r.getPixelForDecimal(0.5) : r.getPixelForValue(g[h]), _ = p[d] = o ? a.getBasePixel() : a.getPixelForValue(g[d]);
      p.skip = isNaN(m) || isNaN(_), c && (p.options = l || this.resolveDataElementOptions(u, f.active ? "active" : s), o && (p.options.radius = 0)), this.updateElement(f, u, p, s);
    }
  }
  resolveDataElementOptions(t, e) {
    const n = this.getParsed(t);
    let s = super.resolveDataElementOptions(t, e);
    s.$shared && (s = Object.assign({}, s, {
      $shared: !1
    }));
    const o = s.radius;
    return e !== "active" && (s.radius = 0), s.radius += P(n && n._custom, o), s;
  }
}
function Al(i, t, e) {
  let n = 1, s = 1, o = 0, r = 0;
  if (t < N) {
    const a = i, l = a + t, c = Math.cos(a), h = Math.sin(a), d = Math.cos(l), u = Math.sin(l), f = (v, x, y) => ye(v, a, l, !0) ? 1 : Math.max(x, x * e, y, y * e), g = (v, x, y) => ye(v, a, l, !0) ? -1 : Math.min(x, x * e, y, y * e), p = f(0, c, d), m = f(q, h, u), _ = g(I, c, d), b = g(I + q, h, u);
    n = (p - _) / 2, s = (m - b) / 2, o = -(p + _) / 2, r = -(m + b) / 2;
  }
  return {
    ratioX: n,
    ratioY: s,
    offsetX: o,
    offsetY: r
  };
}
class Ji extends Nt {
  static id = "doughnut";
  static defaults = {
    datasetElementType: !1,
    dataElementType: "arc",
    animation: {
      animateRotate: !0,
      animateScale: !1
    },
    animations: {
      numbers: {
        type: "number",
        properties: [
          "circumference",
          "endAngle",
          "innerRadius",
          "outerRadius",
          "startAngle",
          "x",
          "y",
          "offset",
          "borderWidth",
          "spacing"
        ]
      }
    },
    cutout: "50%",
    rotation: 0,
    circumference: 360,
    radius: "100%",
    spacing: 0,
    spacingMode: "angular",
    indexAxis: "r"
  };
  static descriptors = {
    _scriptable: (t) => t !== "spacing" && t !== "spacingMode",
    _indexable: (t) => t !== "spacing" && t !== "spacingMode" && !t.startsWith("borderDash")
  };
  static overrides = {
    aspectRatio: 1,
    plugins: {
      legend: {
        labels: {
          generateLabels(t) {
            const e = t.data, { labels: { pointStyle: n, textAlign: s, color: o, useBorderRadius: r, borderRadius: a } } = t.legend.options;
            return e.labels.length && e.datasets.length ? e.labels.map((l, c) => {
              const d = t.getDatasetMeta(0).controller.getStyle(c);
              return {
                text: l,
                fillStyle: d.backgroundColor,
                fontColor: o,
                hidden: !t.getDataVisibility(c),
                lineDash: d.borderDash,
                lineDashOffset: d.borderDashOffset,
                lineJoin: d.borderJoinStyle,
                lineWidth: d.borderWidth,
                strokeStyle: d.borderColor,
                textAlign: s,
                pointStyle: n,
                borderRadius: r && (a || d.borderRadius),
                index: c
              };
            }) : [];
          }
        },
        onClick(t, e, n) {
          n.chart.toggleDataVisibility(e.index), n.chart.update();
        }
      }
    }
  };
  constructor(t, e) {
    super(t, e), this.enableOptionSharing = !0, this.innerRadius = void 0, this.outerRadius = void 0, this.offsetX = void 0, this.offsetY = void 0;
  }
  linkScales() {
  }
  parse(t, e) {
    const n = this.getDataset().data, s = this._cachedMeta;
    if (this._parsing === !1)
      s._parsed = n;
    else {
      let o = (l) => +n[l];
      if (O(n[t])) {
        const { key: l = "value" } = this._parsing;
        o = (c) => +Bt(n[c], l);
      }
      let r, a;
      for (r = t, a = t + e; r < a; ++r)
        s._parsed[r] = o(r);
    }
  }
  _getRotation() {
    return _t(this.options.rotation - 90);
  }
  _getCircumference() {
    return _t(this.options.circumference);
  }
  _getRotationExtents() {
    let t = N, e = -N;
    for (let n = 0; n < this.chart.data.datasets.length; ++n)
      if (this.chart.isDatasetVisible(n) && this.chart.getDatasetMeta(n).type === this._type) {
        const s = this.chart.getDatasetMeta(n).controller, o = s._getRotation(), r = s._getCircumference();
        t = Math.min(t, o), e = Math.max(e, o + r);
      }
    return {
      rotation: t,
      circumference: e - t
    };
  }
  update(t) {
    const e = this.chart, { chartArea: n } = e, s = this._cachedMeta, o = s.data, r = this.getMaxBorderWidth() + this.getMaxOffset(o) + this.options.spacing, a = Math.max((Math.min(n.width, n.height) - r) / 2, 0), l = Math.min(kr(this.options.cutout, a), 1), c = this._getRingWeight(this.index), { circumference: h, rotation: d } = this._getRotationExtents(), { ratioX: u, ratioY: f, offsetX: g, offsetY: p } = Al(d, h, l), m = (n.width - r) / u, _ = (n.height - r) / f, b = Math.max(Math.min(m, _) / 2, 0), v = Ws(this.options.radius, b), x = Math.max(v * l, 0), y = (v - x) / this._getVisibleDatasetWeightTotal();
    this.offsetX = g * v, this.offsetY = p * v, s.total = this.calculateTotal(), this.outerRadius = v - y * this._getRingWeightOffset(this.index), this.innerRadius = Math.max(this.outerRadius - y * c, 0), this.updateElements(o, 0, o.length, t);
  }
  _circumference(t, e) {
    const n = this.options, s = this._cachedMeta, o = this._getCircumference();
    return e && n.animation.animateRotate || !this.chart.getDataVisibility(t) || s._parsed[t] === null || s.data[t].hidden ? 0 : this.calculateCircumference(s._parsed[t] * o / N);
  }
  updateElements(t, e, n, s) {
    const o = s === "reset", r = this.chart, a = r.chartArea, c = r.options.animation, h = (a.left + a.right) / 2, d = (a.top + a.bottom) / 2, u = o && c.animateScale, f = u ? 0 : this.innerRadius, g = u ? 0 : this.outerRadius, { sharedOptions: p, includeOptions: m } = this._getSharedOptions(e, s);
    let _ = this._getRotation(), b;
    for (b = 0; b < e; ++b)
      _ += this._circumference(b, o);
    for (b = e; b < e + n; ++b) {
      const v = this._circumference(b, o), x = t[b], y = {
        x: h + this.offsetX,
        y: d + this.offsetY,
        startAngle: _,
        endAngle: _ + v,
        circumference: v,
        outerRadius: g,
        innerRadius: f
      };
      m && (y.options = p || this.resolveDataElementOptions(b, x.active ? "active" : s)), _ += v, this.updateElement(x, b, y, s);
    }
  }
  calculateTotal() {
    const t = this._cachedMeta, e = t.data;
    let n = 0, s;
    for (s = 0; s < e.length; s++) {
      const o = t._parsed[s];
      o !== null && !isNaN(o) && this.chart.getDataVisibility(s) && !e[s].hidden && (n += Math.abs(o));
    }
    return n;
  }
  calculateCircumference(t) {
    const e = this._cachedMeta.total;
    return e > 0 && !isNaN(t) ? N * (Math.abs(t) / e) : 0;
  }
  getLabelAndValue(t) {
    const e = this._cachedMeta, n = this.chart, s = n.data.labels || [], o = oe(e._parsed[t], n.options.locale);
    return {
      label: s[t] || "",
      value: o
    };
  }
  _isDataVisible(t) {
    return this.chart.getDataVisibility(t) && super._isDataVisible(t);
  }
  getMaxBorderWidth(t) {
    let e = 0;
    const n = this.chart;
    let s, o, r, a, l;
    if (!t) {
      for (s = 0, o = n.data.datasets.length; s < o; ++s)
        if (n.isDatasetVisible(s)) {
          r = n.getDatasetMeta(s), t = r.data, a = r.controller;
          break;
        }
    }
    if (!t)
      return 0;
    for (s = 0, o = t.length; s < o; ++s)
      l = a.resolveDataElementOptions(s), l.borderAlign !== "inner" && (e = Math.max(e, l.borderWidth || 0, l.hoverBorderWidth || 0));
    return e;
  }
  getMaxOffset(t) {
    let e = 0;
    for (let n = 0, s = t.length; n < s; ++n) {
      const o = this.resolveDataElementOptions(n);
      e = Math.max(e, o.offset || 0, o.hoverOffset || 0);
    }
    return e;
  }
  _getRingWeightOffset(t) {
    let e = 0;
    for (let n = 0; n < t; ++n)
      this.chart.isDatasetVisible(n) && (e += this._getRingWeight(n));
    return e;
  }
  _getRingWeight(t) {
    return Math.max(P(this.chart.data.datasets[t].weight, 1), 0);
  }
  _getVisibleDatasetWeightTotal() {
    return this._getRingWeightOffset(this.chart.data.datasets.length) || 1;
  }
}
class Dl extends Nt {
  static id = "line";
  static defaults = {
    datasetElementType: "line",
    dataElementType: "point",
    showLine: !0,
    spanGaps: !1
  };
  static overrides = {
    scales: {
      _index_: {
        type: "category"
      },
      _value_: {
        type: "linear"
      }
    }
  };
  initialize() {
    this.enableOptionSharing = !0, this.supportsDecimation = !0, super.initialize();
  }
  update(t) {
    const e = this._cachedMeta, { dataset: n, data: s = [], _dataset: o } = e, r = this.chart._animationsDisabled;
    let { start: a, count: l } = ao(e, s, r);
    this._drawStart = a, this._drawCount = l, lo(e) && (a = 0, l = s.length), n._chart = this.chart, n._datasetIndex = this.index, n._decimated = !!o._decimated, n.points = s;
    const c = this.resolveDatasetElementOptions(t);
    this.options.showLine || (c.borderWidth = 0), c.segment = this.options.segment, this.updateElement(n, void 0, {
      animated: !r,
      options: c
    }, t), this.updateElements(s, a, l, t);
  }
  updateElements(t, e, n, s) {
    const o = s === "reset", { iScale: r, vScale: a, _stacked: l, _dataset: c } = this._cachedMeta, { sharedOptions: h, includeOptions: d } = this._getSharedOptions(e, s), u = r.axis, f = a.axis, { spanGaps: g, segment: p } = this.options, m = ie(g) ? g : Number.POSITIVE_INFINITY, _ = this.chart._animationsDisabled || o || s === "none", b = e + n, v = t.length;
    let x = e > 0 && this.getParsed(e - 1);
    for (let y = 0; y < v; ++y) {
      const M = t[y], w = _ ? M : {};
      if (y < e || y >= b) {
        w.skip = !0;
        continue;
      }
      const S = this.getParsed(y), C = E(S[f]), L = w[u] = r.getPixelForValue(S[u], y), D = w[f] = o || C ? a.getBasePixel() : a.getPixelForValue(l ? this.applyStack(a, S, l) : S[f], y);
      w.skip = isNaN(L) || isNaN(D) || C, w.stop = y > 0 && Math.abs(S[u] - x[u]) > m, p && (w.parsed = S, w.raw = c.data[y]), d && (w.options = h || this.resolveDataElementOptions(y, M.active ? "active" : s)), _ || this.updateElement(M, y, w, s), x = S;
    }
  }
  getMaxOverflow() {
    const t = this._cachedMeta, e = t.dataset, n = e.options && e.options.borderWidth || 0, s = t.data || [];
    if (!s.length)
      return n;
    const o = s[0].size(this.resolveDataElementOptions(0)), r = s[s.length - 1].size(this.resolveDataElementOptions(s.length - 1));
    return Math.max(n, o, r) / 2;
  }
  draw() {
    const t = this._cachedMeta;
    t.dataset.updateControlPoints(this.chart.chartArea, t.iScale.axis), super.draw();
  }
}
class Mo extends Nt {
  static id = "polarArea";
  static defaults = {
    dataElementType: "arc",
    animation: {
      animateRotate: !0,
      animateScale: !0
    },
    animations: {
      numbers: {
        type: "number",
        properties: [
          "x",
          "y",
          "startAngle",
          "endAngle",
          "innerRadius",
          "outerRadius"
        ]
      }
    },
    indexAxis: "r",
    startAngle: 0,
    spacing: 0,
    spacingMode: "proportional"
  };
  static overrides = {
    aspectRatio: 1,
    plugins: {
      legend: {
        labels: {
          generateLabels(t) {
            const e = t.data;
            if (e.labels.length && e.datasets.length) {
              const { labels: { pointStyle: n, color: s } } = t.legend.options;
              return e.labels.map((o, r) => {
                const l = t.getDatasetMeta(0).controller.getStyle(r);
                return {
                  text: o,
                  fillStyle: l.backgroundColor,
                  strokeStyle: l.borderColor,
                  fontColor: s,
                  lineWidth: l.borderWidth,
                  pointStyle: n,
                  hidden: !t.getDataVisibility(r),
                  index: r
                };
              });
            }
            return [];
          }
        },
        onClick(t, e, n) {
          n.chart.toggleDataVisibility(e.index), n.chart.update();
        }
      }
    },
    scales: {
      r: {
        type: "radialLinear",
        angleLines: {
          display: !1
        },
        beginAtZero: !0,
        grid: {
          circular: !0
        },
        pointLabels: {
          display: !1
        },
        startAngle: 0
      }
    }
  };
  constructor(t, e) {
    super(t, e), this.innerRadius = void 0, this.outerRadius = void 0;
  }
  getLabelAndValue(t) {
    const e = this._cachedMeta, n = this.chart, s = n.data.labels || [], o = oe(e._parsed[t].r, n.options.locale);
    return {
      label: s[t] || "",
      value: o
    };
  }
  _isDataVisible(t) {
    return this.chart.getDataVisibility(t) && super._isDataVisible(t);
  }
  parseObjectData(t, e, n, s) {
    return eo.bind(this)(t, e, n, s);
  }
  update(t) {
    const e = this._cachedMeta.data;
    this._updateRadius(), this.updateElements(e, 0, e.length, t);
  }
  getMinMax() {
    const t = this._cachedMeta, e = {
      min: Number.POSITIVE_INFINITY,
      max: Number.NEGATIVE_INFINITY
    };
    return t.data.forEach((n, s) => {
      const o = this.getParsed(s).r;
      !isNaN(o) && this.chart.getDataVisibility(s) && (o < e.min && (e.min = o), o > e.max && (e.max = o));
    }), e;
  }
  _updateRadius() {
    const t = this.chart, e = t.chartArea, n = t.options, s = Math.min(e.right - e.left, e.bottom - e.top), o = Math.max(s / 2, 0), r = Math.max(n.cutoutPercentage ? o / 100 * n.cutoutPercentage : 1, 0), a = (o - r) / t.getVisibleDatasetCount();
    this.outerRadius = o - a * this.index, this.innerRadius = this.outerRadius - a;
  }
  updateElements(t, e, n, s) {
    const o = s === "reset", r = this.chart, l = r.options.animation, c = this._cachedMeta.rScale, h = c.xCenter, d = c.yCenter, u = c.getIndexAngle(0) - 0.5 * I;
    let f = u, g;
    const p = 360 / this.countVisibleElements();
    for (g = 0; g < e; ++g)
      f += this._computeAngle(g, s, p);
    for (g = e; g < e + n; g++) {
      const m = t[g];
      let _ = f, b = f + this._computeAngle(g, s, p), v = r.getDataVisibility(g) ? c.getDistanceFromCenterForValue(this.getParsed(g).r) : 0;
      f = b, o && (l.animateScale && (v = 0), l.animateRotate && (_ = b = u));
      const x = {
        x: h,
        y: d,
        innerRadius: 0,
        outerRadius: v,
        startAngle: _,
        endAngle: b,
        options: this.resolveDataElementOptions(g, m.active ? "active" : s)
      };
      x.options.spacing === 0 && (x.options.spacing = this.options.spacing), x.options.spacingMode === "angular" && (x.options.spacingMode = this.options.spacingMode), this.updateElement(m, g, x, s);
    }
  }
  countVisibleElements() {
    const t = this._cachedMeta;
    let e = 0;
    return t.data.forEach((n, s) => {
      !isNaN(this.getParsed(s).r) && this.chart.getDataVisibility(s) && e++;
    }), e;
  }
  _computeAngle(t, e, n) {
    return this.chart.getDataVisibility(t) ? _t(this.resolveDataElementOptions(t, e).angle || n) : 0;
  }
}
class Pl extends Ji {
  static id = "pie";
  static defaults = {
    cutout: 0,
    rotation: 0,
    circumference: 360,
    radius: "100%"
  };
}
class Ol extends Nt {
  static id = "radar";
  static defaults = {
    datasetElementType: "line",
    dataElementType: "point",
    indexAxis: "r",
    showLine: !0,
    elements: {
      line: {
        fill: "start"
      }
    }
  };
  static overrides = {
    aspectRatio: 1,
    scales: {
      r: {
        type: "radialLinear"
      }
    }
  };
  getLabelAndValue(t) {
    const e = this._cachedMeta.vScale, n = this.getParsed(t);
    return {
      label: e.getLabels()[t],
      value: "" + e.getLabelForValue(n[e.axis])
    };
  }
  parseObjectData(t, e, n, s) {
    return eo.bind(this)(t, e, n, s);
  }
  update(t) {
    const e = this._cachedMeta, n = e.dataset, s = e.data || [], o = e.iScale.getLabels();
    if (n.points = s, t !== "resize") {
      const r = this.resolveDatasetElementOptions(t);
      this.options.showLine || (r.borderWidth = 0);
      const a = {
        _loop: !0,
        _fullLoop: o.length === s.length,
        options: r
      };
      this.updateElement(n, void 0, a, t);
    }
    this.updateElements(s, 0, s.length, t);
  }
  updateElements(t, e, n, s) {
    const o = this._cachedMeta.rScale, r = s === "reset";
    for (let a = e; a < e + n; a++) {
      const l = t[a], c = this.resolveDataElementOptions(a, l.active ? "active" : s), h = o.getPointPositionForValue(a, this.getParsed(a).r), d = r ? o.xCenter : h.x, u = r ? o.yCenter : h.y, f = {
        x: d,
        y: u,
        angle: h.angle,
        skip: isNaN(d) || isNaN(u),
        options: c
      };
      this.updateElement(l, a, f, s);
    }
  }
}
function Tl({ iScale: i, vScale: t }, e) {
  const n = i.type === "category" ? i : t.type === "category" ? t : null, s = n ? e[n.axis] : null;
  return j(s) ? n.getLabelForValue(s) : "";
}
class Ll extends Nt {
  static id = "scatter";
  static defaults = {
    datasetElementType: !1,
    dataElementType: "point",
    showLine: !1,
    fill: !1
  };
  static overrides = {
    interaction: {
      mode: "point"
    },
    scales: {
      x: {
        type: "linear"
      },
      y: {
        type: "linear"
      }
    }
  };
  getLabelAndValue(t) {
    const e = this._cachedMeta, n = this.chart.data.labels || [], { xScale: s, yScale: o } = e, r = this.getParsed(t), a = s.getLabelForValue(r.x), l = o.getLabelForValue(r.y);
    return {
      label: n[t] || Tl(e, r),
      value: "(" + a + ", " + l + ")"
    };
  }
  update(t) {
    const e = this._cachedMeta, { data: n = [] } = e, s = this.chart._animationsDisabled;
    let { start: o, count: r } = ao(e, n, s);
    if (this._drawStart = o, this._drawCount = r, lo(e) && (o = 0, r = n.length), this.options.showLine) {
      this.datasetElementType || this.addElements();
      const { dataset: a, _dataset: l } = e;
      a._chart = this.chart, a._datasetIndex = this.index, a._decimated = !!l._decimated, a.points = n;
      const c = this.resolveDatasetElementOptions(t);
      c.segment = this.options.segment, this.updateElement(a, void 0, {
        animated: !s,
        options: c
      }, t);
    } else this.datasetElementType && (delete e.dataset, this.datasetElementType = !1);
    this.updateElements(n, o, r, t);
  }
  addElements() {
    const { showLine: t } = this.options;
    !this.datasetElementType && t && (this.datasetElementType = this.chart.registry.getElement("line")), super.addElements();
  }
  updateElements(t, e, n, s) {
    const o = s === "reset", { iScale: r, vScale: a, _stacked: l, _dataset: c } = this._cachedMeta, h = this.resolveDataElementOptions(e, s), d = this.getSharedOptions(h), u = this.includeOptions(s, d), f = r.axis, g = a.axis, { spanGaps: p, segment: m } = this.options, _ = ie(p) ? p : Number.POSITIVE_INFINITY, b = this.chart._animationsDisabled || o || s === "none";
    let v = e > 0 && this.getParsed(e - 1);
    for (let x = e; x < e + n; ++x) {
      const y = t[x], M = this.getParsed(x), w = b ? y : {}, S = E(M[g]), C = w[f] = r.getPixelForValue(M[f], x), L = w[g] = o || S ? a.getBasePixel() : a.getPixelForValue(l ? this.applyStack(a, M, l) : M[g], x);
      w.skip = isNaN(C) || isNaN(L) || S, w.stop = x > 0 && Math.abs(M[f] - v[f]) > _, m && (w.parsed = M, w.raw = c.data[x]), u && (w.options = d || this.resolveDataElementOptions(x, y.active ? "active" : s)), b || this.updateElement(y, x, w, s), v = M;
    }
    this.updateSharedOptions(d, s, h);
  }
  getMaxOverflow() {
    const t = this._cachedMeta, e = t.data || [];
    if (!this.options.showLine) {
      let a = 0;
      for (let l = e.length - 1; l >= 0; --l)
        a = Math.max(a, e[l].size(this.resolveDataElementOptions(l)) / 2);
      return a > 0 && a;
    }
    const n = t.dataset, s = n.options && n.options.borderWidth || 0;
    if (!e.length)
      return s;
    const o = e[0].size(this.resolveDataElementOptions(0)), r = e[e.length - 1].size(this.resolveDataElementOptions(e.length - 1));
    return Math.max(s, o, r) / 2;
  }
}
var El = /* @__PURE__ */ Object.freeze({
  __proto__: null,
  BarController: Sl,
  BubbleController: Cl,
  DoughnutController: Ji,
  LineController: Dl,
  PieController: Pl,
  PolarAreaController: Mo,
  RadarController: Ol,
  ScatterController: Ll
});
function jt() {
  throw new Error("This method is not implemented: Check that a complete date adapter is provided.");
}
class Zi {
  static override(t) {
    Object.assign(Zi.prototype, t);
  }
  options;
  constructor(t) {
    this.options = t || {};
  }
  init() {
  }
  formats() {
    return jt();
  }
  parse() {
    return jt();
  }
  format() {
    return jt();
  }
  add() {
    return jt();
  }
  diff() {
    return jt();
  }
  startOf() {
    return jt();
  }
  endOf() {
    return jt();
  }
}
var Rl = {
  _date: Zi
};
function wo(i, t, e) {
  return i._getAreaCenter ? i._getAreaCenter(t, e) : void 0;
}
function Il(i, t, e, n) {
  const { controller: s, data: o, _sorted: r } = i, a = s._cachedMeta.iScale, l = i.dataset && i.dataset.options ? i.dataset.options.spanGaps : null;
  if (a && t === a.axis && t !== "r" && r && o.length) {
    const c = a._reversePixels ? $r : Mt;
    if (n) {
      if (s._sharedOptions) {
        const h = o[0], d = typeof h.getRange == "function" && h.getRange(t);
        if (d) {
          const u = c(o, t, e - d), f = c(o, t, e + d);
          return {
            lo: u.lo,
            hi: f.hi
          };
        }
      }
    } else {
      const h = c(o, t, e);
      if (l) {
        const { vScale: d } = s._cachedMeta, { _parsed: u } = i, f = u.slice(0, h.lo + 1).reverse().findIndex((p) => !E(p[d.axis]));
        h.lo -= Math.max(0, f);
        const g = u.slice(h.hi).findIndex((p) => !E(p[d.axis]));
        h.hi += Math.max(0, g);
      }
      return h;
    }
  }
  return {
    lo: 0,
    hi: o.length - 1
  };
}
function si(i, t, e, n, s) {
  const o = i.getSortedVisibleDatasetMetas(), r = e[t];
  for (let a = 0, l = o.length; a < l; ++a) {
    const { index: c, data: h } = o[a], { lo: d, hi: u } = Il(o[a], t, r, s);
    for (let f = d; f <= u; ++f) {
      const g = h[f];
      g.skip || n(g, c, f);
    }
  }
}
function Fl(i) {
  const t = i.indexOf("x") !== -1, e = i.indexOf("y") !== -1;
  return function(n, s) {
    const o = t ? Math.abs(n.x - s.x) : 0, r = e ? Math.abs(n.y - s.y) : 0;
    return Math.sqrt(Math.pow(o, 2) + Math.pow(r, 2));
  };
}
function bi(i, t, e, n, s) {
  const o = [];
  return !s && !i.isPointInArea(t) || si(i, e, t, function(a, l, c) {
    if (a.inRange(t.x, t.y, n)) {
      if (!s) {
        const h = wo(a, i.chartArea, n);
        if (!(h === void 0 ? xt(a, i.chartArea, 0) : h !== null))
          return;
      }
      o.push({
        element: a,
        datasetIndex: l,
        index: c
      });
    }
  }, !0), o;
}
function zl(i, t, e, n) {
  let s = [];
  function o(r, a, l) {
    const { startAngle: c, endAngle: h } = r.getProps([
      "startAngle",
      "endAngle"
    ], n), { angle: d } = Gs(r, {
      x: t.x,
      y: t.y
    });
    ye(d, c, h) && s.push({
      element: r,
      datasetIndex: a,
      index: l
    });
  }
  return si(i, e, t, o), s;
}
function Bl(i, t, e, n, s, o) {
  let r = [];
  const a = Fl(e);
  let l = Number.POSITIVE_INFINITY;
  function c(d, u, f) {
    const g = d.inRange(t.x, t.y, s);
    if (n && !g)
      return;
    const p = wo(d, i.chartArea, s);
    if (p !== void 0) {
      const b = p || (o ? d.getCenterPoint(s) : null);
      b && h(a(t, b), d, u, f);
      return;
    }
    const m = d.getCenterPoint(s);
    !(o || i.isPointInArea(m)) && !g || h(a(t, m), d, u, f);
  }
  function h(d, u, f, g) {
    d < l ? (r = [
      {
        element: u,
        datasetIndex: f,
        index: g
      }
    ], l = d) : d === l && r.push({
      element: u,
      datasetIndex: f,
      index: g
    });
  }
  return si(i, e, t, c), r;
}
function _i(i, t, e, n, s, o) {
  return !o && !i.isPointInArea(t) ? [] : e === "r" && !n ? zl(i, t, e, s) : Bl(i, t, e, n, s, o);
}
function In(i, t, e, n, s) {
  const o = [], r = e === "x" ? "inXRange" : "inYRange";
  let a = !1;
  return si(i, e, t, (l, c, h) => {
    l[r] && l[r](t[e], s) && (o.push({
      element: l,
      datasetIndex: c,
      index: h
    }), a = a || l.inRange(t.x, t.y, s));
  }), n && !a ? [] : o;
}
var Vl = {
  modes: {
    index(i, t, e, n) {
      const s = Ut(t, i), o = e.axis || "x", r = e.includeInvisible || !1, a = e.intersect ? bi(i, s, o, n, r) : _i(i, s, o, !1, n, r), l = [];
      return a.length ? (i.getSortedVisibleDatasetMetas().forEach((c) => {
        const h = a[0].index, d = c.data[h];
        d && !d.skip && l.push({
          element: d,
          datasetIndex: c.index,
          index: h
        });
      }), l) : [];
    },
    dataset(i, t, e, n) {
      const s = Ut(t, i), o = e.axis || "xy", r = e.includeInvisible || !1;
      let a = e.intersect ? bi(i, s, o, n, r) : _i(i, s, o, !1, n, r);
      if (a.length > 0) {
        const l = a[0].datasetIndex, c = i.getDatasetMeta(l).data;
        a = [];
        for (let h = 0; h < c.length; ++h)
          a.push({
            element: c[h],
            datasetIndex: l,
            index: h
          });
      }
      return a;
    },
    point(i, t, e, n) {
      const s = Ut(t, i), o = e.axis || "xy", r = e.includeInvisible || !1;
      return bi(i, s, o, n, r);
    },
    nearest(i, t, e, n) {
      const s = Ut(t, i), o = e.axis || "xy", r = e.includeInvisible || !1;
      return _i(i, s, o, e.intersect, n, r);
    },
    x(i, t, e, n) {
      const s = Ut(t, i);
      return In(i, s, "x", e.intersect, n);
    },
    y(i, t, e, n) {
      const s = Ut(t, i);
      return In(i, s, "y", e.intersect, n);
    }
  }
};
const So = [
  "left",
  "top",
  "right",
  "bottom"
];
function ae(i, t) {
  return i.filter((e) => e.pos === t);
}
function Fn(i, t) {
  return i.filter((e) => So.indexOf(e.pos) === -1 && e.box.axis === t);
}
function le(i, t) {
  return i.sort((e, n) => {
    const s = t ? n : e, o = t ? e : n;
    return s.weight === o.weight ? s.index - o.index : s.weight - o.weight;
  });
}
function Nl(i) {
  const t = [];
  let e, n, s, o, r, a;
  for (e = 0, n = (i || []).length; e < n; ++e)
    s = i[e], { position: o, options: { stack: r, stackWeight: a = 1 } } = s, t.push({
      index: e,
      box: s,
      pos: o,
      horizontal: s.isHorizontal(),
      weight: s.weight,
      stack: r && o + r,
      stackWeight: a
    });
  return t;
}
function Wl(i) {
  const t = {};
  for (const e of i) {
    const { stack: n, pos: s, stackWeight: o } = e;
    if (!n || !So.includes(s))
      continue;
    const r = t[n] || (t[n] = {
      count: 0,
      placed: 0,
      weight: 0,
      size: 0
    });
    r.count++, r.weight += o;
  }
  return t;
}
function Hl(i, t) {
  const e = Wl(i), { vBoxMaxWidth: n, hBoxMaxHeight: s } = t;
  let o, r, a;
  for (o = 0, r = i.length; o < r; ++o) {
    a = i[o];
    const { fullSize: l } = a.box, c = e[a.stack], h = c && a.stackWeight / c.weight;
    a.horizontal ? (a.width = h ? h * n : l && t.availableWidth, a.height = s) : (a.width = n, a.height = h ? h * s : l && t.availableHeight);
  }
  return e;
}
function jl(i) {
  const t = Nl(i), e = le(t.filter((c) => c.box.fullSize), !0), n = le(ae(t, "left"), !0), s = le(ae(t, "right")), o = le(ae(t, "top"), !0), r = le(ae(t, "bottom")), a = Fn(t, "x"), l = Fn(t, "y");
  return {
    fullSize: e,
    leftAndTop: n.concat(o),
    rightAndBottom: s.concat(l).concat(r).concat(a),
    chartArea: ae(t, "chartArea"),
    vertical: n.concat(s).concat(l),
    horizontal: o.concat(r).concat(a)
  };
}
function zn(i, t, e, n) {
  return Math.max(i[e], t[e]) + Math.max(i[n], t[n]);
}
function ko(i, t) {
  i.top = Math.max(i.top, t.top), i.left = Math.max(i.left, t.left), i.bottom = Math.max(i.bottom, t.bottom), i.right = Math.max(i.right, t.right);
}
function $l(i, t, e, n) {
  const { pos: s, box: o } = e, r = i.maxPadding;
  if (!O(s)) {
    e.size && (i[s] -= e.size);
    const d = n[e.stack] || {
      size: 0,
      count: 1
    };
    d.size = Math.max(d.size, e.horizontal ? o.height : o.width), e.size = d.size / d.count, i[s] += e.size;
  }
  o.getPadding && ko(r, o.getPadding());
  const a = Math.max(0, t.outerWidth - zn(r, i, "left", "right")), l = Math.max(0, t.outerHeight - zn(r, i, "top", "bottom")), c = a !== i.w, h = l !== i.h;
  return i.w = a, i.h = l, e.horizontal ? {
    same: c,
    other: h
  } : {
    same: h,
    other: c
  };
}
function Ul(i) {
  const t = i.maxPadding;
  function e(n) {
    const s = Math.max(t[n] - i[n], 0);
    return i[n] += s, s;
  }
  i.y += e("top"), i.x += e("left"), e("right"), e("bottom");
}
function Yl(i, t) {
  const e = t.maxPadding;
  function n(s) {
    const o = {
      left: 0,
      top: 0,
      right: 0,
      bottom: 0
    };
    return s.forEach((r) => {
      o[r] = Math.max(t[r], e[r]);
    }), o;
  }
  return n(i ? [
    "left",
    "right"
  ] : [
    "top",
    "bottom"
  ]);
}
function fe(i, t, e, n) {
  const s = [];
  let o, r, a, l, c, h;
  for (o = 0, r = i.length, c = 0; o < r; ++o) {
    a = i[o], l = a.box, l.update(a.width || t.w, a.height || t.h, Yl(a.horizontal, t));
    const { same: d, other: u } = $l(t, e, a, n);
    c |= d && s.length, h = h || u, l.fullSize || s.push(a);
  }
  return c && fe(s, t, e, n) || h;
}
function Le(i, t, e, n, s) {
  i.top = e, i.left = t, i.right = t + n, i.bottom = e + s, i.width = n, i.height = s;
}
function Bn(i, t, e, n) {
  const s = e.padding;
  let { x: o, y: r } = t;
  for (const a of i) {
    const l = a.box, c = n[a.stack] || {
      placed: 0,
      weight: 1
    }, h = a.stackWeight / c.weight || 1;
    if (a.horizontal) {
      const d = t.w * h, u = c.size || l.height;
      xe(c.start) && (r = c.start), l.fullSize ? Le(l, s.left, r, e.outerWidth - s.right - s.left, u) : Le(l, t.left + c.placed, r, d, u), c.start = r, c.placed += d, r = l.bottom;
    } else {
      const d = t.h * h, u = c.size || l.width;
      xe(c.start) && (o = c.start), l.fullSize ? Le(l, o, s.top, u, e.outerHeight - s.bottom - s.top) : Le(l, o, t.top + c.placed, u, d), c.start = o, c.placed += d, o = l.right;
    }
  }
  t.x = o, t.y = r;
}
var rt = {
  addBox(i, t) {
    i.boxes || (i.boxes = []), t.fullSize = t.fullSize || !1, t.position = t.position || "top", t.weight = t.weight || 0, t._layers = t._layers || function() {
      return [
        {
          z: 0,
          draw(e) {
            t.draw(e);
          }
        }
      ];
    }, i.boxes.push(t);
  },
  removeBox(i, t) {
    const e = i.boxes ? i.boxes.indexOf(t) : -1;
    e !== -1 && i.boxes.splice(e, 1);
  },
  configure(i, t, e) {
    t.fullSize = e.fullSize, t.position = e.position, t.weight = e.weight;
  },
  update(i, t, e, n) {
    if (!i)
      return;
    const s = et(i.options.layout.padding), o = Math.max(t - s.width, 0), r = Math.max(e - s.height, 0), a = jl(i.boxes), l = a.vertical, c = a.horizontal;
    H(i.boxes, (p) => {
      typeof p.beforeLayout == "function" && p.beforeLayout();
    });
    const h = l.reduce((p, m) => m.box.options && m.box.options.display === !1 ? p : p + 1, 0) || 1, d = Object.freeze({
      outerWidth: t,
      outerHeight: e,
      padding: s,
      availableWidth: o,
      availableHeight: r,
      vBoxMaxWidth: o / 2 / h,
      hBoxMaxHeight: r / 2
    }), u = Object.assign({}, s);
    ko(u, et(n));
    const f = Object.assign({
      maxPadding: u,
      w: o,
      h: r,
      x: s.left,
      y: s.top
    }, s), g = Hl(l.concat(c), d);
    fe(a.fullSize, f, d, g), fe(l, f, d, g), fe(c, f, d, g) && fe(l, f, d, g), Ul(f), Bn(a.leftAndTop, f, d, g), f.x += f.w, f.y += f.h, Bn(a.rightAndBottom, f, d, g), i.chartArea = {
      left: f.left,
      top: f.top,
      right: f.left + f.w,
      bottom: f.top + f.h,
      height: f.h,
      width: f.w
    }, H(a.chartArea, (p) => {
      const m = p.box;
      Object.assign(m, i.chartArea), m.update(f.w, f.h, {
        left: 0,
        top: 0,
        right: 0,
        bottom: 0
      });
    });
  }
};
class Co {
  acquireContext(t, e) {
  }
  releaseContext(t) {
    return !1;
  }
  addEventListener(t, e, n) {
  }
  removeEventListener(t, e, n) {
  }
  getDevicePixelRatio() {
    return 1;
  }
  getMaximumSize(t, e, n, s) {
    return e = Math.max(0, e || t.width), n = n || t.height, {
      width: e,
      height: Math.max(0, s ? Math.floor(e / s) : n)
    };
  }
  isAttached(t) {
    return !0;
  }
  updateConfig(t) {
  }
}
class Gl extends Co {
  acquireContext(t) {
    return t && t.getContext && t.getContext("2d") || null;
  }
  updateConfig(t) {
    t.options.animation = !1;
  }
}
const Ve = "$chartjs", ql = {
  touchstart: "mousedown",
  touchmove: "mousemove",
  touchend: "mouseup",
  pointerenter: "mouseenter",
  pointerdown: "mousedown",
  pointermove: "mousemove",
  pointerup: "mouseup",
  pointerleave: "mouseout",
  pointerout: "mouseout"
}, Vn = (i) => i === null || i === "";
function Xl(i, t) {
  const e = i.style, n = i.getAttribute("height"), s = i.getAttribute("width");
  if (i[Ve] = {
    initial: {
      height: n,
      width: s,
      style: {
        display: e.display,
        height: e.height,
        width: e.width
      }
    }
  }, e.display = e.display || "block", e.boxSizing = e.boxSizing || "border-box", Vn(s)) {
    const o = bn(i, "width");
    o !== void 0 && (i.width = o);
  }
  if (Vn(n))
    if (i.style.height === "")
      i.height = i.width / (t || 2);
    else {
      const o = bn(i, "height");
      o !== void 0 && (i.height = o);
    }
  return i;
}
const Ao = ba ? {
  passive: !0
} : !1;
function Kl(i, t, e) {
  i && i.addEventListener(t, e, Ao);
}
function Ql(i, t, e) {
  i && i.canvas && i.canvas.removeEventListener(t, e, Ao);
}
function Jl(i, t) {
  const e = ql[i.type] || i.type, { x: n, y: s } = Ut(i, t);
  return {
    type: e,
    chart: t,
    native: i,
    x: n !== void 0 ? n : null,
    y: s !== void 0 ? s : null
  };
}
function qe(i, t) {
  for (const e of i)
    if (e === t || e.contains(t))
      return !0;
}
function Zl(i, t, e) {
  const n = i.canvas, s = new MutationObserver((o) => {
    let r = !1;
    for (const a of o)
      r = r || qe(a.addedNodes, n), r = r && !qe(a.removedNodes, n);
    r && e();
  });
  return s.observe(document, {
    childList: !0,
    subtree: !0
  }), s;
}
function tc(i, t, e) {
  const n = i.canvas, s = new MutationObserver((o) => {
    let r = !1;
    for (const a of o)
      r = r || qe(a.removedNodes, n), r = r && !qe(a.addedNodes, n);
    r && e();
  });
  return s.observe(document, {
    childList: !0,
    subtree: !0
  }), s;
}
const Me = /* @__PURE__ */ new Map();
let Nn = 0;
function Do() {
  const i = window.devicePixelRatio;
  i !== Nn && (Nn = i, Me.forEach((t, e) => {
    e.currentDevicePixelRatio !== i && t();
  }));
}
function ec(i, t) {
  Me.size || window.addEventListener("resize", Do), Me.set(i, t);
}
function ic(i) {
  Me.delete(i), Me.size || window.removeEventListener("resize", Do);
}
function nc(i, t, e) {
  const n = i.canvas, s = n && ii(n);
  if (!s)
    return;
  const o = oo((a, l) => {
    const c = s.clientWidth;
    e(a, l), c < s.clientWidth && e();
  }, window), r = new ResizeObserver((a) => {
    const l = a[0], c = l.contentRect.width, h = l.contentRect.height;
    c === 0 && h === 0 || o(c, h);
  });
  return r.observe(s), ec(i, o), r;
}
function xi(i, t, e) {
  e && e.disconnect(), t === "resize" && ic(i);
}
function sc(i, t, e) {
  const n = i.canvas, s = oo((o) => {
    i.ctx !== null && e(Jl(o, i));
  }, i);
  return Kl(n, t, s), s;
}
class oc extends Co {
  acquireContext(t, e) {
    const n = t && t.getContext && t.getContext("2d");
    return n && n.canvas === t ? (Xl(t, e), n) : null;
  }
  releaseContext(t) {
    const e = t.canvas;
    if (!e[Ve])
      return !1;
    const n = e[Ve].initial;
    [
      "height",
      "width"
    ].forEach((o) => {
      const r = n[o];
      E(r) ? e.removeAttribute(o) : e.setAttribute(o, r);
    });
    const s = n.style || {};
    return Object.keys(s).forEach((o) => {
      e.style[o] = s[o];
    }), e.width = e.width, delete e[Ve], !0;
  }
  addEventListener(t, e, n) {
    this.removeEventListener(t, e);
    const s = t.$proxies || (t.$proxies = {}), r = {
      attach: Zl,
      detach: tc,
      resize: nc
    }[e] || sc;
    s[e] = r(t, e, n);
  }
  removeEventListener(t, e) {
    const n = t.$proxies || (t.$proxies = {}), s = n[e];
    if (!s)
      return;
    ({
      attach: xi,
      detach: xi,
      resize: xi
    }[e] || Ql)(t, e, s), n[e] = void 0;
  }
  getDevicePixelRatio() {
    return window.devicePixelRatio;
  }
  getMaximumSize(t, e, n, s) {
    return ma(t, e, n, s);
  }
  isAttached(t) {
    const e = t && ii(t);
    return !!(e && e.isConnected);
  }
}
function rc(i) {
  return !Xi() || typeof OffscreenCanvas < "u" && i instanceof OffscreenCanvas ? Gl : oc;
}
let It = class {
  static defaults = {};
  static defaultRoutes = void 0;
  x;
  y;
  active = !1;
  options;
  $animations;
  tooltipPosition(t) {
    const { x: e, y: n } = this.getProps([
      "x",
      "y"
    ], t);
    return {
      x: e,
      y: n
    };
  }
  hasValue() {
    return ie(this.x) && ie(this.y);
  }
  getProps(t, e) {
    const n = this.$animations;
    if (!e || !n)
      return this;
    const s = {};
    return t.forEach((o) => {
      s[o] = n[o] && n[o].active() ? n[o]._to : this[o];
    }), s;
  }
};
function ac(i, t) {
  const e = i.options.ticks, n = hc(i, t), s = Math.min(e.maxTicksLimit || n, n), o = e.major.enabled ? fc(t) : [], r = o.length, a = [];
  if (r > s)
    return gc(t, a, o, r / s), a;
  const l = Math.ceil(uc(o, t, s));
  if (r === 0)
    return Ti((c) => a.push(t[c]), l, 0, t.length - 1), a;
  if (cc(t)) {
    const c = t.length - 1;
    return lc(o, t.length), Wn(t.length, o, l, (h) => a.push(t[c - h])), a.reverse();
  }
  return Wn(t.length, o, l, (c) => a.push(t[c])), a;
}
function Wn(i, t, e, n) {
  const s = t.length, o = t[0], r = t[s - 1], a = s > 1 ? Math.round((r - o) / (s - 1)) : null, l = a === null ? 0 : Math.max(o - a, 0), c = a === null ? i - 1 : r + a - e;
  Ti(n, e, o - Math.floor((o - l) / e) * e, o - e);
  for (let h = 0; h < s; h++) {
    const d = h < s - 1 ? t[h + 1] - e : c;
    Ti(n, e, t[h], Math.min(Math.max(d, t[h]), i - 1));
  }
}
function lc(i, t) {
  i.reverse();
  for (let e = 0; e < i.length; e++)
    i[e] = t - 1 - i[e];
}
function cc(i) {
  const t = i[0].value, e = i[i.length - 1].value;
  return typeof t == "number" && typeof e == "number" && t > e;
}
function hc(i, t) {
  const e = i.options.offset, n = i._tickSize(), s = i._length / n + (e ? 0 : 1), o = i._maxLength / n, r = Math.floor(Math.min(s, o)), a = dc(i, t, n);
  return Number.isFinite(a) ? Math.min(r, a) : r;
}
function dc(i, t, e) {
  if (!t.length)
    return NaN;
  const n = Hn(i, t[0].value), s = Hn(i, t[t.length - 1].value), o = Math.abs(s - n) / i._valueRange * i._length / e;
  return Math.floor(o * (1 + 1e-9)) + 1;
}
function Hn(i, t) {
  return i._valueToAxis ? i._valueToAxis(t) : +t;
}
function uc(i, t, e) {
  const n = pc(i), s = t.length / e;
  if (!n)
    return Math.max(s, 1);
  for (const o of Tr(n))
    if (o > s)
      return o;
  return Math.max(s, 1);
}
function fc(i) {
  const t = [];
  let e, n;
  for (e = 0, n = i.length; e < n; e++)
    i[e].major && t.push(e);
  return t;
}
function gc(i, t, e, n) {
  let s = 0, o = e[0], r;
  for (n = Math.ceil(n), r = 0; r < i.length; r++)
    r === o && (t.push(i[r]), s++, o = e[s * n]);
}
function Ti(i, t, e, n) {
  for (let s = e; s <= n; s += t)
    i(s);
}
function pc(i) {
  const t = i.length;
  let e, n;
  if (t < 2)
    return !1;
  for (n = i[1] - i[0], e = 2; e < t; ++e)
    if (i[e] - i[e - 1] !== n)
      return !1;
  return n;
}
const mc = (i) => i === "left" ? "right" : i === "right" ? "left" : i, jn = (i, t, e) => t === "top" || t === "left" ? i[t] + e : i[t] - e, $n = (i, t) => Math.min(t || i, i);
function Un(i, t) {
  const e = [], n = i.length / t, s = i.length;
  let o = 0;
  for (; o < s; o += n)
    e.push(i[Math.floor(o)]);
  return e;
}
function bc(i, t, e) {
  const n = i.ticks.length, s = Math.min(t, n - 1), o = i._startPixel, r = i._endPixel, a = 1e-6;
  let l = i.getPixelForTick(s), c;
  if (!(e && (n === 1 ? c = Math.max(l - o, r - l) : t === 0 ? c = (i.getPixelForTick(1) - l) / 2 : c = (l - i.getPixelForTick(s - 1)) / 2, l += s < t ? c : -c, l < o - a || l > r + a)))
    return l;
}
function _c(i, t) {
  H(i, (e) => {
    const n = e.gc, s = n.length / 2;
    let o;
    if (s > t) {
      for (o = 0; o < s; ++o)
        delete e.data[n[o]];
      n.splice(0, s);
    }
  });
}
function ce(i) {
  return i.drawTicks ? i.tickLength : 0;
}
function Yn(i, t) {
  if (!i.display)
    return 0;
  const e = Q(i.font, t), n = et(i.padding);
  return (R(i.text) ? i.text.length : 1) * e.lineHeight + n.height;
}
function xc(i, t) {
  return Vt(i, {
    scale: t,
    type: "scale"
  });
}
function yc(i, t, e) {
  return Vt(i, {
    tick: e,
    index: t,
    type: "tick"
  });
}
function vc(i, t, e) {
  let n = Ki(i);
  return (e && t !== "right" || !e && t === "right") && (n = mc(n)), n;
}
function Mc(i, t, e, n) {
  const { top: s, left: o, bottom: r, right: a, chart: l } = i, { chartArea: c, scales: h } = l;
  let d = 0, u, f, g;
  const p = r - s, m = a - o;
  if (i.isHorizontal()) {
    if (f = ft(n, o, a), O(e)) {
      const _ = Object.keys(e)[0], b = e[_];
      g = h[_].getPixelForValue(b) + p - t;
    } else e === "center" ? g = (c.bottom + c.top) / 2 + p - t : g = jn(i, e, t);
    u = a - o;
  } else {
    if (O(e)) {
      const _ = Object.keys(e)[0], b = e[_];
      f = h[_].getPixelForValue(b) - m + t;
    } else e === "center" ? f = (c.left + c.right) / 2 - m + t : f = jn(i, e, t);
    g = ft(n, r, s), d = e === "left" ? -q : q;
  }
  return {
    titleX: f,
    titleY: g,
    maxWidth: u,
    rotation: d
  };
}
class Qt extends It {
  constructor(t) {
    super(), this.id = t.id, this.type = t.type, this.options = void 0, this.ctx = t.ctx, this.chart = t.chart, this.top = void 0, this.bottom = void 0, this.left = void 0, this.right = void 0, this.width = void 0, this.height = void 0, this._margins = {
      left: 0,
      right: 0,
      top: 0,
      bottom: 0
    }, this.maxWidth = void 0, this.maxHeight = void 0, this.paddingTop = void 0, this.paddingBottom = void 0, this.paddingLeft = void 0, this.paddingRight = void 0, this.axis = void 0, this.labelRotation = void 0, this.min = void 0, this.max = void 0, this._range = void 0, this.ticks = [], this._gridLineItems = null, this._labelItems = null, this._labelSizes = null, this._length = 0, this._maxLength = 0, this._longestTextCache = {}, this._startPixel = void 0, this._endPixel = void 0, this._reversePixels = !1, this._userMax = void 0, this._userMin = void 0, this._suggestedMax = void 0, this._suggestedMin = void 0, this._ticksLength = 0, this._borderValue = 0, this._cache = {}, this._dataLimitsCached = !1, this.$context = void 0;
  }
  init(t) {
    this.options = t.setContext(this.getContext()), this.axis = t.axis, this._userMin = this.parse(t.min), this._userMax = this.parse(t.max), this._suggestedMin = this.parse(t.suggestedMin), this._suggestedMax = this.parse(t.suggestedMax);
  }
  parse(t, e) {
    return t;
  }
  getUserBounds() {
    let { _userMin: t, _userMax: e, _suggestedMin: n, _suggestedMax: s } = this;
    return t = at(t, Number.POSITIVE_INFINITY), e = at(e, Number.NEGATIVE_INFINITY), n = at(n, Number.POSITIVE_INFINITY), s = at(s, Number.NEGATIVE_INFINITY), {
      min: at(t, n),
      max: at(e, s),
      minDefined: j(t),
      maxDefined: j(e)
    };
  }
  getMinMax(t) {
    let { min: e, max: n, minDefined: s, maxDefined: o } = this.getUserBounds(), r;
    if (s && o)
      return {
        min: e,
        max: n
      };
    const a = this.getMatchingVisibleMetas();
    for (let l = 0, c = a.length; l < c; ++l)
      r = a[l].controller.getMinMax(this, t), s || (e = Math.min(e, r.min)), o || (n = Math.max(n, r.max));
    return e = o && e > n ? n : e, n = s && e > n ? e : n, {
      min: at(e, at(n, e)),
      max: at(n, at(e, n))
    };
  }
  getPadding() {
    return {
      left: this.paddingLeft || 0,
      top: this.paddingTop || 0,
      right: this.paddingRight || 0,
      bottom: this.paddingBottom || 0
    };
  }
  getTicks() {
    return this.ticks;
  }
  getLabels() {
    const t = this.chart.data;
    return this.options.labels || (this.isHorizontal() ? t.xLabels : t.yLabels) || t.labels || [];
  }
  getLabelItems(t = this.chart.chartArea) {
    return this._labelItems || (this._labelItems = this._computeLabelItems(t));
  }
  beforeLayout() {
    this._cache = {}, this._dataLimitsCached = !1;
  }
  beforeUpdate() {
    $(this.options.beforeUpdate, [
      this
    ]);
  }
  update(t, e, n) {
    const { beginAtZero: s, grace: o, ticks: r } = this.options, a = r.sampleSize;
    if (this.beforeUpdate(), this.maxWidth = t, this.maxHeight = e, this._margins = n = Object.assign({
      left: 0,
      right: 0,
      top: 0,
      bottom: 0
    }, n), this.ticks = null, this._labelSizes = null, this._gridLineItems = null, this._labelItems = null, this.beforeSetDimensions(), this.setDimensions(), this.afterSetDimensions(), this._maxLength = this.isHorizontal() ? this.width + n.left + n.right : this.height + n.top + n.bottom, !this._dataLimitsCached) {
      this.beforeDataLimits(), this.determineDataLimits(), this.afterDataLimits();
      const c = Ia(this, o, s), { minDefined: h, maxDefined: d } = this.getUserBounds();
      this._range = {
        min: h ? this.min : c.min,
        max: d ? this.max : c.max
      }, this._dataLimitsCached = !0;
    }
    this.beforeBuildTicks(), this.ticks = this.buildTicks() || [], this.afterBuildTicks();
    const l = a < this.ticks.length;
    this._convertTicksToLabels(l ? Un(this.ticks, a) : this.ticks), this.configure(), this.beforeCalculateLabelRotation(), this.calculateLabelRotation(), this.afterCalculateLabelRotation(), r.display && (r.autoSkip || r.source === "auto") && (this.ticks = ac(this, this.ticks), this._labelSizes = null, this.afterAutoSkip()), l && this._convertTicksToLabels(this.ticks), this.beforeFit(), this.fit(), this.afterFit(), this.afterUpdate();
  }
  configure() {
    let t = this.options.reverse, e, n;
    this.isHorizontal() ? (e = this.left, n = this.right) : (e = this.top, n = this.bottom, t = !t), this._startPixel = e, this._endPixel = n, this._reversePixels = t, this._length = n - e, this._alignToPixels = this.options.alignToPixels;
  }
  afterUpdate() {
    $(this.options.afterUpdate, [
      this
    ]);
  }
  beforeSetDimensions() {
    $(this.options.beforeSetDimensions, [
      this
    ]);
  }
  setDimensions() {
    this.isHorizontal() ? (this.width = this.maxWidth, this.left = 0, this.right = this.width) : (this.height = this.maxHeight, this.top = 0, this.bottom = this.height), this.paddingLeft = 0, this.paddingTop = 0, this.paddingRight = 0, this.paddingBottom = 0;
  }
  afterSetDimensions() {
    $(this.options.afterSetDimensions, [
      this
    ]);
  }
  _callHooks(t) {
    this.chart.notifyPlugins(t, this.getContext()), $(this.options[t], [
      this
    ]);
  }
  beforeDataLimits() {
    this._callHooks("beforeDataLimits");
  }
  determineDataLimits() {
  }
  afterDataLimits() {
    this._callHooks("afterDataLimits");
  }
  beforeBuildTicks() {
    this._callHooks("beforeBuildTicks");
  }
  buildTicks() {
    return [];
  }
  afterBuildTicks() {
    this._callHooks("afterBuildTicks");
  }
  beforeTickToLabelConversion() {
    $(this.options.beforeTickToLabelConversion, [
      this
    ]);
  }
  generateTickLabels(t) {
    const e = this.options.ticks;
    let n, s, o;
    for (n = 0, s = t.length; n < s; n++)
      o = t[n], o.label = $(e.callback, [
        o.value,
        n,
        t
      ], this);
  }
  afterTickToLabelConversion() {
    $(this.options.afterTickToLabelConversion, [
      this
    ]);
  }
  beforeCalculateLabelRotation() {
    $(this.options.beforeCalculateLabelRotation, [
      this
    ]);
  }
  calculateLabelRotation() {
    const t = this.options, e = t.ticks, n = $n(this.ticks.length, t.ticks.maxTicksLimit), s = e.minRotation || 0, o = e.maxRotation;
    let r = s, a, l, c;
    if (!this._isVisible() || !e.display || s >= o || n <= 1 || !this.isHorizontal()) {
      this.labelRotation = s;
      return;
    }
    const h = this._getLabelSizes(), d = h.widest.width, u = h.highest.height, f = Z(this.chart.width - d, 0, this.maxWidth);
    a = t.offset ? this.maxWidth / n : f / (n - 1), d + 6 > a && (a = f / (n - (t.offset ? 0.5 : 1)), l = this.maxHeight - ce(t.grid) - e.padding - Yn(t.title, this.chart.options.font), c = Math.sqrt(d * d + u * u), r = Ui(Math.min(Math.asin(Z((h.highest.height + 6) / a, -1, 1)), Math.asin(Z(l / c, -1, 1)) - Math.asin(Z(u / c, -1, 1)))), r = Math.max(s, Math.min(o, r))), this.labelRotation = r;
  }
  afterCalculateLabelRotation() {
    $(this.options.afterCalculateLabelRotation, [
      this
    ]);
  }
  afterAutoSkip() {
  }
  beforeFit() {
    $(this.options.beforeFit, [
      this
    ]);
  }
  fit() {
    const t = {
      width: 0,
      height: 0
    }, { chart: e, options: { ticks: n, title: s, grid: o } } = this, r = this._isVisible(), a = this.isHorizontal();
    if (r) {
      const l = Yn(s, e.options.font);
      if (a ? (t.width = this.maxWidth, t.height = ce(o) + l) : (t.height = this.maxHeight, t.width = ce(o) + l), n.display && this.ticks.length) {
        const { first: c, last: h, widest: d, highest: u } = this._getLabelSizes(), f = n.padding * 2, g = _t(this.labelRotation), p = Math.cos(g), m = Math.sin(g);
        if (a) {
          const _ = n.mirror ? 0 : m * d.width + p * u.height;
          t.height = Math.min(this.maxHeight, t.height + _ + f);
        } else {
          const _ = n.mirror ? 0 : p * d.width + m * u.height;
          t.width = Math.min(this.maxWidth, t.width + _ + f);
        }
        this._calculatePadding(c, h, m, p);
      }
    }
    this._handleMargins(), a ? (this.width = this._length = e.width - this._margins.left - this._margins.right, this.height = t.height) : (this.width = t.width, this.height = this._length = e.height - this._margins.top - this._margins.bottom);
  }
  _calculatePadding(t, e, n, s) {
    const { ticks: { align: o, padding: r }, position: a } = this.options, l = this.labelRotation !== 0, c = a !== "top" && this.axis === "x";
    if (this.isHorizontal()) {
      const h = this.getPixelForTick(0) - this.left, d = this.right - this.getPixelForTick(this.ticks.length - 1);
      let u = 0, f = 0;
      l ? c ? (u = s * t.width, f = n * e.height) : (u = n * t.height, f = s * e.width) : o === "start" ? f = e.width : o === "end" ? u = t.width : o !== "inner" && (u = t.width / 2, f = e.width / 2), this.paddingLeft = Math.max((u - h + r) * this.width / (this.width - h), 0), this.paddingRight = Math.max((f - d + r) * this.width / (this.width - d), 0);
    } else {
      let h = e.height / 2, d = t.height / 2;
      o === "start" ? (h = 0, d = t.height) : o === "end" && (h = e.height, d = 0), this.paddingTop = h + r, this.paddingBottom = d + r;
    }
  }
  _handleMargins() {
    this._margins && (this._margins.left = Math.max(this.paddingLeft, this._margins.left), this._margins.top = Math.max(this.paddingTop, this._margins.top), this._margins.right = Math.max(this.paddingRight, this._margins.right), this._margins.bottom = Math.max(this.paddingBottom, this._margins.bottom));
  }
  afterFit() {
    $(this.options.afterFit, [
      this
    ]);
  }
  isHorizontal() {
    const { axis: t, position: e } = this.options;
    return e === "top" || e === "bottom" || t === "x";
  }
  isFullSize() {
    return this.options.fullSize;
  }
  _convertTicksToLabels(t) {
    this.beforeTickToLabelConversion(), this.generateTickLabels(t);
    let e, n, s, o = 0;
    for (e = 0, n = t.length; e < n; e++)
      s = t[e], E(s.label) || (t[o++] = s);
    t.length = o, this.afterTickToLabelConversion();
  }
  _getLabelSizes() {
    let t = this._labelSizes;
    if (!t) {
      const e = this.options.ticks.sampleSize;
      let n = this.ticks;
      e < n.length && (n = Un(n, e)), this._labelSizes = t = this._computeLabelSizes(n, n.length, this.options.ticks.maxTicksLimit);
    }
    return t;
  }
  _computeLabelSizes(t, e, n) {
    const { ctx: s, _longestTextCache: o } = this, r = [], a = [], l = Math.floor(e / $n(e, n));
    let c = 0, h = 0, d, u, f, g, p, m, _, b, v, x, y;
    for (d = 0; d < e; d += l) {
      if (g = t[d].label, p = this._resolveTickFontOptions(d), s.font = m = p.string, _ = o[m] = o[m] || {
        data: {},
        gc: []
      }, b = p.lineHeight, v = x = 0, !E(g) && !R(g))
        v = Ye(s, _.data, _.gc, v, g), x = b;
      else if (R(g))
        for (u = 0, f = g.length; u < f; ++u)
          y = g[u], !E(y) && !R(y) && (v = Ye(s, _.data, _.gc, v, y), x += b);
      r.push(v), a.push(x), c = Math.max(v, c), h = Math.max(x, h);
    }
    _c(o, e);
    const M = r.indexOf(c), w = a.indexOf(h), S = (C) => ({
      width: r[C] || 0,
      height: a[C] || 0
    });
    return {
      first: S(0),
      last: S(e - 1),
      widest: S(M),
      highest: S(w),
      widths: r,
      heights: a
    };
  }
  getLabelForValue(t) {
    return t;
  }
  getPixelForValue(t, e) {
    return NaN;
  }
  getValueForPixel(t) {
  }
  getPixelForTick(t) {
    const e = this.ticks;
    return t < 0 || t > e.length - 1 ? null : this.getPixelForValue(e[t].value);
  }
  getPixelForDecimal(t) {
    this._reversePixels && (t = 1 - t);
    const e = this._startPixel + t * this._length;
    return Ir(this._alignToPixels ? Ht(this.chart, e, 0) : e);
  }
  getDecimalForPixel(t) {
    const e = (t - this._startPixel) / this._length;
    return this._reversePixels ? 1 - e : e;
  }
  getBasePixel() {
    return this.getPixelForValue(this.getBaseValue());
  }
  getBaseValue() {
    const { min: t, max: e } = this;
    return t < 0 && e < 0 ? e : t > 0 && e > 0 ? t : 0;
  }
  getContext(t) {
    const e = this.ticks || [];
    if (t >= 0 && t < e.length) {
      const n = e[t];
      return n.$context || (n.$context = yc(this.getContext(), t, n));
    }
    return this.$context || (this.$context = xc(this.chart.getContext(), this));
  }
  _tickSize() {
    const t = this.options.ticks, e = _t(this.labelRotation), n = Math.abs(Math.cos(e)), s = Math.abs(Math.sin(e)), o = this._getLabelSizes(), r = t.autoSkipPadding || 0, a = o ? o.widest.width + r : 0, l = o ? o.highest.height + r : 0;
    return this.isHorizontal() ? l * n > a * s ? a / n : l / s : l * s < a * n ? l / n : a / s;
  }
  _isVisible() {
    const t = this.options.display;
    return t !== "auto" ? !!t : this.getMatchingVisibleMetas().length > 0;
  }
  _computeGridLineItems(t) {
    const e = this.axis, n = this.chart, s = this.options, { grid: o, position: r, border: a } = s, l = o.offset, c = this.isHorizontal(), d = this.ticks.length + (l ? 1 : 0), u = ce(o), f = [], g = a.setContext(this.getContext()), p = g.display ? g.width : 0, m = p / 2, _ = function(A) {
      return Ht(n, A, p);
    };
    let b, v, x, y, M, w, S, C, L, D, T, X;
    if (r === "top")
      b = _(this.bottom), w = this.bottom - u, C = b - m, D = _(t.top) + m, X = t.bottom;
    else if (r === "bottom")
      b = _(this.top), D = t.top, X = _(t.bottom) - m, w = b + m, C = this.top + u;
    else if (r === "left")
      b = _(this.right), M = this.right - u, S = b - m, L = _(t.left) + m, T = t.right;
    else if (r === "right")
      b = _(this.left), L = t.left, T = _(t.right) - m, M = b + m, S = this.left + u;
    else if (e === "x") {
      if (r === "center")
        b = _((t.top + t.bottom) / 2 + 0.5);
      else if (O(r)) {
        const A = Object.keys(r)[0], k = r[A];
        b = _(this.chart.scales[A].getPixelForValue(k));
      }
      D = t.top, X = t.bottom, w = b + m, C = w + u;
    } else if (e === "y") {
      if (r === "center")
        b = _((t.left + t.right) / 2);
      else if (O(r)) {
        const A = Object.keys(r)[0], k = r[A];
        b = _(this.chart.scales[A].getPixelForValue(k));
      }
      M = b - m, S = M - u, L = t.left, T = t.right;
    }
    const G = P(s.ticks.maxTicksLimit, d), lt = Math.max(1, Math.ceil(d / G));
    for (v = 0; v < d; v += lt) {
      const A = this.getContext(v), k = o.setContext(A), B = a.setContext(A), V = k.lineWidth, W = k.color, J = B.dash || [], F = B.dashOffset, K = k.tickWidth, z = k.tickColor, it = k.tickBorderDash || [], nt = k.tickBorderDashOffset;
      x = bc(this, v, l), x !== void 0 && (y = Ht(n, x, V), c ? M = S = L = T = y : w = C = D = X = y, f.push({
        tx1: M,
        ty1: w,
        tx2: S,
        ty2: C,
        x1: L,
        y1: D,
        x2: T,
        y2: X,
        width: V,
        color: W,
        borderDash: J,
        borderDashOffset: F,
        tickWidth: K,
        tickColor: z,
        tickBorderDash: it,
        tickBorderDashOffset: nt
      }));
    }
    return this._ticksLength = d, this._borderValue = b, f;
  }
  _computeLabelItems(t) {
    const e = this.axis, n = this.options, { position: s, ticks: o } = n, r = this.isHorizontal(), a = this.ticks, { align: l, crossAlign: c, padding: h, mirror: d } = o, u = ce(n.grid), f = u + h, g = d ? -h : f, p = -_t(this.labelRotation), m = [];
    let _, b, v, x, y, M, w, S, C, L, D, T, X = "middle";
    if (s === "top")
      M = this.bottom - g, w = this._getXAxisLabelAlignment();
    else if (s === "bottom")
      M = this.top + g, w = this._getXAxisLabelAlignment();
    else if (s === "left") {
      const k = this._getYAxisLabelAlignment(u);
      w = k.textAlign, y = k.x;
    } else if (s === "right") {
      const k = this._getYAxisLabelAlignment(u);
      w = k.textAlign, y = k.x;
    } else if (e === "x") {
      if (s === "center")
        M = (t.top + t.bottom) / 2 + f;
      else if (O(s)) {
        const k = Object.keys(s)[0], B = s[k];
        M = this.chart.scales[k].getPixelForValue(B) + f;
      }
      w = this._getXAxisLabelAlignment();
    } else if (e === "y") {
      if (s === "center")
        y = (t.left + t.right) / 2 - f;
      else if (O(s)) {
        const k = Object.keys(s)[0], B = s[k];
        y = this.chart.scales[k].getPixelForValue(B);
      }
      w = this._getYAxisLabelAlignment(u).textAlign;
    }
    e === "y" && (l === "start" ? X = "top" : l === "end" && (X = "bottom"));
    const G = this._getLabelSizes(), lt = a.length - 1, A = lt > 0 && this.getPixelForTick(0) > this.getPixelForTick(lt);
    for (_ = 0, b = a.length; _ < b; ++_) {
      v = a[_], x = v.label;
      const k = o.setContext(this.getContext(_));
      S = this.getPixelForTick(_) + o.labelOffset, C = this._resolveTickFontOptions(_), L = C.lineHeight, D = R(x) ? x.length : 1;
      const B = D / 2, V = k.color, W = k.textStrokeColor, J = k.textStrokeWidth;
      let F = w;
      r ? (y = S, w === "inner" && (_ === b - 1 ? F = A ? "left" : "right" : _ === 0 ? F = A ? "right" : "left" : F = "center"), s === "top" ? c === "near" || p !== 0 ? T = -D * L + L / 2 : c === "center" ? T = -G.highest.height / 2 - B * L + L : T = -G.highest.height + L / 2 : c === "near" || p !== 0 ? T = L / 2 : c === "center" ? T = G.highest.height / 2 - B * L : T = G.highest.height - D * L, d && (T *= -1), p !== 0 && !k.showLabelBackdrop && (y += L / 2 * Math.sin(p))) : (M = S, T = (1 - D) * L / 2);
      let K;
      if (k.showLabelBackdrop) {
        const z = et(k.backdropPadding), it = G.heights[_], nt = G.widths[_];
        let dt = T - z.top, Y = 0 - z.left;
        switch (X) {
          case "middle":
            dt -= it / 2;
            break;
          case "bottom":
            dt -= it;
            break;
        }
        switch (F) {
          case "center":
            Y -= nt / 2;
            break;
          case "right":
            Y -= nt;
            break;
        }
        K = {
          left: Y,
          top: dt,
          width: nt + z.width,
          height: it + z.height,
          color: k.backdropColor
        };
      }
      m.push({
        label: x,
        font: C,
        textOffset: T,
        options: {
          rotation: p,
          color: V,
          strokeColor: W,
          strokeWidth: J,
          textAlign: F,
          textBaseline: X,
          translation: [
            y,
            M
          ],
          backdrop: K
        }
      });
    }
    return m;
  }
  _getXAxisLabelAlignment() {
    const { position: t, ticks: e } = this.options;
    if (-_t(this.labelRotation))
      return t === "top" ? "left" : "right";
    let s = "center";
    return e.align === "start" ? s = "left" : e.align === "end" ? s = "right" : e.align === "inner" && (s = "inner"), s;
  }
  _getYAxisLabelAlignment(t) {
    const { position: e, ticks: { crossAlign: n, mirror: s, padding: o } } = this.options, r = this._getLabelSizes(), a = t + o, l = r.widest.width;
    let c, h;
    return e === "left" ? s ? (h = this.right + o, n === "near" ? c = "left" : n === "center" ? (c = "center", h += l / 2) : (c = "right", h += l)) : (h = this.right - a, n === "near" ? c = "right" : n === "center" ? (c = "center", h -= l / 2) : (c = "left", h = this.left)) : e === "right" ? s ? (h = this.left + o, n === "near" ? c = "right" : n === "center" ? (c = "center", h -= l / 2) : (c = "left", h -= l)) : (h = this.left + a, n === "near" ? c = "left" : n === "center" ? (c = "center", h += l / 2) : (c = "right", h = this.right)) : c = "right", {
      textAlign: c,
      x: h
    };
  }
  _computeLabelArea() {
    if (this.options.ticks.mirror)
      return;
    const t = this.chart, e = this.options.position;
    if (e === "left" || e === "right")
      return {
        top: 0,
        left: this.left,
        bottom: t.height,
        right: this.right
      };
    if (e === "top" || e === "bottom")
      return {
        top: this.top,
        left: 0,
        bottom: this.bottom,
        right: t.width
      };
  }
  drawBackground() {
    const { ctx: t, options: { backgroundColor: e }, left: n, top: s, width: o, height: r } = this;
    e && (t.save(), t.fillStyle = e, t.fillRect(n, s, o, r), t.restore());
  }
  getLineWidthForValue(t) {
    const e = this.options.grid;
    if (!this._isVisible() || !e.display)
      return 0;
    const s = this.ticks.findIndex((o) => o.value === t);
    return s >= 0 ? e.setContext(this.getContext(s)).lineWidth : 0;
  }
  drawGrid(t) {
    const e = this.options.grid, n = this.ctx, s = this._gridLineItems || (this._gridLineItems = this._computeGridLineItems(t));
    let o, r;
    const a = (l, c, h) => {
      !h.width || !h.color || (n.save(), n.lineWidth = h.width, n.strokeStyle = h.color, n.setLineDash(h.borderDash || []), n.lineDashOffset = h.borderDashOffset, n.beginPath(), n.moveTo(l.x, l.y), n.lineTo(c.x, c.y), n.stroke(), n.restore());
    };
    if (e.display)
      for (o = 0, r = s.length; o < r; ++o) {
        const l = s[o];
        e.drawOnChartArea && a({
          x: l.x1,
          y: l.y1
        }, {
          x: l.x2,
          y: l.y2
        }, l), e.drawTicks && a({
          x: l.tx1,
          y: l.ty1
        }, {
          x: l.tx2,
          y: l.ty2
        }, {
          color: l.tickColor,
          width: l.tickWidth,
          borderDash: l.tickBorderDash,
          borderDashOffset: l.tickBorderDashOffset
        });
      }
  }
  drawBorder() {
    const { chart: t, ctx: e, options: { border: n, grid: s } } = this, o = n.setContext(this.getContext()), r = n.display ? o.width : 0;
    if (!r)
      return;
    const a = s.setContext(this.getContext(0)).lineWidth, l = this._borderValue;
    let c, h, d, u;
    this.isHorizontal() ? (c = Ht(t, this.left, r) - r / 2, h = Ht(t, this.right, a) + a / 2, d = u = l) : (d = Ht(t, this.top, r) - r / 2, u = Ht(t, this.bottom, a) + a / 2, c = h = l), e.save(), e.lineWidth = o.width, e.strokeStyle = o.color, e.beginPath(), e.moveTo(c, d), e.lineTo(h, u), e.stroke(), e.restore();
  }
  drawLabels(t) {
    if (!this.options.ticks.display)
      return;
    const n = this.ctx, s = this._computeLabelArea();
    s && ti(n, s);
    const o = this.getLabelItems(t);
    for (const r of o) {
      const a = r.options, l = r.font, c = r.label, h = r.textOffset;
      Xt(n, c, 0, h, l, a);
    }
    s && ei(n);
  }
  drawTitle() {
    const { ctx: t, options: { position: e, title: n, reverse: s } } = this;
    if (!n.display)
      return;
    const o = Q(n.font), r = et(n.padding), a = n.align;
    let l = o.lineHeight / 2;
    e === "bottom" || e === "center" || O(e) ? (l += r.bottom, R(n.text) && (l += o.lineHeight * (n.text.length - 1))) : l += r.top;
    const { titleX: c, titleY: h, maxWidth: d, rotation: u } = Mc(this, l, e, a);
    Xt(t, n.text, 0, 0, o, {
      color: n.color,
      maxWidth: d,
      rotation: u,
      textAlign: vc(a, e, s),
      textBaseline: "middle",
      translation: [
        c,
        h
      ],
      strokeColor: n.strokeColor,
      strokeWidth: n.strokeWidth
    });
  }
  draw(t) {
    this._isVisible() && (this.drawBackground(), this.drawGrid(t), this.drawBorder(), this.drawTitle(), this.drawLabels(t));
  }
  _layers() {
    const t = this.options, e = t.ticks && t.ticks.z || 0, n = P(t.grid && t.grid.z, -1), s = P(t.border && t.border.z, 0);
    return !this._isVisible() || this.draw !== Qt.prototype.draw ? [
      {
        z: e,
        draw: (o) => {
          this.draw(o);
        }
      }
    ] : [
      {
        z: n,
        draw: (o) => {
          this.drawBackground(), this.drawGrid(o), this.drawTitle();
        }
      },
      {
        z: s,
        draw: () => {
          this.drawBorder();
        }
      },
      {
        z: e,
        draw: (o) => {
          this.drawLabels(o);
        }
      }
    ];
  }
  getMatchingVisibleMetas(t) {
    const e = this.chart.getSortedVisibleDatasetMetas(), n = this.axis + "AxisID", s = [];
    let o, r;
    for (o = 0, r = e.length; o < r; ++o) {
      const a = e[o];
      a[n] === this.id && (!t || a.type === t) && s.push(a);
    }
    return s;
  }
  _resolveTickFontOptions(t) {
    const e = this.options.ticks.setContext(this.getContext(t));
    return Q(e.font);
  }
  _maxDigits() {
    const t = this._resolveTickFontOptions(0).lineHeight;
    return (this.isHorizontal() ? this.width : this.height) / t;
  }
}
class Ee {
  constructor(t, e, n) {
    this.type = t, this.scope = e, this.override = n, this.items = /* @__PURE__ */ Object.create(null);
  }
  isForType(t) {
    return Object.prototype.isPrototypeOf.call(this.type.prototype, t.prototype);
  }
  register(t) {
    const e = Object.getPrototypeOf(t);
    let n;
    kc(e) && (n = this.register(e));
    const s = this.items, o = t.id, r = this.scope + "." + o;
    if (!o)
      throw new Error("class does not have id: " + t);
    return o in s || (s[o] = t, wc(t, r, n), this.override && U.override(t.id, t.overrides)), r;
  }
  get(t) {
    return this.items[t];
  }
  unregister(t) {
    const e = this.items, n = t.id, s = this.scope;
    n in e && delete e[n], s && n in U[s] && (delete U[s][n], this.override && delete Kt[n]);
  }
}
function wc(i, t, e) {
  const n = be(/* @__PURE__ */ Object.create(null), [
    e ? U.get(e) : {},
    U.get(t),
    i.defaults
  ]);
  U.set(t, n), i.defaultRoutes && Sc(t, i.defaultRoutes), i.descriptors && U.describe(t, i.descriptors);
}
function Sc(i, t) {
  Object.keys(t).forEach((e) => {
    const n = e.split("."), s = n.pop(), o = [
      i
    ].concat(n).join("."), r = t[e].split("."), a = r.pop(), l = r.join(".");
    U.route(o, s, l, a);
  });
}
function kc(i) {
  return "id" in i && "defaults" in i;
}
class Cc {
  constructor() {
    this.controllers = new Ee(Nt, "datasets", !0), this.elements = new Ee(It, "elements"), this.plugins = new Ee(Object, "plugins"), this.scales = new Ee(Qt, "scales"), this._typedRegistries = [
      this.controllers,
      this.scales,
      this.elements
    ];
  }
  add(...t) {
    this._each("register", t);
  }
  remove(...t) {
    this._each("unregister", t);
  }
  addControllers(...t) {
    this._each("register", t, this.controllers);
  }
  addElements(...t) {
    this._each("register", t, this.elements);
  }
  addPlugins(...t) {
    this._each("register", t, this.plugins);
  }
  addScales(...t) {
    this._each("register", t, this.scales);
  }
  getController(t) {
    return this._get(t, this.controllers, "controller");
  }
  getElement(t) {
    return this._get(t, this.elements, "element");
  }
  getPlugin(t) {
    return this._get(t, this.plugins, "plugin");
  }
  getScale(t) {
    return this._get(t, this.scales, "scale");
  }
  removeControllers(...t) {
    this._each("unregister", t, this.controllers);
  }
  removeElements(...t) {
    this._each("unregister", t, this.elements);
  }
  removePlugins(...t) {
    this._each("unregister", t, this.plugins);
  }
  removeScales(...t) {
    this._each("unregister", t, this.scales);
  }
  _each(t, e, n) {
    [
      ...e
    ].forEach((s) => {
      const o = n || this._getRegistryForType(s);
      n || o.isForType(s) || o === this.plugins && s.id ? this._exec(t, o, s) : s && typeof s == "object" && Object.values(s).forEach((r) => {
        const a = n || this._getRegistryForType(r);
        this._exec(t, a, r);
      });
    });
  }
  _exec(t, e, n) {
    const s = ji(t);
    $(n["before" + s], [], n), e[t](n), $(n["after" + s], [], n);
  }
  _getRegistryForType(t) {
    for (let e = 0; e < this._typedRegistries.length; e++) {
      const n = this._typedRegistries[e];
      if (n.isForType(t))
        return n;
    }
    return this.plugins;
  }
  _get(t, e, n) {
    const s = e.get(t);
    if (s === void 0)
      throw new Error('"' + t + '" is not a registered ' + n + ".");
    return s;
  }
}
var bt = /* @__PURE__ */ new Cc();
class Ac {
  constructor() {
    this._init = void 0;
  }
  notify(t, e, n, s) {
    if (e === "beforeInit" && (this._init = this._createDescriptors(t, !0), this._notify(this._init, t, "install")), this._init === void 0)
      return;
    const o = s ? this._descriptors(t).filter(s) : this._descriptors(t), r = this._notify(o, t, e, n);
    return e === "afterDestroy" && (this._notify(o, t, "stop"), this._notify(this._init, t, "uninstall"), this._init = void 0), r;
  }
  _notify(t, e, n, s) {
    s = s || {};
    for (const o of t) {
      const r = o.plugin, a = r[n], l = [
        e,
        s,
        o.options
      ];
      if ($(a, l, r) === !1 && s.cancelable)
        return !1;
    }
    return !0;
  }
  invalidate() {
    E(this._cache) || (this._oldCache = this._cache, this._cache = void 0);
  }
  _descriptors(t) {
    if (this._cache)
      return this._cache;
    const e = this._cache = this._createDescriptors(t);
    return this._notifyStateChanges(t), e;
  }
  _createDescriptors(t, e) {
    const n = t && t.config, s = P(n.options && n.options.plugins, {}), o = Dc(n);
    return s === !1 && !e ? [] : Oc(t, o, s, e);
  }
  _notifyStateChanges(t) {
    const e = this._oldCache || [], n = this._cache, s = (o, r) => o.filter((a) => !r.some((l) => a.plugin.id === l.plugin.id));
    this._notify(s(e, n), t, "stop"), this._notify(s(n, e), t, "start");
  }
}
function Dc(i) {
  const t = {}, e = [], n = Object.keys(bt.plugins.items);
  for (let o = 0; o < n.length; o++)
    e.push(bt.getPlugin(n[o]));
  const s = i.plugins || [];
  for (let o = 0; o < s.length; o++) {
    const r = s[o];
    e.indexOf(r) === -1 && (e.push(r), t[r.id] = !0);
  }
  return {
    plugins: e,
    localIds: t
  };
}
function Pc(i, t) {
  return !t && i === !1 ? null : i === !0 ? {} : i;
}
function Oc(i, { plugins: t, localIds: e }, n, s) {
  const o = [], r = i.getContext();
  for (const a of t) {
    const l = a.id, c = Pc(n[l], s);
    c !== null && o.push({
      plugin: a,
      options: Tc(i.config, {
        plugin: a,
        local: e[l]
      }, c, r)
    });
  }
  return o;
}
function Tc(i, { plugin: t, local: e }, n, s) {
  const o = i.pluginScopeKeys(t), r = i.getOptionScopes(n, o);
  return e && t.defaults && r.push(t.defaults), i.createResolver(r, s, [
    ""
  ], {
    scriptable: !1,
    indexable: !1,
    allKeys: !0
  });
}
function Li(i, t) {
  const e = U.datasets[i] || {};
  return ((t.datasets || {})[i] || {}).indexAxis || t.indexAxis || e.indexAxis || "x";
}
function Lc(i, t) {
  let e = i;
  return i === "_index_" ? e = t : i === "_value_" && (e = t === "x" ? "y" : "x"), e;
}
function Ec(i, t) {
  return i === t ? "_index_" : "_value_";
}
function Po(i) {
  if (i === "x" || i === "y" || i === "r")
    return i;
}
function Oo(i) {
  if (i === "top" || i === "bottom")
    return "x";
  if (i === "left" || i === "right")
    return "y";
}
function Rc(i, t) {
  const e = i.length > 1 && Po(i[0].toLowerCase());
  return !e || !t || e === "r" === Ze(t.prototype) ? e : void 0;
}
function Ic(i, t) {
  const e = bt.scales.get(t), n = U.scales[t] || {};
  return Rc(i, e) || n.axis || Oo(n.position) || (e && Ze(e.prototype) ? "r" : void 0);
}
function Ei(i, t, e) {
  if (Po(i))
    return i;
  const n = t.axis || Oo(t.position) || e || Ic(i, t.type);
  if (n)
    return n;
  throw new Error(`Cannot determine type of '${i}' axis. Please provide 'axis' or 'position' option.`);
}
function Fc(i, t) {
  const n = (t.data && t.data.datasets || []).find((s) => s.xAxisID === i || s.yAxisID === i || s.rAxisID === i);
  if (n)
    return [
      "x",
      "y",
      "r"
    ].find((s) => n[s + "AxisID"] === i);
}
const yi = (i) => O(i) && $i(i, "type");
function zc(i, t, e) {
  const n = Kt[i.type] || {
    scales: {}
  }, s = t.scales || {}, o = Li(i.type, t), r = /* @__PURE__ */ Object.create(null), a = /* @__PURE__ */ Object.create(null);
  return Object.keys(s).forEach((l) => {
    const c = s[l];
    if (!O(c))
      return console.error(`Invalid scale configuration for scale: ${l}`);
    if (c._proxy)
      return console.warn(`Ignoring resolver passed as options for scale: ${l}`);
    const h = Ei(l, c, Fc(l, i)), d = Ec(h, o), u = n.scales || {}, f = e.get(c) || {
      implied: !1
    };
    r[l] = wt(/* @__PURE__ */ Object.create(null), [
      {
        axis: h
      },
      c
    ]), a[l] = {
      chart: [
        u[h],
        u[d]
      ],
      datasets: [],
      scaleType: void 0,
      implied: f.implied
    }, e.set(r[l], f);
  }), i.data.datasets.forEach((l) => {
    const c = l.type || i.type, h = l.indexAxis || Li(c, t), u = (Kt[c] || {}).scales || {};
    Object.keys(u).forEach((f) => {
      const g = Lc(f, h), p = l[g + "AxisID"] || g;
      if (!r[p]) {
        const m = e.get(s[p]) || {
          implied: !0
        };
        r[p] = wt(/* @__PURE__ */ Object.create(null), [
          {
            axis: g
          },
          s[p]
        ]), a[p] = {
          chart: [],
          datasets: [],
          scaleType: void 0,
          implied: m.implied
        }, e.set(r[p], m);
      }
      a[p].datasets.push(u[f]);
    });
  }), Object.keys(r).forEach((l) => {
    const { chart: c, datasets: h } = a[l], d = yi(r[l]) ? r[l] : c.find(yi) || h.find(yi);
    a[l].scaleType = U.scales[d && d.type];
  }), {
    stored: r,
    sources: a
  };
}
function Bc(i) {
  const t = /* @__PURE__ */ Object.create(null);
  return Object.keys(i).forEach((e) => {
    const { chart: n, datasets: s, scaleType: o, implied: r } = i[e], a = t[e] = /* @__PURE__ */ Object.create(null);
    r || wt(a, n), wt(a, s), wt(a, o);
  }), {
    scales: t
  };
}
function Vc(i, t, e) {
  const { stored: n, sources: s } = zc(i, t, e);
  return Object.keys(n).forEach((o) => {
    const { chart: r, datasets: a, scaleType: l } = s[o];
    wt(n[o], r), wt(n[o], a), wt(n[o], [
      l,
      U.scale
    ]);
  }), t.scales = n, s;
}
function Gn(i, t) {
  const e = i.options || (i.options = {});
  return e.plugins = P(e.plugins, {}), Vc(i, e, t);
}
function To(i) {
  return i = i || {}, i.datasets = i.datasets || [], i.labels = i.labels || [], i;
}
function Nc(i) {
  return i = i || {}, i.data = To(i.data), i;
}
const qn = /* @__PURE__ */ new Map(), Lo = /* @__PURE__ */ new Set();
function Re(i, t) {
  let e = qn.get(i);
  return e || (e = t(), qn.set(i, e), Lo.add(e)), e;
}
const he = (i, t, e) => {
  const n = Bt(t, e);
  n !== void 0 && i.add(n);
};
class Wc {
  constructor(t) {
    this._config = Nc(t), this._scaleRecords = /* @__PURE__ */ new WeakMap(), this._scaleSources = Gn(this._config, this._scaleRecords), this._derived = void 0, this._scopeCache = /* @__PURE__ */ new Map(), this._resolverCache = /* @__PURE__ */ new Map();
  }
  get _derivedOptions() {
    return this._derived || (this._derived = Bc(this._scaleSources));
  }
  get platform() {
    return this._config.platform;
  }
  get type() {
    return this._config.type;
  }
  set type(t) {
    this._config.type = t;
  }
  get data() {
    return this._config.data;
  }
  set data(t) {
    this._config.data = To(t);
  }
  get options() {
    return this._config.options;
  }
  set options(t) {
    this._config.options = t;
  }
  get plugins() {
    return this._config.plugins;
  }
  update() {
    const t = this._config;
    this.clearCache(), this._scaleSources = Gn(t, this._scaleRecords), this._derived = void 0;
  }
  clearCache() {
    this._scopeCache.clear(), this._resolverCache.clear();
  }
  datasetScopeKeys(t) {
    return Re(t, () => [
      [
        `datasets.${t}`,
        ""
      ]
    ]);
  }
  datasetAnimationScopeKeys(t, e) {
    return Re(`${t}.transition.${e}`, () => [
      [
        `datasets.${t}.transitions.${e}`,
        `transitions.${e}`
      ],
      [
        `datasets.${t}`,
        ""
      ]
    ]);
  }
  datasetElementScopeKeys(t, e) {
    return Re(`${t}-${e}`, () => [
      [
        `datasets.${t}.elements.${e}`,
        `datasets.${t}`,
        `elements.${e}`,
        ""
      ]
    ]);
  }
  pluginScopeKeys(t) {
    const e = t.id, n = this.type;
    return Re(`${n}-plugin-${e}`, () => [
      [
        `plugins.${e}`,
        ...t.additionalOptionScopes || []
      ]
    ]);
  }
  _cachedScopes(t, e) {
    const n = this._scopeCache;
    let s = n.get(t);
    return (!s || e) && (s = /* @__PURE__ */ new Map(), n.set(t, s)), s;
  }
  getOptionScopes(t, e, n) {
    const { options: s, type: o } = this, r = this._cachedScopes(t, n), a = r.get(e);
    if (a)
      return a;
    const l = /* @__PURE__ */ new Set();
    e.forEach((h) => {
      t && (l.add(t), h.forEach((d) => he(l, t, d))), h.forEach((d) => he(l, s, d)), h.forEach((d) => he(l, Kt[o] || {}, d)), h.forEach((d) => he(l, U, d)), h.forEach((d) => he(l, Oi, d));
    });
    const c = Array.from(l);
    return c.length === 0 && c.push(/* @__PURE__ */ Object.create(null)), Lo.has(e) && r.set(e, c), c;
  }
  chartOptionScopes() {
    const { options: t, type: e } = this;
    return [
      t,
      Kt[e] || {},
      U.datasets[e] || {},
      {
        type: e
      },
      U,
      Oi
    ];
  }
  resolveNamedOptions(t, e, n, s = [
    ""
  ]) {
    const o = {
      $shared: !0
    }, { resolver: r, subPrefixes: a } = Xn(this._resolverCache, t, s);
    let l = r;
    if (jc(r, e)) {
      o.$shared = !1, n = kt(n) ? n() : n;
      const c = this.createResolver(t, n, a);
      l = ne(r, n, c);
    }
    for (const c of e)
      o[c] = l[c];
    return o;
  }
  createResolver(t, e, n = [
    ""
  ], s) {
    const { resolver: o } = Xn(this._resolverCache, t, n);
    return O(e) ? ne(o, e, void 0, s) : o;
  }
}
function Xn(i, t, e) {
  let n = i.get(t);
  n || (n = /* @__PURE__ */ new Map(), i.set(t, n));
  const s = e.join();
  let o = n.get(s);
  return o || (o = {
    resolver: Yi(t, e),
    subPrefixes: e.filter((a) => !a.toLowerCase().includes("hover"))
  }, n.set(s, o)), o;
}
const Hc = (i) => O(i) && Object.getOwnPropertyNames(i).some((t) => kt(i[t]));
function jc(i, t) {
  const { isScriptable: e, isIndexable: n } = ge(i);
  for (const s of t) {
    const o = e(s), r = n(s), a = (r || o) && i[s];
    if (o && (kt(a) || Hc(a)) || r && R(a))
      return !0;
  }
  return !1;
}
var $c = "4.6.3";
const Uc = [
  "top",
  "bottom",
  "left",
  "right",
  "chartArea"
];
function Kn(i, t) {
  return i === "top" || i === "bottom" || Uc.indexOf(i) === -1 && t === "x";
}
function Qn(i, t) {
  return function(e, n) {
    return e[i] === n[i] ? e[t] - n[t] : e[i] - n[i];
  };
}
function Jn(i) {
  const t = i.chart, e = t.options.animation;
  t.notifyPlugins("afterRender"), $(e && e.onComplete, [
    i
  ], t);
}
function Yc(i) {
  const t = i.chart, e = t.options.animation;
  $(e && e.onProgress, [
    i
  ], t);
}
function Eo(i) {
  return Xi() && typeof i == "string" ? i = document.getElementById(i) : i && i.length && (i = i[0]), i && i.canvas && (i = i.canvas), i;
}
const Ne = {}, Zn = (i) => {
  const t = Eo(i);
  return Object.values(Ne).filter((e) => e.canvas === t).pop();
};
function Gc(i, t, e) {
  const n = Object.keys(i);
  for (const s of n) {
    const o = +s;
    if (o >= t) {
      const r = i[s];
      delete i[s], (e > 0 || o > t) && (i[o + e] = r);
    }
  }
}
function qc(i, t, e, n) {
  return !e || i.type === "mouseout" ? null : n ? t : i;
}
class Xe {
  static defaults = U;
  static instances = Ne;
  static overrides = Kt;
  static registry = bt;
  static version = $c;
  static getChart = Zn;
  static register(...t) {
    bt.add(...t), ts();
  }
  static unregister(...t) {
    bt.remove(...t), ts();
  }
  constructor(t, e) {
    const n = this.config = new Wc(e), s = Eo(t), o = Zn(s);
    if (o)
      throw new Error("Canvas is already in use. Chart with ID '" + o.id + "' must be destroyed before the canvas with ID '" + o.canvas.id + "' can be reused.");
    const r = n.createResolver(n.chartOptionScopes(), this.getContext());
    this.platform = new (n.platform || rc(s))(), this.platform.updateConfig(n);
    const a = this.platform.acquireContext(s, r.aspectRatio), l = a && a.canvas, c = l && l.height, h = l && l.width;
    if (this.id = Sr(), this.ctx = a, this.canvas = l, this.width = h, this.height = c, this._options = r, this._aspectRatio = this.aspectRatio, this._layers = [], this._metasets = [], this._metasetByDataset = /* @__PURE__ */ new Map(), this._stacks = void 0, this.boxes = [], this.currentDevicePixelRatio = void 0, this.chartArea = void 0, this._active = [], this._activeSetByCode = !1, this._lastEvent = void 0, this._listeners = {}, this._responsiveListeners = void 0, this._sortedMetasets = [], this.scales = {}, this._plugins = new Ac(), this.$proxies = {}, this._hiddenIndices = {}, this.attached = !1, this._animationsDisabled = void 0, this.$context = void 0, this._doResize = _a((d) => this.update(d), r.resizeDelay || 0), this._dataChanges = [], Ne[this.id] = this, !a || !l) {
      console.error("Failed to create chart: can't acquire context from the given item");
      return;
    }
    Dt.listen(this, "complete", Jn), Dt.listen(this, "progress", Yc), this._initialize(), this.attached && this.update();
  }
  get aspectRatio() {
    const { options: { aspectRatio: t, maintainAspectRatio: e }, width: n, height: s, _aspectRatio: o } = this;
    return E(t) ? e && o ? o : s ? n / s : null : t;
  }
  get data() {
    return this.config.data;
  }
  set data(t) {
    this.config.data = t;
  }
  get options() {
    return this._options;
  }
  set options(t) {
    this.config.options = t;
  }
  get registry() {
    return bt;
  }
  _initialize() {
    return this.notifyPlugins("beforeInit"), this.options.responsive ? this.resize() : mn(this, this.options.devicePixelRatio), this.bindEvents(), this.notifyPlugins("afterInit"), this;
  }
  clear() {
    return un(this.canvas, this.ctx), this;
  }
  stop() {
    return Dt.stop(this), this;
  }
  resize(t, e) {
    Dt.running(this) ? this._resizeBeforeDraw = {
      width: t,
      height: e
    } : this._resize(t, e);
  }
  _resize(t, e) {
    const n = this.options, s = this.canvas, o = n.maintainAspectRatio && this.aspectRatio, r = this.platform.getMaximumSize(s, t, e, o), a = n.devicePixelRatio || this.platform.getDevicePixelRatio(), l = this.width ? "resize" : "attach";
    this.width = r.width, this.height = r.height, this._aspectRatio = this.aspectRatio, mn(this, a, !0) && (this.notifyPlugins("resize", {
      size: r
    }), $(n.onResize, [
      this,
      r
    ], this), this.attached && this.canvas && (l === "attach" || !this.chartArea ? this.update(l) : this._doResize(l) && this.render()));
  }
  ensureScalesHaveIDs() {
    const e = this.options.scales || {};
    H(e, (n, s) => {
      n.id = s;
    });
  }
  buildOrUpdateScales() {
    const t = this.options, e = t.scales, n = this.scales, s = Object.keys(n).reduce((r, a) => (r[a] = !1, r), {});
    let o = [];
    e && (o = o.concat(Object.keys(e).map((r) => {
      const a = e[r], l = Ei(r, a), c = l === "r", h = l === "x";
      return {
        options: a,
        dposition: c ? "chartArea" : h ? "bottom" : "left",
        dtype: c ? "radialLinear" : h ? "category" : "linear"
      };
    }))), H(o, (r) => {
      const a = r.options, l = a.id, c = Ei(l, a), h = P(a.type, r.dtype);
      (a.position === void 0 || Kn(a.position, c) !== Kn(r.dposition)) && (a.position = r.dposition), s[l] = !0;
      let d = null;
      if (l in n && n[l].type === h)
        d = n[l];
      else {
        const u = bt.getScale(h);
        d = new u({
          id: l,
          type: h,
          ctx: this.ctx,
          chart: this
        }), n[d.id] = d;
      }
      d.init(a, t);
    }), H(s, (r, a) => {
      r || delete n[a];
    }), H(n, (r) => {
      rt.configure(this, r, r.options), rt.addBox(this, r);
    });
  }
  _updateMetasets() {
    const t = this._metasets, e = this.data.datasets.length, n = t.length;
    if (t.sort((s, o) => s.index - o.index), n > e) {
      for (let s = e; s < n; ++s)
        this._destroyDatasetMeta(s);
      t.splice(e, n - e);
    }
    this._sortedMetasets = t.slice(0).sort(Qn("order", "index"));
  }
  _removeUnreferencedMetasets() {
    const { _metasets: t, data: { datasets: e } } = this;
    t.length > e.length && delete this._stacks;
    const n = new Set(e);
    t.forEach((s, o) => {
      n.has(s._dataset) || this._destroyDatasetMeta(o);
    });
  }
  buildOrUpdateControllers() {
    const t = [], e = this.data.datasets;
    let n, s;
    for (this._removeUnreferencedMetasets(), n = 0, s = e.length; n < s; n++) {
      const o = e[n];
      let r = this.getDatasetMeta(n);
      const a = o.type || this.config.type;
      if (r.type && r.type !== a && (this._destroyDatasetMeta(this._metasets.indexOf(r)), r = this.getDatasetMeta(n)), r.type = a, r.indexAxis = o.indexAxis || Li(a, this.options), r.order = o.order || 0, r.index = n, r.label = "" + o.label, r.visible = this.isDatasetVisible(n), r.controller)
        r.controller.updateIndex(n), r.controller.linkScales();
      else {
        const l = bt.getController(a), { datasetElementType: c, dataElementType: h } = U.datasets[a];
        Object.assign(l, {
          dataElementType: bt.getElement(h),
          datasetElementType: c && bt.getElement(c)
        }), r.controller = new l(this, n), t.push(r.controller);
      }
    }
    return this._updateMetasets(), t;
  }
  _resetElements() {
    H(this.data.datasets, (t, e) => {
      this.getDatasetMeta(e).controller.reset();
    }, this);
  }
  reset() {
    this._resetElements(), this.notifyPlugins("reset");
  }
  update(t) {
    const e = this.config;
    e.update();
    const n = this._options = e.createResolver(e.chartOptionScopes(), this.getContext()), s = this._animationsDisabled = !n.animation;
    if (this._updateScales(), this._checkEventBindings(), this._updateHiddenIndices(), this._plugins.invalidate(), this.notifyPlugins("beforeUpdate", {
      mode: t,
      cancelable: !0
    }) === !1)
      return;
    const o = this.buildOrUpdateControllers();
    this.notifyPlugins("beforeElementsUpdate");
    let r = 0;
    for (let a = 0, l = this.data.datasets.length; a < l; a++) {
      const { controller: c } = this.getDatasetMeta(a), h = !s && o.indexOf(c) === -1;
      c.buildOrUpdateElements(h), r = Math.max(+c.getMaxOverflow(), r);
    }
    r = this._minPadding = n.layout.autoPadding ? r : 0, this._updateLayout(r), s || H(o, (a) => {
      a.reset();
    }), this._deactivateHidden(), this._updateDatasets(t), this.notifyPlugins("afterUpdate", {
      mode: t
    }), this._layers.sort(Qn("z", "_idx")), this._replayActive(), this.render();
  }
  _deactivateHidden() {
    const t = this._active;
    if (!t.length)
      return;
    const e = this._activeFilter(), n = [], s = /* @__PURE__ */ new Set();
    let o, r;
    for (const a of t) {
      if (e(a)) {
        n.push(a);
        continue;
      }
      a.datasetIndex !== o && (o = a.datasetIndex, s.add(o), r = this.data.datasets[o] && this.getDatasetMeta(o).controller), r ? r._clearHoverStyle(a.element, a.index) : a.element.active = !1;
    }
    n.length !== t.length && (this._active = n, this.options.hover.mode === "dataset" && this._deactivateDatasetElements(s, n));
  }
  _deactivateDatasetElements(t, e) {
    for (const { datasetIndex: n } of e)
      t.delete(n);
    for (const n of t) {
      const s = this.data.datasets[n] && this.getDatasetMeta(n);
      s && s.dataset && (s.dataset.active = !1);
    }
  }
  _replayActive() {
    const { _active: t, _lastEvent: e } = this;
    e ? this._eventHandler(e, !0) : t.length && this._updateHoverStyles(t, t, !0);
  }
  _updateScales() {
    H(this.scales, (t) => {
      rt.removeBox(this, t);
    }), this.ensureScalesHaveIDs(), this.buildOrUpdateScales();
  }
  _checkEventBindings() {
    const t = this.options, e = new Set(Object.keys(this._listeners)), n = new Set(t.events);
    (!cn(e, n) || !!this._responsiveListeners !== t.responsive) && (this.unbindEvents(), this.bindEvents());
  }
  _updateHiddenIndices() {
    const { _hiddenIndices: t } = this, e = this._getUniformDataChanges() || [];
    for (const { method: n, start: s, count: o } of e) {
      const r = n === "_removeElements" ? -o : o;
      Gc(t, s, r);
    }
  }
  _getUniformDataChanges() {
    const t = this._dataChanges;
    if (!t || !t.length)
      return;
    this._dataChanges = [];
    const e = this.data.datasets.length, n = (o) => new Set(t.filter((r) => r[0] === o).map((r, a) => a + "," + r.splice(1).join(","))), s = n(0);
    for (let o = 1; o < e; o++)
      if (!cn(s, n(o)))
        return;
    return Array.from(s).map((o) => o.split(",")).map((o) => ({
      method: o[1],
      start: +o[2],
      count: +o[3]
    }));
  }
  _updateLayout(t) {
    if (this.notifyPlugins("beforeLayout", {
      cancelable: !0
    }) === !1)
      return;
    rt.update(this, this.width, this.height, t);
    const e = this.chartArea, n = e.width <= 0 || e.height <= 0;
    this._layers = [], H(this.boxes, (s) => {
      n && s.position === "chartArea" || (s.configure && s.configure(), this._layers.push(...s._layers()));
    }, this), this._layers.forEach((s, o) => {
      s._idx = o;
    }), this.notifyPlugins("afterLayout");
  }
  _updateDatasets(t) {
    if (this.notifyPlugins("beforeDatasetsUpdate", {
      mode: t,
      cancelable: !0
    }) !== !1) {
      for (let e = 0, n = this.data.datasets.length; e < n; ++e)
        this.getDatasetMeta(e).controller.configure();
      for (let e = 0, n = this.data.datasets.length; e < n; ++e)
        this._updateDataset(e, kt(t) ? t({
          datasetIndex: e
        }) : t);
      this.notifyPlugins("afterDatasetsUpdate", {
        mode: t
      });
    }
  }
  _updateDataset(t, e) {
    const n = this.getDatasetMeta(t), s = {
      meta: n,
      index: t,
      mode: e,
      cancelable: !0
    };
    this.notifyPlugins("beforeDatasetUpdate", s) !== !1 && (n.controller._update(e), s.cancelable = !1, this.notifyPlugins("afterDatasetUpdate", s));
  }
  render() {
    this.notifyPlugins("beforeRender", {
      cancelable: !0
    }) !== !1 && (Dt.has(this) ? this.attached && !Dt.running(this) && Dt.start(this) : (this.draw(), Jn({
      chart: this
    })));
  }
  draw() {
    let t;
    if (this._resizeBeforeDraw) {
      const { width: n, height: s } = this._resizeBeforeDraw;
      this._resizeBeforeDraw = null, this._resize(n, s);
    }
    if (this.clear(), this.width <= 0 || this.height <= 0 || this.notifyPlugins("beforeDraw", {
      cancelable: !0
    }) === !1)
      return;
    const e = this._layers;
    for (t = 0; t < e.length && e[t].z <= 0; ++t)
      e[t].draw(this.chartArea);
    for (this._drawDatasets(); t < e.length; ++t)
      e[t].draw(this.chartArea);
    this.notifyPlugins("afterDraw");
  }
  _getSortedDatasetMetas(t) {
    const e = this._sortedMetasets, n = [];
    let s, o;
    for (s = 0, o = e.length; s < o; ++s) {
      const r = e[s];
      (!t || r.visible) && n.push(r);
    }
    return n;
  }
  getSortedVisibleDatasetMetas() {
    return this._getSortedDatasetMetas(!0);
  }
  _drawDatasets() {
    if (this.notifyPlugins("beforeDatasetsDraw", {
      cancelable: !0
    }) === !1)
      return;
    const t = this.getSortedVisibleDatasetMetas();
    for (let e = t.length - 1; e >= 0; --e)
      this._drawDataset(t[e]);
    this.notifyPlugins("afterDatasetsDraw");
  }
  _drawDataset(t) {
    const e = this.ctx, n = {
      meta: t,
      index: t.index,
      cancelable: !0
    }, s = _o(this, t);
    this.notifyPlugins("beforeDatasetDraw", n) !== !1 && (s && ti(e, s), t.controller.draw(), s && ei(e), n.cancelable = !1, this.notifyPlugins("afterDatasetDraw", n));
  }
  isPointInArea(t) {
    return xt(t, this.chartArea, this._minPadding);
  }
  getElementsAtEventForMode(t, e, n, s) {
    const o = Vl.modes[e];
    return typeof o == "function" ? o(this, t, n, s) : [];
  }
  getDatasetMeta(t) {
    const e = this.data.datasets[t];
    let n = this._metasetByDataset.get(e);
    return n || (n = {
      type: null,
      data: [],
      dataset: null,
      controller: null,
      hidden: null,
      xAxisID: null,
      yAxisID: null,
      order: e && e.order || 0,
      index: t,
      _dataset: e,
      _parsed: [],
      _sorted: !1
    }, this._metasets.push(n), this._metasetByDataset.set(e, n)), n;
  }
  getContext() {
    return this.$context || (this.$context = Vt(null, {
      chart: this,
      type: "chart"
    }));
  }
  getVisibleDatasetCount() {
    return this.getSortedVisibleDatasetMetas().length;
  }
  isDatasetVisible(t) {
    const e = this.data.datasets[t];
    if (!e)
      return !1;
    const n = this.getDatasetMeta(t);
    return typeof n.hidden == "boolean" ? !n.hidden : !e.hidden;
  }
  setDatasetVisibility(t, e) {
    const n = this.getDatasetMeta(t);
    n.hidden = !e;
  }
  toggleDataVisibility(t) {
    this._hiddenIndices[t] = !this._hiddenIndices[t];
  }
  getDataVisibility(t) {
    return !this._hiddenIndices[t];
  }
  _updateVisibility(t, e, n) {
    const s = n ? "show" : "hide", o = this.getDatasetMeta(t), r = o.controller._resolveAnimations(void 0, s);
    xe(e) ? (o.data[e].hidden = !n, this.update()) : (this.setDatasetVisibility(t, n), r.update(o, {
      visible: n
    }), this.update((a) => a.datasetIndex === t ? s : void 0));
  }
  hide(t, e) {
    this._updateVisibility(t, e, !1);
  }
  show(t, e) {
    this._updateVisibility(t, e, !0);
  }
  _destroyDatasetMeta(t) {
    const e = this._metasets[t];
    e && (e.controller && e.controller._destroy(), this._metasetByDataset.delete(e._dataset)), delete this._metasets[t];
  }
  _stop() {
    let t, e;
    for (this.stop(), Dt.remove(this), t = 0, e = this.data.datasets.length; t < e; ++t)
      this._destroyDatasetMeta(t);
  }
  destroy() {
    this.notifyPlugins("beforeDestroy");
    const { canvas: t, ctx: e } = this;
    this._stop(), this._doResize.cancel(), this.config.clearCache(), t && (this.unbindEvents(), un(t, e), this.platform.releaseContext(e), this.canvas = null, this.ctx = null), delete Ne[this.id], this.notifyPlugins("afterDestroy");
  }
  toBase64Image(...t) {
    return this.canvas.toDataURL(...t);
  }
  bindEvents() {
    this.bindUserEvents(), this.options.responsive ? this.bindResponsiveEvents() : this.attached = !0;
  }
  bindUserEvents() {
    const t = this._listeners, e = this.platform, n = (o, r) => {
      e.addEventListener(this, o, r), t[o] = r;
    }, s = (o, r, a) => {
      o.offsetX = r, o.offsetY = a, this._eventHandler(o);
    };
    H(this.options.events, (o) => n(o, s));
  }
  bindResponsiveEvents() {
    this._responsiveListeners || (this._responsiveListeners = {});
    const t = this._responsiveListeners, e = this.platform, n = (l, c) => {
      e.addEventListener(this, l, c), t[l] = c;
    }, s = (l, c) => {
      t[l] && (e.removeEventListener(this, l, c), delete t[l]);
    }, o = (l, c) => {
      this.canvas && this.resize(l, c);
    };
    let r;
    const a = () => {
      s("attach", a), this.attached = !0, this.resize(), n("resize", o), n("detach", r);
    };
    r = () => {
      this.attached = !1, s("resize", o), this._stop(), this._resize(0, 0), n("attach", a);
    }, e.isAttached(this.canvas) ? a() : r();
  }
  unbindEvents() {
    H(this._listeners, (t, e) => {
      this.platform.removeEventListener(this, e, t);
    }), this._listeners = {}, H(this._responsiveListeners, (t, e) => {
      this.platform.removeEventListener(this, e, t);
    }), this._responsiveListeners = void 0;
  }
  updateHoverStyle(t, e, n) {
    const s = n ? "set" : "remove";
    let o, r, a, l;
    for (e === "dataset" && (o = this.getDatasetMeta(t[0].datasetIndex), o.controller["_" + s + "DatasetHoverStyle"]()), a = 0, l = t.length; a < l; ++a) {
      r = t[a];
      const c = r && this.getDatasetMeta(r.datasetIndex).controller;
      c && c[s + "HoverStyle"](r.element, r.datasetIndex, r.index);
    }
  }
  getActiveElements() {
    return this._active || [];
  }
  setActiveElements(t) {
    const e = this._active || [], n = this._filterActive(t.map(({ datasetIndex: o, index: r }) => {
      const a = this.getDatasetMeta(o);
      if (!a)
        throw new Error("No dataset found at index " + o);
      return {
        datasetIndex: o,
        element: a.data[r],
        index: r
      };
    }).filter(({ element: o }) => o));
    this._activeSetByCode = !0, !He(n, e) && (this._active = n, this._lastEvent = null, this._updateHoverStyles(n, e));
  }
  notifyPlugins(t, e, n) {
    return this._plugins.notify(this, t, e, n);
  }
  isPluginEnabled(t) {
    return this._plugins._cache.filter((e) => e.plugin.id === t).length === 1;
  }
  _updateHoverStyles(t, e, n) {
    const s = this.options.hover, o = (l, c) => l.filter((h) => !c.some((d) => h.datasetIndex === d.datasetIndex && h.index === d.index)), r = o(e, t), a = n ? t : o(t, e);
    r.length && this.updateHoverStyle(r, s.mode, !1), a.length && s.mode && this.updateHoverStyle(a, s.mode, !0);
  }
  _activeFilter() {
    let t, e;
    return (n) => (n.datasetIndex !== t && (t = n.datasetIndex, e = this.isDatasetVisible(t) && this.getDatasetMeta(t).controller), !!e && !!e._cachedMeta.data[n.index] && e._isDataVisible(n.index));
  }
  _filterActive(t) {
    return t.length ? t.filter(this._activeFilter()) : t;
  }
  _eventHandler(t, e) {
    const n = {
      event: t,
      replay: e,
      cancelable: !0,
      inChartArea: this.isPointInArea(t)
    }, s = (r) => (r.options.events || this.options.events).includes(t.native.type);
    if (this.notifyPlugins("beforeEvent", n, s) === !1)
      return;
    const o = this._handleEvent(t, e, n.inChartArea);
    return n.cancelable = !1, this.notifyPlugins("afterEvent", n, s), (o || n.changed) && this.render(), this;
  }
  _handleEvent(t, e, n) {
    const { _active: s = [], options: o } = this, r = e;
    let a = this._filterActive(this._getActiveElements(t, s, n, r)), l = s;
    const c = $s(t, o.events), h = qc(t, this._lastEvent, n, c);
    n && (this._lastEvent = null, $(o.onHover, [
      t,
      a,
      this
    ], this), c && $(o.onClick, [
      t,
      a,
      this
    ], this), a = this._filterActive(a), l = this._active);
    const d = !He(a, l);
    return (d || e) && (this._active = a, this._updateHoverStyles(a, l, e)), Us(n, e, d) && (this._activeSetByCode = !1), this._lastEvent = h, d;
  }
  _getActiveElements(t, e, n, s) {
    if (t.type === "mouseout")
      return [];
    if (!n)
      return this._activeSetByCode ? e : [];
    const o = this.options.hover;
    return this.getElementsAtEventForMode(t, o.mode, o, s);
  }
}
function ts() {
  return H(Xe.instances, (i) => i._plugins.invalidate());
}
function Xc(i, t, e) {
  const { startAngle: n, x: s, y: o, outerRadius: r, innerRadius: a, options: l } = t, { borderWidth: c, borderJoinStyle: h } = l, d = Math.min(c / r, ot(n - e));
  if (i.beginPath(), i.arc(s, o, r - c / 2, n + d / 2, e - d / 2), a > 0) {
    const u = Math.min(c / a, ot(n - e));
    i.arc(s, o, a + c / 2, e - u / 2, n + u / 2, !0);
  } else {
    const u = Math.min(c / 2, r * ot(n - e));
    if (h === "round")
      i.arc(s, o, u, e - I / 2, n + I / 2, !0);
    else if (h === "bevel") {
      const f = 2 * u * u, g = -f * Math.cos(e + I / 2) + s, p = -f * Math.sin(e + I / 2) + o, m = f * Math.cos(n + I / 2) + s, _ = f * Math.sin(n + I / 2) + o;
      i.lineTo(g, p), i.lineTo(m, _);
    }
  }
  i.closePath(), i.moveTo(0, 0), i.rect(0, 0, i.canvas.width, i.canvas.height), i.clip("evenodd");
}
function Kc(i, t, e) {
  const { startAngle: n, pixelMargin: s, x: o, y: r, outerRadius: a, innerRadius: l } = t;
  let c = s / a;
  i.beginPath(), i.arc(o, r, a, n - c, e + c), l > s ? (c = s / l, i.arc(o, r, l, e + c, n - c, !0)) : i.arc(o, r, s, e + q, n - q), i.closePath(), i.clip();
}
function Qc(i) {
  return Qi(i, [
    "outerStart",
    "outerEnd",
    "innerStart",
    "innerEnd"
  ]);
}
function Jc(i, t, e, n) {
  const s = Qc(i.options.borderRadius), o = (e - t) / 2, r = Math.min(o, n * t / 2), a = (l) => {
    const c = (e - Math.min(o, l)) * n / 2;
    return Z(l, 0, Math.min(o, c));
  };
  return {
    outerStart: a(s.outerStart),
    outerEnd: a(s.outerEnd),
    innerStart: Z(s.innerStart, 0, r),
    innerEnd: Z(s.innerEnd, 0, r)
  };
}
function Jt(i, t, e, n) {
  return {
    x: e + i * Math.cos(t),
    y: n + i * Math.sin(t)
  };
}
function Zc(i, t, e, n) {
  const { x: s, y: o, startAngle: r, pixelMargin: a, innerRadius: l } = t, c = Math.max(t.outerRadius + n + e - a, 0), h = l > 0 ? l + n + e + a : 0;
  i.beginPath(), i.arc(s, o, c, r, r + N), h > 0 && (i.moveTo(s + Math.cos(r) * h, o + Math.sin(r) * h), i.arc(s, o, h, r + N, r, !0)), i.closePath();
}
function Ke(i, t, e, n, s, o) {
  const { x: r, y: a, startAngle: l, pixelMargin: c, innerRadius: h } = t, { spacingMode: d = "angular" } = t.options, u = s - l;
  if (o && t.options.selfJoin && Math.abs(u) >= N - 1e-4) {
    Zc(i, t, e, n);
    return;
  }
  const f = Math.max(t.outerRadius + n + e - c, 0);
  let g = h > 0 ? h + n + e + c : 0, p = 0, m = 0;
  const _ = f > 0 ? Math.max(1e-3, u * f - e / I) / f : 1e-3, b = (u - _) / 2;
  if (n) {
    const W = h > 0 ? h - n : 0, J = f > 0 ? f - n : 0, F = (W + J) / 2, K = (() => {
      const dt = F !== 0 ? u * F / (F + n) : u;
      return (u - dt) / 2;
    })(), z = F > 0 ? Math.asin(Math.min(1, n / F)) : 0, it = Math.max(0, _ / 2 - 1e-3), nt = Math.sin(it);
    if (d === "parallel") {
      if (g === 0 && nt > 0) {
        const pt = n / nt, ut = Math.max(0, f - 1e-3);
        g = Math.min(pt, ut);
      }
      const dt = Math.min(f > 0 ? f * nt : Number.POSITIVE_INFINITY, g > 0 ? g * nt : Number.POSITIVE_INFINITY), Y = Math.min(n, dt);
      p = f > 0 ? Math.asin(Math.min(1, Y / f)) : Math.min(it, z), m = g > 0 ? Math.asin(Math.min(1, Y / g)) : p;
    } else d === "proportional" ? (p = Math.min(it, K), m = Math.min(it, K)) : (p = Math.min(it, z), m = Math.min(it, z));
  }
  const v = l + b + p, x = s - b - p, y = l + b + m, M = s - b - m, w = Math.min(x - v, M - y), { outerStart: S, outerEnd: C, innerStart: L, innerEnd: D } = Jc(t, g, f, w), T = f - S, X = f - C, G = v + S / T, lt = x - C / X, A = g + L, k = g + D, B = y + L / A, V = M - D / k;
  if (i.beginPath(), o) {
    const W = (G + lt) / 2;
    if (i.arc(r, a, f, G, W), i.arc(r, a, f, W, lt), C > 0) {
      const z = Jt(X, lt, r, a);
      i.arc(z.x, z.y, C, lt, x + q);
    }
    const J = Jt(k, M, r, a);
    if (i.lineTo(J.x, J.y), D > 0) {
      const z = Jt(k, V, r, a);
      i.arc(z.x, z.y, D, M + q, V + Math.PI);
    }
    const F = (M - D / g + (y + L / g)) / 2;
    if (i.arc(r, a, g, M - D / g, F, !0), i.arc(r, a, g, F, y + L / g, !0), L > 0) {
      const z = Jt(A, B, r, a);
      i.arc(z.x, z.y, L, B + Math.PI, y - q);
    }
    const K = Jt(T, v, r, a);
    if (i.lineTo(K.x, K.y), S > 0) {
      const z = Jt(T, G, r, a);
      i.arc(z.x, z.y, S, v - q, G);
    }
  } else {
    i.moveTo(r, a);
    const W = Math.cos(G) * f + r, J = Math.sin(G) * f + a;
    i.lineTo(W, J);
    const F = Math.cos(lt) * f + r, K = Math.sin(lt) * f + a;
    i.lineTo(F, K);
  }
  i.closePath();
}
function th(i, t, e, n, s) {
  const { fullCircles: o, startAngle: r, circumference: a } = t;
  let l = t.endAngle;
  if (o) {
    Ke(i, t, e, n, l, s);
    for (let c = 0; c < o; ++c)
      i.fill();
    isNaN(a) || (l = r + (a % N || N));
  }
  return Ke(i, t, e, n, l, s), i.fill(), l;
}
function eh(i, t, e, n, s) {
  const { fullCircles: o, startAngle: r, circumference: a, options: l } = t, { borderWidth: c, borderJoinStyle: h, borderDash: d, borderDashOffset: u, borderRadius: f } = l, g = l.borderAlign === "inner";
  if (!c)
    return;
  i.setLineDash(d || []), i.lineDashOffset = u, g ? (i.lineWidth = c * 2, i.lineJoin = h || "round") : (i.lineWidth = c, i.lineJoin = h || "bevel");
  let p = t.endAngle;
  const m = Math.abs(p - r) >= N - 1e-4;
  if (o) {
    Ke(i, t, e, n, p, s);
    for (let b = 0; b < o; ++b)
      i.stroke();
    isNaN(a) || (p = r + (a % N || N));
  }
  g && Kc(i, t, p), !(m && t.innerRadius > 0) && l.selfJoin && p - r >= I && f === 0 && h !== "miter" && Xc(i, t, p), o || (Ke(i, t, e, n, p, s), i.stroke());
}
class ih extends It {
  static id = "arc";
  static defaults = {
    borderAlign: "center",
    borderColor: "#fff",
    borderDash: [],
    borderDashOffset: 0,
    borderJoinStyle: void 0,
    borderRadius: 0,
    borderWidth: 2,
    offset: 0,
    spacing: 0,
    spacingMode: "angular",
    angle: void 0,
    circular: !0,
    selfJoin: !1
  };
  static defaultRoutes = {
    backgroundColor: "backgroundColor"
  };
  static descriptors = {
    _scriptable: !0,
    _indexable: (t) => !t.startsWith("borderDash")
  };
  circumference;
  endAngle;
  fullCircles;
  innerRadius;
  outerRadius;
  pixelMargin;
  startAngle;
  circular;
  constructor(t) {
    super(), this.options = void 0, this.circumference = void 0, this.startAngle = void 0, this.endAngle = void 0, this.innerRadius = void 0, this.outerRadius = void 0, this.pixelMargin = 0, this.fullCircles = 0, this.circular = !1, t && Object.assign(this, t);
  }
  inRange(t, e, n) {
    const s = this.getProps([
      "x",
      "y"
    ], n), { angle: o, distance: r } = Gs(s, {
      x: t,
      y: e
    }), { startAngle: a, endAngle: l, innerRadius: c, outerRadius: h, circumference: d } = this.getProps([
      "startAngle",
      "endAngle",
      "innerRadius",
      "outerRadius",
      "circumference"
    ], n), u = (this.options.spacing + this.options.borderWidth) / 2, f = P(d, l - a), g = ye(o, a, l) && a !== l, p = f >= N || g, m = Et(r, c + u, h + u);
    return p && m;
  }
  getCenterPoint(t) {
    const { x: e, y: n, startAngle: s, endAngle: o, innerRadius: r, outerRadius: a } = this.getProps([
      "x",
      "y",
      "startAngle",
      "endAngle",
      "innerRadius",
      "outerRadius"
    ], t), { offset: l, spacing: c } = this.options, h = (s + o) / 2, d = (r + a + c + l) / 2;
    return {
      x: e + Math.cos(h) * d,
      y: n + Math.sin(h) * d
    };
  }
  tooltipPosition(t) {
    return this.getCenterPoint(t);
  }
  draw(t) {
    const { options: e, circumference: n } = this, s = (e.offset || 0) / 4, o = (e.spacing || 0) / 2, r = e.circular;
    if (this.pixelMargin = e.borderAlign === "inner" ? 0.33 : 0, this.fullCircles = n > N ? Math.floor(n / N) : 0, n === 0 || this.innerRadius < 0 || this.outerRadius < 0)
      return;
    t.save();
    const a = (this.startAngle + this.endAngle) / 2;
    t.translate(Math.cos(a) * s, Math.sin(a) * s);
    const l = 1 - Math.sin(Math.min(I, n || 0)), c = s * l;
    t.fillStyle = e.backgroundColor, t.strokeStyle = e.borderColor, th(t, this, c, o, r), eh(t, this, c, o, r), t.restore();
  }
}
function Ro(i, t, e = t) {
  i.lineCap = P(e.borderCapStyle, t.borderCapStyle), i.setLineDash(P(e.borderDash, t.borderDash)), i.lineDashOffset = P(e.borderDashOffset, t.borderDashOffset), i.lineJoin = P(e.borderJoinStyle, t.borderJoinStyle), i.lineWidth = P(e.borderWidth, t.borderWidth), i.strokeStyle = P(e.borderColor, t.borderColor);
}
function nh(i, t, e) {
  i.lineTo(e.x, e.y);
}
function sh(i) {
  return i.stepped ? Br : i.tension || i.cubicInterpolationMode === "monotone" ? Vr : nh;
}
function Io(i, t, e = {}) {
  const n = i.length, { start: s = 0, end: o = n - 1 } = e, { start: r, end: a } = t, l = Math.max(s, r), c = Math.min(o, a), h = s < r && o < r || s > a && o > a;
  return {
    count: n,
    start: l,
    loop: t.loop,
    ilen: c < l && !h ? n + c - l : c - l
  };
}
function oh(i, t, e, n) {
  const { points: s, options: o } = t, { count: r, start: a, loop: l, ilen: c } = Io(s, e, n), h = sh(o);
  let { move: d = !0, reverse: u } = n || {}, f, g, p;
  for (f = 0; f <= c; ++f)
    g = s[(a + (u ? c - f : f)) % r], !g.skip && (d ? (i.moveTo(g.x, g.y), d = !1) : h(i, p, g, u, o.stepped), p = g);
  return l && (g = s[(a + (u ? c : 0)) % r], h(i, p, g, u, o.stepped)), !!l;
}
function rh(i, t, e, n) {
  const s = t.points, { count: o, start: r, ilen: a } = Io(s, e, n), { move: l = !0, reverse: c } = n || {};
  let h = 0, d = 0, u, f, g, p, m, _;
  for (l && (f = s[(r + (c ? a : 0)) % o], i.moveTo(f.x, f.y)), u = 0; u <= a; ++u) {
    if (f = s[(r + (c ? a - u : u)) % o], f.skip)
      continue;
    const b = f.x, v = f.y, x = b | 0;
    x === g ? (v < p ? p = v : v > m && (m = v), h = (d * h + b) / ++d) : (es(i, h, p, m, _), i.lineTo(b, v), g = x, d = 0, p = m = v), _ = v;
  }
  es(i, h, p, m, _);
}
function es(i, t, e, n, s) {
  e !== n && (i.lineTo(t, n), i.lineTo(t, e), i.lineTo(t, s));
}
function Ri(i) {
  const t = i.options, e = t.borderDash && t.borderDash.length;
  return !i._decimated && !i._loop && !t.tension && t.cubicInterpolationMode !== "monotone" && !t.stepped && !e ? rh : oh;
}
function ah(i) {
  return i.stepped ? xa : i.tension || i.cubicInterpolationMode === "monotone" ? ya : Yt;
}
function lh(i, t, e, n) {
  let s = t._path;
  s || (s = t._path = new Path2D(), t.path(s, e, n) && s.closePath()), Ro(i, t.options), i.stroke(s);
}
function ch(i, t, e, n) {
  const { segments: s, options: o } = t, r = Ri(t);
  for (const a of s)
    Ro(i, o, a.style), i.beginPath(), r(i, t, a, {
      start: e,
      end: e + n - 1
    }) && i.closePath(), i.stroke();
}
const hh = typeof Path2D == "function";
function dh(i, t, e, n) {
  hh && !t.options.segment ? lh(i, t, e, n) : ch(i, t, e, n);
}
class oi extends It {
  static id = "line";
  static defaults = {
    borderCapStyle: "butt",
    borderDash: [],
    borderDashOffset: 0,
    borderJoinStyle: "miter",
    borderWidth: 3,
    capBezierPoints: !0,
    cubicInterpolationMode: "default",
    fill: !1,
    spanGaps: !1,
    stepped: !1,
    tension: 0
  };
  static defaultRoutes = {
    backgroundColor: "backgroundColor",
    borderColor: "borderColor"
  };
  static descriptors = {
    _scriptable: !0,
    _indexable: (t) => t !== "borderDash" && t !== "fill"
  };
  constructor(t) {
    super(), this.animated = !0, this.options = void 0, this._chart = void 0, this._loop = void 0, this._fullLoop = void 0, this._path = void 0, this._points = void 0, this._segments = void 0, this._decimated = !1, this._pointsUpdated = !1, this._datasetIndex = void 0, t && Object.assign(this, t);
  }
  updateControlPoints(t, e) {
    const n = this.options;
    if ((n.tension || n.cubicInterpolationMode === "monotone") && !n.stepped && !this._pointsUpdated) {
      const s = n.spanGaps ? this._loop : this._fullLoop;
      ca(this._points, n, t, s, e), this._pointsUpdated = !0;
    }
  }
  set points(t) {
    this._points = t, delete this._segments, delete this._path, this._pointsUpdated = !1;
  }
  get points() {
    return this._points;
  }
  get segments() {
    return this._segments || (this._segments = Ua(this, this.options.segment));
  }
  first() {
    const t = this.segments, e = this.points;
    return t.length && e[t[0].start];
  }
  last() {
    const t = this.segments, e = this.points, n = t.length;
    return n && e[t[n - 1].end];
  }
  interpolate(t, e) {
    const n = this.options, s = t[e], o = this.points, r = bo(this, {
      property: e,
      start: s,
      end: s
    });
    if (!r.length)
      return;
    const a = [], l = ah(n);
    let c, h;
    for (c = 0, h = r.length; c < h; ++c) {
      const { start: d, end: u } = r[c], f = o[d], g = o[u];
      if (f === g) {
        a.push(f);
        continue;
      }
      const p = Math.abs((s - f[e]) / (g[e] - f[e])), m = l(f, g, p, n.stepped);
      m[e] = t[e], a.push(m);
    }
    return a.length === 1 ? a[0] : a;
  }
  pathSegment(t, e, n) {
    return Ri(this)(t, this, e, n);
  }
  path(t, e, n) {
    const s = this.segments, o = Ri(this);
    let r = this._loop;
    e = e || 0, n = n || this.points.length - e;
    for (const a of s)
      r &= o(t, this, a, {
        start: e,
        end: e + n - 1
      });
    return !!r;
  }
  draw(t, e, n, s) {
    const o = this.options || {};
    (this.points || []).length && o.borderWidth && (t.save(), dh(t, this, n, s), t.restore()), this.animated && (this._pointsUpdated = !1, this._path = void 0);
  }
}
function is(i, t, e, n) {
  const s = i.options, { [e]: o } = i.getProps([
    e
  ], n);
  return Math.abs(t - o) < s.radius + s.hitRadius;
}
class uh extends It {
  static id = "point";
  parsed;
  skip;
  stop;
  static defaults = {
    borderWidth: 1,
    hitRadius: 1,
    hoverBorderWidth: 1,
    hoverRadius: 4,
    pointStyle: "circle",
    radius: 3,
    rotation: 0
  };
  static defaultRoutes = {
    backgroundColor: "backgroundColor",
    borderColor: "borderColor"
  };
  constructor(t) {
    super(), this.options = void 0, this.parsed = void 0, this.skip = void 0, this.stop = void 0, t && Object.assign(this, t);
  }
  inRange(t, e, n) {
    const s = this.options, { x: o, y: r } = this.getProps([
      "x",
      "y"
    ], n);
    return Math.pow(t - o, 2) + Math.pow(e - r, 2) < Math.pow(s.hitRadius + s.radius, 2);
  }
  inXRange(t, e) {
    return is(this, t, "x", e);
  }
  inYRange(t, e) {
    return is(this, t, "y", e);
  }
  getCenterPoint(t) {
    const { x: e, y: n } = this.getProps([
      "x",
      "y"
    ], t);
    return {
      x: e,
      y: n
    };
  }
  size(t) {
    t = t || this.options || {};
    let e = t.radius || 0;
    e = Math.max(e, e && t.hoverRadius || 0);
    const n = e && t.borderWidth || 0;
    return (e + n) * 2;
  }
  draw(t, e) {
    const n = this.options;
    this.skip || n.radius < 0.1 || !xt(this, e, this.size(n) / 2) || (t.strokeStyle = n.borderColor, t.lineWidth = n.borderWidth, t.fillStyle = n.backgroundColor, Pi(t, n, this.x, this.y));
  }
  getRange() {
    const t = this.options || {};
    return t.radius + t.hitRadius;
  }
}
function tn(i, t) {
  const { x: e, y: n, base: s, width: o, height: r } = i.getProps([
    "x",
    "y",
    "base",
    "width",
    "height"
  ], t);
  let a, l, c, h, d;
  return i.horizontal ? (d = r / 2, a = Math.min(e, s), l = Math.max(e, s), c = n - d, h = n + d) : (d = o / 2, a = e - d, l = e + d, c = Math.min(n, s), h = Math.max(n, s)), {
    left: a,
    top: c,
    right: l,
    bottom: h
  };
}
function Ft(i, t, e, n) {
  return i ? 0 : Z(t, e, n);
}
function fh(i, t, e) {
  const n = i.options.borderWidth, s = i.borderSkipped, o = uo(n);
  return {
    t: Ft(s.top, o.top, 0, e),
    r: Ft(s.right, o.right, 0, t),
    b: Ft(s.bottom, o.bottom, 0, e),
    l: Ft(s.left, o.left, 0, t)
  };
}
function gh(i, t, e) {
  const { enableBorderRadius: n } = i.getProps([
    "enableBorderRadius"
  ]), s = i.options.borderRadius, o = qt(s), r = Math.min(t, e), a = i.borderSkipped, l = n || O(s);
  return {
    topLeft: Ft(!l || a.top || a.left, o.topLeft, 0, r),
    topRight: Ft(!l || a.top || a.right, o.topRight, 0, r),
    bottomLeft: Ft(!l || a.bottom || a.left, o.bottomLeft, 0, r),
    bottomRight: Ft(!l || a.bottom || a.right, o.bottomRight, 0, r)
  };
}
function ph(i) {
  const t = tn(i), e = t.right - t.left, n = t.bottom - t.top, s = fh(i, e / 2, n / 2), o = gh(i, e / 2, n / 2);
  return {
    outer: {
      x: t.left,
      y: t.top,
      w: e,
      h: n,
      radius: o
    },
    inner: {
      x: t.left + s.l,
      y: t.top + s.t,
      w: e - s.l - s.r,
      h: n - s.t - s.b,
      radius: {
        topLeft: Math.max(0, o.topLeft - Math.max(s.t, s.l)),
        topRight: Math.max(0, o.topRight - Math.max(s.t, s.r)),
        bottomLeft: Math.max(0, o.bottomLeft - Math.max(s.b, s.l)),
        bottomRight: Math.max(0, o.bottomRight - Math.max(s.b, s.r))
      }
    }
  };
}
function vi(i, t, e, n) {
  const s = t === null, o = e === null, a = i && !(s && o) && tn(i, n);
  return a && (s || Et(t, a.left, a.right)) && (o || Et(e, a.top, a.bottom));
}
function mh(i) {
  return i.topLeft || i.topRight || i.bottomLeft || i.bottomRight;
}
function bh(i, t) {
  i.rect(t.x, t.y, t.w, t.h);
}
function Mi(i, t, e = {}) {
  const n = i.x !== e.x ? -t : 0, s = i.y !== e.y ? -t : 0, o = (i.x + i.w !== e.x + e.w ? t : 0) - n, r = (i.y + i.h !== e.y + e.h ? t : 0) - s;
  return {
    x: i.x + n,
    y: i.y + s,
    w: i.w + o,
    h: i.h + r,
    radius: i.radius
  };
}
class en extends It {
  static id = "bar";
  static defaults = {
    borderSkipped: "start",
    borderWidth: 0,
    borderRadius: 0,
    inflateAmount: "auto",
    pointStyle: void 0
  };
  static defaultRoutes = {
    backgroundColor: "backgroundColor",
    borderColor: "borderColor"
  };
  constructor(t) {
    super(), this.options = void 0, this.horizontal = void 0, this.base = void 0, this.width = void 0, this.height = void 0, this.inflateAmount = void 0, t && Object.assign(this, t);
  }
  draw(t) {
    const { inflateAmount: e, options: { borderColor: n, backgroundColor: s } } = this, { inner: o, outer: r } = ph(this), a = mh(r.radius) ? ve : bh;
    t.save(), (r.w !== o.w || r.h !== o.h) && (t.beginPath(), a(t, Mi(r, e, o)), t.clip(), a(t, Mi(o, -e, r)), t.fillStyle = n, t.fill("evenodd")), t.beginPath(), a(t, Mi(o, e)), t.fillStyle = s, t.fill(), t.restore();
  }
  inRange(t, e, n) {
    return vi(this, t, e, n);
  }
  inXRange(t, e) {
    return vi(this, t, null, e);
  }
  inYRange(t, e) {
    return vi(this, null, t, e);
  }
  getCenterPoint(t) {
    const { x: e, y: n, base: s, horizontal: o } = this.getProps([
      "x",
      "y",
      "base",
      "horizontal"
    ], t);
    return {
      x: o ? (e + s) / 2 : e,
      y: o ? n : (n + s) / 2
    };
  }
  _getAreaCenter(t, e) {
    if (this.getCenterPoint !== en.prototype.getCenterPoint)
      return;
    const n = tn(this, e), s = Math.max(n.left, t.left), o = Math.min(n.right, t.right), r = Math.max(n.top, t.top), a = Math.min(n.bottom, t.bottom);
    return s <= o && r <= a ? {
      x: (s + o) / 2,
      y: (r + a) / 2
    } : null;
  }
  getRange(t) {
    return t === "x" ? this.width / 2 : this.height / 2;
  }
}
var _h = /* @__PURE__ */ Object.freeze({
  __proto__: null,
  ArcElement: ih,
  BarElement: en,
  LineElement: oi,
  PointElement: uh
});
const Ii = [
  "rgb(54, 162, 235)",
  "rgb(255, 99, 132)",
  "rgb(255, 159, 64)",
  "rgb(255, 205, 86)",
  "rgb(75, 192, 192)",
  "rgb(153, 102, 255)",
  "rgb(201, 203, 207)"
], ns = /* @__PURE__ */ Ii.map((i) => i.replace("rgb(", "rgba(").replace(")", ", 0.5)"));
function Fo(i) {
  return Ii[i % Ii.length];
}
function zo(i) {
  return ns[i % ns.length];
}
function xh(i, t) {
  return i.borderColor = Fo(t), i.backgroundColor = zo(t), ++t;
}
function yh(i, t) {
  return i.backgroundColor = i.data.map(() => Fo(t++)), t;
}
function vh(i, t) {
  return i.backgroundColor = i.data.map(() => zo(t++)), t;
}
function Mh(i) {
  let t = 0;
  return (e, n) => {
    const s = i.getDatasetMeta(n).controller;
    s instanceof Ji ? t = yh(e, t) : s instanceof Mo ? t = vh(e, t) : s && (t = xh(e, t));
  };
}
function ss(i) {
  let t;
  for (t in i)
    if (i[t].borderColor || i[t].backgroundColor)
      return !0;
  return !1;
}
function wh(i) {
  return i && (i.borderColor || i.backgroundColor);
}
function Sh() {
  return U.borderColor !== "rgba(0,0,0,0.1)" || U.backgroundColor !== "rgba(0,0,0,0.1)";
}
var kh = {
  id: "colors",
  defaults: {
    enabled: !0,
    forceOverride: !1
  },
  beforeLayout(i, t, e) {
    if (!e.enabled)
      return;
    const { data: { datasets: n }, options: s } = i.config, { elements: o } = s, r = ss(n) || wh(s) || o && ss(o) || Sh();
    if (!e.forceOverride && r)
      return;
    const a = Mh(i);
    n.forEach(a);
  }
};
function Ch(i, t, e, n, s) {
  const o = s.samples || n;
  if (o >= e)
    return i.slice(t, t + e);
  const r = [], a = (e - 2) / (o - 2);
  let l = 0;
  const c = t + e - 1;
  let h = t, d, u, f, g, p;
  for (r[l++] = i[h], d = 0; d < o - 2; d++) {
    let m = 0, _ = 0, b;
    const v = Math.floor((d + 1) * a) + 1 + t, x = Math.min(Math.floor((d + 2) * a) + 1, e) + t, y = x - v;
    for (b = v; b < x; b++)
      m += i[b].x, _ += i[b].y;
    m /= y, _ /= y;
    const M = Math.floor(d * a) + 1 + t, w = Math.min(Math.floor((d + 1) * a) + 1, e) + t, { x: S, y: C } = i[h];
    for (f = g = -1, b = M; b < w; b++)
      g = 0.5 * Math.abs((S - m) * (i[b].y - C) - (S - i[b].x) * (_ - C)), g > f && (f = g, u = i[b], p = b);
    r[l++] = u, h = p;
  }
  return r[l++] = i[c], r;
}
function Ah(i, t, e, n) {
  let s = 0, o = 0, r, a, l, c, h, d, u, f, g, p;
  const m = [], _ = t + e - 1, b = i[t].x, x = i[_].x - b;
  for (r = t; r < t + e; ++r) {
    a = i[r], l = (a.x - b) / x * n, c = a.y;
    const y = l | 0;
    if (y === h)
      c < g ? (g = c, d = r) : c > p && (p = c, u = r), s = (o * s + a.x) / ++o;
    else {
      const M = r - 1;
      if (!E(d) && !E(u)) {
        const w = Math.min(d, u), S = Math.max(d, u);
        w !== f && w !== M && m.push({
          ...i[w],
          x: s
        }), S !== f && S !== M && m.push({
          ...i[S],
          x: s
        });
      }
      r > 0 && M !== f && m.push(i[M]), m.push(a), h = y, o = 0, g = p = c, d = u = f = r;
    }
  }
  return m;
}
function Bo(i) {
  if (i._decimated && !Object.isSealed(i)) {
    const t = i._data;
    delete i._decimated, delete i._data, Object.defineProperty(i, "data", {
      configurable: !0,
      enumerable: !0,
      writable: !0,
      value: t
    });
  }
}
function os(i) {
  i.data.datasets.forEach((t) => {
    Bo(t);
  });
}
function Dh(i, t) {
  const e = t.length;
  let n = 0, s;
  const { iScale: o } = i, { min: r, max: a, minDefined: l, maxDefined: c } = o.getUserBounds();
  return l && (n = Z(Mt(t, o.axis, r).lo, 0, e - 1)), c ? s = Z(Mt(t, o.axis, a).hi + 1, n, e) - n : s = e - n, {
    start: n,
    count: s
  };
}
var Ph = {
  id: "decimation",
  defaults: {
    algorithm: "min-max",
    enabled: !1
  },
  beforeElementsUpdate: (i, t, e) => {
    if (!e.enabled) {
      os(i);
      return;
    }
    const n = i.width;
    i.data.datasets.forEach((s, o) => {
      const { _data: r, indexAxis: a } = s, l = i.getDatasetMeta(o), c = r || s.data;
      if (!Object.isExtensible(s) || ue([
        a,
        i.options.indexAxis
      ]) === "y" || !l.controller.supportsDecimation)
        return;
      const h = i.scales[l.xAxisID];
      if (h.type !== "linear" && h.type !== "time" || i.options.parsing)
        return;
      let { start: d, count: u } = Dh(l, c);
      const f = e.threshold || 4 * n;
      if (u <= f) {
        Bo(s);
        return;
      }
      E(r) && (s._data = c, delete s.data, Object.defineProperty(s, "data", {
        configurable: !0,
        enumerable: !0,
        get: function() {
          return this._decimated;
        },
        set: function(p) {
          this._data = p;
        }
      }));
      let g;
      switch (e.algorithm) {
        case "lttb":
          g = Ch(c, d, u, n, e);
          break;
        case "min-max":
          g = Ah(c, d, u, n);
          break;
        default:
          throw new Error(`Unsupported decimation algorithm '${e.algorithm}'`);
      }
      s._decimated = g;
    });
  },
  stop(i) {
    os(i);
  }
};
function Oh(i, t, e) {
  const n = i.segments, s = i.points, o = t.points, r = [];
  for (const a of n) {
    let { start: l, end: c } = a;
    c = ri(l, c, s);
    const h = Fi(e, s[l], s[c], a.loop);
    if (!t.segments) {
      r.push({
        source: a,
        target: h,
        start: s[l],
        end: s[c]
      });
      continue;
    }
    const d = bo(t, h);
    for (const u of d) {
      const f = Fi(e, o[u.start], o[u.end], u.loop), g = mo(a, s, f);
      for (const p of g)
        r.push({
          source: p,
          target: u,
          start: {
            [e]: rs(h, f, "start", Math.max)
          },
          end: {
            [e]: rs(h, f, "end", Math.min)
          }
        });
    }
  }
  return r;
}
function Fi(i, t, e, n) {
  if (n)
    return;
  let s = t[i], o = e[i];
  return i === "angle" && (s = ot(s), o = ot(o)), {
    property: i,
    start: s,
    end: o
  };
}
function Th(i, t) {
  const { x: e = null, y: n = null } = i || {}, s = t.points, o = [];
  return t.segments.forEach(({ start: r, end: a }) => {
    a = ri(r, a, s);
    const l = s[r], c = s[a];
    n !== null ? (o.push({
      x: l.x,
      y: n
    }), o.push({
      x: c.x,
      y: n
    })) : e !== null && (o.push({
      x: e,
      y: l.y
    }), o.push({
      x: e,
      y: c.y
    }));
  }), o;
}
function ri(i, t, e) {
  for (; t > i; t--) {
    const n = e[t];
    if (!isNaN(n.x) && !isNaN(n.y))
      break;
  }
  return t;
}
function rs(i, t, e, n) {
  return i && t ? n(i[e], t[e]) : i ? i[e] : t ? t[e] : 0;
}
function Vo(i, t) {
  let e = [], n = !1;
  return R(i) ? (n = !0, e = i) : e = Th(i, t), e.length ? new oi({
    points: e,
    options: {
      tension: 0
    },
    _loop: n,
    _fullLoop: n
  }) : null;
}
function as(i) {
  return i && i.fill !== !1;
}
function Lh(i, t, e) {
  let s = i[t].fill;
  const o = [
    t
  ];
  let r;
  if (!e)
    return s;
  for (; s !== !1 && o.indexOf(s) === -1; ) {
    if (!j(s))
      return s;
    if (r = i[s], !r)
      return !1;
    if (r.visible)
      return s;
    o.push(s), s = r.fill;
  }
  return !1;
}
function Eh(i, t, e) {
  const n = zh(i);
  if (O(n))
    return isNaN(n.value) ? !1 : n;
  let s = parseFloat(n);
  return j(s) && Math.floor(s) === s ? Rh(n[0], t, s, e) : [
    "origin",
    "start",
    "end",
    "stack",
    "shape"
  ].indexOf(n) >= 0 && n;
}
function Rh(i, t, e, n) {
  return (i === "-" || i === "+") && (e = t + e), e === t || e < 0 || e >= n ? !1 : e;
}
function Ih(i, t) {
  let e = null;
  return i === "start" ? e = t.bottom : i === "end" ? e = t.top : O(i) ? e = t.getPixelForValue(i.value) : t.getBasePixel && (e = t.getBasePixel()), e;
}
function Fh(i, t, e) {
  let n;
  return i === "start" ? n = e : i === "end" ? n = t.options.reverse ? t.min : t.max : O(i) ? n = i.value : n = t.getBaseValue(), n;
}
function zh(i) {
  const t = i.options, e = t.fill;
  let n = P(e && e.target, e);
  return n === void 0 && (n = !!t.backgroundColor), n === !1 || n === null ? !1 : n === !0 ? "origin" : n;
}
function Bh(i) {
  const { scale: t, index: e, line: n } = i, s = [], o = n.segments, r = n.points, a = Vh(t, e);
  a.push(Vo({
    x: null,
    y: t.bottom
  }, n));
  for (let l = 0; l < o.length; l++) {
    const c = o[l];
    for (let h = c.start; h <= c.end; h++)
      Nh(s, r[h], a);
  }
  return new oi({
    points: s,
    options: {}
  });
}
function Vh(i, t) {
  const e = [], n = i.getMatchingVisibleMetas("line");
  for (let s = 0; s < n.length; s++) {
    const o = n[s];
    if (o.index === t)
      break;
    o.hidden || e.unshift(o.dataset);
  }
  return e;
}
function Nh(i, t, e) {
  const n = [];
  for (let s = 0; s < e.length; s++) {
    const o = e[s], { first: r, last: a, point: l } = Wh(o, t, "x");
    if (!(!l || r && a)) {
      if (r)
        n.unshift(l);
      else if (i.push(l), !a)
        break;
    }
  }
  i.push(...n);
}
function Wh(i, t, e) {
  const n = i.interpolate(t, e);
  if (!n)
    return {};
  const s = n[e], o = i.segments, r = i.points;
  let a = !1, l = !1;
  for (let c = 0; c < o.length; c++) {
    const h = o[c], d = r[h.start][e], u = r[h.end][e];
    if (Et(s, d, u)) {
      a = s === d, l = s === u;
      break;
    }
  }
  return {
    first: a,
    last: l,
    point: n
  };
}
class No {
  constructor(t) {
    this.x = t.x, this.y = t.y, this.radius = t.radius;
  }
  pathSegment(t, e, n) {
    const { x: s, y: o, radius: r } = this;
    return e = e || {
      start: 0,
      end: N
    }, t.arc(s, o, r, e.end, e.start, !0), !n.bounds;
  }
  interpolate(t) {
    const { x: e, y: n, radius: s } = this, o = t.angle;
    return {
      x: e + Math.cos(o) * s,
      y: n + Math.sin(o) * s,
      angle: o
    };
  }
}
function Hh(i) {
  const { chart: t, fill: e, line: n } = i;
  if (j(e))
    return jh(t, e);
  if (e === "stack")
    return Bh(i);
  if (e === "shape")
    return !0;
  const s = $h(i);
  return s instanceof No ? s : Vo(s, n);
}
function jh(i, t) {
  const e = i.getDatasetMeta(t);
  return e && i.isDatasetVisible(t) ? e.dataset : null;
}
function $h(i) {
  const t = i.scale || {};
  return Ze(t) ? Yh(i) : Uh(i);
}
function Uh(i) {
  const { scale: t = {}, fill: e } = i, n = Ih(e, t);
  if (j(n)) {
    const s = t.isHorizontal();
    return {
      x: s ? n : null,
      y: s ? null : n
    };
  }
  return null;
}
function Yh(i) {
  const { scale: t, fill: e } = i, n = t.options, s = t.getLabels().length, o = n.reverse ? t.max : t.min, r = Fh(e, t, o), a = [];
  if (n.grid.circular) {
    const l = t.getPointPositionForValue(0, o);
    return new No({
      x: l.x,
      y: l.y,
      radius: t.getDistanceFromCenterForValue(r)
    });
  }
  for (let l = 0; l < s; ++l)
    a.push(t.getPointPositionForValue(l, r));
  return a;
}
function wi(i, t, e) {
  const n = Hh(t), { chart: s, index: o, line: r, scale: a, axis: l } = t, c = r.options, h = c.fill, d = c.backgroundColor, { above: u = d, below: f = d } = h || {}, g = s.getDatasetMeta(o), p = _o(s, g);
  n && r.points.length && (ti(i, Gh(e, g.iScale)), qh(i, {
    line: r,
    target: n,
    above: u,
    below: f,
    area: e,
    scale: a,
    axis: l,
    clip: p
  }), ei(i));
}
function Gh(i, t) {
  if (!t || Ze(t))
    return i;
  const e = t.getPixelForValue(t.min), n = t.getPixelForValue(t.max), s = Math.min(e, n), o = Math.max(e, n);
  return t.isHorizontal() ? {
    ...i,
    left: Math.max(i.left, s),
    right: Math.min(i.right, o)
  } : {
    ...i,
    top: Math.max(i.top, s),
    bottom: Math.min(i.bottom, o)
  };
}
function qh(i, t) {
  const { line: e, target: n, above: s, below: o, area: r, scale: a, clip: l } = t, c = e._loop ? "angle" : t.axis;
  i.save();
  let h = o;
  o !== s && (c === "x" ? (ls(i, n, r.top), Si(i, {
    line: e,
    target: n,
    color: s,
    scale: a,
    property: c,
    clip: l
  }), i.restore(), i.save(), ls(i, n, r.bottom)) : c === "y" && (cs(i, n, r.left), Si(i, {
    line: e,
    target: n,
    color: o,
    scale: a,
    property: c,
    clip: l
  }), i.restore(), i.save(), cs(i, n, r.right), h = s)), Si(i, {
    line: e,
    target: n,
    color: h,
    scale: a,
    property: c,
    clip: l
  }), i.restore();
}
function ls(i, t, e) {
  const { segments: n, points: s } = t;
  let o = !0, r = !1;
  i.beginPath();
  for (const a of n) {
    const { start: l, end: c } = a, h = s[l], d = s[ri(l, c, s)];
    o ? (i.moveTo(h.x, h.y), o = !1) : (i.lineTo(h.x, e), i.lineTo(h.x, h.y)), r = !!t.pathSegment(i, a, {
      move: r
    }), r ? i.closePath() : i.lineTo(d.x, e);
  }
  i.lineTo(t.first().x, e), i.closePath(), i.clip();
}
function cs(i, t, e) {
  const { segments: n, points: s } = t;
  let o = !0, r = !1;
  i.beginPath();
  for (const a of n) {
    const { start: l, end: c } = a, h = s[l], d = s[ri(l, c, s)];
    o ? (i.moveTo(h.x, h.y), o = !1) : (i.lineTo(e, h.y), i.lineTo(h.x, h.y)), r = !!t.pathSegment(i, a, {
      move: r
    }), r ? i.closePath() : i.lineTo(e, d.y);
  }
  i.lineTo(e, t.first().y), i.closePath(), i.clip();
}
function Si(i, t) {
  const { line: e, target: n, property: s, color: o, scale: r, clip: a } = t, l = Oh(e, n, s);
  for (const { source: c, target: h, start: d, end: u } of l) {
    const { style: { backgroundColor: f = o } = {} } = c, g = n !== !0;
    i.save(), i.fillStyle = f, Xh(i, r, a, g && Fi(s, d, u)), i.beginPath();
    const p = !!e.pathSegment(i, c);
    let m;
    if (g) {
      p ? i.closePath() : hs(i, n, u, s);
      const _ = !!n.pathSegment(i, h, {
        move: p,
        reverse: !0
      });
      m = p && _, m || hs(i, n, d, s);
    }
    i.closePath(), i.fill(m ? "evenodd" : "nonzero"), i.restore();
  }
}
function Xh(i, t, e, n) {
  const s = t.chart.chartArea, { property: o, start: r, end: a } = n || {};
  if (o === "x" || o === "y") {
    let l, c, h, d;
    o === "x" ? (l = r, c = s.top, h = a, d = s.bottom) : (l = s.left, c = r, h = s.right, d = a), i.beginPath(), e && (l = Math.max(l, e.left), h = Math.min(h, e.right), c = Math.max(c, e.top), d = Math.min(d, e.bottom)), i.rect(l, c, h - l, d - c), i.clip();
  }
}
function hs(i, t, e, n) {
  const s = t.interpolate(e, n);
  s && i.lineTo(s.x, s.y);
}
var Kh = {
  id: "filler",
  afterDatasetsUpdate(i, t, e) {
    const n = (i.data.datasets || []).length, s = [];
    let o, r, a, l;
    for (r = 0; r < n; ++r)
      o = i.getDatasetMeta(r), a = o.dataset, l = null, a && a.options && a instanceof oi && (l = {
        visible: i.isDatasetVisible(r),
        index: r,
        fill: Eh(a, r, n),
        chart: i,
        axis: o.controller.options.indexAxis,
        scale: o.vScale,
        line: a
      }), o.$filler = l, s.push(l);
    for (r = 0; r < n; ++r)
      l = s[r], !(!l || l.fill === !1) && (l.fill = Lh(s, r, e.propagate));
  },
  beforeDraw(i, t, e) {
    const n = e.drawTime === "beforeDraw", s = i.getSortedVisibleDatasetMetas(), o = i.chartArea;
    for (let r = s.length - 1; r >= 0; --r) {
      const a = s[r].$filler;
      a && (a.line.updateControlPoints(o, a.axis), n && a.fill && wi(i.ctx, a, o));
    }
  },
  beforeDatasetsDraw(i, t, e) {
    if (e.drawTime !== "beforeDatasetsDraw")
      return;
    const n = i.getSortedVisibleDatasetMetas();
    for (let s = n.length - 1; s >= 0; --s) {
      const o = n[s].$filler;
      as(o) && wi(i.ctx, o, i.chartArea);
    }
  },
  beforeDatasetDraw(i, t, e) {
    const n = t.meta.$filler;
    !as(n) || e.drawTime !== "beforeDatasetDraw" || wi(i.ctx, n, i.chartArea);
  },
  defaults: {
    propagate: !0,
    drawTime: "beforeDatasetDraw"
  }
};
const Qh = (i, t) => {
  let { boxHeight: e = t, boxWidth: n = t } = i;
  return i.usePointStyle && (e = Math.min(e, t), n = i.pointStyleWidth || Math.min(n, t)), {
    boxWidth: n,
    boxHeight: e,
    itemHeight: Math.max(t, e)
  };
}, Jh = (i, t) => i !== null && t !== null && i.datasetIndex === t.datasetIndex && i.index === t.index;
function Zh(i, t, e, n, s, o) {
  const a = ro(s, i + e + n / 2, o, !1) - (s === "center" ? t / 2 : s === "right" ? t : 0), l = Math.min(i, a);
  return {
    left: l,
    width: Math.max(i + e, a + t) - l
  };
}
function ds(i, t) {
  return i ? i.textAlign || (i.textAlign = t) : t;
}
function us({ layout: { font: i, boxWidth: t, boxHeight: e, itemHeight: n, usePointStyle: s }, rtlHelper: o, rtl: r }, a, l, c, h) {
  const d = i.size / 2, u = a.top, f = o.x(c), g = a._symbol, p = a._text;
  s ? (g.x = o.xPlus(f, t / 2), g.y = u + d) : (g.x = o.leftForLtr(f, t), g.y = u + Math.max((i.size - e) / 2, 0)), p.align = o.textAlign(l), p.x = o.x(ro(p.align, c + t + d, h, r)), p.y = u + n / 2;
}
function td({ layout: { font: i, boxWidth: t }, rtlHelper: e }, n, s, o, r) {
  const a = Zh(o, n._text.width, t, i.size, s, r);
  n.width = a.width, n.left = e.leftForLtr(e.x(a.left), n.width);
}
class fs extends It {
  _added;
  legendHitBoxes;
  _hoveredItem;
  doughnutMode;
  chart;
  ctx;
  legendItems;
  columnSizes;
  lineWidths;
  maxHeight;
  maxWidth;
  top;
  bottom;
  left;
  right;
  height;
  width;
  _margins;
  position;
  weight;
  fullSize;
  _labelLayout;
  constructor(t) {
    super(), this._added = !1, this.legendHitBoxes = [], this._hoveredItem = null, this.doughnutMode = !1, this.chart = t.chart, this.options = t.options, this.ctx = t.ctx, this.legendItems = void 0, this.columnSizes = void 0, this.lineWidths = void 0, this.maxHeight = void 0, this.maxWidth = void 0, this.top = void 0, this.bottom = void 0, this.left = void 0, this.right = void 0, this.height = void 0, this.width = void 0, this._margins = void 0, this.position = void 0, this.weight = void 0, this.fullSize = void 0, this._labelLayout = void 0;
  }
  update(t, e, n) {
    this.maxWidth = t, this.maxHeight = e, this._margins = n, this.setDimensions(), this.buildLabels(), this.fit();
  }
  setDimensions() {
    this.isHorizontal() ? (this.width = this.maxWidth, this.left = this._margins.left, this.right = this.width) : (this.height = this.maxHeight, this.top = this._margins.top, this.bottom = this.height);
  }
  buildLabels() {
    const t = this.options.labels;
    let e = $(t.generateLabels, [
      this.chart
    ], this) || [];
    t.filter && (e = e.filter((n) => t.filter(n, this.chart.data))), t.sort && (e = e.sort((n, s) => t.sort(n, s, this.chart.data))), this.options.reverse && e.reverse(), this.legendItems = e;
  }
  fit() {
    const { options: t, ctx: e } = this;
    if (!t.display) {
      this.width = this.height = 0;
      return;
    }
    const n = t.labels, s = Q(n.font), o = this._computeTitleHeight(), r = this._labelLayout = {
      font: s,
      ...Qh(n, s.size),
      usePointStyle: n.usePointStyle,
      pointStyleWidth: n.pointStyleWidth
    };
    if (e.font = s.string, this.isHorizontal()) {
      const a = Math.min(this.maxWidth, t.maxWidth || 1 / 0);
      this.width = a, this.height = Math.min(this._fitRows(o, r, a) + 10, t.maxHeight || this.maxHeight);
    } else {
      const a = Math.min(this.maxHeight, t.maxHeight || 1 / 0);
      this.height = a;
      const l = Math.max(this._fitCols(o, r, a), this._computeTitleWidth()) + 10;
      this.width = Math.min(l, t.maxWidth || this.maxWidth);
    }
  }
  _fitRows(t, e, n) {
    const { ctx: s, legendItems: o, options: { labels: { padding: r } } } = this, { font: a, boxWidth: l, itemHeight: c } = e, h = a.size, d = this.legendHitBoxes = [], u = this.lineWidths = [
      0
    ];
    s.textAlign = "left", s.textBaseline = "middle";
    let f = 0, g = 0, p = 0;
    for (let m = 0; m < o.length; m++) {
      const _ = o[m], b = R(_.text), v = b ? gs(_, s) : s.measureText(_.text).width, x = l + h / 2 + v, y = b ? ps(c, _, a.lineHeight) : c;
      m > 0 && u[u.length - 1] + x + 2 * r > n && (u.push(0), g += p + r, p = 0, f++), p = Math.max(p, y), d[m] = {
        left: 0,
        top: g,
        row: f,
        width: x,
        height: y,
        _text: {
          width: v,
          x: 0,
          y: 0,
          align: "left"
        },
        _symbol: {
          x: 0,
          y: 0
        }
      }, u[u.length - 1] += x + r;
    }
    return t + (o.length ? g + p + r : 0);
  }
  _fitCols(t, e, n) {
    const { font: s, boxWidth: o, itemHeight: r } = e, { ctx: a, options: { labels: { padding: l } } } = this, c = this.legendHitBoxes = [], h = this.columnSizes = [], d = n - t;
    let u = l, f = 0, g = 0, p = 0, m = 0;
    return this.legendItems.forEach((_, b) => {
      const v = gs(_, a), x = o + s.size / 2 + v, y = ps(r, _, s.lineHeight);
      b > 0 && g + y + 2 * l > d && (u += f + l, h.push({
        width: f,
        height: g
      }), p += f + l, m++, f = g = 0), c[b] = {
        left: p,
        top: g,
        col: m,
        width: x,
        height: y,
        _text: {
          width: v,
          x: 0,
          y: 0,
          align: "left"
        },
        _symbol: {
          x: 0,
          y: 0
        }
      }, f = Math.max(f, x), g += y + l;
    }), u += f, h.push({
      width: f,
      height: g
    }), u;
  }
  adjustHitBoxes() {
    if (!this.options.display)
      return;
    const t = this._computeTitleHeight(), { legendHitBoxes: e, legendItems: n, options: { align: s, rtl: o, labels: { padding: r, textAlign: a } } } = this, l = ee(o, this.left, this.width), c = {
      layout: this._labelLayout,
      rtlHelper: l,
      rtl: o
    };
    if (this.isHorizontal()) {
      let h = 0, d = ft(s, this.left + r, this.right - this.lineWidths[h]);
      for (let u = 0; u < e.length; u++) {
        const f = e[u];
        h !== f.row && (h = f.row, d = ft(s, this.left + r, this.right - this.lineWidths[h])), f.top += this.top + t + r, us(c, f, ds(n[u], a), d, d + f.width), f.left = l.leftForLtr(l.x(d), f.width), d += f.width + r;
      }
    } else {
      let h = 0, d = ft(s, this.top + t + r, this.bottom - this.columnSizes[h].height);
      for (let u = 0; u < e.length; u++) {
        const f = e[u];
        f.col !== h && (h = f.col, d = ft(s, this.top + t + r, this.bottom - this.columnSizes[h].height)), f.top = d;
        const g = f.left + this.left + r, p = this._columnRight(g, h), m = ds(n[u], a);
        us(c, f, m, g, p), td(c, f, m, g, p), d += f.height + r;
      }
    }
  }
  _columnRight(t, e) {
    const { columnSizes: n } = this;
    return e < n.length - 1 ? t + n[e].width : this.right;
  }
  isHorizontal() {
    return this.options.position === "top" || this.options.position === "bottom";
  }
  draw() {
    if (this.options.display) {
      const t = this.ctx;
      ti(t, this), this._draw(), ei(t);
    }
  }
  _draw() {
    const { options: t, ctx: e, legendHitBoxes: n } = this, { font: s, boxWidth: o, boxHeight: r, usePointStyle: a, pointStyleWidth: l } = this._labelLayout, c = U.color, h = ee(t.rtl, this.left, this.width);
    this.drawTitle(), e.textAlign = h.textAlign("left"), e.textBaseline = "middle", e.lineWidth = 0.5, e.font = s.string;
    const d = function(u, f, g) {
      if (isNaN(o) || o <= 0 || isNaN(r) || r < 0)
        return;
      e.save();
      const p = P(g.lineWidth, 1);
      if (e.fillStyle = P(g.fillStyle, c), e.lineCap = P(g.lineCap, "butt"), e.lineDashOffset = P(g.lineDashOffset, 0), e.lineJoin = P(g.lineJoin, "miter"), e.lineWidth = p, e.strokeStyle = P(g.strokeStyle, c), e.setLineDash(P(g.lineDash, [])), a) {
        const m = {
          radius: r * Math.SQRT2 / 2,
          pointStyle: g.pointStyle,
          rotation: g.rotation,
          borderWidth: p
        };
        qs(e, m, u, f, l && o);
      } else {
        const m = qt(g.borderRadius);
        e.beginPath(), Object.values(m).some((_) => _ !== 0) ? ve(e, {
          x: u,
          y: f,
          w: o,
          h: r,
          radius: m
        }) : e.rect(u, f, o, r), e.fill(), p !== 0 && e.stroke();
      }
      e.restore();
    };
    fo(this.ctx, t.textDirection), this.legendItems.forEach((u, f) => {
      const g = n[f];
      if (!g)
        return;
      const { _symbol: p, _text: m } = g;
      e.strokeStyle = u.fontColor, e.fillStyle = u.fontColor, d(p.x, p.y, u), Xt(e, u.text, m.x, m.y, s, {
        strikethrough: u.hidden,
        textAlign: m.align
      });
    }), go(this.ctx);
  }
  drawTitle() {
    const t = this.options, e = t.title, n = Q(e.font), s = et(e.padding);
    if (!e.display)
      return;
    const o = ee(t.rtl, this.left, this.width), r = this.ctx, a = e.position, l = n.size / 2, c = s.top + l;
    let h, d = this.left, u = this.width;
    if (this.isHorizontal())
      u = Math.max(...this.lineWidths), h = this.top + c, d = ft(t.align, d, this.right - u);
    else {
      const g = this.columnSizes.reduce((p, m) => Math.max(p, m.height), 0);
      h = c + ft(t.align, this.top, this.bottom - g - t.labels.padding - this._computeTitleHeight());
    }
    const f = ft(a, d + s.left, d + u - s.right);
    r.textAlign = o.textAlign(Ki(a)), r.textBaseline = "middle", r.strokeStyle = e.color, r.fillStyle = e.color, r.font = n.string, Xt(r, e.text, f, h, n);
  }
  _computeTitleHeight() {
    const t = this.options.title, e = Q(t.font), n = et(t.padding);
    return t.display ? e.lineHeight + n.height : 0;
  }
  _computeTitleWidth() {
    const { ctx: t, options: { title: e } } = this;
    if (!e.display)
      return 0;
    t.save(), t.font = Q(e.font).string;
    const n = R(e.text) ? e.text : [
      e.text
    ];
    let s = 0;
    for (const o of n)
      s = Math.max(s, t.measureText(o).width);
    return t.restore(), s + et(e.padding).width;
  }
  _getLegendItemAt(t, e) {
    let n, s, o;
    if (Et(t, this.left, this.right) && Et(e, this.top, this.bottom)) {
      for (o = this.legendHitBoxes, n = 0; n < o.length; ++n)
        if (s = o[n], Et(t, s.left, s.left + s.width) && Et(e, s.top, s.top + s.height))
          return this.legendItems[n];
    }
    return null;
  }
  handleEvent(t) {
    const e = this.options;
    if (!ed(t, e, this.chart))
      return;
    const n = t.type === "mouseout" ? null : this._getLegendItemAt(t.x, t.y);
    if (t.type === "mousemove" || t.type === "mouseout") {
      const s = this._hoveredItem, o = Jh(s, n);
      s && !o && $(e.onLeave, [
        t,
        s,
        this
      ], this), this._hoveredItem = n, n && !o && $(e.onHover, [
        t,
        n,
        this
      ], this);
    } else n && $(e.onClick, [
      t,
      n,
      this
    ], this);
  }
}
function gs(i, t) {
  const e = i.text;
  if (!R(e))
    return t.measureText(e).width;
  let n = 0;
  for (const s of e)
    n = Math.max(n, t.measureText(s).width);
  return n;
}
function ps(i, t, e) {
  const n = t.text;
  return R(n) ? Math.max(i, e * n.length) : i;
}
function ed(i, t, e) {
  const n = i.type;
  if ((n === "mousemove" || n === "mouseout") && (t.onHover || t.onLeave))
    return !0;
  const s = t.events || e.options.events;
  return !!t.onClick && n !== "contextmenu" && $s(i, s);
}
var id = {
  id: "legend",
  _element: fs,
  start(i, t, e) {
    const n = i.legend = new fs({
      ctx: i.ctx,
      options: e,
      chart: i
    });
    rt.configure(i, n, e), rt.addBox(i, n);
  },
  stop(i) {
    rt.removeBox(i, i.legend), delete i.legend;
  },
  beforeUpdate(i, t, e) {
    const n = i.legend;
    rt.configure(i, n, e), n.options = e;
  },
  afterUpdate(i) {
    const t = i.legend;
    t.buildLabels(), t.adjustHitBoxes();
  },
  afterEvent(i, t) {
    t.replay || i.legend.handleEvent(t.event);
  },
  defaults: {
    display: !0,
    position: "top",
    align: "center",
    fullSize: !0,
    reverse: !1,
    weight: 1e3,
    onClick(i, t, e) {
      const n = t.datasetIndex, s = e.chart;
      s.isDatasetVisible(n) ? (s.hide(n), t.hidden = !0) : (s.show(n), t.hidden = !1);
    },
    onHover: null,
    onLeave: null,
    labels: {
      color: (i) => i.chart.options.color,
      boxWidth: 40,
      padding: 10,
      generateLabels(i) {
        const t = i.data.datasets, { labels: { usePointStyle: e, pointStyle: n, textAlign: s, color: o, useBorderRadius: r, borderRadius: a } } = i.legend.options;
        return i._getSortedDatasetMetas().map((l) => {
          const c = l.controller.getStyle(e ? 0 : void 0), h = et(c.borderWidth), d = n || c.pointStyle, u = e && d === "line" ? l.controller.getStyle(void 0) : c;
          return {
            text: t[l.index].label,
            fillStyle: c.backgroundColor,
            fontColor: o,
            hidden: !l.visible,
            lineCap: c.borderCapStyle,
            lineDash: u.borderDash,
            lineDashOffset: u.borderDashOffset,
            lineJoin: c.borderJoinStyle,
            lineWidth: (h.width + h.height) / 4,
            strokeStyle: c.borderColor,
            pointStyle: d,
            rotation: c.rotation,
            textAlign: s || c.textAlign,
            borderRadius: r && (a || c.borderRadius),
            datasetIndex: l.index
          };
        }, this);
      }
    },
    title: {
      color: (i) => i.chart.options.color,
      display: !1,
      position: "center",
      text: ""
    }
  },
  descriptors: {
    _scriptable: (i) => !i.startsWith("on"),
    labels: {
      _scriptable: (i) => ![
        "generateLabels",
        "filter",
        "sort"
      ].includes(i)
    }
  }
};
class nn extends It {
  constructor(t) {
    super(), this.chart = t.chart, this.options = t.options, this.ctx = t.ctx, this._padding = void 0, this.top = void 0, this.bottom = void 0, this.left = void 0, this.right = void 0, this.width = void 0, this.height = void 0, this.position = void 0, this.weight = void 0, this.fullSize = void 0;
  }
  update(t, e) {
    const n = this.options;
    if (this.left = 0, this.top = 0, !n.display) {
      this.width = this.height = this.right = this.bottom = 0;
      return;
    }
    this.width = this.right = t, this.height = this.bottom = e;
    const s = R(n.text) ? n.text.length : 1;
    this._padding = et(n.padding);
    const o = s * Q(n.font).lineHeight + this._padding.height;
    this.isHorizontal() ? this.height = o : this.width = o;
  }
  isHorizontal() {
    const t = this.options.position;
    return t === "top" || t === "bottom";
  }
  _drawArgs(t) {
    const { top: e, left: n, bottom: s, right: o, options: r } = this, a = r.align;
    let l = 0, c, h, d;
    return this.isHorizontal() ? (h = ft(a, n, o), d = e + t, c = o - n) : (r.position === "left" ? (h = n + t, d = ft(a, s, e), l = I * -0.5) : (h = o - t, d = ft(a, e, s), l = I * 0.5), c = s - e), {
      titleX: h,
      titleY: d,
      maxWidth: c,
      rotation: l
    };
  }
  draw() {
    const t = this.ctx, e = this.options;
    if (!e.display)
      return;
    const n = Q(e.font), o = n.lineHeight / 2 + this._padding.top, { titleX: r, titleY: a, maxWidth: l, rotation: c } = this._drawArgs(o);
    Xt(t, e.text, 0, 0, n, {
      color: e.color,
      maxWidth: l,
      rotation: c,
      textAlign: Ki(e.align),
      textBaseline: "middle",
      translation: [
        r,
        a
      ]
    });
  }
}
function nd(i, t) {
  const e = new nn({
    ctx: i.ctx,
    options: t,
    chart: i
  });
  rt.configure(i, e, t), rt.addBox(i, e), i.titleBlock = e;
}
var sd = {
  id: "title",
  _element: nn,
  start(i, t, e) {
    nd(i, e);
  },
  stop(i) {
    const t = i.titleBlock;
    rt.removeBox(i, t), delete i.titleBlock;
  },
  beforeUpdate(i, t, e) {
    const n = i.titleBlock;
    rt.configure(i, n, e), n.options = e;
  },
  defaults: {
    align: "center",
    display: !1,
    font: {
      weight: "bold"
    },
    fullSize: !0,
    padding: 10,
    position: "top",
    text: "",
    weight: 2e3
  },
  defaultRoutes: {
    color: "color"
  },
  descriptors: {
    _scriptable: !0,
    _indexable: !1
  }
};
const Ie = /* @__PURE__ */ new WeakMap();
var od = {
  id: "subtitle",
  start(i, t, e) {
    const n = new nn({
      ctx: i.ctx,
      options: e,
      chart: i
    });
    rt.configure(i, n, e), rt.addBox(i, n), Ie.set(i, n);
  },
  stop(i) {
    rt.removeBox(i, Ie.get(i)), Ie.delete(i);
  },
  beforeUpdate(i, t, e) {
    const n = Ie.get(i);
    rt.configure(i, n, e), n.options = e;
  },
  defaults: {
    align: "center",
    display: !1,
    font: {
      weight: "normal"
    },
    fullSize: !0,
    padding: 0,
    position: "top",
    text: "",
    weight: 1500
  },
  defaultRoutes: {
    color: "color"
  },
  descriptors: {
    _scriptable: !0,
    _indexable: !1
  }
};
function ms(i) {
  return i && i.chart ? i.chart.chartArea : void 0;
}
function rd(i, t) {
  return t && i._getAreaCenter && i._getAreaCenter(t) || i.getCenterPoint();
}
function bs(i, t) {
  const e = i.tooltipPosition(), n = t && i._getAreaCenter && i._getAreaCenter(t);
  if (!n)
    return e;
  const s = i.getCenterPoint(), o = {
    x: 2 * s.x - e.x,
    y: 2 * s.y - e.y
  };
  return xt(e, t) && xt(o, t) ? e : n;
}
const Zt = {
  average(i) {
    if (!i.length)
      return !1;
    const t = ms(this);
    let e, n, s = /* @__PURE__ */ new Set(), o = 0, r = 0;
    for (e = 0, n = i.length; e < n; ++e) {
      const l = i[e].element;
      if (l && l.hasValue()) {
        const c = bs(l, t);
        s.add(c.x), o += c.y, ++r;
      }
    }
    return r === 0 || s.size === 0 ? !1 : {
      x: [
        ...s
      ].reduce((l, c) => l + c) / s.size,
      y: o / r
    };
  },
  nearest(i, t) {
    if (!i.length)
      return !1;
    const e = ms(this);
    let n = t.x, s = t.y, o = Number.POSITIVE_INFINITY, r, a, l;
    for (r = 0, a = i.length; r < a; ++r) {
      const c = i[r].element;
      if (c && c.hasValue()) {
        const h = rd(c, e), d = Di(t, h);
        d < o && (o = d, l = c);
      }
    }
    if (l) {
      const c = bs(l, e);
      n = c.x, s = c.y;
    }
    return {
      x: n,
      y: s
    };
  }
};
function yt(i, t) {
  return t && (R(t) ? Array.prototype.push.apply(i, t) : i.push(t)), i;
}
function Pt(i) {
  return (typeof i == "string" || i instanceof String) && i.indexOf(`
`) > -1 ? i.split(`
`) : i;
}
function ad(i, t) {
  const { element: e, datasetIndex: n, index: s } = t, o = i.getDatasetMeta(n).controller, { label: r, value: a } = o.getLabelAndValue(s);
  return {
    chart: i,
    label: r,
    parsed: o.getParsed(s),
    raw: i.data.datasets[n].data[s],
    formattedValue: a,
    dataset: o.getDataset(),
    dataIndex: s,
    datasetIndex: n,
    element: e
  };
}
function _s(i, t) {
  const e = i.chart.ctx, { body: n, footer: s, title: o } = i, { boxWidth: r, boxHeight: a } = t, l = Q(t.bodyFont), c = Q(t.titleFont), h = Q(t.footerFont), d = o.length, u = s.length, f = n.length, g = et(t.padding);
  let p = g.height, m = 0, _ = n.reduce((x, y) => x + y.before.length + y.lines.length + y.after.length, 0);
  if (_ += i.beforeBody.length + i.afterBody.length, d && (p += d * c.lineHeight + (d - 1) * t.titleSpacing + t.titleMarginBottom), _) {
    const x = t.displayColors ? Math.max(a, l.lineHeight) : l.lineHeight;
    p += f * x + (_ - f) * l.lineHeight + (_ - 1) * t.bodySpacing;
  }
  u && (p += t.footerMarginTop + u * h.lineHeight + (u - 1) * t.footerSpacing);
  let b = 0;
  const v = function(x) {
    m = Math.max(m, e.measureText(x).width + b);
  };
  return e.save(), e.font = c.string, H(i.title, v), e.font = l.string, H(i.beforeBody.concat(i.afterBody), v), b = t.displayColors ? r + 2 + t.boxPadding : 0, H(n, (x) => {
    H(x.before, v), H(x.lines, v), H(x.after, v);
  }), b = 0, e.font = h.string, H(i.footer, v), e.restore(), m += g.width, {
    width: m,
    height: p
  };
}
function ld(i, t) {
  const { y: e, height: n } = t;
  return e < n / 2 ? "top" : e > i.height - n / 2 ? "bottom" : "center";
}
function cd(i, t, e, n) {
  const { x: s, width: o } = n, r = e.caretSize + e.caretPadding;
  if (i === "left" && s + o + r > t.width || i === "right" && s - o - r < 0)
    return !0;
}
function hd(i, t, e, n) {
  const { x: s, width: o } = e, { width: r, chartArea: { left: a, right: l } } = i;
  let c = "center";
  return n === "center" ? c = s <= (a + l) / 2 ? "left" : "right" : s <= o / 2 ? c = "left" : s >= r - o / 2 && (c = "right"), cd(c, i, t, e) && (c = "center"), c;
}
function xs(i, t, e) {
  const n = e.yAlign || t.yAlign || ld(i, e);
  return {
    xAlign: e.xAlign || t.xAlign || hd(i, t, e, n),
    yAlign: n
  };
}
function dd(i, t) {
  let { x: e, width: n } = i;
  return t === "right" ? e -= n : t === "center" && (e -= n / 2), e;
}
function ud(i, t, e) {
  let { y: n, height: s } = i;
  return t === "top" ? n += e : t === "bottom" ? n -= s + e : n -= s / 2, n;
}
function ys(i, t, e, n) {
  const { caretSize: s, caretPadding: o, cornerRadius: r } = i, { xAlign: a, yAlign: l } = e, c = s + o, { topLeft: h, topRight: d, bottomLeft: u, bottomRight: f } = qt(r);
  let g = dd(t, a);
  const p = ud(t, l, c);
  return l === "center" ? a === "left" ? g += c : a === "right" && (g -= c) : a === "left" ? g -= Math.max(h, u) + s : a === "right" && (g += Math.max(d, f) + s), {
    x: Z(g, 0, n.width - t.width),
    y: Z(p, 0, n.height - t.height)
  };
}
function Fe(i, t, e) {
  const n = et(e.padding);
  return t === "center" ? i.x + i.width / 2 : t === "right" ? i.x + i.width - n.right : i.x + n.left;
}
function vs(i) {
  return yt([], Pt(i));
}
function fd(i, t, e) {
  return Vt(i, {
    tooltip: t,
    tooltipItems: e,
    type: "tooltip"
  });
}
function Ms(i, t) {
  const e = t && t.dataset && t.dataset.tooltip && t.dataset.tooltip.callbacks;
  return e ? i.override(e) : i;
}
const Wo = {
  beforeTitle: At,
  title(i) {
    if (i.length > 0) {
      const t = i[0], e = t.chart.data.labels, n = e ? e.length : 0;
      if (this && this.options && this.options.mode === "dataset")
        return t.dataset.label || "";
      if (t.label)
        return t.label;
      if (n > 0 && t.dataIndex < n)
        return e[t.dataIndex];
    }
    return "";
  },
  afterTitle: At,
  beforeBody: At,
  beforeLabel: At,
  label(i) {
    if (this && this.options && this.options.mode === "dataset")
      return i.label + ": " + i.formattedValue || i.formattedValue;
    let t = i.dataset.label || "";
    t && (t += ": ");
    const e = i.formattedValue;
    return E(e) || (t += e), t;
  },
  labelColor(i) {
    const e = i.chart.getDatasetMeta(i.datasetIndex).controller.getStyle(i.dataIndex);
    return {
      borderColor: e.borderColor,
      backgroundColor: e.backgroundColor,
      borderWidth: e.borderWidth,
      borderDash: e.borderDash,
      borderDashOffset: e.borderDashOffset,
      borderRadius: 0
    };
  },
  labelTextColor() {
    return this.options.bodyColor;
  },
  labelPointStyle(i) {
    const e = i.chart.getDatasetMeta(i.datasetIndex).controller.getStyle(i.dataIndex);
    return {
      pointStyle: e.pointStyle,
      rotation: e.rotation
    };
  },
  afterLabel: At,
  afterBody: At,
  beforeFooter: At,
  footer: At,
  afterFooter: At
};
function ct(i, t, e, n) {
  const s = i[t].call(e, n);
  return typeof s > "u" ? Wo[t].call(e, n) : s;
}
class ws extends It {
  static positioners = Zt;
  constructor(t) {
    super(), this.opacity = 0, this._active = [], this._activeSetByCode = !1, this._eventPosition = void 0, this._size = void 0, this._cachedAnimations = void 0, this._tooltipItems = [], this.$animations = void 0, this.$context = void 0, this.chart = t.chart, this.options = t.options, this.dataPoints = void 0, this.title = void 0, this.beforeBody = void 0, this.body = void 0, this.afterBody = void 0, this.footer = void 0, this.xAlign = void 0, this.yAlign = void 0, this.x = void 0, this.y = void 0, this.height = void 0, this.width = void 0, this.caretX = void 0, this.caretY = void 0, this.labelColors = void 0, this.labelPointStyles = void 0, this.labelTextColors = void 0;
  }
  initialize(t) {
    this.options = t, this._cachedAnimations = void 0, this.$context = void 0;
  }
  _resolveAnimations() {
    const t = this._cachedAnimations;
    if (t)
      return t;
    const e = this.chart, n = this.options.setContext(this.getContext()), s = n.enabled && e.options.animation && n.animations, o = new xo(this.chart, s);
    return s._cacheable && (this._cachedAnimations = Object.freeze(o)), o;
  }
  getContext() {
    return this.$context || (this.$context = fd(this.chart.getContext(), this, this._tooltipItems));
  }
  getTitle(t, e) {
    const { callbacks: n } = e, s = ct(n, "beforeTitle", this, t), o = ct(n, "title", this, t), r = ct(n, "afterTitle", this, t);
    let a = [];
    return a = yt(a, Pt(s)), a = yt(a, Pt(o)), a = yt(a, Pt(r)), a;
  }
  getBeforeBody(t, e) {
    return vs(ct(e.callbacks, "beforeBody", this, t));
  }
  getBody(t, e) {
    const { callbacks: n } = e, s = [];
    return H(t, (o) => {
      const r = {
        before: [],
        lines: [],
        after: []
      }, a = Ms(n, o);
      yt(r.before, Pt(ct(a, "beforeLabel", this, o))), yt(r.lines, ct(a, "label", this, o)), yt(r.after, Pt(ct(a, "afterLabel", this, o))), s.push(r);
    }), s;
  }
  getAfterBody(t, e) {
    return vs(ct(e.callbacks, "afterBody", this, t));
  }
  getFooter(t, e) {
    const { callbacks: n } = e, s = ct(n, "beforeFooter", this, t), o = ct(n, "footer", this, t), r = ct(n, "afterFooter", this, t);
    let a = [];
    return a = yt(a, Pt(s)), a = yt(a, Pt(o)), a = yt(a, Pt(r)), a;
  }
  _createItems(t) {
    const e = this._active, n = this.chart.data, s = [], o = [], r = [];
    let a = [], l, c;
    for (l = 0, c = e.length; l < c; ++l)
      a.push(ad(this.chart, e[l]));
    return t.filter && (a = a.filter((h, d, u) => t.filter(h, d, u, n))), t.itemSort && (a = a.sort((h, d) => t.itemSort(h, d, n))), H(a, (h) => {
      const d = Ms(t.callbacks, h);
      s.push(ct(d, "labelColor", this, h)), o.push(ct(d, "labelPointStyle", this, h)), r.push(ct(d, "labelTextColor", this, h));
    }), this.labelColors = s, this.labelPointStyles = o, this.labelTextColors = r, this.dataPoints = a, a;
  }
  update(t, e) {
    const n = this.options.setContext(this.getContext()), s = this._active;
    let o, r = [];
    if (s.length && (r = this._createItems(n)), r.length) {
      const a = Zt[n.position].call(this, s, this._eventPosition);
      this.title = this.getTitle(r, n), this.beforeBody = this.getBeforeBody(r, n), this.body = this.getBody(r, n), this.afterBody = this.getAfterBody(r, n), this.footer = this.getFooter(r, n);
      const l = this._size = _s(this, n), c = Object.assign({}, a, l), h = xs(this.chart, n, c), d = ys(n, c, h, this.chart);
      this.xAlign = h.xAlign, this.yAlign = h.yAlign, o = {
        opacity: 1,
        x: d.x,
        y: d.y,
        width: l.width,
        height: l.height,
        caretX: a.x,
        caretY: a.y
      };
    } else {
      if (s.length) {
        this.title = [], this.beforeBody = [], this.body = [], this.afterBody = [], this.footer = [];
        const a = Zt[n.position].call(this, s, this._eventPosition);
        a !== !1 && (this.caretX = a.x, this.caretY = a.y);
      }
      this.opacity !== 0 && (o = {
        opacity: 0
      });
    }
    this._tooltipItems = r, this.$context = void 0, o && this._resolveAnimations().update(this, o), t && n.external && n.external.call(this, {
      chart: this.chart,
      tooltip: this,
      replay: e
    });
  }
  drawCaret(t, e, n, s) {
    const o = this.getCaretPosition(t, n, s);
    e.lineTo(o.x1, o.y1), e.lineTo(o.x2, o.y2), e.lineTo(o.x3, o.y3);
  }
  getCaretPosition(t, e, n) {
    const { xAlign: s, yAlign: o } = this, { caretSize: r, cornerRadius: a } = n, { topLeft: l, topRight: c, bottomLeft: h, bottomRight: d } = qt(a), { x: u, y: f } = t, { width: g, height: p } = e;
    let m, _, b, v, x, y;
    return o === "center" ? (x = f + p / 2, s === "left" ? (m = u, _ = m - r, v = x + r, y = x - r) : (m = u + g, _ = m + r, v = x - r, y = x + r), b = m) : (s === "left" ? _ = u + Math.max(l, h) + r : s === "right" ? _ = u + g - Math.max(c, d) - r : _ = this.caretX, o === "top" ? (v = f, x = v - r, m = _ - r, b = _ + r) : (v = f + p, x = v + r, m = _ + r, b = _ - r), y = v), {
      x1: m,
      x2: _,
      x3: b,
      y1: v,
      y2: x,
      y3: y
    };
  }
  drawTitle(t, e, n) {
    const s = this.title, o = s.length;
    let r, a, l;
    if (o) {
      const c = ee(n.rtl, this.x, this.width);
      for (t.x = Fe(this, n.titleAlign, n), e.textAlign = c.textAlign(n.titleAlign), e.textBaseline = "middle", r = Q(n.titleFont), a = n.titleSpacing, e.fillStyle = n.titleColor, e.font = r.string, l = 0; l < o; ++l)
        e.fillText(s[l], c.x(t.x), t.y + r.lineHeight / 2), t.y += r.lineHeight + a, l + 1 === o && (t.y += n.titleMarginBottom - a);
    }
  }
  _drawColorBox(t, e, n, s, o) {
    const r = this.labelColors[n], a = this.labelPointStyles[n], { boxHeight: l, boxWidth: c } = o, h = Q(o.bodyFont), d = Fe(this, "left", o), u = s.x(d), f = l < h.lineHeight ? (h.lineHeight - l) / 2 : 0, g = e.y + f;
    if (o.usePointStyle) {
      const p = {
        radius: Math.min(c, l) / 2,
        pointStyle: a.pointStyle,
        rotation: a.rotation,
        borderWidth: 1
      }, m = s.leftForLtr(u, c) + c / 2, _ = g + l / 2;
      t.strokeStyle = o.multiKeyBackground, t.fillStyle = o.multiKeyBackground, Pi(t, p, m, _), t.strokeStyle = r.borderColor, t.fillStyle = r.backgroundColor, Pi(t, p, m, _);
    } else {
      t.lineWidth = O(r.borderWidth) ? Math.max(...Object.values(r.borderWidth)) : r.borderWidth || 1, t.strokeStyle = r.borderColor, t.setLineDash(r.borderDash || []), t.lineDashOffset = r.borderDashOffset || 0;
      const p = s.leftForLtr(u, c), m = s.leftForLtr(s.xPlus(u, 1), c - 2), _ = qt(r.borderRadius);
      Object.values(_).some((b) => b !== 0) ? (t.beginPath(), t.fillStyle = o.multiKeyBackground, ve(t, {
        x: p,
        y: g,
        w: c,
        h: l,
        radius: _
      }), t.fill(), t.stroke(), t.fillStyle = r.backgroundColor, t.beginPath(), ve(t, {
        x: m,
        y: g + 1,
        w: c - 2,
        h: l - 2,
        radius: _
      }), t.fill()) : (t.fillStyle = o.multiKeyBackground, t.fillRect(p, g, c, l), t.strokeRect(p, g, c, l), t.fillStyle = r.backgroundColor, t.fillRect(m, g + 1, c - 2, l - 2));
    }
    t.fillStyle = this.labelTextColors[n];
  }
  drawBody(t, e, n) {
    const { body: s } = this, { bodySpacing: o, bodyAlign: r, displayColors: a, boxHeight: l, boxWidth: c, boxPadding: h } = n, d = Q(n.bodyFont);
    let u = d.lineHeight, f = 0;
    const g = ee(n.rtl, this.x, this.width), p = function(S) {
      e.fillText(S, g.x(t.x + f), t.y + u / 2), t.y += u + o;
    }, m = g.textAlign(r);
    let _, b, v, x, y, M, w;
    for (e.textAlign = r, e.textBaseline = "middle", e.font = d.string, t.x = Fe(this, m, n), e.fillStyle = n.bodyColor, H(this.beforeBody, p), f = a && m !== "right" ? r === "center" ? c / 2 + h : c + 2 + h : 0, x = 0, M = s.length; x < M; ++x) {
      for (_ = s[x], b = this.labelTextColors[x], e.fillStyle = b, H(_.before, p), v = _.lines, a && v.length && (this._drawColorBox(e, t, x, g, n), u = Math.max(d.lineHeight, l)), y = 0, w = v.length; y < w; ++y)
        p(v[y]), u = d.lineHeight;
      H(_.after, p);
    }
    f = 0, u = d.lineHeight, H(this.afterBody, p), t.y -= o;
  }
  drawFooter(t, e, n) {
    const s = this.footer, o = s.length;
    let r, a;
    if (o) {
      const l = ee(n.rtl, this.x, this.width);
      for (t.x = Fe(this, n.footerAlign, n), t.y += n.footerMarginTop, e.textAlign = l.textAlign(n.footerAlign), e.textBaseline = "middle", r = Q(n.footerFont), e.fillStyle = n.footerColor, e.font = r.string, a = 0; a < o; ++a)
        e.fillText(s[a], l.x(t.x), t.y + r.lineHeight / 2), t.y += r.lineHeight + n.footerSpacing;
    }
  }
  drawBackground(t, e, n, s) {
    const { xAlign: o, yAlign: r } = this, { x: a, y: l } = t, { width: c, height: h } = n, { topLeft: d, topRight: u, bottomLeft: f, bottomRight: g } = qt(s.cornerRadius);
    e.fillStyle = s.backgroundColor, e.strokeStyle = s.borderColor, e.lineWidth = s.borderWidth, e.beginPath(), e.moveTo(a + d, l), r === "top" && this.drawCaret(t, e, n, s), e.lineTo(a + c - u, l), e.quadraticCurveTo(a + c, l, a + c, l + u), r === "center" && o === "right" && this.drawCaret(t, e, n, s), e.lineTo(a + c, l + h - g), e.quadraticCurveTo(a + c, l + h, a + c - g, l + h), r === "bottom" && this.drawCaret(t, e, n, s), e.lineTo(a + f, l + h), e.quadraticCurveTo(a, l + h, a, l + h - f), r === "center" && o === "left" && this.drawCaret(t, e, n, s), e.lineTo(a, l + d), e.quadraticCurveTo(a, l, a + d, l), e.closePath(), e.fill(), s.borderWidth > 0 && e.stroke();
  }
  _updateAnimationTarget(t) {
    const e = this.chart, n = this.$animations, s = n && n.x, o = n && n.y;
    if (s || o) {
      const r = Zt[t.position].call(this, this._active, this._eventPosition);
      if (!r)
        return;
      const a = this._size = _s(this, t), l = Object.assign({}, r, this._size), c = xs(e, t, l), h = ys(t, l, c, e);
      (s._to !== h.x || o._to !== h.y) && (this.xAlign = c.xAlign, this.yAlign = c.yAlign, this.width = a.width, this.height = a.height, this.caretX = r.x, this.caretY = r.y, this._resolveAnimations().update(this, h));
    }
  }
  _willRender() {
    return !!this.opacity;
  }
  draw(t) {
    const e = this.options.setContext(this.getContext());
    let n = this.opacity;
    if (!n)
      return;
    this._updateAnimationTarget(e);
    const s = {
      width: this.width,
      height: this.height
    }, o = {
      x: this.x,
      y: this.y
    };
    n = Math.abs(n) < 1e-3 ? 0 : n;
    const r = et(e.padding), a = this.title.length || this.beforeBody.length || this.body.length || this.afterBody.length || this.footer.length;
    e.enabled && a && (t.save(), t.globalAlpha = n, this.drawBackground(o, t, s, e), fo(t, e.textDirection), o.y += r.top, this.drawTitle(o, t, e), this.drawBody(o, t, e), this.drawFooter(o, t, e), go(t), t.restore());
  }
  _dropHiddenActive() {
    const t = this._active, e = this.chart._filterActive(t);
    e.length !== t.length && (this._active = e, (this.options.enabled || this.options.external) && this.update(!0));
  }
  getActiveElements() {
    return this._active || [];
  }
  setActiveElements(t, e) {
    const n = this._active, s = t.map(({ datasetIndex: a, index: l }) => {
      const c = this.chart.getDatasetMeta(a);
      if (!c)
        throw new Error("Cannot find a dataset at index " + a);
      return {
        datasetIndex: a,
        element: c.data[l],
        index: l
      };
    }).filter(({ element: a }) => a);
    this._activeSetByCode = !0;
    const o = !He(n, s), r = this._positionChanged(s, e);
    (o || r) && (this._active = s, this._eventPosition = e, this._ignoreReplayEvents = !0, this.update(!0));
  }
  handleEvent(t, e, n = !0) {
    if (e && this._ignoreReplayEvents)
      return !1;
    this._ignoreReplayEvents = !1;
    const s = this.options, o = this._active || [], r = this._getActiveElements(t, o, e, n), a = this._positionChanged(r, t), l = !He(r, o), c = e || l || a;
    return Us(n, e, l) && (this._activeSetByCode = !1), c && (this._active = r, (s.enabled || s.external) && (this._eventPosition = {
      x: t.x,
      y: t.y
    }, this.update(!0, e))), c;
  }
  _getActiveElements(t, e, n, s) {
    const o = this.options;
    if (t.type === "mouseout")
      return [];
    if (!s)
      return this._activeSetByCode ? this.chart._filterActive(e) : [];
    const r = this.chart.getElementsAtEventForMode(t, o.mode, o, n);
    return o.reverse && r.reverse(), r;
  }
  _positionChanged(t, e) {
    const { caretX: n, caretY: s, options: o } = this, r = Zt[o.position].call(this, t, e);
    return r !== !1 && (n !== r.x || s !== r.y);
  }
}
var gd = {
  id: "tooltip",
  _element: ws,
  positioners: Zt,
  afterInit(i, t, e) {
    e && (i.tooltip = new ws({
      chart: i,
      options: e
    }));
  },
  beforeUpdate(i, t, e) {
    i.tooltip && i.tooltip.initialize(e);
  },
  afterUpdate(i) {
    i.tooltip && i.tooltip._dropHiddenActive();
  },
  reset(i, t, e) {
    i.tooltip && i.tooltip.initialize(e);
  },
  afterDraw(i) {
    const t = i.tooltip;
    if (t && t._willRender()) {
      const e = {
        tooltip: t
      };
      if (i.notifyPlugins("beforeTooltipDraw", {
        ...e,
        cancelable: !0
      }) === !1)
        return;
      t.draw(i.ctx), i.notifyPlugins("afterTooltipDraw", e);
    }
  },
  afterEvent(i, t) {
    if (i.tooltip) {
      const e = t.replay;
      i.tooltip.handleEvent(t.event, e, t.inChartArea) && (t.changed = !0);
    }
  },
  defaults: {
    enabled: !0,
    external: null,
    position: "average",
    backgroundColor: "rgba(0,0,0,0.8)",
    titleColor: "#fff",
    titleFont: {
      weight: "bold"
    },
    titleSpacing: 2,
    titleMarginBottom: 6,
    titleAlign: "left",
    bodyColor: "#fff",
    bodySpacing: 2,
    bodyFont: {},
    bodyAlign: "left",
    footerColor: "#fff",
    footerSpacing: 2,
    footerMarginTop: 6,
    footerFont: {
      weight: "bold"
    },
    footerAlign: "left",
    padding: 6,
    caretPadding: 2,
    caretSize: 5,
    cornerRadius: 6,
    boxHeight: (i, t) => t.bodyFont.size,
    boxWidth: (i, t) => t.bodyFont.size,
    multiKeyBackground: "#fff",
    displayColors: !0,
    boxPadding: 0,
    borderColor: "rgba(0,0,0,0)",
    borderWidth: 0,
    animation: {
      duration: 400,
      easing: "easeOutQuart"
    },
    animations: {
      numbers: {
        type: "number",
        properties: [
          "x",
          "y",
          "width",
          "height",
          "caretX",
          "caretY"
        ]
      },
      opacity: {
        easing: "linear",
        duration: 200
      }
    },
    callbacks: Wo
  },
  defaultRoutes: {
    bodyFont: "font",
    footerFont: "font",
    titleFont: "font"
  },
  descriptors: {
    _scriptable: (i) => i !== "filter" && i !== "itemSort" && i !== "external",
    _indexable: !1,
    callbacks: {
      _scriptable: !1,
      _indexable: !1
    },
    animation: {
      _fallback: !1
    },
    animations: {
      _fallback: "animation"
    }
  },
  additionalOptionScopes: [
    "interaction"
  ]
}, pd = /* @__PURE__ */ Object.freeze({
  __proto__: null,
  Colors: kh,
  Decimation: Ph,
  Filler: Kh,
  Legend: id,
  SubTitle: od,
  Title: sd,
  Tooltip: gd
});
const zi = (i, t) => i === t || R(i) && R(t) && i.length === t.length && i.every((e, n) => e === t[n]);
function Ss(i, t, e) {
  if (!R(t))
    return e ? i.lastIndexOf(t) : i.indexOf(t);
  if (!e)
    return i.findIndex((s) => zi(s, t));
  let n = i.length - 1;
  for (; n >= 0 && !zi(i[n], t); )
    n--;
  return n;
}
const md = (i, t, e) => (typeof t == "string" || R(t) ? e = i.push(t) - 1 : isNaN(t) && (e = null), e);
function bd(i, t, e) {
  const n = Ss(i, t);
  if (n === -1)
    return md(i, t, e);
  const s = Ss(i, t, !0);
  return n !== s ? e : n;
}
const _d = (i, t) => i === null ? null : Z(Math.round(i), 0, t);
function ks(i) {
  const t = this.getLabels();
  return i >= 0 && i < t.length ? t[i] : i;
}
class xd extends Qt {
  static id = "category";
  static defaults = {
    ticks: {
      callback: ks
    }
  };
  constructor(t) {
    super(t), this._startValue = void 0, this._valueRange = 0, this._labels = void 0;
  }
  init(t) {
    this._labels = void 0, super.init(t), this._labels = void 0;
  }
  getLabels() {
    return this._labels || (this._labels = super.getLabels().slice());
  }
  beforeLayout() {
    super.beforeLayout();
    const t = this.options;
    this._userMin = this.parse(t.min), this._userMax = this.parse(t.max), this._suggestedMin = this.parse(t.suggestedMin), this._suggestedMax = this.parse(t.suggestedMax);
  }
  parse(t, e) {
    if (E(t))
      return null;
    const n = this.getLabels();
    return e = isFinite(e) && zi(n[e], t) ? e : bd(n, t, P(e, t)), _d(e, n.length - 1);
  }
  determineDataLimits() {
    const { minDefined: t, maxDefined: e } = this.getUserBounds();
    let { min: n, max: s } = this.getMinMax(!0);
    this.options.bounds === "ticks" && (t || (n = 0), e || (s = this.getLabels().length - 1)), this.min = n, this.max = s;
  }
  buildTicks() {
    const t = this.min, e = this.max, n = this.options.offset, s = [];
    let o = this.getLabels();
    o = t === 0 && e === o.length - 1 ? o : o.slice(t, e + 1), this._valueRange = Math.max(o.length - (n ? 0 : 1), 1), this._startValue = this.min - (n ? 0.5 : 0);
    for (let r = t; r <= e; r++)
      s.push({
        value: r
      });
    return s;
  }
  getLabelForValue(t) {
    return ks.call(this, t);
  }
  configure() {
    super.configure(), this.isHorizontal() || (this._reversePixels = !this._reversePixels);
  }
  getPixelForValue(t) {
    return typeof t != "number" && (t = this.parse(t)), t === null ? NaN : this.getPixelForDecimal((t - this._startValue) / this._valueRange);
  }
  getPixelForTick(t) {
    const e = this.ticks;
    return t < 0 || t > e.length - 1 ? null : this.getPixelForValue(e[t].value);
  }
  getValueForPixel(t) {
    return Math.round(this._startValue + this.getDecimalForPixel(t) * this._valueRange);
  }
  getBasePixel() {
    return this.bottom;
  }
}
function Cs(i, t, e) {
  const n = Math.max((Math.abs(t) + Math.abs(i)) / e * 2 * Number.EPSILON, 1e-14);
  return Er((t - i) / e, n);
}
function yd(i, t) {
  const e = [], { bounds: s, step: o, min: r, max: a, precision: l, count: c, maxTicks: h, maxDigits: d, includeBounds: u } = i, f = o || 1, g = h - 1, { min: p, max: m } = t, _ = !E(r), b = !E(a), v = !E(c), x = (m - p) / (d + 1);
  let y = dn((m - p) / g / f) * f, M, w, S, C;
  if (y < 1e-14 && !_ && !b)
    return [
      {
        value: p
      },
      {
        value: m
      }
    ];
  if (C = Math.ceil(m / y) - Math.floor(p / y), C > g && (y = dn(C * y / g / f) * f), E(l) || (M = Math.pow(10, l), y = Math.ceil(y * M) / M), s === "ticks") {
    const T = Math.pow(10, hi(y));
    w = at(Math.round(Math.floor(p / y) * y * T) / T, p), S = at(Math.round(Math.ceil(m / y) * y * T) / T, m);
  } else
    w = p, S = m;
  if (_ && b && o && Cs(r, a, o) ? (C = Math.round(Math.min((a - r) / y, h)), y = (a - r) / C, w = r, S = a) : v ? (w = _ ? r : w, S = b ? a : S, C = c - 1, y = (S - w) / C) : (C = (S - w) / y, Cs(w, S, y) ? C = Math.round(C) : C = Math.ceil(C)), !j(C) || !j(y))
    return [
      {
        value: w
      },
      {
        value: S
      }
    ];
  const L = Math.max(hi(y), hi(w));
  if (M = Math.pow(10, E(l) ? L : l), !j(Math.max(Math.abs(w), Math.abs(S)) * M))
    return [
      {
        value: w
      },
      {
        value: S
      }
    ];
  w = Math.round(w * M) / M, S = Math.round(S * M) / M;
  let D = 0;
  for (_ && (u && w !== r ? (e.push({
    value: r
  }), w < r && D++, Ue(Math.round((w + D * y) * M) / M, r, As(r, x, i)) && D++) : w < r && D++); D < C; ++D) {
    const T = Math.round((w + D * y) * M) / M;
    if (b && T > a)
      break;
    e.push({
      value: T
    });
  }
  return b && u && S !== a ? e.length && Ue(e[e.length - 1].value, a, As(a, x, i)) ? e[e.length - 1].value = a : e.push({
    value: a
  }) : (!b || S === a) && (!e.length || e[e.length - 1].value !== S) && e.push({
    value: S
  }), e;
}
function As(i, t, { horizontal: e, minRotation: n }) {
  const s = _t(n), o = (e ? Math.sin(s) : Math.cos(s)) || 1e-3, r = 0.75 * t * ("" + i).length;
  return Math.min(t / o, r);
}
class Qe extends Qt {
  constructor(t) {
    super(t), this.start = void 0, this.end = void 0, this._startValue = void 0, this._endValue = void 0, this._valueRange = 0;
  }
  parse(t, e) {
    return E(t) || (typeof t == "number" || t instanceof Number) && !j(+t) ? null : +t;
  }
  handleTickRangeOptions() {
    const { beginAtZero: t } = this.options, { minDefined: e, maxDefined: n } = this.getUserBounds();
    let { min: s, max: o } = this;
    const r = (l) => s = e ? s : l, a = (l) => o = n ? o : l;
    if (t) {
      const l = St(s), c = St(o);
      l < 0 && c < 0 ? a(0) : l > 0 && c > 0 && r(0);
    }
    if (s === o) {
      let l = o === 0 ? 1 : Math.abs(o * 0.05);
      a(o + l), t || r(s - l);
    }
    this.min = s, this.max = o;
  }
  getTickLimit() {
    const t = this.options.ticks;
    let { maxTicksLimit: e, stepSize: n } = t, s;
    if (n) {
      const { min: o, max: r } = this._range || this;
      s = Math.ceil(r / n) - Math.floor(o / n) + 1, s > 1e3 && (console.warn(`scales.${this.id}.ticks.stepSize: ${n} would result generating up to ${s} ticks. Limiting to 1000.`), s = 1e3);
    } else
      s = this.computeTickLimit(), e = e || 11;
    return e && (s = Math.min(e, s)), s;
  }
  computeTickLimit() {
    return Number.POSITIVE_INFINITY;
  }
  buildTicks() {
    const t = this.options, e = t.ticks;
    let n = this.getTickLimit();
    n = Math.max(2, n);
    const s = {
      maxTicks: n,
      bounds: t.bounds,
      min: t.min,
      max: t.max,
      precision: e.precision,
      step: e.stepSize,
      count: e.count,
      maxDigits: this._maxDigits(),
      horizontal: this.isHorizontal(),
      minRotation: e.minRotation || 0,
      includeBounds: e.includeBounds !== !1
    }, o = this._range || this, r = yd(s, o);
    return t.bounds === "ticks" && Ys(r, this, "value"), t.reverse ? (r.reverse(), this.start = this.max, this.end = this.min) : (this.start = this.min, this.end = this.max), r;
  }
  configure() {
    const t = this.ticks;
    let e = this.min, n = this.max;
    if (super.configure(), this.options.offset && t.length) {
      const s = (n - e) / Math.max(t.length - 1, 1) / 2;
      e -= s, n += s;
    }
    this._startValue = e, this._endValue = n, this._valueRange = n - e;
  }
  getLabelForValue(t) {
    return oe(t, this.chart.options.locale, this.options.ticks.format);
  }
}
class vd extends Qe {
  static id = "linear";
  static defaults = {
    ticks: {
      callback: ni.formatters.numeric
    }
  };
  determineDataLimits() {
    const { min: t, max: e } = this.getMinMax(!0);
    this.min = j(t) ? t : 0, this.max = j(e) ? e : 1, this.handleTickRangeOptions();
  }
  computeTickLimit() {
    const t = this.isHorizontal(), e = t ? this.width : this.height, n = _t(this.options.ticks.minRotation), s = (t ? Math.sin(n) : Math.cos(n)) || 1e-3, o = this._resolveTickFontOptions(0);
    return Math.ceil(e / Math.min(40, o.lineHeight / s));
  }
  getPixelForValue(t) {
    return t === null ? NaN : this.getPixelForDecimal((t - this._startValue) / this._valueRange);
  }
  getValueForPixel(t) {
    return this._startValue + this.getDecimalForPixel(t) * this._valueRange;
  }
}
const we = (i) => Math.floor(Tt(i)), $t = (i, t) => Math.pow(10, we(i) + t);
function Ds(i) {
  return i / Math.pow(10, we(i)) === 1;
}
function Ps(i, t, e) {
  const n = Math.pow(10, e), s = Math.floor(i / n);
  return Math.ceil(t / n) - s;
}
function Md(i, t) {
  const e = t - i;
  let n = we(e);
  for (; Ps(i, t, n) > 10; )
    n++;
  for (; Ps(i, t, n) < 10; )
    n--;
  return Math.min(n, we(i));
}
function wd(i, { min: t, max: e }) {
  t = at(i.min, t);
  const n = [], s = we(t);
  let o = Md(t, e), r = o < 0 ? Math.pow(10, Math.abs(o)) : 1;
  const a = Math.pow(10, o), l = s > o ? Math.pow(10, s) : 0, c = Math.round((t - l) * r), h = Math.floor((t - l) / a / 10) * a * 10;
  let d = Math.floor((c - Math.round(h * r)) / Math.round(a * r)), u = at(i.min, Math.round((l + h + d * Math.pow(10, o)) * r) / r);
  for (; u < e; )
    n.push({
      value: u,
      major: Ds(u),
      significand: d
    }), d >= 10 ? d = d < 15 ? 15 : 20 : d++, d >= 20 && (o++, d = 2, r = o >= 0 ? 1 : r), u = Math.round((l + h + d * Math.pow(10, o)) * r) / r;
  const f = at(i.max, u);
  return n.push({
    value: f,
    major: Ds(f),
    significand: d
  }), n;
}
class Sd extends Qt {
  static id = "logarithmic";
  static defaults = {
    ticks: {
      callback: ni.formatters.logarithmic,
      major: {
        enabled: !0
      }
    }
  };
  constructor(t) {
    super(t), this.start = void 0, this.end = void 0, this._startValue = void 0, this._valueRange = 0;
  }
  parse(t, e) {
    const n = Qe.prototype.parse.apply(this, [
      t,
      e
    ]);
    if (n === 0) {
      this._zero = !0;
      return;
    }
    return j(n) && n > 0 ? n : null;
  }
  determineDataLimits() {
    const { min: t, max: e } = this.getMinMax(!0);
    this.min = j(t) ? Math.max(0, t) : null, this.max = j(e) ? Math.max(0, e) : null, this.options.beginAtZero && (this._zero = !0), this._zero && this.min !== this._suggestedMin && !j(this._userMin) && (this.min = t === $t(this.min, 0) ? $t(this.min, -1) : $t(this.min, 0)), this.handleTickRangeOptions();
  }
  handleTickRangeOptions() {
    const { minDefined: t, maxDefined: e } = this.getUserBounds();
    let n = this.min, s = this.max;
    const o = (a) => n = t ? n : a, r = (a) => s = e ? s : a;
    n === s && (n <= 0 ? (o(1), r(10)) : (o($t(n, -1)), r($t(s, 1)))), n <= 0 && o($t(s, -1)), s <= 0 && r($t(n, 1)), this.min = n, this.max = s;
  }
  buildTicks() {
    const t = this.options, e = {
      min: this._userMin,
      max: this._userMax
    }, n = wd(e, this);
    return t.bounds === "ticks" && Ys(n, this, "value"), t.reverse ? (n.reverse(), this.start = this.max, this.end = this.min) : (this.start = this.min, this.end = this.max), n;
  }
  getLabelForValue(t) {
    return t === void 0 ? "0" : oe(t, this.chart.options.locale, this.options.ticks.format);
  }
  configure() {
    const t = this.min;
    super.configure(), this._startValue = Tt(t), this._valueRange = Tt(this.max) - Tt(t);
  }
  _valueToAxis(t) {
    return Tt(t);
  }
  getPixelForValue(t) {
    return (t === void 0 || t === 0) && (t = this.min), t === null || isNaN(t) ? NaN : this.getPixelForDecimal(t === this.min ? 0 : (Tt(t) - this._startValue) / this._valueRange);
  }
  getValueForPixel(t) {
    const e = this.getDecimalForPixel(t);
    return Math.pow(10, this._startValue + e * this._valueRange);
  }
}
function Bi(i) {
  const t = i.ticks;
  if (t.display && i.display) {
    const e = et(t.backdropPadding);
    return P(t.font && t.font.size, U.font.size) + e.height;
  }
  return 0;
}
function kd(i, t, e) {
  return e = R(e) ? e : [
    e
  ], {
    w: zr(i, t.string, e),
    h: e.length * t.lineHeight
  };
}
function Os(i, t, e, n, s) {
  return i === n || i === s ? {
    start: t - e / 2,
    end: t + e / 2
  } : i < n || i > s ? {
    start: t - e,
    end: t
  } : {
    start: t,
    end: t + e
  };
}
function Cd(i) {
  const t = {
    l: i.left + i._padding.left,
    r: i.right - i._padding.right,
    t: i.top + i._padding.top,
    b: i.bottom - i._padding.bottom
  }, e = Object.assign({}, t), n = [], s = [], o = i._pointLabels.length, r = i.options.pointLabels, a = r.centerPointLabels ? I / o : 0;
  for (let l = 0; l < o; l++) {
    const c = r.setContext(i.getPointLabelContext(l));
    s[l] = c.padding;
    const h = i.getPointPosition(l, i.drawingArea + s[l], a), d = Q(c.font), u = kd(i.ctx, d, i._pointLabels[l]);
    n[l] = u;
    const f = ot(i.getIndexAngle(l) + a), g = Math.round(Ui(f)), p = Os(g, h.x, u.w, 0, 180), m = Os(g, h.y, u.h, 90, 270);
    Ad(e, t, f, p, m);
  }
  i.setCenterPoint(t.l - e.l, e.r - t.r, t.t - e.t, e.b - t.b), i._pointLabelItems = Od(i, n, s);
}
function Ad(i, t, e, n, s) {
  const o = Math.abs(Math.sin(e)), r = Math.abs(Math.cos(e));
  let a = 0, l = 0;
  n.start < t.l ? (a = (t.l - n.start) / o, i.l = Math.min(i.l, t.l - a)) : n.end > t.r && (a = (n.end - t.r) / o, i.r = Math.max(i.r, t.r + a)), s.start < t.t ? (l = (t.t - s.start) / r, i.t = Math.min(i.t, t.t - l)) : s.end > t.b && (l = (s.end - t.b) / r, i.b = Math.max(i.b, t.b + l));
}
function Dd(i, t, e) {
  const n = i.drawingArea, { extra: s, additionalAngle: o, padding: r, size: a } = e, l = i.getPointPosition(t, n + s + r, o), c = Math.round(Ui(ot(l.angle + q))), h = Ed(l.y, a.h, c), d = Td(c), u = Ld(l.x, a.w, d);
  return {
    visible: !0,
    x: l.x,
    y: h,
    textAlign: d,
    left: u,
    top: h,
    right: u + a.w,
    bottom: h + a.h
  };
}
function Pd(i, t) {
  if (!t)
    return !0;
  const { left: e, top: n, right: s, bottom: o } = i;
  return !(xt({
    x: e,
    y: n
  }, t) || xt({
    x: e,
    y: o
  }, t) || xt({
    x: s,
    y: n
  }, t) || xt({
    x: s,
    y: o
  }, t));
}
function Od(i, t, e) {
  const n = [], s = i._pointLabels.length, o = i.options, { centerPointLabels: r, display: a } = o.pointLabels, l = {
    extra: Bi(o) / 2,
    additionalAngle: r ? I / s : 0
  };
  let c;
  for (let h = 0; h < s; h++) {
    l.padding = e[h], l.size = t[h];
    const d = Dd(i, h, l);
    n.push(d), a === "auto" && (d.visible = Pd(d, c), d.visible && (c = d));
  }
  return n;
}
function Td(i) {
  return i === 0 || i === 180 ? "center" : i < 180 ? "left" : "right";
}
function Ld(i, t, e) {
  return e === "right" ? i -= t : e === "center" && (i -= t / 2), i;
}
function Ed(i, t, e) {
  return e === 90 || e === 270 ? i -= t / 2 : (e > 270 || e < 90) && (i -= t), i;
}
function Rd(i, t, e) {
  const { left: n, top: s, right: o, bottom: r } = e, { backdropColor: a } = t;
  if (!E(a)) {
    const l = qt(t.borderRadius), c = et(t.backdropPadding);
    i.fillStyle = a;
    const h = n - c.left, d = s - c.top, u = o - n + c.width, f = r - s + c.height;
    Object.values(l).some((g) => g !== 0) ? (i.beginPath(), ve(i, {
      x: h,
      y: d,
      w: u,
      h: f,
      radius: l
    }), i.fill()) : i.fillRect(h, d, u, f);
  }
}
function Id(i, t) {
  const { ctx: e, options: { pointLabels: n } } = i;
  for (let s = t - 1; s >= 0; s--) {
    const o = i._pointLabelItems[s];
    if (!o.visible)
      continue;
    const r = n.setContext(i.getPointLabelContext(s));
    Rd(e, r, o);
    const a = Q(r.font), { x: l, y: c, textAlign: h } = o;
    Xt(e, i._pointLabels[s], l, c + a.lineHeight / 2, a, {
      color: r.color,
      textAlign: h,
      textBaseline: "middle"
    });
  }
}
function Ho(i, t, e, n) {
  const { ctx: s } = i;
  if (e)
    s.arc(i.xCenter, i.yCenter, t, 0, N);
  else {
    let o = i.getPointPosition(0, t);
    s.moveTo(o.x, o.y);
    for (let r = 1; r < n; r++)
      o = i.getPointPosition(r, t), s.lineTo(o.x, o.y);
  }
}
function Fd(i, t, e, n, s) {
  const o = i.ctx, r = t.circular, { color: a, lineWidth: l } = t;
  !r && !n || !a || !l || e < 0 || (o.save(), o.strokeStyle = a, o.lineWidth = l, o.setLineDash(s.dash || []), o.lineDashOffset = s.dashOffset, o.beginPath(), Ho(i, e, r, n), o.closePath(), o.stroke(), o.restore());
}
function zd(i, t, e) {
  return Vt(i, {
    label: e,
    index: t,
    type: "pointLabel"
  });
}
class Bd extends Qe {
  static id = "radialLinear";
  static defaults = {
    display: !0,
    animate: !0,
    position: "chartArea",
    angleLines: {
      display: !0,
      lineWidth: 1,
      borderDash: [],
      borderDashOffset: 0
    },
    grid: {
      circular: !1
    },
    startAngle: 0,
    ticks: {
      showLabelBackdrop: !0,
      callback: ni.formatters.numeric
    },
    pointLabels: {
      backdropColor: void 0,
      backdropPadding: 2,
      display: !0,
      font: {
        size: 10
      },
      callback(t) {
        return t;
      },
      padding: 5,
      centerPointLabels: !1
    }
  };
  static defaultRoutes = {
    "angleLines.color": "borderColor",
    "pointLabels.color": "color",
    "ticks.color": "color"
  };
  static descriptors = {
    angleLines: {
      _fallback: "grid"
    }
  };
  constructor(t) {
    super(t), this.xCenter = void 0, this.yCenter = void 0, this.drawingArea = void 0, this._pointLabels = [], this._pointLabelItems = [];
  }
  setDimensions() {
    const t = this._padding = et(Bi(this.options) / 2), e = this.width = this.maxWidth - t.width, n = this.height = this.maxHeight - t.height;
    this.xCenter = Math.floor(this.left + e / 2 + t.left), this.yCenter = Math.floor(this.top + n / 2 + t.top), this.drawingArea = Math.floor(Math.min(e, n) / 2);
  }
  determineDataLimits() {
    const { min: t, max: e } = this.getMinMax(!1);
    this.min = j(t) && !isNaN(t) ? t : 0, this.max = j(e) && !isNaN(e) ? e : 0, this.handleTickRangeOptions();
  }
  computeTickLimit() {
    return Math.ceil(this.drawingArea / Bi(this.options));
  }
  generateTickLabels(t) {
    Qe.prototype.generateTickLabels.call(this, t), this._pointLabels = this.getLabels().map((e, n) => {
      const s = $(this.options.pointLabels.callback, [
        e,
        n
      ], this);
      return s || s === 0 ? s : "";
    }).filter((e, n) => this.chart.getDataVisibility(n));
  }
  fit() {
    const t = this.options;
    t.display && t.pointLabels.display ? Cd(this) : this.setCenterPoint(0, 0, 0, 0);
  }
  setCenterPoint(t, e, n, s) {
    this.xCenter += Math.floor((t - e) / 2), this.yCenter += Math.floor((n - s) / 2), this.drawingArea -= Math.min(this.drawingArea / 2, Math.max(t, e, n, s));
  }
  getIndexAngle(t) {
    const e = N / (this._pointLabels.length || 1), n = this.options.startAngle || 0;
    return ot(t * e + _t(n));
  }
  getDistanceFromCenterForValue(t) {
    if (E(t))
      return NaN;
    const e = this.drawingArea / (this.max - this.min);
    return this.options.reverse ? (this.max - t) * e : (t - this.min) * e;
  }
  getValueForDistanceFromCenter(t) {
    if (E(t))
      return NaN;
    const e = t / (this.drawingArea / (this.max - this.min));
    return this.options.reverse ? this.max - e : this.min + e;
  }
  getPointLabelContext(t) {
    const e = this._pointLabels || [];
    if (t >= 0 && t < e.length) {
      const n = e[t];
      return zd(this.getContext(), t, n);
    }
  }
  getPointPosition(t, e, n = 0) {
    const s = this.getIndexAngle(t) - q + n;
    return {
      x: Math.cos(s) * e + this.xCenter,
      y: Math.sin(s) * e + this.yCenter,
      angle: s
    };
  }
  getPointPositionForValue(t, e) {
    return this.getPointPosition(t, this.getDistanceFromCenterForValue(e));
  }
  getBasePosition(t) {
    return this.getPointPositionForValue(t || 0, this.getBaseValue());
  }
  getPointLabelPosition(t) {
    const { left: e, top: n, right: s, bottom: o } = this._pointLabelItems[t];
    return {
      left: e,
      top: n,
      right: s,
      bottom: o
    };
  }
  drawBackground() {
    const { backgroundColor: t, grid: { circular: e } } = this.options;
    if (t) {
      const n = this.ctx;
      n.save(), n.beginPath(), Ho(this, this.getDistanceFromCenterForValue(this._endValue), e, this._pointLabels.length), n.closePath(), n.fillStyle = t, n.fill(), n.restore();
    }
  }
  drawGrid() {
    const t = this.ctx, e = this.options, { angleLines: n, grid: s, border: o } = e, r = this._pointLabels.length;
    let a, l, c;
    if (e.pointLabels.display && Id(this, r), s.display && this.ticks.forEach((h, d) => {
      if (d !== 0 || d === 0 && this.min < 0) {
        l = this.getDistanceFromCenterForValue(h.value);
        const u = this.getContext(d), f = s.setContext(u), g = o.setContext(u);
        Fd(this, f, l, r, g);
      }
    }), n.display) {
      for (t.save(), a = r - 1; a >= 0; a--) {
        const h = n.setContext(this.getPointLabelContext(a)), { color: d, lineWidth: u } = h;
        !u || !d || (t.lineWidth = u, t.strokeStyle = d, t.setLineDash(h.borderDash), t.lineDashOffset = h.borderDashOffset, l = this.getDistanceFromCenterForValue(e.reverse ? this.min : this.max), c = this.getPointPosition(a, l), t.beginPath(), t.moveTo(this.xCenter, this.yCenter), t.lineTo(c.x, c.y), t.stroke());
      }
      t.restore();
    }
  }
  drawBorder() {
  }
  drawLabels() {
    const t = this.ctx, e = this.options, n = e.ticks;
    if (!n.display)
      return;
    const s = this.getIndexAngle(0);
    let o, r;
    t.save(), t.translate(this.xCenter, this.yCenter), t.rotate(s), t.textAlign = "center", t.textBaseline = "middle", this.ticks.forEach((a, l) => {
      if (l === 0 && this.min >= 0 && !e.reverse)
        return;
      const c = n.setContext(this.getContext(l)), h = Q(c.font);
      if (o = this.getDistanceFromCenterForValue(this.ticks[l].value), c.showLabelBackdrop) {
        t.font = h.string, r = t.measureText(a.label).width, t.fillStyle = c.backdropColor;
        const d = et(c.backdropPadding);
        t.fillRect(-r / 2 - d.left, -o - h.size / 2 - d.top, r + d.width, h.size + d.height);
      }
      Xt(t, a.label, 0, -o, h, {
        color: c.color,
        strokeColor: c.textStrokeColor,
        strokeWidth: c.textStrokeWidth
      });
    }), t.restore();
  }
  drawTitle() {
  }
}
const ai = {
  millisecond: {
    common: !0,
    size: 1,
    steps: 1e3
  },
  second: {
    common: !0,
    size: 1e3,
    steps: 60
  },
  minute: {
    common: !0,
    size: 6e4,
    steps: 60
  },
  hour: {
    common: !0,
    size: 36e5,
    steps: 24
  },
  day: {
    common: !0,
    size: 864e5,
    steps: 30
  },
  week: {
    common: !1,
    size: 6048e5,
    steps: 4
  },
  month: {
    common: !0,
    size: 2628e6,
    steps: 12
  },
  quarter: {
    common: !1,
    size: 7884e6,
    steps: 4
  },
  year: {
    common: !0,
    size: 3154e7
  }
}, ht = /* @__PURE__ */ Object.keys(ai);
function Vd(i, t) {
  return i - t;
}
function Ts(i, t) {
  if (E(t))
    return null;
  const e = i._adapter, { parser: n, round: s, isoWeekday: o } = i._parseOpts;
  let r = t;
  return typeof n == "function" && (r = n(r)), j(r) || (r = typeof n == "string" ? e.parse(r, n) : e.parse(r)), r === null ? null : (s && (r = s === "week" && (ie(o) || o === !0) ? e.startOf(r, "isoWeek", o) : e.startOf(r, s)), +r);
}
function Ls(i, t, e, n) {
  const s = ht.length;
  for (let o = ht.indexOf(i); o < s - 1; ++o) {
    const r = ai[ht[o]], a = r.steps ? r.steps : Number.MAX_SAFE_INTEGER;
    if (r.common && Math.ceil((e - t) / (a * r.size)) <= n)
      return ht[o];
  }
  return ht[s - 1];
}
function Nd(i, t, e, n, s) {
  for (let o = ht.length - 1; o >= ht.indexOf(e); o--) {
    const r = ht[o];
    if (ai[r].common && i._adapter.diff(s, n, r) >= t - 1)
      return r;
  }
  return ht[e ? ht.indexOf(e) : 0];
}
function Wd(i) {
  for (let t = ht.indexOf(i) + 1, e = ht.length; t < e; ++t)
    if (ai[ht[t]].common)
      return ht[t];
}
function Es(i, t, e) {
  let n = t;
  if (e) {
    if (!e.length)
      return;
    const { lo: s, hi: o } = jr(e, t);
    n = e[s] >= t ? e[s] : e[o];
  }
  i[i.length - 1] !== n && i.push(n);
}
function Hd(i, t, e, n) {
  const s = i._adapter, o = +s.startOf(t[0].value, n), r = t[t.length - 1].value;
  let a, l;
  for (a = o; a <= r; a = +s.add(a, 1, n))
    l = e.get(a), l >= 0 && (t[l].major = !0);
  return t;
}
function Rs(i, t, e) {
  const n = t.length, s = new Array(n);
  let o;
  for (o = 0; o < n; ++o)
    s[o] = {
      value: t[o],
      major: !1
    };
  if (n === 0 || !e)
    return s;
  const r = /* @__PURE__ */ new Map();
  for (o = 0; o < n; ++o)
    r.set(t[o], o);
  return Hd(i, s, r, e);
}
class Vi extends Qt {
  static id = "time";
  static defaults = {
    bounds: "data",
    adapters: {},
    time: {
      parser: !1,
      unit: !1,
      round: !1,
      isoWeekday: !1,
      minUnit: "millisecond",
      displayFormats: {}
    },
    ticks: {
      source: "auto",
      callback: !1,
      major: {
        enabled: !1
      }
    }
  };
  constructor(t) {
    super(t), this._cache = {
      data: [],
      labels: [],
      all: []
    }, this._unit = "day", this._majorUnit = void 0, this._offsets = {}, this._normalized = !1, this._parseOpts = void 0;
  }
  init(t, e = {}) {
    const n = t.time || (t.time = {}), s = this._adapter = new Rl._date(t.adapters.date);
    s.init(e), wt(n.displayFormats, s.formats()), this._parseOpts = {
      parser: n.parser,
      round: n.round,
      isoWeekday: n.isoWeekday
    }, super.init(t), this._normalized = e.normalized;
  }
  parse(t, e) {
    return t === void 0 ? null : Ts(this, t);
  }
  beforeLayout() {
    super.beforeLayout(), this._cache = {
      data: [],
      labels: [],
      all: []
    };
  }
  determineDataLimits() {
    const t = this.options, e = this._adapter, n = t.time.unit || "day";
    let { min: s, max: o, minDefined: r, maxDefined: a } = this.getUserBounds();
    function l(c) {
      !r && !isNaN(c.min) && (s = Math.min(s, c.min)), !a && !isNaN(c.max) && (o = Math.max(o, c.max));
    }
    (!r || !a) && (l(this._getLabelBounds()), (t.bounds !== "ticks" || t.ticks.source !== "labels") && l(this.getMinMax(!1))), s = j(s) && !isNaN(s) ? s : +e.startOf(Date.now(), n), o = j(o) && !isNaN(o) ? o : +e.endOf(Date.now(), n) + 1, this.min = Math.min(s, o - 1), this.max = Math.max(s + 1, o);
  }
  _getLabelBounds() {
    const t = this.getLabelTimestamps();
    let e = Number.POSITIVE_INFINITY, n = Number.NEGATIVE_INFINITY;
    return t.length && (e = t[0], n = t[t.length - 1]), {
      min: e,
      max: n
    };
  }
  buildTicks() {
    const t = this.options, e = t.time, n = t.ticks, s = n.source === "labels" ? this.getLabelTimestamps() : this._generate();
    t.bounds === "ticks" && s.length && (this.min = this._userMin || s[0], this.max = this._userMax || s[s.length - 1]);
    const o = this.min, r = this.max, a = Ur(s, o, r);
    this._unit = e.unit || (n.autoSkip ? Ls(e.minUnit, this.min, this.max, this._getLabelCapacity(o)) : Nd(this, a.length, e.minUnit, this.min, this.max)), this._majorUnit = !n.major.enabled || this._unit === "year" ? void 0 : Wd(this._unit), this.initOffsets(s);
    const l = Rs(this, a, this._majorUnit);
    return t.reverse ? l.reverse() : l;
  }
  afterAutoSkip() {
    this.options.offsetAfterAutoskip && this.initOffsets(this.ticks.map((t) => +t.value));
  }
  initOffsets(t = []) {
    let e = 0, n = 0, s, o;
    this.options.offset && t.length && (s = this.getDecimalForValue(t[0]), t.length === 1 ? e = 1 - s : e = (this.getDecimalForValue(t[1]) - s) / 2, o = this.getDecimalForValue(t[t.length - 1]), t.length === 1 ? n = o : n = (o - this.getDecimalForValue(t[t.length - 2])) / 2);
    const r = t.length < 3 ? 0.5 : 0.25;
    e = Z(e, 0, r), n = Z(n, 0, r), this._offsets = {
      start: e,
      end: n,
      factor: 1 / (e + 1 + n)
    };
  }
  _generate() {
    const t = this._adapter, e = this.min, n = this.max, s = this.options, o = s.time, r = o.unit || Ls(o.minUnit, e, n, this._getLabelCapacity(e)), a = P(s.ticks.stepSize, 1), l = r === "week" ? o.isoWeekday : !1, c = ie(l) || l === !0, h = [];
    let d = e, u, f;
    if (c && (d = +t.startOf(d, "isoWeek", l)), d = +t.startOf(d, c ? "day" : r), t.diff(n, e, r) > 1e5 * a)
      throw new Error(e + " and " + n + " are too far apart with stepSize of " + a + " " + r);
    const g = s.ticks.source === "data" && this.getDataTimestamps();
    for (u = d, f = 0; u < n; u = +t.add(u, a, r), f++)
      Es(h, u, g);
    return (u === n || s.bounds === "ticks" || f === 1) && Es(h, u, g), h;
  }
  getLabelForValue(t) {
    const e = this._adapter, n = this.options.time;
    return n.tooltipFormat ? e.format(t, n.tooltipFormat) : e.format(t, n.displayFormats.datetime);
  }
  format(t, e) {
    const s = this.options.time.displayFormats, o = this._unit, r = e || s[o];
    return this._adapter.format(t, r);
  }
  _tickFormatFunction(t, e, n, s) {
    const o = this.options, r = o.ticks.callback;
    if (r)
      return $(r, [
        t,
        e,
        n
      ], this);
    const a = o.time.displayFormats, l = this._unit, c = this._majorUnit, h = l && a[l], d = c && a[c], u = n[e], f = c && d && u && u.major;
    return this._adapter.format(t, s || (f ? d : h));
  }
  generateTickLabels(t) {
    const e = this.options.ticks.callback;
    let n, s, o;
    for (n = 0, s = t.length; n < s; ++n)
      o = t[n], o.label = e ? $(e, [
        o.value,
        n,
        t
      ], this) : this._tickFormatFunction(o.value, n, t);
  }
  getDecimalForValue(t) {
    return t === null ? NaN : (t - this.min) / (this.max - this.min);
  }
  getPixelForValue(t) {
    const e = this._offsets, n = this.getDecimalForValue(t);
    return this.getPixelForDecimal((e.start + n) * e.factor);
  }
  getValueForPixel(t) {
    const e = this._offsets, n = this.getDecimalForPixel(t) / e.factor - e.start;
    return this.min + n * (this.max - this.min);
  }
  _getLabelSize(t) {
    const e = this.options.ticks, n = this.ctx.measureText(t).width, s = _t(this.isHorizontal() ? e.maxRotation : e.minRotation), o = Math.cos(s), r = Math.sin(s), a = this._resolveTickFontOptions(0).size;
    return {
      w: n * o + a * r,
      h: n * r + a * o
    };
  }
  _getLabelCapacity(t) {
    const e = this.options.time, n = e.displayFormats, s = n[e.unit] || n.millisecond, o = this._tickFormatFunction(t, 0, Rs(this, [
      t
    ], this._majorUnit), s), r = this._getLabelSize(o), a = Math.floor(this.isHorizontal() ? this.width / r.w : this.height / r.h) - 1;
    return a > 0 ? a : 1;
  }
  getDataTimestamps() {
    let t = this._cache.data || [], e, n;
    if (t.length)
      return t;
    const s = this.getMatchingVisibleMetas();
    if (this._normalized && s.length)
      return this._cache.data = s[0].controller.getAllParsedValues(this);
    for (e = 0, n = s.length; e < n; ++e)
      t = t.concat(s[e].controller.getAllParsedValues(this));
    return this._cache.data = this.normalize(t);
  }
  getLabelTimestamps() {
    const t = this._cache.labels || [];
    let e, n;
    if (t.length)
      return t;
    const s = this.getLabels();
    for (e = 0, n = s.length; e < n; ++e)
      t.push(Ts(this, s[e]));
    return this._cache.labels = this._normalized ? t : this.normalize(t);
  }
  normalize(t) {
    return Ks(t.sort(Vd));
  }
}
function ze(i, t, e) {
  let n = 0, s = i.length - 1, o, r, a, l;
  e ? (t >= i[n].pos && t <= i[s].pos && ({ lo: n, hi: s } = Mt(i, "pos", t)), { pos: o, time: a } = i[n], { pos: r, time: l } = i[s]) : (t >= i[n].time && t <= i[s].time && ({ lo: n, hi: s } = Mt(i, "time", t)), { time: o, pos: a } = i[n], { time: r, pos: l } = i[s]);
  const c = r - o;
  return c ? a + (l - a) * (t - o) / c : a;
}
class jd extends Vi {
  static id = "timeseries";
  static defaults = Vi.defaults;
  constructor(t) {
    super(t), this._table = [], this._minPos = void 0, this._tableRange = void 0;
  }
  initOffsets() {
    const t = this._getTimestampsForTable(), e = this._table = this.buildLookupTable(t);
    this._minPos = ze(e, this.min), this._tableRange = ze(e, this.max) - this._minPos, super.initOffsets(t);
  }
  buildLookupTable(t) {
    const { min: e, max: n } = this, s = [], o = [];
    let r, a, l, c, h;
    for (r = 0, a = t.length; r < a; ++r)
      c = t[r], c >= e && c <= n && s.push(c);
    if (s.length < 2)
      return [
        {
          time: e,
          pos: 0
        },
        {
          time: n,
          pos: 1
        }
      ];
    for (r = 0, a = s.length; r < a; ++r)
      h = s[r + 1], l = s[r - 1], c = s[r], Math.round((h + l) / 2) !== c && o.push({
        time: c,
        pos: r / (a - 1)
      });
    return o;
  }
  _generate() {
    const t = this.min, e = this.max;
    let n = super.getDataTimestamps();
    return (!n.includes(t) || !n.length) && n.splice(0, 0, t), (!n.includes(e) || n.length === 1) && n.push(e), n.sort((s, o) => s - o);
  }
  _getTimestampsForTable() {
    let t = this._cache.all || [];
    if (t.length)
      return t;
    const e = this.getDataTimestamps(), n = this.getLabelTimestamps();
    return e.length && n.length ? t = this.normalize(e.concat(n)) : t = e.length ? e : n, t = this._cache.all = t, t;
  }
  getDecimalForValue(t) {
    return (ze(this._table, t) - this._minPos) / this._tableRange;
  }
  getValueForPixel(t) {
    const e = this._offsets, n = this.getDecimalForPixel(t) / e.factor - e.start;
    return ze(this._table, n * this._tableRange + this._minPos, !0);
  }
}
var $d = /* @__PURE__ */ Object.freeze({
  __proto__: null,
  CategoryScale: xd,
  LinearScale: vd,
  LogarithmicScale: Sd,
  RadialLinearScale: Bd,
  TimeScale: Vi,
  TimeSeriesScale: jd
});
const Ud = [
  El,
  _h,
  pd,
  $d
];
Xe.register(...Ud);
class Gt {
  static instances = /* @__PURE__ */ new Map();
  _id;
  _chart;
  _canvas;
  _currentConfig;
  _themeObserver;
  _mediaQueries = [];
  _keyboardCleanup;
  _selectedDatasetIndex = -1;
  _selectedDataIndex = -1;
  constructor(t, e) {
    this._id = e;
  }
  init(t) {
    const e = document.getElementById(this._id);
    if (!(e instanceof HTMLCanvasElement))
      throw new Error("Chart canvas '" + this._id + "' was not found.");
    this.destroy(), Gt.instances.set(this._id, this), this._canvas = e, this._currentConfig = t, this._chart = new Xe(e, this.applyTheme(t, e)), this.observeThemeChanges(e), this.bindKeyboardAccessibility(e);
  }
  update(t) {
    const e = this._chart, n = this._canvas;
    if (!e || !n)
      throw new Error("Chart is not initialized. Call init() before update().");
    this._currentConfig = t, this.applyConfiguration(this.applyTheme(t, n));
  }
  applyConfiguration(t) {
    const e = this._chart;
    if (!e)
      return;
    e.data.labels = t.data.labels ? [...t.data.labels] : [], this.syncDatasets(e, t.data.datasets);
    const n = t.options;
    n && (e.options = {
      ...e.options,
      ...n,
      plugins: n.plugins ?? {},
      scales: n.scales ?? {}
    }), t.plugins !== void 0 && (e.config.plugins = t.plugins ? [...t.plugins] : []), e.update(), this.keepKeyboardSelectionInRange(), this._canvas && this.ensureKeyboardAccessibility(this._canvas);
  }
  ensureKeyboardAccessibility(t) {
    const e = t.parentElement, n = document.getElementById(this._id + "-chart-keyboard-help"), s = document.getElementById(this._id + "-chart-keyboard-status");
    if (this._keyboardCleanup && e && n && s && n.parentElement === e && s.parentElement === e) {
      t.hasAttribute("tabindex") || (t.tabIndex = 0), t.hasAttribute("aria-keyshortcuts") || t.setAttribute("aria-keyshortcuts", "ArrowLeft ArrowRight ArrowUp ArrowDown Home End Escape");
      const o = (t.getAttribute("aria-describedby") || "").split(" ").filter(Boolean);
      o.includes(n.id) || o.push(n.id), o.includes(s.id) || o.push(s.id), t.setAttribute("aria-describedby", o.join(" "));
      return;
    }
    this._keyboardCleanup?.(), this._keyboardCleanup = void 0, n?.remove(), s?.remove(), this.bindKeyboardAccessibility(t);
  }
  /**
   * Resolve Bluent Fluent 2 CSS tokens at the canvas. Explicit Chart.js
   * options and dataset colors override these per-instance theme defaults.
   */
  applyTheme(t, e) {
    const n = getComputedStyle(e), s = (A, k) => n.getPropertyValue(A).trim() || k, o = window.matchMedia("(forced-colors: active)").matches, r = window.matchMedia("(prefers-reduced-motion: reduce)").matches, a = o ? "CanvasText" : s("--colorNeutralForeground1", n.color || "#242424"), l = o ? "CanvasText" : s("--colorNeutralForeground2", a), c = o ? "CanvasText" : s("--colorNeutralStroke1", "#d1d1d1"), h = o ? "CanvasText" : s("--colorNeutralStroke2", c), d = o ? "Canvas" : s("--colorNeutralBackground1", "#ffffff"), u = o ? "Highlight" : s("--colorBrandForeground1", "#1267B4"), f = o ? ["CanvasText", "Highlight", "LinkText", "MarkText", "ButtonText", "GrayText"] : [
      u,
      s("--colorPaletteGreenBorder2", "#107C10"),
      s("--colorPaletteDarkOrangeBorder2", "#DA3B01"),
      s("--colorPaletteBerryBorder2", "#C239B3"),
      s("--colorPaletteLightGreenBorder2", "#13A10E"),
      s("--colorPaletteMarigoldBorder2", "#EAA300")
    ], g = n.direction === "rtl", p = g ? "rtl" : "ltr", m = Number.parseFloat(n.fontSize), _ = {
      family: n.fontFamily || "sans-serif",
      size: Number.isFinite(m) && m > 0 ? m : 12,
      weight: n.fontWeight || "400"
    }, b = t.options ?? {}, v = b.plugins ?? {}, x = v.colors?.enabled === !0, y = (A) => !!A && (!!A.borderColor || !!A.backgroundColor), M = Xe.defaults, w = (t.data.datasets ?? []).some((A) => y(A)) || y(b) || Object.values(b.elements ?? {}).some((A) => y(A)) || M.borderColor !== "rgba(0,0,0,0.1)" || M.backgroundColor !== "rgba(0,0,0,0.1)", S = x && !w, C = (A, k) => {
      const V = document.createElement("canvas").getContext("2d");
      if (!V) return A;
      V.fillStyle = A;
      const W = V.fillStyle, J = /^#([0-9a-f]{6})$/i.exec(W);
      if (J) {
        const z = J[1], it = Number.parseInt(z.slice(0, 2), 16), nt = Number.parseInt(z.slice(2, 4), 16), dt = Number.parseInt(z.slice(4, 6), 16);
        return "rgba(" + it + ", " + nt + ", " + dt + ", " + k + ")";
      }
      const F = /^rgb[(] *([0-9]+) *, *([0-9]+) *, *([0-9]+) *[)]$/i.exec(W);
      if (F)
        return "rgba(" + F[1] + ", " + F[2] + ", " + F[3] + ", " + k + ")";
      const K = /^rgba[(](.+), *[0-9.]+ *[)]$/i.exec(W);
      return K ? "rgba(" + K[1] + ", " + k + ")" : W;
    }, L = f.map((A) => C(A, 0.5));
    let D = 0;
    const T = {
      ...t.data,
      datasets: (t.data.datasets ?? []).map((A, k) => {
        const B = A, V = { ...B }, W = String(B.type ?? t.type ?? "bar"), J = f[k % f.length];
        if (x) {
          if (S)
            if (["pie", "doughnut", "polarArea"].includes(W)) {
              const F = Array.isArray(B.data) ? B.data : [];
              V.backgroundColor = F.map(() => {
                const K = f[D++ % f.length];
                return W === "polarArea" ? L[(D - 1) % f.length] : K;
              });
            } else {
              const F = f[D++ % f.length];
              B.borderColor === void 0 && (V.borderColor = F), B.backgroundColor === void 0 && (V.backgroundColor = L[(D - 1) % f.length]);
            }
        } else
          B.borderColor === void 0 && (V.borderColor = J), B.backgroundColor === void 0 && (V.backgroundColor = ["pie", "doughnut", "polarArea"].includes(W) ? f : J);
        return V;
      })
    }, X = {
      ...b,
      color: b.color ?? a,
      font: { ..._, ...b.font ?? {} },
      responsive: b.responsive ?? !0,
      animation: r ? !1 : b.animation
    }, G = { ...v };
    if (v.legend !== !1) {
      const A = v.legend ?? {}, k = A.labels ?? {};
      G.legend = {
        rtl: A.rtl ?? g,
        textDirection: A.textDirection ?? p,
        ...A,
        labels: { color: l, ...k }
      };
    }
    for (const A of ["title", "subtitle"]) {
      const k = v[A];
      k !== !1 && (G[A] = {
        color: A === "subtitle" ? l : a,
        ...k ?? {}
      });
    }
    if (v.tooltip !== !1) {
      const A = v.tooltip ?? {};
      G.tooltip = {
        rtl: A.rtl ?? g,
        textDirection: A.textDirection ?? p,
        titleColor: a,
        bodyColor: l,
        backgroundColor: d,
        borderColor: c,
        borderWidth: 1,
        ...A
      };
    }
    if (X.plugins = G, t.data.datasets.some((A) => {
      const k = String(A.type ?? t.type ?? "bar");
      return !["pie", "doughnut", "polarArea"].includes(k);
    })) {
      const k = { ...b.scales ?? {} };
      for (const B of ["x", "y"]) {
        const V = k[B];
        if (V === !1)
          continue;
        const W = V ?? {};
        k[B] = {
          ...W,
          grid: { color: h, ...W.grid ?? {} },
          ticks: { color: l, ...W.ticks ?? {} },
          border: { color: c, ...W.border ?? {} },
          ...W.title === void 0 ? {} : { title: { color: a, ...W.title } }
        };
      }
      X.scales = k;
    }
    return { ...t, data: T, options: X };
  }
  observeThemeChanges(t) {
    if (typeof MutationObserver < "u") {
      this._themeObserver = new MutationObserver((n) => {
        n.some((s) => this.affectsChartTheme(s)) && this.refreshTheme();
      });
      let e = t;
      for (; e; )
        this._themeObserver.observe(e, {
          attributes: !0,
          attributeOldValue: !0,
          attributeFilter: ["class", "style", "data-theme", "data-bui-theme"]
        }), e = e.parentElement;
    }
    for (const e of [
      "(forced-colors: active)",
      "(prefers-reduced-motion: reduce)",
      "(prefers-color-scheme: dark)"
    ]) {
      const n = window.matchMedia(e);
      n.addEventListener("change", this.refreshTheme), this._mediaQueries.push(n);
    }
  }
  affectsChartTheme(t) {
    if (t.attributeName !== "style" || !(t.target instanceof Element))
      return !0;
    const e = document.createElement("div");
    e.style.cssText = t.oldValue ?? "";
    const n = document.createElement("div");
    n.style.cssText = t.target.getAttribute("style") ?? "";
    const s = /* @__PURE__ */ new Set(["width", "height", "display", "box-sizing"]), o = /* @__PURE__ */ new Set();
    for (let r = 0; r < e.style.length; r++)
      o.add(e.style.item(r));
    for (let r = 0; r < n.style.length; r++)
      o.add(n.style.item(r));
    for (const r of o)
      if (!s.has(r) && (e.style.getPropertyValue(r) !== n.style.getPropertyValue(r) || e.style.getPropertyPriority(r) !== n.style.getPropertyPriority(r)))
        return !0;
    return !1;
  }
  refreshTheme = () => {
    !this._chart || !this._canvas || !this._currentConfig || this.applyConfiguration(this.applyTheme(this._currentConfig, this._canvas));
  };
  bindKeyboardAccessibility(t) {
    const e = t.parentElement;
    if (!e || !this._chart) return;
    const n = document.createElement("span"), s = document.createElement("span"), o = this._id + "-chart-keyboard-help", r = this._id + "-chart-keyboard-status", a = "position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0";
    n.id = o, n.textContent = getComputedStyle(t).direction === "rtl" ? "از چپ و راست برای حرکت بین داده‌ها و از بالا و پایین برای تغییر سری استفاده کنید. Home و End به ابتدا و انتها می‌روند؛ Escape انتخاب را پاک می‌کند." : "Use Left and Right to move between data points. Up and Down change the series. Home and End move to the first and last points. Escape clears the selection.", n.style.cssText = a, s.id = r, s.setAttribute("role", "status"), s.setAttribute("aria-live", "polite"), s.setAttribute("aria-atomic", "true"), s.style.cssText = a, e.append(n, s);
    const l = t.getAttribute("tabindex"), c = t.getAttribute("aria-keyshortcuts"), h = t.getAttribute("aria-describedby");
    t.hasAttribute("tabindex") || (t.tabIndex = 0), t.hasAttribute("aria-keyshortcuts") || t.setAttribute("aria-keyshortcuts", "ArrowLeft ArrowRight ArrowUp ArrowDown Home End Escape");
    const d = (h || "").split(" ").filter(Boolean);
    d.includes(o) || d.push(o), d.includes(r) || d.push(r), t.setAttribute("aria-describedby", d.join(" "));
    const u = (m, _) => {
      const b = this._chart?.data.datasets[m];
      if (!b) return;
      const x = (Array.isArray(b.data) ? b.data : [])[_], y = this._chart?.data.labels?.[_], M = typeof b.label == "string" && b.label.length > 0 ? b.label : "Series " + (m + 1);
      let w = String(x ?? "");
      if (x && typeof x == "object") {
        const C = x;
        "x" in C || "y" in C ? w = "x " + String(C.x ?? "") + ", y " + String(C.y ?? "") : "r" in C && (w = String(C.r));
      }
      const S = y == null ? "Data point " + (_ + 1) : String(y);
      s.textContent = M + ", " + S + ": " + w + ".";
    }, f = (m, _) => {
      const b = this._chart;
      if (!b) return;
      const v = b.data.datasets[m], x = Array.isArray(v?.data) ? v.data : [];
      if (!v || _ < 0 || _ >= x.length) return;
      this._selectedDatasetIndex = m, this._selectedDataIndex = _;
      const y = [{ datasetIndex: m, index: _ }];
      b.setActiveElements(y);
      const w = b.getDatasetMeta(m).data[_]?.getCenterPoint?.();
      w && b.tooltip?.setActiveElements(y, w), b.update("none"), u(m, _);
    }, g = () => {
      const m = this._chart;
      if (!m) return;
      const _ = m.data.datasets.findIndex((b) => Array.isArray(b.data) && b.data.length > 0);
      _ < 0 ? s.textContent = "No chart data is available." : f(_, 0);
    }, p = (m) => {
      if (m.altKey || m.ctrlKey || m.metaKey || !this._chart) return;
      if (m.key === "Escape") {
        m.preventDefault(), this._selectedDatasetIndex = -1, this._selectedDataIndex = -1, this._chart.setActiveElements([]), this._chart.tooltip?.setActiveElements([], { x: 0, y: 0 }), this._chart.update("none"), s.textContent = "Chart point selection cleared.";
        return;
      }
      const _ = Math.max(0, this._selectedDatasetIndex), b = Math.max(0, this._selectedDataIndex), v = this._chart.data.datasets[_]?.data;
      if (!(!Array.isArray(v) || v.length === 0)) {
        if (m.key === "Home" || m.key === "End") {
          m.preventDefault(), f(_, m.key === "Home" ? 0 : v.length - 1);
          return;
        }
        if (m.key === "ArrowLeft" || m.key === "ArrowRight") {
          m.preventDefault();
          const x = getComputedStyle(t).direction === "rtl", y = m.key === "ArrowRight" ? x ? -1 : 1 : x ? 1 : -1;
          f(_, Math.max(0, Math.min(v.length - 1, b + y)));
          return;
        }
        if (m.key === "ArrowUp" || m.key === "ArrowDown") {
          const x = m.key === "ArrowDown" ? 1 : -1, y = this._chart.data.datasets.map((S, C) => ({ index: C, length: Array.isArray(S.data) ? S.data.length : 0 })).filter((S) => S.length > b), M = y.findIndex((S) => S.index === _), w = Math.max(0, Math.min(y.length - 1, M + x));
          if (y.length === 0) return;
          m.preventDefault(), f(y[w].index, b);
        }
      }
    };
    t.addEventListener("focusin", g), t.addEventListener("keydown", p), document.activeElement === t && (this._selectedDatasetIndex >= 0 && this._selectedDataIndex >= 0 ? u(this._selectedDatasetIndex, this._selectedDataIndex) : g()), this._keyboardCleanup = () => {
      t.removeEventListener("focusin", g), t.removeEventListener("keydown", p), n.remove(), s.remove(), l === null ? t.removeAttribute("tabindex") : t.setAttribute("tabindex", l), c === null ? t.removeAttribute("aria-keyshortcuts") : t.setAttribute("aria-keyshortcuts", c), h === null ? t.removeAttribute("aria-describedby") : t.setAttribute("aria-describedby", h);
    };
  }
  keepKeyboardSelectionInRange() {
    const t = this._chart;
    if (!t || !this._canvas || this._selectedDatasetIndex < 0) return;
    const e = t.data.datasets[this._selectedDatasetIndex], n = Array.isArray(e?.data) ? e.data : [];
    if (n.length === 0) {
      this._selectedDatasetIndex = -1, this._selectedDataIndex = -1, t.setActiveElements([]), t.tooltip?.setActiveElements([], { x: 0, y: 0 });
      return;
    }
    this._selectedDataIndex = Math.min(this._selectedDataIndex, n.length - 1);
    const s = [{ datasetIndex: this._selectedDatasetIndex, index: this._selectedDataIndex }];
    t.setActiveElements(s);
    const r = t.getDatasetMeta(this._selectedDatasetIndex).data[this._selectedDataIndex]?.getCenterPoint?.();
    r && t.tooltip?.setActiveElements(s, r), t.update("none");
  }
  syncDatasets(t, e) {
    const n = t.data.datasets, s = e ?? [], o = /* @__PURE__ */ new Set(), r = /* @__PURE__ */ new Map(), a = (h) => {
      if (!(typeof h.label != "string" || h.label.length === 0))
        return String(h.type ?? "") + "\0" + h.label;
    };
    for (const h of n) {
      const d = a(h);
      if (d === void 0)
        continue;
      const u = r.get(d) ?? [];
      u.push(h), r.set(d, u);
    }
    const l = [
      "type",
      "data",
      "label",
      "backgroundColor",
      "borderColor",
      "borderWidth",
      "borderRadius",
      "borderSkipped",
      "fill",
      "tension"
    ], c = [];
    s.forEach((h, d) => {
      const u = a(h);
      let g = (u === void 0 ? void 0 : r.get(u))?.find((p) => !o.has(p));
      !g && d < n.length && !o.has(n[d]) && (g = n[d]), g ? o.add(g) : g = {};
      for (const p of l)
        Object.prototype.hasOwnProperty.call(h, p) ? g[p] = h[p] : delete g[p];
      for (const p of Object.keys(h))
        if (p === "data") {
          const m = h[p];
          g[p] = Array.isArray(m) ? [...m] : m;
        } else
          g[p] = h[p];
      c.push(g);
    }), t.data.datasets = c;
  }
  destroy() {
    this._keyboardCleanup?.(), this._keyboardCleanup = void 0, this._selectedDatasetIndex = -1, this._selectedDataIndex = -1, this._themeObserver?.disconnect(), this._themeObserver = void 0;
    for (const t of this._mediaQueries)
      t.removeEventListener("change", this.refreshTheme);
    this._mediaQueries.length = 0, this._chart?.destroy(), this._chart = void 0, this._canvas = void 0, this._currentConfig = void 0, Gt.instances.get(this._id) === this && Gt.instances.delete(this._id);
  }
  static create(t, e) {
    Gt.instances.get(e)?.destroy();
    const n = new Gt(t, e);
    return Gt.instances.set(e, n), n;
  }
}
function Yd(i) {
  return i && i.__esModule && Object.prototype.hasOwnProperty.call(i, "default") ? i.default : i;
}
var We = { exports: {} }, Gd = We.exports, Is;
function qd() {
  return Is || (Is = 1, (function(i) {
    (function(t, e) {
      var n = e(t);
      i.exports ? i.exports = n : t.Gauge = n;
    })(typeof window > "u" ? Gd : window, function(t, e) {
      var n = t.document, s = Array.prototype.slice, o = t.requestAnimationFrame || t.mozRequestAnimationFrame || t.webkitRequestAnimationFrame || t.msRequestAnimationFrame || function(l) {
        return setTimeout(l, 1e3 / 60);
      };
      function r(l) {
        var c = l.duration, h = 1, d = 60 * c, u = l.start || 0, f = l.end, g = f - u, p = l.step, m = l.easing || function(v) {
          return (v /= 0.5) < 1 ? 0.5 * Math.pow(v, 3) : 0.5 * (Math.pow(v - 2, 3) + 2);
        };
        function _() {
          var b = h / d, v = g * m(b) + u;
          p(v, h), h += 1, b < 1 && o(_);
        }
        o(_);
      }
      var a = /* @__PURE__ */ (function() {
        var l = "http://www.w3.org/2000/svg", c = {
          centerX: 50,
          centerY: 50
        }, h = {
          dialRadius: 40,
          dialStartAngle: 135,
          dialEndAngle: 45,
          value: 0,
          max: 100,
          min: 0,
          valueDialClass: "value",
          valueClass: "value-text",
          dialClass: "dial",
          gaugeClass: "gauge",
          showValue: !0,
          gaugeColor: null,
          label: function(b) {
            return Math.round(b);
          }
        };
        function d() {
          var b = arguments[0], v = s.call(arguments, 1);
          return v.forEach(function(x) {
            for (var y in x)
              x.hasOwnProperty(y) && (b[y] = x[y]);
          }), b;
        }
        function u(b, v, x) {
          var y = n.createElementNS(l, b);
          for (var M in v)
            y.setAttribute(M, v[M]);
          return x && x.forEach(function(w) {
            y.appendChild(w);
          }), y;
        }
        function f(b, v) {
          return b * v / 100;
        }
        function g(b, v, x) {
          var y = Number(b);
          return y > x ? x : y < v ? v : y;
        }
        function p(b, v, x) {
          var y = x - v, M = b - v;
          return 100 * M / y;
        }
        function m(b, v, x, y) {
          var M = y * Math.PI / 180;
          return {
            x: Math.round((b + x * Math.cos(M)) * 1e3) / 1e3,
            y: Math.round((v + x * Math.sin(M)) * 1e3) / 1e3
          };
        }
        function _(b, v, x) {
          var y = c.centerX, M = c.centerY;
          return {
            end: m(y, M, b, x),
            start: m(y, M, b, v)
          };
        }
        return function(v, x) {
          x = d({}, h, x);
          var y = v, M = x.max, w = x.min, S = g(x.value, w, M), C = x.dialRadius, L = x.showValue, D = x.dialStartAngle, T = x.dialEndAngle, X = x.valueDialClass, G = x.valueClass;
          x.valueLabelClass;
          var lt = x.dialClass, A = x.gaugeClass, k = x.color, B, V, W = x.label, J = x.viewBox, F;
          if (D < T) {
            console.log("WARN! startAngle < endAngle, Swapping");
            var K = D;
            D = T, T = K;
          }
          function z(Y, pt, ut, mt) {
            var Ct = _(Y, pt, ut), sn = Ct.start, on = Ct.end, $o = typeof mt > "u" ? 1 : mt;
            return [
              "M",
              sn.x,
              sn.y,
              "A",
              Y,
              Y,
              0,
              $o,
              1,
              on.x,
              on.y
            ].join(" ");
          }
          function it(Y) {
            B = u("text", {
              x: 50,
              y: 50,
              fill: "#999",
              class: G,
              "font-size": "100%",
              "font-family": "sans-serif",
              "font-weight": "normal",
              "text-anchor": "middle",
              "alignment-baseline": "middle",
              "dominant-baseline": "central"
            }), V = u("path", {
              class: X,
              fill: "none",
              stroke: "#666",
              "stroke-width": 2.5,
              d: z(C, D, D)
              // value of 0
            });
            var pt = f(100, 360 - Math.abs(D - T)), ut = pt <= 180 ? 0 : 1, mt = u("svg", { viewBox: J || "0 0 100 100", class: A }, [
              u("path", {
                class: lt,
                fill: "none",
                stroke: "#eee",
                "stroke-width": 2,
                d: z(C, D, T, ut)
              }),
              u("g", { class: "text-container" }, [B]),
              V
            ]);
            Y.appendChild(mt);
          }
          function nt(Y, pt) {
            var ut = p(Y, w, M), mt = f(ut, 360 - Math.abs(D - T)), Ct = mt <= 180 ? 0 : 1;
            L && (B.textContent = W.call(x, Y)), V.setAttribute("d", z(C, D, mt + D, Ct));
          }
          function dt(Y, pt) {
            var ut = k.call(x, Y), mt = pt * 1e3, Ct = "stroke " + mt + "ms ease";
            V.style.stroke = ut, V.style["-webkit-transition"] = Ct, V.style["-moz-transition"] = Ct, V.style.transition = Ct;
          }
          return F = {
            setMaxValue: function(Y) {
              M = Y, nt(S);
            },
            setValue: function(Y) {
              S = g(Y, w, M), k && dt(S, 0), nt(S);
            },
            setValueAnimated: function(Y, pt) {
              var ut = S;
              S = g(Y, w, M), ut !== S && (k && dt(S, pt), r({
                start: ut || 0,
                end: S,
                duration: pt || 1,
                step: function(mt, Ct) {
                  nt(mt);
                }
              }));
            },
            getValue: function() {
              return S;
            }
          }, it(y), F.setValue(S), F;
        };
      })();
      return a;
    });
  })(We)), We.exports;
}
var ki, Fs;
function Xd() {
  return Fs || (Fs = 1, ki = qd()), ki;
}
var Kd = Xd();
const Qd = /* @__PURE__ */ Yd(Kd);
class jo {
  constructor(t, e) {
    this._dotNetRef = t, this._id = e;
  }
  _dotNetRef;
  _id;
  _gauge;
  _container;
  _valueClass = "value-text";
  _showValue = !0;
  _min = 0;
  _max = 100;
  _currentValue = 0;
  _wasForcedColors;
  _labelText;
  _labelRequest = 0;
  _disposed = !1;
  _themeObserver;
  _mediaQueries = [];
  refreshTheme = () => this.applyTheme();
  init(t) {
    const e = document.getElementById(this._id);
    if (!(e instanceof HTMLElement))
      throw new Error("Gauge host element '" + this._id + "' was not found.");
    this._disposed = !1, this._container = e, this._labelRequest++, this._labelText = void 0, this._valueClass = t.valueClass ?? "value-text", this._showValue = t.showValue ?? !0, this._min = t.min ?? 0, this._max = t.max ?? 100, this._wasForcedColors = void 0;
    const n = {
      20: "var(--colorPaletteGreenBorder2, #107C10)",
      40: "var(--colorPaletteMarigoldBorder2, #EAA300)",
      60: "var(--colorPaletteDarkOrangeBorder2, #DA3B01)",
      100: "var(--colorPaletteRedBorder2, #C50F1F)"
    }, s = Object.entries(t.colors ?? n).map(([r, a]) => [Number(r), a]).filter(([r, a]) => Number.isFinite(r) && typeof a == "string" && a.trim().length > 0 && (typeof CSS > "u" || !CSS.supports || CSS.supports("stroke", a))), o = (s.length > 0 ? s : Object.entries(n).map(([r, a]) => [Number(r), a])).sort(([r], [a]) => r - a);
    this._gauge = Qd(e, {
      min: t.min ?? 0,
      max: t.max ?? 100,
      dialStartAngle: t.startAngle ?? 135,
      dialEndAngle: t.endAngle ?? 45,
      radius: t.radius ?? 40,
      showValue: t.showValue ?? !0,
      gaugeClass: t.gaugeClass ?? void 0,
      dialClass: t.dialClass ?? void 0,
      valueDialClass: t.valueDialClass ?? void 0,
      valueClass: this._valueClass,
      viewBox: t.viewBox ?? void 0,
      label: (r) => this._labelText ?? Math.round(r).toString() + "/" + (t.max ?? 100).toString(),
      color: (r) => {
        for (const [a, l] of o)
          if (r < a)
            return l;
        return o[o.length - 1][1];
      }
    }), this.applySvgPresentation(), this.observeThemeChanges(e);
  }
  /**
   * svg-gauge exposes value updates but no options-update API. Rebuild only
   * its owned SVG subtree; the Blazor host element and its accessibility
   * attributes remain stable.
   */
  update(t) {
    this.ensureInitialized(), this.clearSvg(), this.init(t);
  }
  setValue(t) {
    this.ensureInitialized();
    const e = this.normalizeValue(t);
    this._currentValue = e, this._gauge.setValue(e), this.applyTheme(), this.updateLabelAsync(e);
  }
  setValueAnimated(t, e = 1) {
    if (this.ensureInitialized(), this.prefersReducedMotion()) {
      this.setValue(t);
      return;
    }
    const n = this.normalizeValue(t);
    this._currentValue = n, this._gauge.setValueAnimated(n, e), this.applyTheme(), this.updateLabelAsync(n);
  }
  destroy() {
    this._disposed || (this._disposed = !0, this.clearSvg(), this._container = void 0);
  }
  clearSvg() {
    this._themeObserver?.disconnect(), this._themeObserver = void 0;
    for (const t of this._mediaQueries)
      t.removeEventListener("change", this.refreshTheme);
    this._mediaQueries.length = 0, this._labelRequest++, this._labelText = void 0, this._gauge = void 0, this._container?.replaceChildren(), this._container?.removeAttribute("aria-valuetext");
  }
  ensureInitialized() {
    if (!this._gauge || !this._container || this._disposed)
      throw new Error("Gauge not initialized. Call init() first.");
  }
  normalizeValue(t) {
    if (!Number.isFinite(t))
      throw new RangeError("Gauge value must be finite.");
    return Math.min(this._max, Math.max(this._min, t));
  }
  prefersReducedMotion() {
    return typeof window.matchMedia == "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }
  applySvgPresentation() {
    const t = this._container?.querySelector("svg");
    if (!t)
      return;
    const e = t.querySelectorAll("path"), n = e.item(0), s = e.item(1);
    n?.setAttribute("stroke-width", "9"), s?.setAttribute("stroke-width", "9"), s?.setAttribute("stroke-linecap", "round"), t.setAttribute("aria-hidden", "true"), t.setAttribute("focusable", "false"), t.style.display = "block", t.style.width = "100%", t.style.maxWidth = "100%", t.style.height = "auto", this.applyTheme();
  }
  observeThemeChanges(t) {
    if (typeof MutationObserver < "u") {
      this._themeObserver = new MutationObserver((n) => {
        n.some((s) => s.attributeName !== "style" || this.affectsTheme(s)) && this.applyTheme();
      });
      let e = t;
      for (; e; )
        this._themeObserver.observe(e, {
          attributes: !0,
          attributeOldValue: !0,
          attributeFilter: ["class", "style", "data-theme", "data-bui-theme"]
        }), e = e.parentElement;
    }
    if (typeof window.matchMedia == "function")
      for (const e of [
        "(forced-colors: active)",
        "(prefers-color-scheme: dark)",
        "(prefers-reduced-motion: reduce)"
      ]) {
        const n = window.matchMedia(e);
        n.addEventListener("change", this.refreshTheme), this._mediaQueries.push(n);
      }
  }
  affectsTheme(t) {
    if (t.attributeName !== "style" || !(t.target instanceof HTMLElement))
      return !0;
    const e = document.createElement("div");
    e.style.cssText = t.oldValue ?? "";
    const n = document.createElement("div");
    n.style.cssText = t.target.getAttribute("style") ?? "";
    const s = /* @__PURE__ */ new Set(["width", "height", "display", "box-sizing"]), o = /* @__PURE__ */ new Set();
    for (let r = 0; r < e.style.length; r++)
      o.add(e.style.item(r));
    for (let r = 0; r < n.style.length; r++)
      o.add(n.style.item(r));
    for (const r of o)
      if (!s.has(r) && (e.style.getPropertyValue(r) !== n.style.getPropertyValue(r) || e.style.getPropertyPriority(r) !== n.style.getPropertyPriority(r)))
        return !0;
    return !1;
  }
  applyTheme() {
    const t = this._container?.querySelector("svg");
    if (!t)
      return;
    const e = typeof window.matchMedia == "function" && window.matchMedia("(forced-colors: active)").matches, n = t.querySelectorAll("path"), s = n.item(0), o = n.item(1), r = t.querySelector("text");
    s && s.setAttribute(
      "stroke",
      e ? "CanvasText" : "var(--colorNeutralStroke2, #E1DFDD)"
    ), o && e ? o.style.stroke = "Highlight" : o && this._wasForcedColors === !0 && this._gauge?.setValue(this._currentValue), this._wasForcedColors = e, r && (r.setAttribute(
      "fill",
      e ? "CanvasText" : "var(--colorNeutralForeground1, #242424)"
    ), r.setAttribute(
      "font-family",
      "var(--fontFamilyBase, system-ui, sans-serif)"
    ));
  }
  async updateLabelAsync(t) {
    const e = ++this._labelRequest;
    try {
      const n = await this._dotNetRef.invokeMethodAsync("GetLabelAsync", t);
      if (this._disposed || e !== this._labelRequest || typeof n != "string")
        return;
      this._labelText = n;
      const s = this._container;
      if (this._showValue) {
        const o = this._valueClass.split(/\s+/).filter(Boolean)[0], r = o ? s?.getElementsByClassName(o).item(0) : null;
        r ? r.textContent = n : this._gauge?.setValue(t);
      }
      s?.setAttribute("aria-valuetext", n);
    } catch {
    }
  }
  static create(t, e) {
    return new jo(t, e);
  }
}
export {
  Gt as ChartJs,
  jo as Gauge
};
