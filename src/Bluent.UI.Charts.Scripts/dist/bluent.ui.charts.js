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
function os(i) {
  return Lt(zt(i * 100), 0, 100);
}
function zn(i, t) {
  if (i === void 0)
    return 255;
  const e = i === "none" ? 0 : +i;
  return t ? de(e) : tt(e);
}
var nt = {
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
}, Ci = [..."0123456789ABCDEF"], Uo = (i) => Ci[i & 15], Yo = (i) => Ci[(i & 240) >> 4] + Ci[i & 15], Se = (i) => (i & 240) >> 4 === (i & 15), Go = (i) => Se(i.r) && Se(i.g) && Se(i.b) && Se(i.a);
function qo(i) {
  if (i[0] !== "#")
    return;
  const t = i.length;
  if (t === 4 || t === 5)
    return {
      a: t === 5 ? nt[i[4]] << 4 | nt[i[4]] : 255,
      b: nt[i[3]] << 4 | nt[i[3]],
      g: nt[i[2]] << 4 | nt[i[2]],
      r: nt[i[1]] << 4 | nt[i[1]]
    };
  if (t === 7 || t === 9)
    return {
      a: t === 9 ? nt[i[7]] << 4 | nt[i[8]] : 255,
      b: nt[i[5]] << 4 | nt[i[6]],
      g: nt[i[3]] << 4 | nt[i[4]],
      r: nt[i[1]] << 4 | nt[i[2]]
    };
}
var Ko = (i, t) => i < 255 ? t(i) : "";
function Xo(i) {
  const t = i && Go(i) ? Uo : Yo;
  return i ? `#${t(i.r)}${t(i.g)}${t(i.b)}${Ko(i.a, t)}` : void 0;
}
var Qo = /^(hsla?|hwb|hsv)\(\s*([-+.e\d]+)(?:deg)?[\s,]+([-+.e\d]+)%[\s,]+([-+.e\d]+)%(?:[\s,/]+([-+.e\d]+)(%)?)?\s*\)$/;
function Je(i, t, e) {
  const s = t * Math.min(e, 1 - e), n = (o, r = (o + i / 30) % 12) => e - s * Math.max(Math.min(r - 3, 9 - r, 1), -1);
  return [n(0), n(8), n(4)];
}
function Jo(i, t, e) {
  const s = (n, o = (n + i / 60) % 6) => e - e * t * Math.max(Math.min(o, 4 - o, 1), 0);
  return [s(5), s(3), s(1)];
}
function Zo(i, t, e) {
  const s = Je(i, 1, 0.5);
  let n;
  for (t + e > 1 && (n = 1 / (t + e), t *= n, e *= n), n = 0; n < 3; n++)
    s[n] *= 1 - t - e, s[n] += t;
  return s;
}
function tr(i, t, e, s, n) {
  return i === n ? (t - e) / s + (t < e ? 6 : 0) : t === n ? (e - i) / s + 2 : (i - t) / s + 4;
}
function Ni(i) {
  const e = i.r / 255, s = i.g / 255, n = i.b / 255, o = Math.max(e, s, n), r = Math.min(e, s, n), a = (o + r) / 2;
  let l = 0, c = 0, h;
  return o !== r && (h = o - r, c = a > 0.5 ? h / (2 - o - r) : h / (o + r), l = tr(e, s, n, h, o), l = l * 60 + 0.5), [l | 0, c || 0, a];
}
function Wi(i, t, e, s) {
  return (Array.isArray(t) ? i(t[0], t[1], t[2]) : i(t, e, s)).map(tt);
}
function er(i, t, e) {
  return Wi(Je, i, t, e);
}
function ir(i, t, e) {
  return Wi(Zo, i, t, e);
}
function sr(i, t, e) {
  return Wi(Jo, i, t, e);
}
function Bn(i) {
  return (i % 360 + 360) % 360;
}
function nr(i) {
  const t = Qo.exec(i);
  let e;
  if (!t)
    return;
  const s = zn(t[5], t[6]), n = Bn(+t[2]), o = +t[3] / 100, r = +t[4] / 100;
  return t[1] === "hwb" ? e = ir(n, o, r) : t[1] === "hsv" ? e = sr(n, o, r) : e = er(n, o, r), {
    a: s,
    b: e[2],
    g: e[1],
    r: e[0]
  };
}
function or(i, t) {
  const e = Ni(i), s = Je(Bn(e[0] + t), e[1], e[2]);
  i.r = tt(s[0]), i.g = tt(s[1]), i.b = tt(s[2]);
}
function rr(i) {
  if (!i)
    return;
  const t = Ni(i), e = t[0], s = os(t[1]), n = os(t[2]);
  return i.a < 255 ? `hsla(${e}, ${s}%, ${n}%, ${gt(i.a)})` : `hsl(${e}, ${s}%, ${n}%)`;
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
  const s = Ot(gt(i.r)), n = Ot(gt(i.g)), o = Ot(gt(i.b));
  return {
    a: i.a + e * (t.a - i.a),
    b: tt(te(o + e * (Ot(gt(t.b)) - o))),
    g: tt(te(n + e * (Ot(gt(t.g)) - n))),
    r: tt(te(s + e * (Ot(gt(t.r)) - s)))
  };
}
var dr = /^oklch\(\s*([-+.e\d]+|none)(%)?[\s,]+([-+.e\d]+|none)(%)?[\s,]+([-+.e\d]+|none)(deg|rad|grad|turn)?(?:[\s,/]+([-+.e\d]+|none)(%)?)?\s*\)$/, ur = {
  deg: 1,
  grad: 0.9,
  rad: 180 / Math.PI,
  turn: 360
};
function fr(i, t, e) {
  const s = Ot(i / 255), n = Ot(t / 255), o = Ot(e / 255), r = Math.cbrt(0.4122214708 * s + 0.5363325363 * n + 0.0514459929 * o), a = Math.cbrt(0.2119034982 * s + 0.6806995451 * n + 0.1073969566 * o), l = Math.cbrt(0.0883024619 * s + 0.2817188376 * n + 0.6299787005 * o);
  return [
    0.2104542553 * r + 0.793617785 * a - 0.0040720468 * l,
    1.9779984951 * r - 2.428592205 * a + 0.4505937099 * l,
    0.0259040371 * r + 0.7827717662 * a - 0.808675766 * l
  ];
}
function gr(i, t, e) {
  const s = i + 0.3963377774 * t + 0.2158037573 * e, n = i - 0.1055613458 * t - 0.0638541728 * e, o = i - 0.0894841775 * t - 1.291485548 * e, r = s * s * s, a = n * n * n, l = o * o * o;
  return [
    te(4.0767416621 * r - 3.3077115913 * a + 0.2309699292 * l),
    te(-1.2684380046 * r + 2.6097574011 * a - 0.3413193965 * l),
    te(-0.0041960863 * r - 0.7034186147 * a + 1.707614701 * l)
  ];
}
function pr(i) {
  const [t, e, s] = fr(i.r, i.g, i.b), n = Math.hypot(e, s);
  let o = 0;
  return n >= 1e-4 && (o = Math.atan2(s, e) * 180 / Math.PI, o < 0 && (o += 360)), [t, n, o];
}
function mr(i, t, e) {
  let s, n, o;
  Array.isArray(i) ? (s = i[0], n = i[1], o = i[2]) : (s = i, n = t, o = e);
  const r = o * Math.PI / 180, a = gr(s, n * Math.cos(r), n * Math.sin(r));
  return a[0] = tt(a[0]), a[1] = tt(a[1]), a[2] = tt(a[2]), a;
}
function li(i) {
  return i === "none" ? 0 : +i;
}
function br(i) {
  const t = dr.exec(i);
  if (!t)
    return;
  const e = li(t[1]), s = Lt(t[2] ? e / 100 : e, 0, 1), n = li(t[3]), o = Math.max(t[4] ? n / 100 * 0.4 : n, 0), r = li(t[5]) * (t[6] ? ur[t[6]] : 1), a = zn(t[7], !!t[8]), l = mr(s, o, r);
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
  const [t, e, s] = pr(i), n = Math.round(t * 1e4) / 1e4, o = Math.round(e * 1e4) / 1e4, r = Math.round(s * 100) / 100;
  return i.a < 255 ? `oklch(${n} ${o} ${r} / ${gt(i.a)})` : `oklch(${n} ${o} ${r})`;
}
var Ae = String.raw`([-+]?(?:\d*\.\d+|\d+)(?:[eE][-+]?\d+)?)`, xr = new RegExp(
  String.raw`^rgba?\(\s*${Ae}(%)?[\s,]+${Ae}(%)?[\s,]+${Ae}(%)?(?:[\s,/]+${Ae}(%)?)?\s*\)$`
);
function yr(i) {
  const t = xr.exec(i);
  let e = 255, s, n, o;
  if (t) {
    if (t[7] !== void 0) {
      const r = +t[7];
      e = t[8] ? de(r) : Lt(r * 255, 0, 255);
    }
    return s = +t[1], n = +t[3], o = +t[5], s = t[2] ? de(s) : zt(Lt(s, 0, 255)), n = t[4] ? de(n) : zt(Lt(n, 0, 255)), o = t[6] ? de(o) : zt(Lt(o, 0, 255)), {
      a: e,
      b: o,
      g: n,
      r: s
    };
  }
}
function vr(i) {
  return i && (i.a < 255 ? `rgba(${i.r}, ${i.g}, ${i.b}, ${gt(i.a)})` : `rgb(${i.r}, ${i.g}, ${i.b})`);
}
var Mr = /\/\*[\s\S]*?\*\//g;
function De(i, t, e) {
  if (i) {
    const s = Ni(i);
    s[t] = Math.max(0, Math.min(s[t] + s[t] * e, t === 0 ? 360 : 1));
    const n = Je(s[0], s[1], s[2]);
    i.r = tt(n[0]), i.g = tt(n[1]), i.b = tt(n[2]);
  }
}
function Vn(i, t) {
  return i && Object.assign(t || {}, i);
}
function rs(i) {
  let t = { a: 255, b: 0, g: 0, r: 0 };
  return Array.isArray(i) ? i.length >= 3 && (t = { a: 255, b: i[2], g: i[1], r: i[0] }, i.length > 3 && (t.a = tt(i[3]))) : (t = Vn(i, { a: 1, b: 0, g: 0, r: 0 }), t.a = tt(t.a)), t;
}
function wr(i) {
  const t = (i.indexOf("/*") === -1 ? i : i.replace(Mr, "")).trim(), e = t.charAt(0);
  return e === "r" ? yr(t) : e === "o" ? br(t) : nr(t);
}
var Nn = class Ai {
  /**
   * constructor
   * @param input
   */
  constructor(t) {
    if (t instanceof Ai)
      return t;
    const e = typeof t;
    let s;
    e === "object" ? s = rs(t) : e === "string" && (s = qo(t) || cr(t) || wr(t)), this.h = s, this.i = !!s;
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
    const t = Vn(this.h);
    return t && (t.a = gt(t.a)), t;
  }
  /**
   * @param obj - the color
   */
  set rgb(t) {
    this.h = rs(t);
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
    return this.i ? Xo(this.h) : void 0;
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
      const s = this.h, n = t.h, o = gt(s.a), r = gt(n.a), a = 2 * e - 1, l = o - r, c = ((a * l === -1 ? a : (a + l) / (1 + a * l)) + 1) / 2, h = 1 - c;
      s.r = 255 & c * s.r + h * n.r + 0.5, s.g = 255 & c * s.g + h * n.g + 0.5, s.b = 255 & c * s.b + h * n.b + 0.5, s.a = tt(e * o + (1 - e) * r);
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
function as(i) {
  return Hi(i) ? i : new Nn(i);
}
function ci(i) {
  return Hi(i) ? i : new Nn(i).saturate(0.5).darken(0.1).hexString();
}
function At() {
}
const kr = /* @__PURE__ */ (() => {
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
const Sr = (i, t) => typeof i == "string" && i.endsWith("%") ? parseFloat(i) / 100 : +i / t, Wn = (i, t) => typeof i == "string" && i.endsWith("%") ? parseFloat(i) / 100 * t : +i;
function $(i, t, e) {
  if (i && typeof i.call == "function")
    return i.apply(e, t);
}
function H(i, t, e, s) {
  let n, o, r;
  if (R(i))
    for (o = i.length, n = 0; n < o; n++)
      t.call(e, i[n], n);
  else if (O(i))
    for (r = Object.keys(i), o = r.length, n = 0; n < o; n++)
      t.call(e, i[r[n]], r[n]);
}
function He(i, t) {
  let e, s, n, o;
  if (!i || !t || i.length !== t.length)
    return !1;
  for (e = 0, s = i.length; e < s; ++e)
    if (n = i[e], o = t[e], n.datasetIndex !== o.datasetIndex || n.index !== o.index)
      return !1;
  return !0;
}
function je(i) {
  if (R(i))
    return i.map(je);
  if (O(i)) {
    const t = /* @__PURE__ */ Object.create(null), e = Object.keys(i), s = e.length;
    let n = 0;
    for (; n < s; ++n)
      t[e[n]] = je(i[e[n]]);
    return t;
  }
  return i;
}
function Hn(i) {
  return [
    "__proto__",
    "prototype",
    "constructor"
  ].indexOf(i) === -1;
}
function jn(i, t, e, s) {
  if (!Hn(i))
    return;
  const n = t[i], o = e[i];
  O(n) && O(o) ? be(n, o, s) : t[i] = je(o);
}
function be(i, t, e) {
  const s = R(t) ? t : [
    t
  ], n = s.length;
  if (!O(i))
    return i;
  e = e || {};
  const o = e.merger || jn;
  let r;
  for (let a = 0; a < n; ++a) {
    if (r = s[a], !O(r))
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
  if (!Hn(i))
    return;
  const s = t[i], n = e[i];
  O(s) && O(n) ? wt(s, n) : Object.prototype.hasOwnProperty.call(t, i) || (t[i] = je(n));
}
const _e = /* @__PURE__ */ Object.create(null);
_e[""] = (i) => i;
_e.x = (i) => i.x;
_e.y = (i) => i.y;
function Ar(i) {
  const t = i.split("."), e = [];
  let s = "";
  for (const n of t)
    s += n, s.endsWith("\\") ? s = s.slice(0, -1) + "." : (e.push(s), s = "");
  return e;
}
function Dr(i) {
  const t = Ar(i);
  return (e) => {
    for (const s of t) {
      if (s === "")
        break;
      e = e && e[s];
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
const xe = (i) => typeof i < "u", St = (i) => typeof i == "function", ls = (i, t) => {
  if (i.size !== t.size)
    return !1;
  for (const e of i)
    if (!t.has(e))
      return !1;
  return !0;
};
function $n(i, t) {
  return i.type === "mouseup" ? !t || !t.includes("click") : i.type === "click" || i.type === "contextmenu";
}
function Un(i, t, e) {
  return i && (!t || e);
}
function $i(i, t) {
  return Object.prototype.hasOwnProperty.call(i, t);
}
function Ze(i) {
  return !!i && St(i.getPointPositionForValue);
}
const I = Math.PI, N = 2 * I, Pr = N + I, $e = Number.POSITIVE_INFINITY, Or = I / 180, q = I / 2, Wt = I / 4, cs = I * 2 / 3, Tt = Math.log10, kt = Math.sign;
function Ue(i, t, e) {
  return Math.abs(i - t) < e;
}
function hs(i) {
  const t = Math.round(i);
  i = Ue(i, t, i / 1e3) ? t : i;
  const e = Math.pow(10, Math.floor(Tt(i))), s = i / e;
  return (s <= 1 ? 1 : s <= 2 ? 2 : s <= 5 ? 5 : 10) * e;
}
function Tr(i) {
  const t = [], e = Math.sqrt(i);
  let s;
  for (s = 1; s < e; s++)
    i % s === 0 && (t.push(s), t.push(i / s));
  return e === (e | 0) && t.push(e), t.sort((n, o) => n - o).pop(), t;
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
function Yn(i, t, e) {
  let s, n, o;
  for (s = 0, n = i.length; s < n; s++)
    o = i[s][e], isNaN(o) || (t.min = Math.min(t.min, o), t.max = Math.max(t.max, o));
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
function Gn(i, t) {
  const e = t.x - i.x, s = t.y - i.y, n = Math.sqrt(e * e + s * s);
  let o = Math.atan2(s, e);
  return o < -0.5 * I && (o += N), {
    angle: o,
    distance: n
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
function ye(i, t, e, s) {
  const n = ot(i), o = ot(t), r = ot(e), a = ot(o - n), l = ot(r - n), c = ot(n - o), h = ot(n - r);
  return n === o || n === r || s && o === r || a > l && c < h;
}
function Z(i, t, e) {
  return Math.max(t, Math.min(e, i));
}
function Ir(i) {
  return Z(i, -32768, 32767);
}
function Et(i, t, e, s = 1e-6) {
  return i >= Math.min(t, e) - s && i <= Math.max(t, e) + s;
}
function Fr(i) {
  return !i || E(i.size) || E(i.family) ? null : (i.style ? i.style + " " : "") + (i.weight ? i.weight + " " : "") + i.size + "px " + i.family;
}
function Ye(i, t, e, s, n) {
  let o = t[n];
  return o || (o = t[n] = i.measureText(n).width, e.push(n)), o > s && (s = o), s;
}
function zr(i, t, e, s) {
  s = s || {};
  let n = s.data = s.data || {}, o = s.garbageCollect = s.garbageCollect || [];
  s.font !== t && (n = s.data = {}, o = s.garbageCollect = [], s.font = t), i.save(), i.font = t;
  let r = 0;
  const a = e.length;
  let l, c, h, d, u;
  for (l = 0; l < a; l++)
    if (d = e[l], d != null && !R(d))
      r = Ye(i, n, o, r, d);
    else if (R(d))
      for (c = 0, h = d.length; c < h; c++)
        u = d[c], u != null && !R(u) && (r = Ye(i, n, o, r, u));
  i.restore();
  const f = o.length / 2;
  if (f > e.length) {
    for (l = 0; l < f; l++)
      delete n[o[l]];
    o.splice(0, f);
  }
  return r;
}
function Ht(i, t, e) {
  const s = i.currentDevicePixelRatio, n = e !== 0 ? Math.max(e / 2, 0.5) : 0;
  return Math.round((t - n) * s) / s + n;
}
function ds(i, t) {
  !t && !i || (t = t || i.getContext("2d"), t.save(), t.resetTransform(), t.clearRect(0, 0, i.width, i.height), t.restore());
}
function Pi(i, t, e, s) {
  qn(i, t, e, s, null);
}
function qn(i, t, e, s, n) {
  let o, r, a, l, c, h, d, u;
  const f = t.pointStyle, g = t.rotation, p = t.radius;
  let m = (g || 0) * Or;
  if (f && typeof f == "object" && (o = f.toString(), o === "[object HTMLImageElement]" || o === "[object HTMLCanvasElement]")) {
    i.save(), i.translate(e, s), i.rotate(m), i.drawImage(f, -f.width / 2, -f.height / 2, f.width, f.height), i.restore();
    return;
  }
  if (!(isNaN(p) || p <= 0)) {
    switch (i.beginPath(), f) {
      default:
        n ? i.ellipse(e, s, n / 2, p, 0, 0, N) : i.arc(e, s, p, 0, N), i.closePath();
        break;
      case "triangle":
        h = n ? n / 2 : p, i.moveTo(e + Math.sin(m) * h, s - Math.cos(m) * p), m += cs, i.lineTo(e + Math.sin(m) * h, s - Math.cos(m) * p), m += cs, i.lineTo(e + Math.sin(m) * h, s - Math.cos(m) * p), i.closePath();
        break;
      case "rectRounded":
        c = p * 0.516, l = p - c, r = Math.cos(m + Wt) * l, d = Math.cos(m + Wt) * (n ? n / 2 - c : l), a = Math.sin(m + Wt) * l, u = Math.sin(m + Wt) * (n ? n / 2 - c : l), i.arc(e - d, s - a, c, m - I, m - q), i.arc(e + u, s - r, c, m - q, m), i.arc(e + d, s + a, c, m, m + q), i.arc(e - u, s + r, c, m + q, m + I), i.closePath();
        break;
      case "rect":
      case "rectRot":
        if (f === "rect") {
          if (!g) {
            l = Math.SQRT1_2 * p, h = n ? n / 2 : l, i.rect(e - h, s - l, 2 * h, 2 * l);
            break;
          }
          m += Wt;
        }
        d = Math.cos(m) * (n ? n / 2 : p), r = Math.cos(m) * p, a = Math.sin(m) * p, u = Math.sin(m) * (n ? n / 2 : p), i.moveTo(e - d, s - a), i.lineTo(e + u, s - r), i.lineTo(e + d, s + a), i.lineTo(e - u, s + r), i.closePath();
        break;
      case "crossRot":
      case "cross":
        f === "crossRot" && (m += Wt), d = Math.cos(m) * (n ? n / 2 : p), r = Math.cos(m) * p, a = Math.sin(m) * p, u = Math.sin(m) * (n ? n / 2 : p), i.moveTo(e - d, s - a), i.lineTo(e + d, s + a), i.moveTo(e + u, s - r), i.lineTo(e - u, s + r);
        break;
      case "star":
        d = Math.cos(m) * (n ? n / 2 : p), r = Math.cos(m) * p, a = Math.sin(m) * p, u = Math.sin(m) * (n ? n / 2 : p), i.moveTo(e - d, s - a), i.lineTo(e + d, s + a), i.moveTo(e + u, s - r), i.lineTo(e - u, s + r), m += Wt, d = Math.cos(m) * (n ? n / 2 : p), r = Math.cos(m) * p, a = Math.sin(m) * p, u = Math.sin(m) * (n ? n / 2 : p), i.moveTo(e - d, s - a), i.lineTo(e + d, s + a), i.moveTo(e + u, s - r), i.lineTo(e - u, s + r);
        break;
      case "line":
        r = n ? n / 2 : Math.cos(m) * p, a = Math.sin(m) * p, i.moveTo(e - r, s - a), i.lineTo(e + r, s + a);
        break;
      case "dash":
        i.moveTo(e, s), i.lineTo(e + Math.cos(m) * (n ? n / 2 : p), s + Math.sin(m) * p);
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
function Br(i, t, e, s, n) {
  if (!t)
    return i.lineTo(e.x, e.y);
  if (n === "middle") {
    const o = (t.x + e.x) / 2;
    i.lineTo(o, t.y), i.lineTo(o, e.y);
  } else n === "after" != !!s ? i.lineTo(t.x, e.y) : i.lineTo(e.x, t.y);
  i.lineTo(e.x, e.y);
}
function Vr(i, t, e, s) {
  if (!t)
    return i.lineTo(e.x, e.y);
  i.bezierCurveTo(s ? t.cp1x : t.cp2x, s ? t.cp1y : t.cp2y, s ? e.cp2x : e.cp1x, s ? e.cp2y : e.cp1y, e.x, e.y);
}
function Nr(i, t) {
  t.translation && i.translate(t.translation[0], t.translation[1]), E(t.rotation) || i.rotate(t.rotation), t.color && (i.fillStyle = t.color), t.textAlign && (i.textAlign = t.textAlign), t.textBaseline && (i.textBaseline = t.textBaseline);
}
function Wr(i, t, e, s, n) {
  if (n.strikethrough || n.underline) {
    const o = i.measureText(s), r = t - o.actualBoundingBoxLeft, a = t + o.actualBoundingBoxRight, l = e - o.actualBoundingBoxAscent, c = e + o.actualBoundingBoxDescent, h = n.strikethrough ? (l + c) / 2 : c;
    i.strokeStyle = i.fillStyle, i.beginPath(), i.lineWidth = n.decorationWidth || 2, i.moveTo(r, h), i.lineTo(a, h), i.stroke();
  }
}
function Hr(i, t) {
  const e = i.fillStyle;
  i.fillStyle = t.color, i.fillRect(t.left, t.top, t.width, t.height), i.fillStyle = e;
}
function Kt(i, t, e, s, n, o = {}) {
  const r = R(t) ? t : [
    t
  ], a = o.strokeWidth > 0 && o.strokeColor !== "";
  let l, c;
  for (i.save(), i.font = n.string, Nr(i, o), l = 0; l < r.length; ++l)
    c = r[l], o.backdrop && Hr(i, o.backdrop), a && (o.strokeColor && (i.strokeStyle = o.strokeColor), E(o.strokeWidth) || (i.lineWidth = o.strokeWidth), i.strokeText(c, e, s, o.maxWidth)), i.fillText(c, e, s, o.maxWidth), Wr(i, e, s, c, o), s += Number(n.lineHeight);
  i.restore();
}
function ve(i, t) {
  const { x: e, y: s, w: n, h: o, radius: r } = t;
  i.arc(e + r.topLeft, s + r.topLeft, r.topLeft, 1.5 * I, I, !0), i.lineTo(e, s + o - r.bottomLeft), i.arc(e + r.bottomLeft, s + o - r.bottomLeft, r.bottomLeft, I, q, !0), i.lineTo(e + n - r.bottomRight, s + o), i.arc(e + n - r.bottomRight, s + o - r.bottomRight, r.bottomRight, q, 0, !0), i.lineTo(e + n, s + r.topRight), i.arc(e + n - r.topRight, s + r.topRight, r.topRight, 0, -q, !0), i.lineTo(e + r.topLeft, s);
}
function jr(i, t, e) {
  let s = i.length - 1, n = 0;
  for (; s - n > 1; ) {
    const o = n + s >> 1;
    i[o] < t ? n = o : s = o;
  }
  return {
    lo: n,
    hi: s
  };
}
function Mt(i, t, e, s) {
  let n = i.length - 1, o = 0;
  for (; n - o > 1; ) {
    const r = o + n >> 1, a = i[r][t];
    a < e || s && a === e && i[r + 1][t] === e ? o = r : n = r;
  }
  return {
    lo: o,
    hi: n
  };
}
function $r(i, t, e) {
  let s = i.length - 1, n = 0;
  for (; s - n > 1; ) {
    const o = n + s >> 1;
    i[o][t] >= e ? n = o : s = o;
  }
  return {
    lo: n,
    hi: s
  };
}
function Ur(i, t, e) {
  let s = 0, n = i.length;
  for (; s < n && i[s] < t; )
    s++;
  for (; n > s && i[n - 1] > e; )
    n--;
  return s > 0 || n < i.length ? i.slice(s, n) : i;
}
const Kn = [
  "push",
  "pop",
  "shift",
  "splice",
  "unshift"
];
function Yr(i, t, e) {
  const s = i.length, n = e[0], o = () => {
    const l = Math.trunc(+n) || 0;
    return e[0] = l < 0 ? Math.max(s + l, 0) : Math.min(l, s), e[0];
  }, r = t === Array.prototype.splice;
  if (r && n !== null && (typeof n == "object" || typeof n == "function") ? e[0] = {
    valueOf: o
  } : o(), !r) {
    const l = s - e[0];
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
  }), Kn.forEach((e) => {
    const s = "_onData" + ji(e), n = i[e];
    Object.defineProperty(i, e, {
      configurable: !0,
      enumerable: !1,
      value(...o) {
        const r = e === "splice" && o.length ? Yr(this, n, o) : n.apply(this, o);
        return i._chartjs.listeners.forEach((a) => {
          typeof a[s] == "function" && a[s](...o);
        }), r;
      }
    });
  });
}
function us(i, t) {
  const e = i._chartjs;
  if (!e)
    return;
  const s = e.listeners, n = s.indexOf(t);
  n !== -1 && s.splice(n, 1), !(s.length > 0) && (Kn.forEach((o) => {
    delete i[o];
  }), delete i._chartjs);
}
function Xn(i) {
  const t = new Set(i);
  return t.size === i.length ? i : Array.from(t);
}
function Yi(i, t = [
  ""
], e, s, n = () => i[0]) {
  const o = e || i;
  typeof s > "u" && (s = to("_fallback", i));
  const r = {
    [Symbol.toStringTag]: "Object",
    _cacheable: !0,
    _scopes: i,
    _rootScopes: o,
    _fallback: s,
    _getTarget: n,
    override: (a) => Yi([
      a,
      ...i
    ], t, o, s)
  };
  return new Proxy(r, {
    deleteProperty(a, l) {
      return delete a[l], delete a._keys, delete i[0][l], !0;
    },
    get(a, l) {
      return Qn(a, l) ? a[l] : Jn(a, l, ea(l, t, i, a));
    },
    getOwnPropertyDescriptor(a, l) {
      return Reflect.getOwnPropertyDescriptor(a._scopes[0], l);
    },
    getPrototypeOf() {
      return Reflect.getPrototypeOf(i[0]);
    },
    has(a, l) {
      return gs(a).includes(l);
    },
    ownKeys(a) {
      return gs(a);
    },
    set(a, l, c) {
      const h = a._storage || (a._storage = n());
      return a[l] = h[l] = c, delete a._keys, !0;
    }
  });
}
function se(i, t, e, s) {
  const n = {
    _cacheable: !1,
    _proxy: i,
    _context: t,
    _subProxy: e,
    _stack: /* @__PURE__ */ new Set(),
    _descriptors: ge(i, s),
    setContext: (o) => se(i, o, e && e.setContext(o), s),
    override: (o) => se(i.override(o), t, e && e.override(o), s)
  };
  return new Proxy(n, {
    deleteProperty(o, r) {
      return delete o[r], delete i[r], !0;
    },
    get(o, r, a) {
      return Qn(o, r) ? o[r] : Jn(o, r, Kr(o, r, a));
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
  const { _scriptable: e = t.scriptable, _indexable: s = t.indexable, _allKeys: n = t.allKeys } = i;
  return {
    allKeys: n,
    scriptable: e,
    indexable: s,
    isScriptable: St(e) ? e : () => e,
    isIndexable: St(s) ? s : () => s
  };
}
const qr = (i, t) => i ? i + ji(t) : t, Gi = (i, t) => O(t) && i !== "adapters" && (Object.getPrototypeOf(t) === null || t.constructor === Object);
function Qn(i, t) {
  return Object.prototype.hasOwnProperty.call(i, t) || t === "constructor";
}
function Jn(i, t, e) {
  return i[t] = e, e;
}
function Kr(i, t, e) {
  const { _proxy: s, _context: n, _subProxy: o, _descriptors: r } = i;
  let a = s[t];
  return St(a) && r.isScriptable(t) && (a = Xr(t, a, i, e)), R(a) && a.length && (a = Qr(t, a, i, r.isIndexable)), Gi(t, a) && (a = se(a, n, o && o[t], r)), a;
}
function Xr(i, t, e, s) {
  const { _proxy: n, _context: o, _subProxy: r, _stack: a } = e;
  if (a.has(i))
    throw new Error("Recursion detected: " + Array.from(a).join("->") + "->" + i);
  a.add(i);
  let l = t(o, r || s);
  return a.delete(i), Gi(i, l) && (l = qi(n._scopes, n, i, l)), l;
}
function Qr(i, t, e, s) {
  const { _proxy: n, _context: o, _descriptors: r } = e;
  if (typeof o.index < "u" && s(i))
    return t[o.index % t.length];
  if (O(t[0])) {
    const a = t, l = n._scopes.filter((c) => c !== a);
    t = [];
    for (const c of a) {
      const h = qi(l, n, i, c);
      t.push(se(h, o, void 0, r));
    }
  }
  return t;
}
function Zn(i, t, e) {
  return St(i) ? i(t, e) : i;
}
const Jr = (i, t) => i === !0 ? t : typeof i == "string" ? Bt(t, i) : void 0;
function Zr(i, t, e, s, n) {
  for (const o of t) {
    const r = Jr(e, o);
    if (!R(r)) {
      if (r) {
        i.add(r);
        const a = Zn(r._fallback, e, n);
        if (typeof a < "u" && a !== e && a !== s)
          return a;
      } else if (r === !1 && typeof s < "u" && e !== s)
        return null;
    }
  }
  return !1;
}
function qi(i, t, e, s) {
  const n = t._rootScopes, o = Zn(t._fallback, e, s), r = [
    ...i,
    ...n
  ], a = /* @__PURE__ */ new Set();
  a.add(s);
  let l = fs(a, r, e, o || e, s);
  return l === null || typeof o < "u" && o !== e && (l = fs(a, r, o, l, s), l === null) ? !1 : Yi(Array.from(a), [
    ""
  ], n, o, () => ta(t, e, s));
}
function fs(i, t, e, s, n) {
  for (; e; )
    e = Zr(i, t, e, s, n);
  return e;
}
function ta(i, t, e) {
  const s = i._getTarget();
  t in s || (s[t] = {});
  const n = s[t];
  return R(n) && O(e) ? e : n || {};
}
function ea(i, t, e, s) {
  let n;
  for (const o of t)
    if (n = to(qr(o, i), e), typeof n < "u")
      return Gi(i, n) ? qi(e, s, i, n) : n;
}
function to(i, t) {
  for (const e of t) {
    if (!e)
      continue;
    const s = e[i];
    if (typeof s < "u")
      return s;
  }
}
function gs(i) {
  let t = i._keys;
  return t || (t = i._keys = ia(i._scopes)), t;
}
function ia(i) {
  const t = /* @__PURE__ */ new Set();
  for (const e of i)
    for (const s of Object.keys(e).filter((n) => !n.startsWith("_")))
      t.add(s);
  return Array.from(t);
}
function eo(i, t, e, s) {
  const { iScale: n } = i, { key: o = "r" } = this._parsing, r = new Array(s);
  let a, l, c, h;
  for (a = 0, l = s; a < l; ++a)
    c = a + e, h = t[c], r[a] = {
      r: n.parse(Bt(h, o), c)
    };
  return r;
}
const sa = Number.EPSILON || 1e-14, ne = (i, t) => t < i.length && !i[t].skip && i[t], io = (i) => i === "x" ? "y" : "x";
function na(i, t, e, s) {
  const n = i.skip ? t : i, o = t, r = e.skip ? t : e, a = Di(o, n), l = Di(r, o);
  let c = a / (a + l), h = l / (a + l);
  c = isNaN(c) ? 0 : c, h = isNaN(h) ? 0 : h;
  const d = s * c, u = s * h;
  return {
    previous: {
      x: o.x - d * (r.x - n.x),
      y: o.y - d * (r.y - n.y)
    },
    next: {
      x: o.x + u * (r.x - n.x),
      y: o.y + u * (r.y - n.y)
    }
  };
}
function oa(i, t, e) {
  const s = i.length;
  let n, o, r, a, l, c = ne(i, 0);
  for (let h = 0; h < s - 1; ++h)
    if (l = c, c = ne(i, h + 1), !(!l || !c)) {
      if (Ue(t[h], 0, sa)) {
        e[h] = e[h + 1] = 0;
        continue;
      }
      n = e[h] / t[h], o = e[h + 1] / t[h], a = Math.pow(n, 2) + Math.pow(o, 2), !(a <= 9) && (r = 3 / Math.sqrt(a), e[h] = n * r * t[h], e[h + 1] = o * r * t[h]);
    }
}
function ra(i, t, e = "x") {
  const s = io(e), n = i.length;
  let o, r, a, l = ne(i, 0);
  for (let c = 0; c < n; ++c) {
    if (r = a, a = l, l = ne(i, c + 1), !a)
      continue;
    const h = a[e], d = a[s];
    r && (o = (h - r[e]) / 3, a[`cp1${e}`] = h - o, a[`cp1${s}`] = d - o * t[c]), l && (o = (l[e] - h) / 3, a[`cp2${e}`] = h + o, a[`cp2${s}`] = d + o * t[c]);
  }
}
function aa(i, t = "x") {
  const e = io(t), s = i.length, n = Array(s).fill(0), o = Array(s);
  let r, a, l, c = ne(i, 0);
  for (r = 0; r < s; ++r)
    if (a = l, l = c, c = ne(i, r + 1), !!l) {
      if (c) {
        const h = c[t] - l[t];
        n[r] = h !== 0 ? (c[e] - l[e]) / h : 0;
      }
      o[r] = a ? c ? kt(n[r - 1]) !== kt(n[r]) ? 0 : (n[r - 1] + n[r]) / 2 : n[r - 1] : n[r];
    }
  oa(i, n, o), ra(i, o, t);
}
function Pe(i, t, e) {
  return Math.max(Math.min(i, e), t);
}
function la(i, t) {
  let e, s, n, o, r, a = xt(i[0], t);
  for (e = 0, s = i.length; e < s; ++e)
    r = o, o = a, a = e < s - 1 && xt(i[e + 1], t), o && (n = i[e], r && (n.cp1x = Pe(n.cp1x, t.left, t.right), n.cp1y = Pe(n.cp1y, t.top, t.bottom)), a && (n.cp2x = Pe(n.cp2x, t.left, t.right), n.cp2y = Pe(n.cp2y, t.top, t.bottom)));
}
function ca(i, t, e, s, n) {
  let o, r, a, l;
  if (t.spanGaps && (i = i.filter((c) => !c.skip)), t.cubicInterpolationMode === "monotone")
    aa(i, n);
  else {
    let c = s ? i[i.length - 1] : i[0];
    for (o = 0, r = i.length; o < r; ++o)
      a = i[o], l = na(c, a, i[Math.min(o + 1, r - (s ? 0 : 1)) % r], t.tension), a.cp1x = l.previous.x, a.cp1y = l.previous.y, a.cp2x = l.next.x, a.cp2y = l.next.y, c = a;
  }
  t.capBezierPoints && la(i, e);
}
function Ki() {
  return typeof window < "u" && typeof document < "u";
}
function ii(i) {
  let t = i.parentNode;
  return t && t.toString() === "[object ShadowRoot]" && (t = t.host), t;
}
function Ge(i, t, e) {
  let s;
  return typeof i == "string" ? (s = parseInt(i, 10), i.indexOf("%") !== -1 && (s = s / 100 * t.parentNode[e])) : s = i, s;
}
const so = {}, ke = (i) => {
  const t = i.ownerDocument.defaultView;
  return t ? t.getComputedStyle(i, null) : so;
};
function ha(i, t) {
  const e = ke(i);
  return e === so ? "" : e.getPropertyValue(t);
}
const da = [
  "top",
  "right",
  "bottom",
  "left"
];
function Rt(i, t, e) {
  const s = {};
  e = e ? "-" + e : "";
  for (let n = 0; n < 4; n++) {
    const o = da[n];
    s[o] = parseFloat(i[t + "-" + o + e]) || 0;
  }
  return s.width = s.left + s.right, s.height = s.top + s.bottom, s;
}
const ua = (i, t, e) => (i > 0 || t > 0) && (!e || !e.shadowRoot);
function fa(i, t) {
  const e = i.touches, s = e && e.length ? e[0] : i, { offsetX: n, offsetY: o } = s;
  let r = !1, a, l;
  if (ua(n, o, i.target))
    a = n, l = o;
  else {
    const c = t.getBoundingClientRect();
    a = s.clientX - c.left, l = s.clientY - c.top, r = !0;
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
  const { canvas: e, currentDevicePixelRatio: s } = t, n = ke(e), o = n.boxSizing === "border-box", r = Rt(n, "padding"), a = Rt(n, "border", "width"), { x: l, y: c, box: h } = fa(i, e), d = r.left + (h && a.left), u = r.top + (h && a.top);
  let { width: f, height: g } = t;
  return o && (f -= r.width + a.width, g -= r.height + a.height), {
    x: Math.round((l - d) / f * e.width / s),
    y: Math.round((c - u) / g * e.height / s)
  };
}
function ga(i, t, e) {
  let s, n;
  if (t === void 0 || e === void 0) {
    const o = i && ii(i);
    if (!o)
      t = i.clientWidth, e = i.clientHeight;
    else {
      const r = o.getBoundingClientRect(), a = ke(o), l = Rt(a, "border", "width"), c = Rt(a, "padding");
      t = r.width - c.width - l.width, e = r.height - c.height - l.height, s = Ge(a.maxWidth, o, "clientWidth"), n = Ge(a.maxHeight, o, "clientHeight");
    }
  }
  return {
    width: t,
    height: e,
    maxWidth: s || $e,
    maxHeight: n || $e
  };
}
const vt = (i) => Math.round(i * 10) / 10;
function pa(i, t) {
  const e = ii(i), s = i.style;
  if (!e || !s)
    return;
  const n = s.height;
  s.height = `${t}px`;
  const o = ke(e);
  let r = parseFloat(o.height);
  return o.boxSizing === "border-box" && (r -= Rt(o, "padding").height + Rt(o, "border", "width").height), s.height = n, isNaN(r) ? void 0 : r;
}
function ma(i, t, e, s) {
  const n = ke(i), o = Rt(n, "margin"), r = Ge(n.maxWidth, i, "clientWidth") || $e, a = Ge(n.maxHeight, i, "clientHeight") || $e, l = ga(i, t, e);
  let { width: c, height: h } = l;
  if (n.boxSizing === "content-box") {
    const u = Rt(n, "border", "width"), f = Rt(n, "padding");
    c -= f.width + u.width, h -= f.height + u.height;
  }
  if (c = Math.max(0, c - o.width), h = Math.max(0, s ? c / s : h - o.height), c = vt(Math.min(c, r, l.maxWidth)), h = vt(Math.min(h, a, l.maxHeight)), c && !h && (h = vt(c / 2)), (t !== void 0 || e !== void 0) && s && l.height && h > l.height) {
    const u = pa(i, h);
    u === void 0 ? (h = l.height, c = vt(Math.floor(h * s))) : u < h - 0.5 && (h = vt(u), c = vt(Math.floor(h * s)));
  }
  return {
    width: c,
    height: h
  };
}
function ps(i, t, e) {
  const s = t || 1, n = vt(i.height * s), o = vt(i.width * s);
  i.height = vt(i.height), i.width = vt(i.width);
  const r = i.canvas;
  r.style && (e || !r.style.height && !r.style.width) && (r.style.height = `${i.height}px`, r.style.width = `${i.width}px`);
  const a = Math.floor(n), l = Math.floor(o);
  return i.currentDevicePixelRatio !== s || r.height !== a || r.width !== l ? (i.currentDevicePixelRatio = s, r.height = a, r.width = l, i.ctx.setTransform(s, 0, 0, s, 0, 0), !0) : !1;
}
const ba = (function() {
  let i = !1;
  try {
    const t = {
      get passive() {
        return i = !0, !1;
      }
    };
    Ki() && (window.addEventListener("test", null, t), window.removeEventListener("test", null, t));
  } catch {
  }
  return i;
})();
function ms(i, t) {
  const e = ha(i, t), s = e && e.match(/^(\d+)(\.\d+)?px$/);
  return s ? +s[1] : void 0;
}
const Oe = (i) => i === 0 || i === 1, bs = (i, t, e) => -(Math.pow(2, 10 * (i -= 1)) * Math.sin((i - t) * N / e)), _s = (i, t, e) => Math.pow(2, -10 * i) * Math.sin((i - t) * N / e) + 1, pe = {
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
  easeInElastic: (i) => Oe(i) ? i : bs(i, 0.075, 0.3),
  easeOutElastic: (i) => Oe(i) ? i : _s(i, 0.075, 0.3),
  easeInOutElastic(i) {
    return Oe(i) ? i : i < 0.5 ? 0.5 * bs(i * 2, 0.1125, 0.45) : 0.5 + 0.5 * _s(i * 2 - 1, 0.1125, 0.45);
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
}, no = (function() {
  return typeof window > "u" ? function(i) {
    return i();
  } : window.requestAnimationFrame;
})();
function oo(i, t) {
  let e = [], s = !1;
  return function(...n) {
    e = n, s || (s = !0, no.call(window, () => {
      s = !1, i.apply(t, e);
    }));
  };
}
function _a(i, t) {
  let e;
  const s = function(...n) {
    return t ? (clearTimeout(e), e = setTimeout(i, t, ...n)) : i.apply(this, n), t;
  };
  return s.cancel = () => clearTimeout(e), s;
}
const Xi = (i) => i === "start" ? "left" : i === "end" ? "right" : "center", ft = (i, t, e) => i === "start" ? t : i === "end" ? e : (t + e) / 2, ro = (i, t, e, s) => i === (s ? "left" : "right") ? e : i === "center" ? (t + e) / 2 : t;
function ao(i, t, e) {
  const s = t.length;
  let n = 0, o = s;
  if (i._sorted) {
    const { iScale: r, vScale: a, _parsed: l } = i, c = i.dataset && i.dataset.options ? i.dataset.options.spanGaps : null, h = r.axis, { min: d, max: u, minDefined: f, maxDefined: g } = r.getUserBounds();
    if (f) {
      if (n = Math.min(
        Mt(l, h, d).lo,
        e ? s : Mt(t, h, r.getPixelForValue(d)).lo
      ), c) {
        const p = l.slice(0, n + 1).reverse().findIndex((m) => !E(m[a.axis]));
        n -= Math.max(0, p);
      }
      n = Z(n, 0, s - 1);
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
      o = Z(p, n, s) - n;
    } else
      o = s - n;
  }
  return {
    start: n,
    count: o
  };
}
function lo(i) {
  const { xScale: t, yScale: e, _scaleRanges: s } = i, n = {
    xmin: t.min,
    xmax: t.max,
    ymin: e.min,
    ymax: e.max
  };
  if (!s)
    return i._scaleRanges = n, !0;
  const o = s.xmin !== t.min || s.xmax !== t.max || s.ymin !== e.min || s.ymax !== e.max;
  return Object.assign(s, n), o;
}
function Yt(i, t, e, s) {
  return {
    x: i.x + e * (t.x - i.x),
    y: i.y + e * (t.y - i.y)
  };
}
function xa(i, t, e, s) {
  return {
    x: i.x + e * (t.x - i.x),
    y: s === "middle" ? e < 0.5 ? i.y : t.y : s === "after" ? e < 1 ? i.y : t.y : e > 0 ? t.y : i.y
  };
}
function ya(i, t, e, s) {
  const n = {
    x: i.cp2x,
    y: i.cp2y
  }, o = {
    x: t.cp1x,
    y: t.cp1y
  }, r = Yt(i, n, e), a = Yt(n, o, e), l = Yt(o, t, e), c = Yt(r, a, e), h = Yt(a, l, e);
  return Yt(c, h, e);
}
const xs = /* @__PURE__ */ new Map();
function va(i, t) {
  t = t || {};
  const e = i + JSON.stringify(t);
  let s = xs.get(e);
  return s || (s = new Intl.NumberFormat(i, t), xs.set(e, s)), s;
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
function ka(i) {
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
function Sa(i) {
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
function ys(i, t) {
  return Object.assign(i, t), i.minimumFractionDigits > i.maximumFractionDigits && (t.minimumFractionDigits === void 0 ? i.minimumFractionDigits = i.maximumFractionDigits : t.maximumFractionDigits === void 0 && (i.maximumFractionDigits = i.minimumFractionDigits)), i;
}
const co = {
  values(i) {
    return R(i) ? i : "" + i;
  },
  numeric(i, t, e) {
    const s = this.chart.options.locale;
    if (i === 0)
      return oe(0, s, ys({
        minimumFractionDigits: 0,
        maximumFractionDigits: 0
      }, this.options.ticks.format));
    let n, o = i;
    if (e.length > 1) {
      const c = Math.max(Math.abs(e[0].value), Math.abs(e[e.length - 1].value));
      (c < 1e-4 || c > 1e15) && (n = "scientific"), o = Ca(i, e);
    }
    const r = Tt(Math.abs(o)), a = isNaN(r) ? 1 : Math.max(Math.min(-1 * Math.floor(r), 20), 0);
    return oe(i, s, ys({
      notation: n,
      minimumFractionDigits: a,
      maximumFractionDigits: a
    }, this.options.ticks.format));
  },
  logarithmic(i, t, e) {
    if (i === 0)
      return "0";
    const s = e[t].significand || i / Math.pow(10, Math.floor(Tt(i)));
    return [
      1,
      2,
      3,
      5,
      10,
      15
    ].includes(s) || t > 0.8 * e.length ? co.numeric.call(this, i, t, e) : "";
  }
};
function Ca(i, t) {
  let e = t.length > 3 ? t[2].value - t[1].value : t[1].value - t[0].value;
  return Math.abs(e) >= 1 && i !== Math.floor(i) && (e = i - Math.floor(i)), e;
}
var si = {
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
      callback: si.formatters.values,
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
const Xt = /* @__PURE__ */ Object.create(null), Oi = /* @__PURE__ */ Object.create(null), Da = [
  "__proto__",
  "prototype",
  "constructor"
];
function Pa(i, t, e) {
  if (Da.includes(t) || i && !$i(i, t) && t in Object(i))
    throw new Error(`Invalid defaults scope: ${e}`);
}
function ho(i, t, e) {
  for (const s of t)
    Pa(i, s, e), i = i && i[s];
}
const Be = (i) => i ? i.split(".") : [];
function me(i, t) {
  const e = Be(t);
  ho(i, e, t);
  for (const s of e)
    i = i[s] || (i[s] = /* @__PURE__ */ Object.create(null));
  return i;
}
function vs(i, t, e, s) {
  ($i(t, i) || !(i in t)) && jn(i, t, e, s);
}
function di(i, t, e) {
  return typeof t == "string" ? be(me(i, t), e, {
    merger: vs
  }) : be(me(i, ""), t, {
    merger: vs
  });
}
class Oa {
  constructor(t, e) {
    this.animation = void 0, this.backgroundColor = "rgba(0,0,0,0.1)", this.borderColor = "rgba(0,0,0,0.1)", this.color = "#666", this.datasets = {}, this.devicePixelRatio = (s) => s.chart.platform.getDevicePixelRatio(), this.elements = {}, this.events = [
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
    }, this.hover = {}, this.hoverBackgroundColor = (s, n) => ci(n.backgroundColor), this.hoverBorderColor = (s, n) => ci(n.borderColor), this.hoverColor = (s, n) => ci(n.color), this.indexAxis = "x", this.interaction = {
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
    return di(Xt, t, e);
  }
  route(t, e, s, n) {
    const o = "_" + e;
    [
      Be(t).concat(e),
      Be(t).concat(o),
      Be(s).concat(n)
    ].forEach((h) => ho(this, h, h.join(".")));
    const a = me(this, t), l = me(this, s), c = function() {
      const h = this[o], d = l[n];
      return O(h) ? Object.assign({}, d, h) : P(h, d);
    };
    c.route = Object.freeze({
      scope: t,
      name: e,
      targetScope: s,
      targetName: n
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
  ka,
  Sa,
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
  const e = {}, s = O(t), n = s ? Object.keys(t) : t, o = O(i) ? s ? (r) => P(i[r], i[t[r]]) : (r) => i[r] : () => i;
  for (const r of n)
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
  let s = P(i.style, t.style);
  s && !("" + s).match(La) && (console.warn('Invalid font style specified: "' + s + '"'), s = void 0);
  const n = {
    family: P(i.family, t.family),
    lineHeight: Ea(P(i.lineHeight, t.lineHeight), e),
    size: e,
    style: s,
    weight: P(i.weight, t.weight),
    string: ""
  };
  return n.string = Fr(n), n;
}
function ue(i, t, e, s) {
  let n, o, r;
  for (n = 0, o = i.length; n < o; ++n)
    if (r = i[n], r !== void 0 && r !== void 0)
      return r;
}
function Ia(i, t, e) {
  const { min: s, max: n } = i, o = Wn(t, (n - s) / 2), r = (a, l) => e && a === 0 ? 0 : a + l;
  return {
    min: r(s, -Math.abs(o)),
    max: r(n, o)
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
    xPlus(e, s) {
      return e - s;
    },
    leftForLtr(e, s) {
      return e - s;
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
function Na({ between: i, compare: t }, e, s, n, o) {
  return e || i(s, n, o) && t(s, n) !== 0;
}
function Wa({ between: i, compare: t }, e, s, n, o) {
  return !e || t(s, o) === 0 || i(s, n, o);
}
function Ms({ start: i, end: t, count: e, loop: s, style: n }) {
  return {
    start: i % e,
    end: t % e,
    loop: s && (t - i + 1) % e === 0,
    style: n
  };
}
function Ha(i, t, e) {
  const { property: s, start: n, end: o } = e, { between: r, normalize: a } = po(s), l = t.length;
  let { start: c, end: h, loop: d } = i, u, f;
  if (d) {
    for (c += l, h += l, u = 0, f = l; u < f && r(a(t[c % l][s]), n, o); ++u)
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
  const { property: s, start: n, end: o } = e, r = t.length, a = po(s), { compare: l, between: c, normalize: h } = a, { start: d, end: u, loop: f, style: g } = Ha(i, t, e), p = [];
  let m = !1, _ = null, b, v, x;
  for (let y = d, M = d; y <= u; ++y)
    v = t[y % r], !v.skip && (b = h(v[s]), b !== x && (m = c(b, n, o), _ === null && Na(a, m, n, x, b) && (_ = l(b, n) === 0 ? y : M), _ !== null && Wa(a, m, o, x, b) && (p.push(Ms({
      start: _,
      end: y,
      loop: f,
      count: r,
      style: g
    })), _ = null), M = y, x = b));
  return _ !== null && p.push(Ms({
    start: _,
    end: u,
    loop: f,
    count: r,
    style: g
  })), p;
}
function bo(i, t) {
  const e = [], s = i.segments;
  for (let n = 0; n < s.length; n++) {
    const o = mo(s[n], i.points, t);
    o.length && e.push(...o);
  }
  return e;
}
function ja(i, t, e, s) {
  let n = 0, o = t - 1;
  if (e && !s)
    for (; n < t && !i[n].skip; )
      n++;
  for (; n < t && i[n].skip; )
    n++;
  for (n %= t, e && (o += n); o > n && i[o % t].skip; )
    o--;
  return o %= t, {
    start: n,
    end: o
  };
}
function $a(i, t, e, s) {
  const n = i.length, o = [];
  let r = t, a = i[t], l;
  for (l = t + 1; l <= e; ++l) {
    const c = i[l % n];
    c.skip || c.stop ? a.skip || (s = !1, o.push({
      start: t % n,
      end: (l - 1) % n,
      loop: s
    }), t = r = c.stop ? l : null) : (r = l, a.skip && (t = l)), a = c;
  }
  return r !== null && o.push({
    start: t % n,
    end: r % n,
    loop: s
  }), o;
}
function Ua(i, t) {
  const e = i.points, s = i.options.spanGaps, n = e.length;
  if (!n)
    return [];
  const o = !!i._loop, { start: r, end: a } = ja(e, n, o, s);
  if (s === !0)
    return ws(i, [
      {
        start: r,
        end: a,
        loop: o
      }
    ], e, t);
  const l = a < r ? a + n : a, c = !!i._fullLoop && r === 0 && a === n - 1;
  return ws(i, $a(e, r, l, c), e, t);
}
function ws(i, t, e, s) {
  return !s || !s.setContext || !e ? t : Ya(i, t, e, s);
}
function Ya(i, t, e, s) {
  const n = i._chart.getContext(), o = ks(i.options), { _datasetIndex: r, options: { spanGaps: a } } = i, l = e.length, c = [];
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
      m = ks(s.setContext(Vt(n, {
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
function ks(i) {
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
  const e = [], s = function(n, o) {
    return Hi(o) ? (e.includes(o) || e.push(o), e.indexOf(o)) : o;
  };
  return JSON.stringify(i, s) !== JSON.stringify(t, s);
}
function Te(i, t, e) {
  return i.options.clip ? i[e] : t[e];
}
function qa(i, t) {
  const { xScale: e, yScale: s } = i;
  return e && s ? {
    left: Te(e, t, "left"),
    right: Te(e, t, "right"),
    top: Te(s, t, "top"),
    bottom: Te(s, t, "bottom")
  } : t;
}
function _o(i, t) {
  const e = t._clip;
  if (e.disabled)
    return !1;
  const s = qa(t, i.chartArea);
  return {
    left: e.left === !1 ? 0 : s.left - (e.left === !0 ? 0 : e.left),
    right: e.right === !1 ? i.width : s.right + (e.right === !0 ? 0 : e.right),
    top: e.top === !1 ? 0 : s.top - (e.top === !0 ? 0 : e.top),
    bottom: e.bottom === !1 ? i.height : s.bottom + (e.bottom === !0 ? 0 : e.bottom)
  };
}
class Ka {
  constructor() {
    this._request = null, this._charts = /* @__PURE__ */ new Map(), this._running = !1, this._lastDate = void 0;
  }
  _notify(t, e, s, n) {
    const o = e.listeners[n], r = e.duration;
    o.forEach((a) => a({
      chart: t,
      initial: e.initial,
      numSteps: r,
      currentStep: Math.min(s - e.start, r)
    }));
  }
  _refresh() {
    this._request || (this._running = !0, this._request = no.call(window, () => {
      this._update(), this._request = null, this._running && this._refresh();
    }));
  }
  _update(t = Date.now()) {
    let e = 0;
    this._charts.forEach((s, n) => {
      if (!s.running || !s.items.length)
        return;
      const o = s.items;
      let r = o.length - 1, a = !1, l;
      for (; r >= 0; --r)
        l = o[r], l._active ? (l._total > s.duration && (s.duration = l._total), l.tick(t), a = !0) : (o[r] = o[o.length - 1], o.pop());
      a && (n.draw(), this._notify(n, s, t, "progress")), o.length || (s.running = !1, this._notify(n, s, t, "complete"), s.initial = !1), e += o.length;
    }), this._lastDate = t, e === 0 && (this._running = !1);
  }
  _getAnims(t) {
    const e = this._charts;
    let s = e.get(t);
    return s || (s = {
      running: !1,
      initial: !0,
      items: [],
      listeners: {
        complete: [],
        progress: []
      }
    }, e.set(t, s)), s;
  }
  listen(t, e, s) {
    this._getAnims(t).listeners[e].push(s);
  }
  add(t, e) {
    !e || !e.length || this._getAnims(t).items.push(...e);
  }
  has(t) {
    return this._getAnims(t).items.length > 0;
  }
  start(t) {
    const e = this._charts.get(t);
    e && (e.running = !0, e.start = Date.now(), e.duration = e.items.reduce((s, n) => Math.max(s, n._duration), 0), this._refresh());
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
    const s = e.items;
    let n = s.length - 1;
    for (; n >= 0; --n)
      s[n].cancel();
    e.items = [], this._notify(t, e, Date.now(), "complete");
  }
  remove(t) {
    return this._charts.delete(t);
  }
}
var Dt = /* @__PURE__ */ new Ka();
const Ss = "transparent", Xa = {
  boolean(i, t, e) {
    return e > 0.5 ? t : i;
  },
  color(i, t, e) {
    const s = as(i || Ss), n = s.valid && as(t || Ss);
    return n && n.valid ? n.mix(s, e).hexString() : t;
  },
  number(i, t, e) {
    return i + (t - i) * e;
  }
};
class Qa {
  constructor(t, e, s, n) {
    const o = e[s];
    n = ue([
      t.to,
      n,
      o,
      t.from
    ]);
    const r = ue([
      t.from,
      o,
      n
    ]);
    this._active = !0, this._fn = t.fn || Xa[t.type || typeof r], this._easing = pe[t.easing] || pe.linear, this._start = Math.floor(Date.now() + (t.delay || 0)), this._duration = this._total = Math.floor(t.duration), this._loop = !!t.loop, this._target = e, this._prop = s, this._from = r, this._to = n, this._promises = void 0;
  }
  active() {
    return this._active;
  }
  update(t, e, s) {
    if (this._active) {
      this._notify(!1);
      const n = this._target[this._prop], o = s - this._start, r = this._duration - o;
      this._start = s, this._duration = Math.floor(Math.max(r, t.duration)), this._total += o, this._loop = !!t.loop, this._to = ue([
        t.to,
        e,
        n,
        t.from
      ]), this._from = ue([
        t.from,
        n,
        e
      ]);
    }
  }
  cancel() {
    this._active && (this.tick(Date.now()), this._active = !1, this._notify(!1));
  }
  tick(t) {
    const e = t - this._start, s = this._duration, n = this._prop, o = this._from, r = this._loop, a = this._to;
    let l;
    if (this._active = o !== a && (r || e < s), !this._active) {
      this._target[n] = a, this._notify(!0);
      return;
    }
    if (e < 0) {
      this._target[n] = o;
      return;
    }
    l = e / s % 2, l = r && l > 1 ? 2 - l : l, l = this._easing(Math.min(1, Math.max(0, l))), this._target[n] = this._fn(o, a, l);
  }
  wait() {
    const t = this._promises || (this._promises = []);
    return new Promise((e, s) => {
      t.push({
        res: e,
        rej: s
      });
    });
  }
  _notify(t) {
    const e = t ? "res" : "rej", s = this._promises || [];
    for (let n = 0; n < s.length; n++)
      s[n][e]();
  }
}
class xo {
  constructor(t, e) {
    this._chart = t, this._properties = /* @__PURE__ */ new Map(), this.configure(e);
  }
  configure(t) {
    if (!O(t))
      return;
    const e = Object.keys(U.animation), s = this._properties;
    Object.getOwnPropertyNames(t).forEach((n) => {
      const o = t[n];
      if (!O(o))
        return;
      const r = {};
      for (const a of e)
        r[a] = o[a];
      (R(o.properties) && o.properties || [
        n
      ]).forEach((a) => {
        (a === n || !s.has(a)) && s.set(a, r);
      });
    });
  }
  _animateOptions(t, e) {
    const s = e.options, n = tl(t, s);
    if (!n)
      return [];
    const o = this._createAnimations(n, s);
    return s.$shared && Za(t.options.$animations, s).then(() => {
      t.options = s;
    }, () => {
    }), o;
  }
  _createAnimations(t, e) {
    const s = this._properties, n = [], o = t.$animations || (t.$animations = {}), r = Object.keys(e), a = Date.now();
    let l;
    for (l = r.length - 1; l >= 0; --l) {
      const c = r[l];
      if (c.charAt(0) === "$")
        continue;
      if (c === "options") {
        n.push(...this._animateOptions(t, e));
        continue;
      }
      const h = e[c];
      let d = o[c];
      const u = s.get(c);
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
      o[c] = d = new Qa(u, t, c, h), n.push(d);
    }
    return n;
  }
  update(t, e) {
    if (this._properties.size === 0) {
      Object.assign(t, e);
      return;
    }
    const s = this._createAnimations(t, e);
    if (s.length)
      return Dt.add(this._chart, s), !0;
  }
}
function ui(i, t, e) {
  return i.isScriptable(t) && St(e) || i.isIndexable(t) && R(e);
}
function Ja(i) {
  const t = ge(i), e = i.animations;
  if (ui(t, "animations", e))
    return !0;
  if (!O(e))
    return !1;
  const s = ge(e, t), n = [
    ...Object.keys(U.animation),
    "properties"
  ];
  for (const o of Object.getOwnPropertyNames(e)) {
    const r = e[o];
    if (ui(s, o, r))
      return !0;
    if (!O(r))
      continue;
    const a = ge(r, s);
    for (const l of n)
      if (ui(a, l, r[l]))
        return !0;
  }
  return !1;
}
function Za(i, t) {
  const e = [], s = Object.keys(t);
  for (let n = 0; n < s.length; n++) {
    const o = i[s[n]];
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
function Cs(i, t) {
  const e = i && i.options || {}, s = e.reverse, n = e.min === void 0 ? t : 0, o = e.max === void 0 ? t : 0;
  return {
    start: s ? o : n,
    end: s ? n : o
  };
}
function el(i, t, e) {
  if (e === !1)
    return !1;
  const s = Cs(i, e), n = Cs(t, e);
  return {
    top: n.end,
    right: s.end,
    bottom: n.start,
    left: s.start
  };
}
function il(i) {
  let t, e, s, n;
  return O(i) ? (t = i.top, e = i.right, s = i.bottom, n = i.left) : t = e = s = n = i, {
    top: t,
    right: e,
    bottom: s,
    left: n,
    disabled: i === !1
  };
}
function yo(i, t) {
  const e = [], s = i._getSortedDatasetMetas(t);
  let n, o;
  for (n = 0, o = s.length; n < o; ++n)
    e.push(s[n].index);
  return e;
}
function As(i, t, e, s = {}) {
  const n = i.keys, o = s.mode === "single";
  let r, a, l, c;
  if (t === null)
    return;
  let h = !1;
  for (r = 0, a = n.length; r < a; ++r) {
    if (l = +n[r], l === e) {
      if (h = !0, s.all)
        continue;
      break;
    }
    c = i.values[l], j(c) && (o || t === 0 || kt(t) === kt(c)) && (t += c);
  }
  return !h && !s.all ? 0 : t;
}
function sl(i, t) {
  const { iScale: e, vScale: s } = t, n = e.axis === "x" ? "x" : "y", o = s.axis === "x" ? "x" : "y", r = Object.keys(i), a = new Array(r.length);
  let l, c, h;
  for (l = 0, c = r.length; l < c; ++l)
    h = r[l], a[l] = {
      [n]: h,
      [o]: i[h]
    };
  return a;
}
function fi(i, t) {
  const e = i && i.options.stacked;
  return e || e === void 0 && t.stack !== void 0;
}
function nl(i, t, e) {
  return `${i.id}.${t.id}.${e.stack || e.type}`;
}
function ol(i) {
  const { min: t, max: e, minDefined: s, maxDefined: n } = i.getUserBounds();
  return {
    min: s ? t : Number.NEGATIVE_INFINITY,
    max: n ? e : Number.POSITIVE_INFINITY
  };
}
function rl(i, t, e) {
  const s = i[t] || (i[t] = {});
  return s[e] || (s[e] = {});
}
function Ds(i, t, e, s) {
  for (const n of t.getMatchingVisibleMetas(s).reverse()) {
    const o = i[n.index];
    if (e && o > 0 || !e && o < 0)
      return n.index;
  }
  return null;
}
function Ps(i, t) {
  const { chart: e, _cachedMeta: s } = i, n = e._stacks || (e._stacks = {}), { iScale: o, vScale: r, index: a } = s, l = o.axis, c = r.axis, h = nl(o, r, s), d = t.length;
  let u;
  for (let f = 0; f < d; ++f) {
    const g = t[f], { [l]: p, [c]: m } = g, _ = g._stacks || (g._stacks = {});
    u = _[c] = rl(n, h, p), u[a] = m, u._top = Ds(u, r, !0, s.type), u._bottom = Ds(u, r, !1, s.type);
    const b = u._visualValues || (u._visualValues = {});
    b[a] = m;
  }
}
function gi(i, t) {
  const e = i.scales;
  return Object.keys(e).filter((s) => e[s].axis === t).shift();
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
  const e = i.controller.index, s = i.vScale && i.vScale.axis;
  if (s) {
    t = t || i._parsed;
    for (let n = 0, o = t.length; n < o; ++n) {
      const r = t[n];
      r && cl(r._stacks, s, e);
    }
  }
}
function cl(i, t, e) {
  !i || i[t] === void 0 || i[t][e] === void 0 || (delete i[t][e], i[t]._visualValues !== void 0 && i[t]._visualValues[e] !== void 0 && delete i[t]._visualValues[e]);
}
function hl(i, t, e) {
  return i[e] === null || t && i[e] < t[e];
}
const pi = (i) => i === "reset" || i === "none", Os = (i, t) => t ? i : Object.assign({}, i), dl = (i, t, e) => i && !t.hidden && t._stacked && {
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
    const t = this.chart, e = this._cachedMeta, s = this.getDataset(), n = (d, u, f, g) => d === "x" ? u : d === "r" ? g : f, o = e.xAxisID = P(s.xAxisID, gi(t, "x")), r = e.yAxisID = P(s.yAxisID, gi(t, "y")), a = e.rAxisID = P(s.rAxisID, gi(t, "r")), l = e.indexAxis, c = e.iAxisID = n(l, o, r, a), h = e.vAxisID = n(l, r, o, a);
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
    this._data && us(this._data, this), t._stacked && re(t);
  }
  _dataCheck() {
    const t = this.getDataset(), e = t.data || (t.data = []), s = this._data;
    if (O(e)) {
      const n = this._cachedMeta;
      this._data = sl(e, n);
    } else if (s !== e) {
      if (s) {
        us(s, this);
        const n = this._cachedMeta;
        re(n), n._parsed = [];
      }
      e && Object.isExtensible(e) && Gr(e, this), this._syncList = [], this._data = e;
    }
  }
  addElements() {
    const t = this._cachedMeta;
    this._dataCheck(), this.datasetElementType && (t.dataset = new this.datasetElementType());
  }
  buildOrUpdateElements(t) {
    const e = this._cachedMeta, s = this.getDataset();
    let n = !1;
    this._dataCheck();
    const o = e._stacked;
    e._stacked = fi(e.vScale, e), e.stack !== s.stack && (n = !0, re(e), e.stack = s.stack), this._resyncElements(t), (n || o !== e._stacked) && (Ps(this, e._parsed), e._stacked = fi(e.vScale, e));
  }
  configure() {
    const t = this.chart.config, e = t.datasetScopeKeys(this._type), s = t.getOptionScopes(this.getDataset(), e, !0);
    this.options = t.createResolver(s, this.getContext()), this._parsing = this.options.parsing, this._cachedDataOpts = {};
  }
  parse(t, e) {
    const { _cachedMeta: s, _data: n } = this, { iScale: o, _stacked: r } = s, a = o.axis;
    let l = t === 0 && e === n.length ? !0 : s._sorted, c = t > 0 && s._parsed[t - 1], h, d, u;
    if (this._parsing === !1)
      s._parsed = n, s._sorted = !0, u = n;
    else {
      R(n[t]) ? u = this.parseArrayData(s, n, t, e) : O(n[t]) ? u = this.parseObjectData(s, n, t, e) : u = this.parsePrimitiveData(s, n, t, e);
      const f = s._parsed;
      for (f.length < t + e && (f.length = t + e), h = 0; h < e; ++h)
        f[h + t] = d = u[h], l && (hl(d, c, a) && (l = !1), c = d);
      s._sorted = l;
    }
    r && Ps(this, u);
  }
  parsePrimitiveData(t, e, s, n) {
    const { iScale: o, vScale: r } = t, a = o.axis, l = r.axis, c = o.getLabels(), h = o === r, d = new Array(n);
    let u, f, g;
    for (u = 0, f = n; u < f; ++u)
      g = u + s, d[u] = {
        [a]: h || o.parse(c[g], g),
        [l]: r.parse(e[g], g)
      };
    return d;
  }
  parseArrayData(t, e, s, n) {
    const { xScale: o, yScale: r } = t, a = new Array(n);
    let l, c, h, d;
    for (l = 0, c = n; l < c; ++l)
      h = l + s, d = e[h], a[l] = {
        x: o.parse(d[0], h),
        y: r.parse(d[1], h)
      };
    return a;
  }
  parseObjectData(t, e, s, n) {
    const { xScale: o, yScale: r } = t, { xAxisKey: a = "x", yAxisKey: l = "y" } = this._parsing, c = new Array(n);
    let h, d, u, f;
    for (h = 0, d = n; h < d; ++h)
      u = h + s, f = e[u], c[h] = {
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
  applyStack(t, e, s) {
    const n = this.chart, o = this._cachedMeta, r = e[t.axis], a = {
      keys: yo(n, !0),
      values: e._stacks[t.axis]._visualValues
    };
    return As(a, r, o.index, {
      mode: s
    });
  }
  updateRangeFromParsed(t, e, s, n) {
    const o = s[e.axis];
    let r = o === null ? NaN : o;
    const a = n && s._stacks[e.axis];
    n && a && (n.values = a, r = As(n, o, this._cachedMeta.index)), t.min = Math.min(t.min, r), t.max = Math.max(t.max, r);
  }
  getMinMax(t, e) {
    const s = this._cachedMeta, n = s._parsed, o = s._sorted && t === s.iScale, r = n.length, a = this._getOtherScale(t), l = dl(e, s, this.chart), c = {
      min: Number.POSITIVE_INFINITY,
      max: Number.NEGATIVE_INFINITY
    }, { min: h, max: d } = ol(a);
    let u, f;
    function g() {
      f = n[u];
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
    const e = this._cachedMeta._parsed, s = [];
    let n, o, r;
    for (n = 0, o = e.length; n < o; ++n)
      r = e[n][t.axis], j(r) && s.push(r);
    return s;
  }
  getMaxOverflow() {
    return !1;
  }
  getLabelAndValue(t) {
    const e = this._cachedMeta, s = e.iScale, n = e.vScale, o = this.getParsed(t);
    return {
      label: s ? "" + s.getLabelForValue(o[s.axis]) : "",
      value: n ? "" + n.getLabelForValue(o[n.axis]) : ""
    };
  }
  _update(t) {
    const e = this._cachedMeta;
    this.update(t || "default"), e._clip = il(P(this.options.clip, el(e.xScale, e.yScale, this.getMaxOverflow())));
  }
  update(t) {
  }
  draw() {
    const t = this._ctx, e = this.chart, s = this._cachedMeta, n = s.data || [], o = e.chartArea, r = [], a = this._drawStart || 0, l = this._drawCount || n.length - a, c = this.options.drawActiveElementsOnTop;
    let h;
    for (s.dataset && s.dataset.draw(t, o, a, l), h = a; h < a + l; ++h) {
      const d = n[h];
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
    const s = e ? "active" : "default";
    return t === void 0 && this._cachedMeta.dataset ? this.resolveDatasetElementOptions(s) : this.resolveDataElementOptions(t || 0, s);
  }
  getContext(t, e, s) {
    const n = this.getDataset();
    let o;
    if (t >= 0 && t < this._cachedMeta.data.length) {
      const r = this._cachedMeta.data[t];
      o = r.$context || (r.$context = ll(this.getContext(), t, r)), o.parsed = this.getParsed(t), o.raw = n.data[t], o.index = o.dataIndex = t;
    } else
      o = this.$context || (this.$context = al(this.chart.getContext(), this.index)), o.dataset = n, o.index = o.datasetIndex = this.index;
    return o.active = !!e, o.mode = s, o;
  }
  resolveDatasetElementOptions(t) {
    return this._resolveElementOptions(this.datasetElementType.id, t);
  }
  resolveDataElementOptions(t, e) {
    return this._resolveElementOptions(this.dataElementType.id, e, t);
  }
  _resolveElementOptions(t, e = "default", s) {
    const n = e === "active", o = this._cachedDataOpts, r = t + "-" + e, a = o[r], l = this.enableOptionSharing && xe(s);
    if (a)
      return Os(a, l);
    const c = this.chart.config, h = c.datasetElementScopeKeys(this._type, t), d = n ? [
      `${t}Hover`,
      "hover",
      t,
      ""
    ] : [
      t,
      ""
    ], u = c.getOptionScopes(this.getDataset(), h), f = Object.keys(U.elements[t]), g = () => this.getContext(s, n, e), p = c.resolveNamedOptions(u, f, g, d);
    return p.$shared && (p.$shared = l, o[r] = Object.freeze(Os(p, l))), p;
  }
  _resolveAnimations(t, e, s) {
    const n = this.chart, o = this._cachedDataOpts, r = `animation-${e}`, a = o[r];
    if (a)
      return a;
    let l, c = !0;
    if (n.options.animation !== !1) {
      const d = this.chart.config, u = d.datasetAnimationScopeKeys(this._type, e), f = d.getOptionScopes(this.getDataset(), u);
      l = d.createResolver(f), (a === !1 || Ja(l)) && (c = !1, o[r] = !1, l = d.createResolver(f, this.getContext(t, s, e)));
    }
    const h = new xo(n, l && l.animations);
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
    const s = this.resolveDataElementOptions(t, e), n = this._sharedOptions, o = this.getSharedOptions(s), r = this.includeOptions(e, o) || o !== n;
    return this.updateSharedOptions(o, e, s), {
      sharedOptions: o,
      includeOptions: r
    };
  }
  updateElement(t, e, s, n) {
    pi(n) ? Object.assign(t, s) : this._resolveAnimations(e, n).update(t, s);
  }
  updateSharedOptions(t, e, s) {
    t && !pi(e) && this._resolveAnimations(void 0, e).update(t, s);
  }
  _setStyle(t, e, s, n) {
    t.active = n;
    const o = this.getStyle(e, n);
    this._resolveAnimations(e, s, n).update(t, {
      options: !n && this.getSharedOptions(o) || o
    });
  }
  _clearHoverStyle(t, e) {
    if (t.active = !1, e >= this._cachedMeta.data.length)
      return;
    const s = this.getSharedOptions(this.getStyle(e, !1));
    s && (t.options = s);
  }
  removeHoverStyle(t, e, s) {
    this._setStyle(t, s, "active", !1);
  }
  setHoverStyle(t, e, s) {
    this._setStyle(t, s, "active", !0);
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
    const e = this._data, s = this._cachedMeta.data, n = this._newElements = [];
    for (const [l, c, h] of this._syncList)
      this[l](c, h);
    this._syncList = [], this._newElements = void 0;
    const o = s.length, r = e.length, a = Math.min(r, o);
    a && this.parse(0, a), r > o ? this._insertElements(o, r - o, t) : r < o && this._removeElements(r, o - r), this._resetElements(n);
  }
  _resetElements(t) {
    if (!t.length)
      return;
    const e = this._cachedMeta.data, s = new Set(t);
    let n = -1;
    for (let o = 0; o <= e.length; o++) {
      const r = o < e.length && s.has(e[o]);
      r && n < 0 ? n = o : !r && n >= 0 && (this.updateElements(e, n, o - n, "reset"), n = -1);
    }
  }
  _insertElements(t, e, s = !0) {
    const n = this._cachedMeta, o = n.data, r = t + e;
    let a;
    const l = (c) => {
      for (c.length += e, a = c.length - 1; a >= r; a--)
        c[a] = c[a - e];
    };
    for (l(o), a = t; a < r; ++a)
      o[a] = new this.dataElementType();
    if (this._parsing && l(n._parsed), this._newElements) {
      this._newElements.push(...o.slice(t, r));
      return;
    }
    this.parse(t, e), s && this.updateElements(o, t, e, "reset");
  }
  updateElements(t, e, s, n) {
  }
  _removeElements(t, e) {
    const s = this._cachedMeta;
    if (this._parsing) {
      const n = s._parsed.splice(t, e);
      s._stacked && re(s, n);
    }
    s.data.splice(t, e);
  }
  _sync(t) {
    if (this._parsing)
      this._syncList.push(t);
    else {
      const [e, s, n] = t;
      this[e](s, n);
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
    const s = arguments.length - 2;
    s > 0 && this._sync([
      "_insertElements",
      t,
      s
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
    let s = [];
    for (let n = 0, o = e.length; n < o; n++)
      s = s.concat(e[n].controller.getAllParsedValues(i));
    i._cache.$bar = Xn(s.sort((n, o) => n - o));
  }
  return i._cache.$bar;
}
function fl(i, t, e, s) {
  const n = t.axis + "AxisID", o = i._getSortedDatasetMetas().filter((a) => a[n] === t.id && a.type === e && a.controller.options.grouped);
  if (t.options.stacked === !1)
    return o.filter((a) => a.visible);
  if (o.every((a) => a.visible))
    return o;
  const r = new Set(o.filter((a) => a.visible && s(a)).map((a) => a.stack));
  return o.filter((a) => a.visible || a.stack !== void 0 && r.has(a.stack));
}
function gl(i, t, e, s) {
  const n = i._parsed;
  if (!i._sorted)
    return n.find((c) => c[t] === e);
  const o = n[s], r = s === 0 || n[s - 1] && n[s - 1][t] !== e;
  if (o && o[t] === e && r)
    return o;
  const { lo: a, hi: l } = Mt(n, t, e);
  for (const c of [
    n[a],
    n[l]
  ])
    if (c && c[t] === e)
      return c;
}
function pl(i) {
  const t = i.iScale, e = ul(t, i.type);
  let s = t._length, n, o, r, a;
  const l = () => {
    r === 32767 || r === -32768 || (xe(a) && (s = Math.min(s, Math.abs(r - a) || s)), a = r);
  };
  for (n = 0, o = e.length; n < o; ++n)
    r = t.getPixelForValue(e[n]), l();
  for (a = void 0, n = 0, o = t.ticks.length; n < o; ++n)
    r = t.getPixelForTick(n), l();
  return s;
}
function ml(i, t, e, s) {
  const n = e.barThickness;
  let o, r;
  return E(n) ? (o = t.min * e.categoryPercentage, r = e.barPercentage) : (o = n * s, r = 1), {
    chunk: o / s,
    ratio: r,
    start: t.pixels[i] - o / 2
  };
}
function bl(i, t, e, s) {
  const n = t.pixels, o = n[i];
  let r = i > 0 ? n[i - 1] : null, a = i < n.length - 1 ? n[i + 1] : null;
  const l = e.categoryPercentage;
  r === null && (r = o - (a === null ? t.end - t.start : a - o)), a === null && (a = o + o - r);
  const c = o - (o - Math.min(r, a)) / 2 * l;
  return {
    chunk: Math.abs(a - r) / 2 * l / s,
    ratio: e.barPercentage,
    start: c
  };
}
function _l(i, t, e, s) {
  const n = e.parse(i[0], s), o = e.parse(i[1], s), r = Math.min(n, o), a = Math.max(n, o);
  let l = r, c = a;
  Math.abs(r) > Math.abs(a) && (l = a, c = r), t[e.axis] = c, t._custom = {
    barStart: l,
    barEnd: c,
    start: n,
    end: o,
    min: r,
    max: a
  };
}
function vo(i, t, e, s) {
  return R(i) ? _l(i, t, e, s) : t[e.axis] = e.parse(i, s), t;
}
function Ts(i, t, e, s) {
  const n = i.iScale, o = i.vScale, r = n.getLabels(), a = n === o, l = [];
  let c, h, d, u;
  for (c = e, h = e + s; c < h; ++c)
    u = t[c], d = {}, d[n.axis] = a || n.parse(r[c], c), l.push(vo(u, d, o, c));
  return l;
}
function mi(i) {
  return i && i.barStart !== void 0 && i.barEnd !== void 0;
}
function xl(i, t, e) {
  return i !== 0 ? kt(i) : (t.isHorizontal() ? 1 : -1) * (t.min >= e ? 1 : -1);
}
function yl(i) {
  let t, e, s, n, o;
  return i.horizontal ? (t = i.base > i.x, e = "left", s = "right") : (t = i.base < i.y, e = "bottom", s = "top"), t ? (n = "end", o = "start") : (n = "start", o = "end"), {
    start: e,
    end: s,
    reverse: t,
    top: n,
    bottom: o
  };
}
function vl(i, t, e, s) {
  let n = t.borderSkipped;
  const o = {};
  if (!n) {
    i.borderSkipped = o;
    return;
  }
  if (n === !0) {
    i.borderSkipped = {
      top: !0,
      right: !0,
      bottom: !0,
      left: !0
    };
    return;
  }
  const { start: r, end: a, reverse: l, top: c, bottom: h } = yl(i);
  n === "middle" && e && (i.enableBorderRadius = !0, (e._top || 0) === s ? n = c : (e._bottom || 0) === s ? n = h : (o[Ls(h, r, a, l)] = !0, n = c)), o[Ls(n, r, a, l)] = !0, i.borderSkipped = o;
}
function Ls(i, t, e, s) {
  return s ? (i = Ml(i, t, e), i = Es(i, e, t)) : i = Es(i, t, e), i;
}
function Ml(i, t, e) {
  return i === t ? e : i === e ? t : i;
}
function Es(i, t, e) {
  return i === "start" ? t : i === "end" ? e : i;
}
function wl(i, { inflateAmount: t }, e) {
  i.inflateAmount = t === "auto" ? e === 1 ? 0.33 : 0 : t;
}
class kl extends Nt {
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
  parsePrimitiveData(t, e, s, n) {
    return Ts(t, e, s, n);
  }
  parseArrayData(t, e, s, n) {
    return Ts(t, e, s, n);
  }
  parseObjectData(t, e, s, n) {
    const { iScale: o, vScale: r } = t, { xAxisKey: a = "x", yAxisKey: l = "y" } = this._parsing, c = o.axis === "x" ? a : l, h = r.axis === "x" ? a : l, d = [];
    let u, f, g, p;
    for (u = s, f = s + n; u < f; ++u)
      p = e[u], g = {}, g[o.axis] = o.parse(Bt(p, c), u), d.push(vo(Bt(p, h), g, r, u));
    return d;
  }
  updateRangeFromParsed(t, e, s, n) {
    super.updateRangeFromParsed(t, e, s, n);
    const o = s._custom;
    o && e === this._cachedMeta.vScale && (t.min = Math.min(t.min, o.min), t.max = Math.max(t.max, o.max));
  }
  getMaxOverflow() {
    return 0;
  }
  getLabelAndValue(t) {
    const e = this._cachedMeta, { iScale: s, vScale: n } = e, o = this.getParsed(t), r = o._custom, a = mi(r) ? "[" + r.start + ", " + r.end + "]" : "" + n.getLabelForValue(o[n.axis]);
    return {
      label: "" + s.getLabelForValue(o[s.axis]),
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
  updateElements(t, e, s, n) {
    const o = n === "reset", { index: r, _cachedMeta: { vScale: a } } = this, l = a.getBasePixel(), c = a.isHorizontal(), h = this._getRuler(), { sharedOptions: d, includeOptions: u } = this._getSharedOptions(e, n);
    for (let f = e; f < e + s; f++) {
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
      u && (b.options = d || this.resolveDataElementOptions(f, t[f].active ? "active" : n));
      const v = b.options || t[f].options;
      vl(b, v, _, r), wl(b, v, h.ratio), this.updateElement(t[f], f, b, n);
    }
  }
  _getStacks(t, e) {
    const { iScale: s } = this._cachedMeta, n = s.options.stacked, o = [], r = this._cachedMeta.controller.getParsed(e), a = r && r[s.axis], l = (h) => {
      const d = gl(h, s.axis, a, e), u = d && d[h.vScale.axis];
      if (E(u) || isNaN(u))
        return !0;
    }, c = fl(this.chart, s, this._type, (h) => e === void 0 || !l(h));
    for (const h of c)
      if (!(e !== void 0 && l(h)) && ((n === !1 || o.indexOf(h.stack) === -1 || n === void 0 && h.stack === void 0) && o.push(h.stack), h.index === t))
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
    return Object.keys(t).filter((s) => t[s].axis === e).shift();
  }
  _getAxis() {
    const t = {}, e = this.getFirstScaleIdForIndexAxis(), s = this.chart.config.type;
    for (const n of this.chart.data.datasets)
      (n.type || s) === this._type && (t[P(this.chart.options.indexAxis === "x" ? n.xAxisID : n.yAxisID, e)] = !0);
    return Object.keys(t);
  }
  _getStackIndex(t, e, s) {
    const n = this._getStacks(t, s), o = e !== void 0 ? n.indexOf(e) : -1;
    return o === -1 ? n.length - 1 : o;
  }
  _getRuler() {
    const t = this.options, e = this._cachedMeta, s = e.iScale, n = [];
    let o, r;
    for (o = 0, r = e.data.length; o < r; ++o)
      n.push(s.getPixelForValue(this.getParsed(o)[s.axis], o));
    const a = t.barThickness;
    return {
      min: a || pl(e),
      pixels: n,
      start: s._startPixel,
      end: s._endPixel,
      stackCount: this._getStackCount(),
      scale: s,
      grouped: t.grouped,
      ratio: a ? 1 : t.categoryPercentage * t.barPercentage
    };
  }
  _resolveBase(t) {
    const e = this._cachedDataOpts;
    if (e.$base)
      return e.$base.base;
    const s = this.chart.config, n = s.getOptionScopes(this.getDataset(), s.datasetScopeKeys(this._type)), o = s.resolveNamedOptions(n, [
      "base"
    ], () => this.getContext(t));
    return o.$shared && (e.$base = o), o.base;
  }
  _calculateBarValuePixels(t) {
    const { _cachedMeta: { vScale: e, _stacked: s, index: n }, options: { minBarLength: o } } = this, r = this._resolveBase(t), a = r || 0, l = this.getParsed(t), c = l._custom, h = mi(c);
    let d = l[e.axis], u = 0, f = s ? this.applyStack(e, l, s) : d, g, p;
    f !== d && (u = f - d, f = d), h && (d = c.barStart, f = c.barEnd - c.barStart, d !== 0 && kt(d) !== kt(c.barEnd) && (u = 0), u += d);
    const m = !E(r) && !h ? r : u;
    let _ = e.getPixelForValue(m);
    if (this.chart.getDataVisibility(t) ? g = e.getPixelForValue(u + f) : g = _, p = g - _, Math.abs(p) < o) {
      p = xl(p, e, a) * o, d === a && (_ -= p / 2);
      const b = e.getPixelForDecimal(0), v = e.getPixelForDecimal(1), x = Math.min(b, v), y = Math.max(b, v);
      _ = Math.max(Math.min(_, y), x), g = _ + p, s && !h && (l._stacks[e.axis]._visualValues[n] = e.getValueForPixel(g) - e.getValueForPixel(_));
    }
    if (_ === e.getPixelForValue(a)) {
      const b = kt(p) * e.getLineWidthForValue(a) / 2;
      _ += b, p -= b;
    }
    return {
      size: p,
      base: _,
      head: g
    };
  }
  _calculateBarIndexPixels(t, e) {
    const s = e.scale, n = this.options, o = n.skipNull, r = P(n.maxBarThickness, 1 / 0);
    let a, l;
    const c = this._getAxisCount();
    if (e.grouped) {
      const h = o ? this._getStackCount(t) : e.stackCount, d = n.barThickness === "flex" ? bl(t, e, n, h * c) : ml(t, e, n, h * c), u = this.chart.options.indexAxis === "x" ? this.getDataset().xAxisID : this.getDataset().yAxisID, f = this._getAxis().indexOf(P(u, this.getFirstScaleIdForIndexAxis())), g = this._getStackIndex(this.index, this._cachedMeta.stack, o ? t : void 0) + f;
      a = d.start + d.chunk * g + d.chunk / 2, l = Math.min(r, d.chunk * d.ratio);
    } else
      a = s.getPixelForValue(this.getParsed(t)[s.axis], t), l = Math.min(r, e.min * e.ratio);
    return {
      base: a - l / 2,
      head: a + l / 2,
      center: a,
      size: l
    };
  }
  draw() {
    const t = this._cachedMeta, e = t.vScale, s = t.data, n = s.length;
    let o = 0;
    for (; o < n; ++o)
      this.getParsed(o)[e.axis] !== null && !s[o].hidden && s[o].draw(this._ctx);
  }
}
function Sl({ iScale: i, vScale: t }, e) {
  const s = i.type === "category" ? i : t.type === "category" ? t : null, n = s ? e[s.axis] : null;
  return j(n) ? s.getLabelForValue(n) : "";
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
  parsePrimitiveData(t, e, s, n) {
    const o = super.parsePrimitiveData(t, e, s, n);
    for (let r = 0; r < o.length; r++)
      o[r]._custom = this.resolveDataElementOptions(r + s).radius;
    return o;
  }
  parseArrayData(t, e, s, n) {
    const o = super.parseArrayData(t, e, s, n);
    for (let r = 0; r < o.length; r++) {
      const a = e[s + r];
      o[r]._custom = P(a[2], this.resolveDataElementOptions(r + s).radius);
    }
    return o;
  }
  parseObjectData(t, e, s, n) {
    const o = super.parseObjectData(t, e, s, n);
    for (let r = 0; r < o.length; r++) {
      const a = e[s + r];
      o[r]._custom = P(a && a.r && +a.r, this.resolveDataElementOptions(r + s).radius);
    }
    return o;
  }
  getMaxOverflow() {
    const t = this._cachedMeta.data;
    let e = 0;
    for (let s = t.length - 1; s >= 0; --s)
      e = Math.max(e, t[s].size(this.resolveDataElementOptions(s)) / 2);
    return e > 0 && e;
  }
  getLabelAndValue(t) {
    const e = this._cachedMeta, s = this.chart.data.labels || [], { xScale: n, yScale: o } = e, r = this.getParsed(t), a = n.getLabelForValue(r.x), l = o.getLabelForValue(r.y), c = r._custom;
    return {
      label: s[t] || Sl(e, r),
      value: "(" + a + ", " + l + (c ? ", " + c : "") + ")"
    };
  }
  update(t) {
    const e = this._cachedMeta.data;
    this.updateElements(e, 0, e.length, t);
  }
  updateElements(t, e, s, n) {
    const o = n === "reset", { iScale: r, vScale: a } = this._cachedMeta, { sharedOptions: l, includeOptions: c } = this._getSharedOptions(e, n), h = r.axis, d = a.axis;
    for (let u = e; u < e + s; u++) {
      const f = t[u], g = !o && this.getParsed(u), p = {}, m = p[h] = o ? r.getPixelForDecimal(0.5) : r.getPixelForValue(g[h]), _ = p[d] = o ? a.getBasePixel() : a.getPixelForValue(g[d]);
      p.skip = isNaN(m) || isNaN(_), c && (p.options = l || this.resolveDataElementOptions(u, f.active ? "active" : n), o && (p.options.radius = 0)), this.updateElement(f, u, p, n);
    }
  }
  resolveDataElementOptions(t, e) {
    const s = this.getParsed(t);
    let n = super.resolveDataElementOptions(t, e);
    n.$shared && (n = Object.assign({}, n, {
      $shared: !1
    }));
    const o = n.radius;
    return e !== "active" && (n.radius = 0), n.radius += P(s && s._custom, o), n;
  }
}
function Al(i, t, e) {
  let s = 1, n = 1, o = 0, r = 0;
  if (t < N) {
    const a = i, l = a + t, c = Math.cos(a), h = Math.sin(a), d = Math.cos(l), u = Math.sin(l), f = (v, x, y) => ye(v, a, l, !0) ? 1 : Math.max(x, x * e, y, y * e), g = (v, x, y) => ye(v, a, l, !0) ? -1 : Math.min(x, x * e, y, y * e), p = f(0, c, d), m = f(q, h, u), _ = g(I, c, d), b = g(I + q, h, u);
    s = (p - _) / 2, n = (m - b) / 2, o = -(p + _) / 2, r = -(m + b) / 2;
  }
  return {
    ratioX: s,
    ratioY: n,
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
            const e = t.data, { labels: { pointStyle: s, textAlign: n, color: o, useBorderRadius: r, borderRadius: a } } = t.legend.options;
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
                textAlign: n,
                pointStyle: s,
                borderRadius: r && (a || d.borderRadius),
                index: c
              };
            }) : [];
          }
        },
        onClick(t, e, s) {
          s.chart.toggleDataVisibility(e.index), s.chart.update();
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
    const s = this.getDataset().data, n = this._cachedMeta;
    if (this._parsing === !1)
      n._parsed = s;
    else {
      let o = (l) => +s[l];
      if (O(s[t])) {
        const { key: l = "value" } = this._parsing;
        o = (c) => +Bt(s[c], l);
      }
      let r, a;
      for (r = t, a = t + e; r < a; ++r)
        n._parsed[r] = o(r);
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
    for (let s = 0; s < this.chart.data.datasets.length; ++s)
      if (this.chart.isDatasetVisible(s) && this.chart.getDatasetMeta(s).type === this._type) {
        const n = this.chart.getDatasetMeta(s).controller, o = n._getRotation(), r = n._getCircumference();
        t = Math.min(t, o), e = Math.max(e, o + r);
      }
    return {
      rotation: t,
      circumference: e - t
    };
  }
  update(t) {
    const e = this.chart, { chartArea: s } = e, n = this._cachedMeta, o = n.data, r = this.getMaxBorderWidth() + this.getMaxOffset(o) + this.options.spacing, a = Math.max((Math.min(s.width, s.height) - r) / 2, 0), l = Math.min(Sr(this.options.cutout, a), 1), c = this._getRingWeight(this.index), { circumference: h, rotation: d } = this._getRotationExtents(), { ratioX: u, ratioY: f, offsetX: g, offsetY: p } = Al(d, h, l), m = (s.width - r) / u, _ = (s.height - r) / f, b = Math.max(Math.min(m, _) / 2, 0), v = Wn(this.options.radius, b), x = Math.max(v * l, 0), y = (v - x) / this._getVisibleDatasetWeightTotal();
    this.offsetX = g * v, this.offsetY = p * v, n.total = this.calculateTotal(), this.outerRadius = v - y * this._getRingWeightOffset(this.index), this.innerRadius = Math.max(this.outerRadius - y * c, 0), this.updateElements(o, 0, o.length, t);
  }
  _circumference(t, e) {
    const s = this.options, n = this._cachedMeta, o = this._getCircumference();
    return e && s.animation.animateRotate || !this.chart.getDataVisibility(t) || n._parsed[t] === null || n.data[t].hidden ? 0 : this.calculateCircumference(n._parsed[t] * o / N);
  }
  updateElements(t, e, s, n) {
    const o = n === "reset", r = this.chart, a = r.chartArea, c = r.options.animation, h = (a.left + a.right) / 2, d = (a.top + a.bottom) / 2, u = o && c.animateScale, f = u ? 0 : this.innerRadius, g = u ? 0 : this.outerRadius, { sharedOptions: p, includeOptions: m } = this._getSharedOptions(e, n);
    let _ = this._getRotation(), b;
    for (b = 0; b < e; ++b)
      _ += this._circumference(b, o);
    for (b = e; b < e + s; ++b) {
      const v = this._circumference(b, o), x = t[b], y = {
        x: h + this.offsetX,
        y: d + this.offsetY,
        startAngle: _,
        endAngle: _ + v,
        circumference: v,
        outerRadius: g,
        innerRadius: f
      };
      m && (y.options = p || this.resolveDataElementOptions(b, x.active ? "active" : n)), _ += v, this.updateElement(x, b, y, n);
    }
  }
  calculateTotal() {
    const t = this._cachedMeta, e = t.data;
    let s = 0, n;
    for (n = 0; n < e.length; n++) {
      const o = t._parsed[n];
      o !== null && !isNaN(o) && this.chart.getDataVisibility(n) && !e[n].hidden && (s += Math.abs(o));
    }
    return s;
  }
  calculateCircumference(t) {
    const e = this._cachedMeta.total;
    return e > 0 && !isNaN(t) ? N * (Math.abs(t) / e) : 0;
  }
  getLabelAndValue(t) {
    const e = this._cachedMeta, s = this.chart, n = s.data.labels || [], o = oe(e._parsed[t], s.options.locale);
    return {
      label: n[t] || "",
      value: o
    };
  }
  _isDataVisible(t) {
    return this.chart.getDataVisibility(t) && super._isDataVisible(t);
  }
  getMaxBorderWidth(t) {
    let e = 0;
    const s = this.chart;
    let n, o, r, a, l;
    if (!t) {
      for (n = 0, o = s.data.datasets.length; n < o; ++n)
        if (s.isDatasetVisible(n)) {
          r = s.getDatasetMeta(n), t = r.data, a = r.controller;
          break;
        }
    }
    if (!t)
      return 0;
    for (n = 0, o = t.length; n < o; ++n)
      l = a.resolveDataElementOptions(n), l.borderAlign !== "inner" && (e = Math.max(e, l.borderWidth || 0, l.hoverBorderWidth || 0));
    return e;
  }
  getMaxOffset(t) {
    let e = 0;
    for (let s = 0, n = t.length; s < n; ++s) {
      const o = this.resolveDataElementOptions(s);
      e = Math.max(e, o.offset || 0, o.hoverOffset || 0);
    }
    return e;
  }
  _getRingWeightOffset(t) {
    let e = 0;
    for (let s = 0; s < t; ++s)
      this.chart.isDatasetVisible(s) && (e += this._getRingWeight(s));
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
    const e = this._cachedMeta, { dataset: s, data: n = [], _dataset: o } = e, r = this.chart._animationsDisabled;
    let { start: a, count: l } = ao(e, n, r);
    this._drawStart = a, this._drawCount = l, lo(e) && (a = 0, l = n.length), s._chart = this.chart, s._datasetIndex = this.index, s._decimated = !!o._decimated, s.points = n;
    const c = this.resolveDatasetElementOptions(t);
    this.options.showLine || (c.borderWidth = 0), c.segment = this.options.segment, this.updateElement(s, void 0, {
      animated: !r,
      options: c
    }, t), this.updateElements(n, a, l, t);
  }
  updateElements(t, e, s, n) {
    const o = n === "reset", { iScale: r, vScale: a, _stacked: l, _dataset: c } = this._cachedMeta, { sharedOptions: h, includeOptions: d } = this._getSharedOptions(e, n), u = r.axis, f = a.axis, { spanGaps: g, segment: p } = this.options, m = ie(g) ? g : Number.POSITIVE_INFINITY, _ = this.chart._animationsDisabled || o || n === "none", b = e + s, v = t.length;
    let x = e > 0 && this.getParsed(e - 1);
    for (let y = 0; y < v; ++y) {
      const M = t[y], w = _ ? M : {};
      if (y < e || y >= b) {
        w.skip = !0;
        continue;
      }
      const k = this.getParsed(y), C = E(k[f]), L = w[u] = r.getPixelForValue(k[u], y), D = w[f] = o || C ? a.getBasePixel() : a.getPixelForValue(l ? this.applyStack(a, k, l) : k[f], y);
      w.skip = isNaN(L) || isNaN(D) || C, w.stop = y > 0 && Math.abs(k[u] - x[u]) > m, p && (w.parsed = k, w.raw = c.data[y]), d && (w.options = h || this.resolveDataElementOptions(y, M.active ? "active" : n)), _ || this.updateElement(M, y, w, n), x = k;
    }
  }
  getMaxOverflow() {
    const t = this._cachedMeta, e = t.dataset, s = e.options && e.options.borderWidth || 0, n = t.data || [];
    if (!n.length)
      return s;
    const o = n[0].size(this.resolveDataElementOptions(0)), r = n[n.length - 1].size(this.resolveDataElementOptions(n.length - 1));
    return Math.max(s, o, r) / 2;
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
              const { labels: { pointStyle: s, color: n } } = t.legend.options;
              return e.labels.map((o, r) => {
                const l = t.getDatasetMeta(0).controller.getStyle(r);
                return {
                  text: o,
                  fillStyle: l.backgroundColor,
                  strokeStyle: l.borderColor,
                  fontColor: n,
                  lineWidth: l.borderWidth,
                  pointStyle: s,
                  hidden: !t.getDataVisibility(r),
                  index: r
                };
              });
            }
            return [];
          }
        },
        onClick(t, e, s) {
          s.chart.toggleDataVisibility(e.index), s.chart.update();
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
    const e = this._cachedMeta, s = this.chart, n = s.data.labels || [], o = oe(e._parsed[t].r, s.options.locale);
    return {
      label: n[t] || "",
      value: o
    };
  }
  _isDataVisible(t) {
    return this.chart.getDataVisibility(t) && super._isDataVisible(t);
  }
  parseObjectData(t, e, s, n) {
    return eo.bind(this)(t, e, s, n);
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
    return t.data.forEach((s, n) => {
      const o = this.getParsed(n).r;
      !isNaN(o) && this.chart.getDataVisibility(n) && (o < e.min && (e.min = o), o > e.max && (e.max = o));
    }), e;
  }
  _updateRadius() {
    const t = this.chart, e = t.chartArea, s = t.options, n = Math.min(e.right - e.left, e.bottom - e.top), o = Math.max(n / 2, 0), r = Math.max(s.cutoutPercentage ? o / 100 * s.cutoutPercentage : 1, 0), a = (o - r) / t.getVisibleDatasetCount();
    this.outerRadius = o - a * this.index, this.innerRadius = this.outerRadius - a;
  }
  updateElements(t, e, s, n) {
    const o = n === "reset", r = this.chart, l = r.options.animation, c = this._cachedMeta.rScale, h = c.xCenter, d = c.yCenter, u = c.getIndexAngle(0) - 0.5 * I;
    let f = u, g;
    const p = 360 / this.countVisibleElements();
    for (g = 0; g < e; ++g)
      f += this._computeAngle(g, n, p);
    for (g = e; g < e + s; g++) {
      const m = t[g];
      let _ = f, b = f + this._computeAngle(g, n, p), v = r.getDataVisibility(g) ? c.getDistanceFromCenterForValue(this.getParsed(g).r) : 0;
      f = b, o && (l.animateScale && (v = 0), l.animateRotate && (_ = b = u));
      const x = {
        x: h,
        y: d,
        innerRadius: 0,
        outerRadius: v,
        startAngle: _,
        endAngle: b,
        options: this.resolveDataElementOptions(g, m.active ? "active" : n)
      };
      x.options.spacing === 0 && (x.options.spacing = this.options.spacing), x.options.spacingMode === "angular" && (x.options.spacingMode = this.options.spacingMode), this.updateElement(m, g, x, n);
    }
  }
  countVisibleElements() {
    const t = this._cachedMeta;
    let e = 0;
    return t.data.forEach((s, n) => {
      !isNaN(this.getParsed(n).r) && this.chart.getDataVisibility(n) && e++;
    }), e;
  }
  _computeAngle(t, e, s) {
    return this.chart.getDataVisibility(t) ? _t(this.resolveDataElementOptions(t, e).angle || s) : 0;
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
    const e = this._cachedMeta.vScale, s = this.getParsed(t);
    return {
      label: e.getLabels()[t],
      value: "" + e.getLabelForValue(s[e.axis])
    };
  }
  parseObjectData(t, e, s, n) {
    return eo.bind(this)(t, e, s, n);
  }
  update(t) {
    const e = this._cachedMeta, s = e.dataset, n = e.data || [], o = e.iScale.getLabels();
    if (s.points = n, t !== "resize") {
      const r = this.resolveDatasetElementOptions(t);
      this.options.showLine || (r.borderWidth = 0);
      const a = {
        _loop: !0,
        _fullLoop: o.length === n.length,
        options: r
      };
      this.updateElement(s, void 0, a, t);
    }
    this.updateElements(n, 0, n.length, t);
  }
  updateElements(t, e, s, n) {
    const o = this._cachedMeta.rScale, r = n === "reset";
    for (let a = e; a < e + s; a++) {
      const l = t[a], c = this.resolveDataElementOptions(a, l.active ? "active" : n), h = o.getPointPositionForValue(a, this.getParsed(a).r), d = r ? o.xCenter : h.x, u = r ? o.yCenter : h.y, f = {
        x: d,
        y: u,
        angle: h.angle,
        skip: isNaN(d) || isNaN(u),
        options: c
      };
      this.updateElement(l, a, f, n);
    }
  }
}
function Tl({ iScale: i, vScale: t }, e) {
  const s = i.type === "category" ? i : t.type === "category" ? t : null, n = s ? e[s.axis] : null;
  return j(n) ? s.getLabelForValue(n) : "";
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
    const e = this._cachedMeta, s = this.chart.data.labels || [], { xScale: n, yScale: o } = e, r = this.getParsed(t), a = n.getLabelForValue(r.x), l = o.getLabelForValue(r.y);
    return {
      label: s[t] || Tl(e, r),
      value: "(" + a + ", " + l + ")"
    };
  }
  update(t) {
    const e = this._cachedMeta, { data: s = [] } = e, n = this.chart._animationsDisabled;
    let { start: o, count: r } = ao(e, s, n);
    if (this._drawStart = o, this._drawCount = r, lo(e) && (o = 0, r = s.length), this.options.showLine) {
      this.datasetElementType || this.addElements();
      const { dataset: a, _dataset: l } = e;
      a._chart = this.chart, a._datasetIndex = this.index, a._decimated = !!l._decimated, a.points = s;
      const c = this.resolveDatasetElementOptions(t);
      c.segment = this.options.segment, this.updateElement(a, void 0, {
        animated: !n,
        options: c
      }, t);
    } else this.datasetElementType && (delete e.dataset, this.datasetElementType = !1);
    this.updateElements(s, o, r, t);
  }
  addElements() {
    const { showLine: t } = this.options;
    !this.datasetElementType && t && (this.datasetElementType = this.chart.registry.getElement("line")), super.addElements();
  }
  updateElements(t, e, s, n) {
    const o = n === "reset", { iScale: r, vScale: a, _stacked: l, _dataset: c } = this._cachedMeta, h = this.resolveDataElementOptions(e, n), d = this.getSharedOptions(h), u = this.includeOptions(n, d), f = r.axis, g = a.axis, { spanGaps: p, segment: m } = this.options, _ = ie(p) ? p : Number.POSITIVE_INFINITY, b = this.chart._animationsDisabled || o || n === "none";
    let v = e > 0 && this.getParsed(e - 1);
    for (let x = e; x < e + s; ++x) {
      const y = t[x], M = this.getParsed(x), w = b ? y : {}, k = E(M[g]), C = w[f] = r.getPixelForValue(M[f], x), L = w[g] = o || k ? a.getBasePixel() : a.getPixelForValue(l ? this.applyStack(a, M, l) : M[g], x);
      w.skip = isNaN(C) || isNaN(L) || k, w.stop = x > 0 && Math.abs(M[f] - v[f]) > _, m && (w.parsed = M, w.raw = c.data[x]), u && (w.options = d || this.resolveDataElementOptions(x, y.active ? "active" : n)), b || this.updateElement(y, x, w, n), v = M;
    }
    this.updateSharedOptions(d, n, h);
  }
  getMaxOverflow() {
    const t = this._cachedMeta, e = t.data || [];
    if (!this.options.showLine) {
      let a = 0;
      for (let l = e.length - 1; l >= 0; --l)
        a = Math.max(a, e[l].size(this.resolveDataElementOptions(l)) / 2);
      return a > 0 && a;
    }
    const s = t.dataset, n = s.options && s.options.borderWidth || 0;
    if (!e.length)
      return n;
    const o = e[0].size(this.resolveDataElementOptions(0)), r = e[e.length - 1].size(this.resolveDataElementOptions(e.length - 1));
    return Math.max(n, o, r) / 2;
  }
}
var El = /* @__PURE__ */ Object.freeze({
  __proto__: null,
  BarController: kl,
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
function Il(i, t, e, s) {
  const { controller: n, data: o, _sorted: r } = i, a = n._cachedMeta.iScale, l = i.dataset && i.dataset.options ? i.dataset.options.spanGaps : null;
  if (a && t === a.axis && t !== "r" && r && o.length) {
    const c = a._reversePixels ? $r : Mt;
    if (s) {
      if (n._sharedOptions) {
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
        const { vScale: d } = n._cachedMeta, { _parsed: u } = i, f = u.slice(0, h.lo + 1).reverse().findIndex((p) => !E(p[d.axis]));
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
function ni(i, t, e, s, n) {
  const o = i.getSortedVisibleDatasetMetas(), r = e[t];
  for (let a = 0, l = o.length; a < l; ++a) {
    const { index: c, data: h } = o[a], { lo: d, hi: u } = Il(o[a], t, r, n);
    for (let f = d; f <= u; ++f) {
      const g = h[f];
      g.skip || s(g, c, f);
    }
  }
}
function Fl(i) {
  const t = i.indexOf("x") !== -1, e = i.indexOf("y") !== -1;
  return function(s, n) {
    const o = t ? Math.abs(s.x - n.x) : 0, r = e ? Math.abs(s.y - n.y) : 0;
    return Math.sqrt(Math.pow(o, 2) + Math.pow(r, 2));
  };
}
function bi(i, t, e, s, n) {
  const o = [];
  return !n && !i.isPointInArea(t) || ni(i, e, t, function(a, l, c) {
    if (a.inRange(t.x, t.y, s)) {
      if (!n) {
        const h = wo(a, i.chartArea, s);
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
function zl(i, t, e, s) {
  let n = [];
  function o(r, a, l) {
    const { startAngle: c, endAngle: h } = r.getProps([
      "startAngle",
      "endAngle"
    ], s), { angle: d } = Gn(r, {
      x: t.x,
      y: t.y
    });
    ye(d, c, h) && n.push({
      element: r,
      datasetIndex: a,
      index: l
    });
  }
  return ni(i, e, t, o), n;
}
function Bl(i, t, e, s, n, o) {
  let r = [];
  const a = Fl(e);
  let l = Number.POSITIVE_INFINITY;
  function c(d, u, f) {
    const g = d.inRange(t.x, t.y, n);
    if (s && !g)
      return;
    const p = wo(d, i.chartArea, n);
    if (p !== void 0) {
      const b = p || (o ? d.getCenterPoint(n) : null);
      b && h(a(t, b), d, u, f);
      return;
    }
    const m = d.getCenterPoint(n);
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
  return ni(i, e, t, c), r;
}
function _i(i, t, e, s, n, o) {
  return !o && !i.isPointInArea(t) ? [] : e === "r" && !s ? zl(i, t, e, n) : Bl(i, t, e, s, n, o);
}
function Rs(i, t, e, s, n) {
  const o = [], r = e === "x" ? "inXRange" : "inYRange";
  let a = !1;
  return ni(i, e, t, (l, c, h) => {
    l[r] && l[r](t[e], n) && (o.push({
      element: l,
      datasetIndex: c,
      index: h
    }), a = a || l.inRange(t.x, t.y, n));
  }), s && !a ? [] : o;
}
var Vl = {
  modes: {
    index(i, t, e, s) {
      const n = Ut(t, i), o = e.axis || "x", r = e.includeInvisible || !1, a = e.intersect ? bi(i, n, o, s, r) : _i(i, n, o, !1, s, r), l = [];
      return a.length ? (i.getSortedVisibleDatasetMetas().forEach((c) => {
        const h = a[0].index, d = c.data[h];
        d && !d.skip && l.push({
          element: d,
          datasetIndex: c.index,
          index: h
        });
      }), l) : [];
    },
    dataset(i, t, e, s) {
      const n = Ut(t, i), o = e.axis || "xy", r = e.includeInvisible || !1;
      let a = e.intersect ? bi(i, n, o, s, r) : _i(i, n, o, !1, s, r);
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
    point(i, t, e, s) {
      const n = Ut(t, i), o = e.axis || "xy", r = e.includeInvisible || !1;
      return bi(i, n, o, s, r);
    },
    nearest(i, t, e, s) {
      const n = Ut(t, i), o = e.axis || "xy", r = e.includeInvisible || !1;
      return _i(i, n, o, e.intersect, s, r);
    },
    x(i, t, e, s) {
      const n = Ut(t, i);
      return Rs(i, n, "x", e.intersect, s);
    },
    y(i, t, e, s) {
      const n = Ut(t, i);
      return Rs(i, n, "y", e.intersect, s);
    }
  }
};
const ko = [
  "left",
  "top",
  "right",
  "bottom"
];
function ae(i, t) {
  return i.filter((e) => e.pos === t);
}
function Is(i, t) {
  return i.filter((e) => ko.indexOf(e.pos) === -1 && e.box.axis === t);
}
function le(i, t) {
  return i.sort((e, s) => {
    const n = t ? s : e, o = t ? e : s;
    return n.weight === o.weight ? n.index - o.index : n.weight - o.weight;
  });
}
function Nl(i) {
  const t = [];
  let e, s, n, o, r, a;
  for (e = 0, s = (i || []).length; e < s; ++e)
    n = i[e], { position: o, options: { stack: r, stackWeight: a = 1 } } = n, t.push({
      index: e,
      box: n,
      pos: o,
      horizontal: n.isHorizontal(),
      weight: n.weight,
      stack: r && o + r,
      stackWeight: a
    });
  return t;
}
function Wl(i) {
  const t = {};
  for (const e of i) {
    const { stack: s, pos: n, stackWeight: o } = e;
    if (!s || !ko.includes(n))
      continue;
    const r = t[s] || (t[s] = {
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
  const e = Wl(i), { vBoxMaxWidth: s, hBoxMaxHeight: n } = t;
  let o, r, a;
  for (o = 0, r = i.length; o < r; ++o) {
    a = i[o];
    const { fullSize: l } = a.box, c = e[a.stack], h = c && a.stackWeight / c.weight;
    a.horizontal ? (a.width = h ? h * s : l && t.availableWidth, a.height = n) : (a.width = s, a.height = h ? h * n : l && t.availableHeight);
  }
  return e;
}
function jl(i) {
  const t = Nl(i), e = le(t.filter((c) => c.box.fullSize), !0), s = le(ae(t, "left"), !0), n = le(ae(t, "right")), o = le(ae(t, "top"), !0), r = le(ae(t, "bottom")), a = Is(t, "x"), l = Is(t, "y");
  return {
    fullSize: e,
    leftAndTop: s.concat(o),
    rightAndBottom: n.concat(l).concat(r).concat(a),
    chartArea: ae(t, "chartArea"),
    vertical: s.concat(n).concat(l),
    horizontal: o.concat(r).concat(a)
  };
}
function Fs(i, t, e, s) {
  return Math.max(i[e], t[e]) + Math.max(i[s], t[s]);
}
function So(i, t) {
  i.top = Math.max(i.top, t.top), i.left = Math.max(i.left, t.left), i.bottom = Math.max(i.bottom, t.bottom), i.right = Math.max(i.right, t.right);
}
function $l(i, t, e, s) {
  const { pos: n, box: o } = e, r = i.maxPadding;
  if (!O(n)) {
    e.size && (i[n] -= e.size);
    const d = s[e.stack] || {
      size: 0,
      count: 1
    };
    d.size = Math.max(d.size, e.horizontal ? o.height : o.width), e.size = d.size / d.count, i[n] += e.size;
  }
  o.getPadding && So(r, o.getPadding());
  const a = Math.max(0, t.outerWidth - Fs(r, i, "left", "right")), l = Math.max(0, t.outerHeight - Fs(r, i, "top", "bottom")), c = a !== i.w, h = l !== i.h;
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
  function e(s) {
    const n = Math.max(t[s] - i[s], 0);
    return i[s] += n, n;
  }
  i.y += e("top"), i.x += e("left"), e("right"), e("bottom");
}
function Yl(i, t) {
  const e = t.maxPadding;
  function s(n) {
    const o = {
      left: 0,
      top: 0,
      right: 0,
      bottom: 0
    };
    return n.forEach((r) => {
      o[r] = Math.max(t[r], e[r]);
    }), o;
  }
  return s(i ? [
    "left",
    "right"
  ] : [
    "top",
    "bottom"
  ]);
}
function fe(i, t, e, s) {
  const n = [];
  let o, r, a, l, c, h;
  for (o = 0, r = i.length, c = 0; o < r; ++o) {
    a = i[o], l = a.box, l.update(a.width || t.w, a.height || t.h, Yl(a.horizontal, t));
    const { same: d, other: u } = $l(t, e, a, s);
    c |= d && n.length, h = h || u, l.fullSize || n.push(a);
  }
  return c && fe(n, t, e, s) || h;
}
function Le(i, t, e, s, n) {
  i.top = e, i.left = t, i.right = t + s, i.bottom = e + n, i.width = s, i.height = n;
}
function zs(i, t, e, s) {
  const n = e.padding;
  let { x: o, y: r } = t;
  for (const a of i) {
    const l = a.box, c = s[a.stack] || {
      placed: 0,
      weight: 1
    }, h = a.stackWeight / c.weight || 1;
    if (a.horizontal) {
      const d = t.w * h, u = c.size || l.height;
      xe(c.start) && (r = c.start), l.fullSize ? Le(l, n.left, r, e.outerWidth - n.right - n.left, u) : Le(l, t.left + c.placed, r, d, u), c.start = r, c.placed += d, r = l.bottom;
    } else {
      const d = t.h * h, u = c.size || l.width;
      xe(c.start) && (o = c.start), l.fullSize ? Le(l, o, n.top, u, e.outerHeight - n.bottom - n.top) : Le(l, o, t.top + c.placed, u, d), c.start = o, c.placed += d, o = l.right;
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
  update(i, t, e, s) {
    if (!i)
      return;
    const n = et(i.options.layout.padding), o = Math.max(t - n.width, 0), r = Math.max(e - n.height, 0), a = jl(i.boxes), l = a.vertical, c = a.horizontal;
    H(i.boxes, (p) => {
      typeof p.beforeLayout == "function" && p.beforeLayout();
    });
    const h = l.reduce((p, m) => m.box.options && m.box.options.display === !1 ? p : p + 1, 0) || 1, d = Object.freeze({
      outerWidth: t,
      outerHeight: e,
      padding: n,
      availableWidth: o,
      availableHeight: r,
      vBoxMaxWidth: o / 2 / h,
      hBoxMaxHeight: r / 2
    }), u = Object.assign({}, n);
    So(u, et(s));
    const f = Object.assign({
      maxPadding: u,
      w: o,
      h: r,
      x: n.left,
      y: n.top
    }, n), g = Hl(l.concat(c), d);
    fe(a.fullSize, f, d, g), fe(l, f, d, g), fe(c, f, d, g) && fe(l, f, d, g), Ul(f), zs(a.leftAndTop, f, d, g), f.x += f.w, f.y += f.h, zs(a.rightAndBottom, f, d, g), i.chartArea = {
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
  addEventListener(t, e, s) {
  }
  removeEventListener(t, e, s) {
  }
  getDevicePixelRatio() {
    return 1;
  }
  getMaximumSize(t, e, s, n) {
    return e = Math.max(0, e || t.width), s = s || t.height, {
      width: e,
      height: Math.max(0, n ? Math.floor(e / n) : s)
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
}, Bs = (i) => i === null || i === "";
function Kl(i, t) {
  const e = i.style, s = i.getAttribute("height"), n = i.getAttribute("width");
  if (i[Ve] = {
    initial: {
      height: s,
      width: n,
      style: {
        display: e.display,
        height: e.height,
        width: e.width
      }
    }
  }, e.display = e.display || "block", e.boxSizing = e.boxSizing || "border-box", Bs(n)) {
    const o = ms(i, "width");
    o !== void 0 && (i.width = o);
  }
  if (Bs(s))
    if (i.style.height === "")
      i.height = i.width / (t || 2);
    else {
      const o = ms(i, "height");
      o !== void 0 && (i.height = o);
    }
  return i;
}
const Ao = ba ? {
  passive: !0
} : !1;
function Xl(i, t, e) {
  i && i.addEventListener(t, e, Ao);
}
function Ql(i, t, e) {
  i && i.canvas && i.canvas.removeEventListener(t, e, Ao);
}
function Jl(i, t) {
  const e = ql[i.type] || i.type, { x: s, y: n } = Ut(i, t);
  return {
    type: e,
    chart: t,
    native: i,
    x: s !== void 0 ? s : null,
    y: n !== void 0 ? n : null
  };
}
function qe(i, t) {
  for (const e of i)
    if (e === t || e.contains(t))
      return !0;
}
function Zl(i, t, e) {
  const s = i.canvas, n = new MutationObserver((o) => {
    let r = !1;
    for (const a of o)
      r = r || qe(a.addedNodes, s), r = r && !qe(a.removedNodes, s);
    r && e();
  });
  return n.observe(document, {
    childList: !0,
    subtree: !0
  }), n;
}
function tc(i, t, e) {
  const s = i.canvas, n = new MutationObserver((o) => {
    let r = !1;
    for (const a of o)
      r = r || qe(a.removedNodes, s), r = r && !qe(a.addedNodes, s);
    r && e();
  });
  return n.observe(document, {
    childList: !0,
    subtree: !0
  }), n;
}
const Me = /* @__PURE__ */ new Map();
let Vs = 0;
function Do() {
  const i = window.devicePixelRatio;
  i !== Vs && (Vs = i, Me.forEach((t, e) => {
    e.currentDevicePixelRatio !== i && t();
  }));
}
function ec(i, t) {
  Me.size || window.addEventListener("resize", Do), Me.set(i, t);
}
function ic(i) {
  Me.delete(i), Me.size || window.removeEventListener("resize", Do);
}
function sc(i, t, e) {
  const s = i.canvas, n = s && ii(s);
  if (!n)
    return;
  const o = oo((a, l) => {
    const c = n.clientWidth;
    e(a, l), c < n.clientWidth && e();
  }, window), r = new ResizeObserver((a) => {
    const l = a[0], c = l.contentRect.width, h = l.contentRect.height;
    c === 0 && h === 0 || o(c, h);
  });
  return r.observe(n), ec(i, o), r;
}
function xi(i, t, e) {
  e && e.disconnect(), t === "resize" && ic(i);
}
function nc(i, t, e) {
  const s = i.canvas, n = oo((o) => {
    i.ctx !== null && e(Jl(o, i));
  }, i);
  return Xl(s, t, n), n;
}
class oc extends Co {
  acquireContext(t, e) {
    const s = t && t.getContext && t.getContext("2d");
    return s && s.canvas === t ? (Kl(t, e), s) : null;
  }
  releaseContext(t) {
    const e = t.canvas;
    if (!e[Ve])
      return !1;
    const s = e[Ve].initial;
    [
      "height",
      "width"
    ].forEach((o) => {
      const r = s[o];
      E(r) ? e.removeAttribute(o) : e.setAttribute(o, r);
    });
    const n = s.style || {};
    return Object.keys(n).forEach((o) => {
      e.style[o] = n[o];
    }), e.width = e.width, delete e[Ve], !0;
  }
  addEventListener(t, e, s) {
    this.removeEventListener(t, e);
    const n = t.$proxies || (t.$proxies = {}), r = {
      attach: Zl,
      detach: tc,
      resize: sc
    }[e] || nc;
    n[e] = r(t, e, s);
  }
  removeEventListener(t, e) {
    const s = t.$proxies || (t.$proxies = {}), n = s[e];
    if (!n)
      return;
    ({
      attach: xi,
      detach: xi,
      resize: xi
    }[e] || Ql)(t, e, n), s[e] = void 0;
  }
  getDevicePixelRatio() {
    return window.devicePixelRatio;
  }
  getMaximumSize(t, e, s, n) {
    return ma(t, e, s, n);
  }
  isAttached(t) {
    const e = t && ii(t);
    return !!(e && e.isConnected);
  }
}
function rc(i) {
  return !Ki() || typeof OffscreenCanvas < "u" && i instanceof OffscreenCanvas ? Gl : oc;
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
    const { x: e, y: s } = this.getProps([
      "x",
      "y"
    ], t);
    return {
      x: e,
      y: s
    };
  }
  hasValue() {
    return ie(this.x) && ie(this.y);
  }
  getProps(t, e) {
    const s = this.$animations;
    if (!e || !s)
      return this;
    const n = {};
    return t.forEach((o) => {
      n[o] = s[o] && s[o].active() ? s[o]._to : this[o];
    }), n;
  }
};
function ac(i, t) {
  const e = i.options.ticks, s = hc(i, t), n = Math.min(e.maxTicksLimit || s, s), o = e.major.enabled ? fc(t) : [], r = o.length, a = [];
  if (r > n)
    return gc(t, a, o, r / n), a;
  const l = Math.ceil(uc(o, t, n));
  if (r === 0)
    return Ti((c) => a.push(t[c]), l, 0, t.length - 1), a;
  if (cc(t)) {
    const c = t.length - 1;
    return lc(o, t.length), Ns(t.length, o, l, (h) => a.push(t[c - h])), a.reverse();
  }
  return Ns(t.length, o, l, (c) => a.push(t[c])), a;
}
function Ns(i, t, e, s) {
  const n = t.length, o = t[0], r = t[n - 1], a = n > 1 ? Math.round((r - o) / (n - 1)) : null, l = a === null ? 0 : Math.max(o - a, 0), c = a === null ? i - 1 : r + a - e;
  Ti(s, e, o - Math.floor((o - l) / e) * e, o - e);
  for (let h = 0; h < n; h++) {
    const d = h < n - 1 ? t[h + 1] - e : c;
    Ti(s, e, t[h], Math.min(Math.max(d, t[h]), i - 1));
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
  const e = i.options.offset, s = i._tickSize(), n = i._length / s + (e ? 0 : 1), o = i._maxLength / s, r = Math.floor(Math.min(n, o)), a = dc(i, t, s);
  return Number.isFinite(a) ? Math.min(r, a) : r;
}
function dc(i, t, e) {
  if (!t.length)
    return NaN;
  const s = Ws(i, t[0].value), n = Ws(i, t[t.length - 1].value), o = Math.abs(n - s) / i._valueRange * i._length / e;
  return Math.floor(o * (1 + 1e-9)) + 1;
}
function Ws(i, t) {
  return i._valueToAxis ? i._valueToAxis(t) : +t;
}
function uc(i, t, e) {
  const s = pc(i), n = t.length / e;
  if (!s)
    return Math.max(n, 1);
  for (const o of Tr(s))
    if (o > n)
      return o;
  return Math.max(n, 1);
}
function fc(i) {
  const t = [];
  let e, s;
  for (e = 0, s = i.length; e < s; e++)
    i[e].major && t.push(e);
  return t;
}
function gc(i, t, e, s) {
  let n = 0, o = e[0], r;
  for (s = Math.ceil(s), r = 0; r < i.length; r++)
    r === o && (t.push(i[r]), n++, o = e[n * s]);
}
function Ti(i, t, e, s) {
  for (let n = e; n <= s; n += t)
    i(n);
}
function pc(i) {
  const t = i.length;
  let e, s;
  if (t < 2)
    return !1;
  for (s = i[1] - i[0], e = 2; e < t; ++e)
    if (i[e] - i[e - 1] !== s)
      return !1;
  return s;
}
const mc = (i) => i === "left" ? "right" : i === "right" ? "left" : i, Hs = (i, t, e) => t === "top" || t === "left" ? i[t] + e : i[t] - e, js = (i, t) => Math.min(t || i, i);
function $s(i, t) {
  const e = [], s = i.length / t, n = i.length;
  let o = 0;
  for (; o < n; o += s)
    e.push(i[Math.floor(o)]);
  return e;
}
function bc(i, t, e) {
  const s = i.ticks.length, n = Math.min(t, s - 1), o = i._startPixel, r = i._endPixel, a = 1e-6;
  let l = i.getPixelForTick(n), c;
  if (!(e && (s === 1 ? c = Math.max(l - o, r - l) : t === 0 ? c = (i.getPixelForTick(1) - l) / 2 : c = (l - i.getPixelForTick(n - 1)) / 2, l += n < t ? c : -c, l < o - a || l > r + a)))
    return l;
}
function _c(i, t) {
  H(i, (e) => {
    const s = e.gc, n = s.length / 2;
    let o;
    if (n > t) {
      for (o = 0; o < n; ++o)
        delete e.data[s[o]];
      s.splice(0, n);
    }
  });
}
function ce(i) {
  return i.drawTicks ? i.tickLength : 0;
}
function Us(i, t) {
  if (!i.display)
    return 0;
  const e = Q(i.font, t), s = et(i.padding);
  return (R(i.text) ? i.text.length : 1) * e.lineHeight + s.height;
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
  let s = Xi(i);
  return (e && t !== "right" || !e && t === "right") && (s = mc(s)), s;
}
function Mc(i, t, e, s) {
  const { top: n, left: o, bottom: r, right: a, chart: l } = i, { chartArea: c, scales: h } = l;
  let d = 0, u, f, g;
  const p = r - n, m = a - o;
  if (i.isHorizontal()) {
    if (f = ft(s, o, a), O(e)) {
      const _ = Object.keys(e)[0], b = e[_];
      g = h[_].getPixelForValue(b) + p - t;
    } else e === "center" ? g = (c.bottom + c.top) / 2 + p - t : g = Hs(i, e, t);
    u = a - o;
  } else {
    if (O(e)) {
      const _ = Object.keys(e)[0], b = e[_];
      f = h[_].getPixelForValue(b) - m + t;
    } else e === "center" ? f = (c.left + c.right) / 2 - m + t : f = Hs(i, e, t);
    g = ft(s, r, n), d = e === "left" ? -q : q;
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
    let { _userMin: t, _userMax: e, _suggestedMin: s, _suggestedMax: n } = this;
    return t = at(t, Number.POSITIVE_INFINITY), e = at(e, Number.NEGATIVE_INFINITY), s = at(s, Number.POSITIVE_INFINITY), n = at(n, Number.NEGATIVE_INFINITY), {
      min: at(t, s),
      max: at(e, n),
      minDefined: j(t),
      maxDefined: j(e)
    };
  }
  getMinMax(t) {
    let { min: e, max: s, minDefined: n, maxDefined: o } = this.getUserBounds(), r;
    if (n && o)
      return {
        min: e,
        max: s
      };
    const a = this.getMatchingVisibleMetas();
    for (let l = 0, c = a.length; l < c; ++l)
      r = a[l].controller.getMinMax(this, t), n || (e = Math.min(e, r.min)), o || (s = Math.max(s, r.max));
    return e = o && e > s ? s : e, s = n && e > s ? e : s, {
      min: at(e, at(s, e)),
      max: at(s, at(e, s))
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
  update(t, e, s) {
    const { beginAtZero: n, grace: o, ticks: r } = this.options, a = r.sampleSize;
    if (this.beforeUpdate(), this.maxWidth = t, this.maxHeight = e, this._margins = s = Object.assign({
      left: 0,
      right: 0,
      top: 0,
      bottom: 0
    }, s), this.ticks = null, this._labelSizes = null, this._gridLineItems = null, this._labelItems = null, this.beforeSetDimensions(), this.setDimensions(), this.afterSetDimensions(), this._maxLength = this.isHorizontal() ? this.width + s.left + s.right : this.height + s.top + s.bottom, !this._dataLimitsCached) {
      this.beforeDataLimits(), this.determineDataLimits(), this.afterDataLimits();
      const c = Ia(this, o, n), { minDefined: h, maxDefined: d } = this.getUserBounds();
      this._range = {
        min: h ? this.min : c.min,
        max: d ? this.max : c.max
      }, this._dataLimitsCached = !0;
    }
    this.beforeBuildTicks(), this.ticks = this.buildTicks() || [], this.afterBuildTicks();
    const l = a < this.ticks.length;
    this._convertTicksToLabels(l ? $s(this.ticks, a) : this.ticks), this.configure(), this.beforeCalculateLabelRotation(), this.calculateLabelRotation(), this.afterCalculateLabelRotation(), r.display && (r.autoSkip || r.source === "auto") && (this.ticks = ac(this, this.ticks), this._labelSizes = null, this.afterAutoSkip()), l && this._convertTicksToLabels(this.ticks), this.beforeFit(), this.fit(), this.afterFit(), this.afterUpdate();
  }
  configure() {
    let t = this.options.reverse, e, s;
    this.isHorizontal() ? (e = this.left, s = this.right) : (e = this.top, s = this.bottom, t = !t), this._startPixel = e, this._endPixel = s, this._reversePixels = t, this._length = s - e, this._alignToPixels = this.options.alignToPixels;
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
    let s, n, o;
    for (s = 0, n = t.length; s < n; s++)
      o = t[s], o.label = $(e.callback, [
        o.value,
        s,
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
    const t = this.options, e = t.ticks, s = js(this.ticks.length, t.ticks.maxTicksLimit), n = e.minRotation || 0, o = e.maxRotation;
    let r = n, a, l, c;
    if (!this._isVisible() || !e.display || n >= o || s <= 1 || !this.isHorizontal()) {
      this.labelRotation = n;
      return;
    }
    const h = this._getLabelSizes(), d = h.widest.width, u = h.highest.height, f = Z(this.chart.width - d, 0, this.maxWidth);
    a = t.offset ? this.maxWidth / s : f / (s - 1), d + 6 > a && (a = f / (s - (t.offset ? 0.5 : 1)), l = this.maxHeight - ce(t.grid) - e.padding - Us(t.title, this.chart.options.font), c = Math.sqrt(d * d + u * u), r = Ui(Math.min(Math.asin(Z((h.highest.height + 6) / a, -1, 1)), Math.asin(Z(l / c, -1, 1)) - Math.asin(Z(u / c, -1, 1)))), r = Math.max(n, Math.min(o, r))), this.labelRotation = r;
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
    }, { chart: e, options: { ticks: s, title: n, grid: o } } = this, r = this._isVisible(), a = this.isHorizontal();
    if (r) {
      const l = Us(n, e.options.font);
      if (a ? (t.width = this.maxWidth, t.height = ce(o) + l) : (t.height = this.maxHeight, t.width = ce(o) + l), s.display && this.ticks.length) {
        const { first: c, last: h, widest: d, highest: u } = this._getLabelSizes(), f = s.padding * 2, g = _t(this.labelRotation), p = Math.cos(g), m = Math.sin(g);
        if (a) {
          const _ = s.mirror ? 0 : m * d.width + p * u.height;
          t.height = Math.min(this.maxHeight, t.height + _ + f);
        } else {
          const _ = s.mirror ? 0 : p * d.width + m * u.height;
          t.width = Math.min(this.maxWidth, t.width + _ + f);
        }
        this._calculatePadding(c, h, m, p);
      }
    }
    this._handleMargins(), a ? (this.width = this._length = e.width - this._margins.left - this._margins.right, this.height = t.height) : (this.width = t.width, this.height = this._length = e.height - this._margins.top - this._margins.bottom);
  }
  _calculatePadding(t, e, s, n) {
    const { ticks: { align: o, padding: r }, position: a } = this.options, l = this.labelRotation !== 0, c = a !== "top" && this.axis === "x";
    if (this.isHorizontal()) {
      const h = this.getPixelForTick(0) - this.left, d = this.right - this.getPixelForTick(this.ticks.length - 1);
      let u = 0, f = 0;
      l ? c ? (u = n * t.width, f = s * e.height) : (u = s * t.height, f = n * e.width) : o === "start" ? f = e.width : o === "end" ? u = t.width : o !== "inner" && (u = t.width / 2, f = e.width / 2), this.paddingLeft = Math.max((u - h + r) * this.width / (this.width - h), 0), this.paddingRight = Math.max((f - d + r) * this.width / (this.width - d), 0);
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
    let e, s, n, o = 0;
    for (e = 0, s = t.length; e < s; e++)
      n = t[e], E(n.label) || (t[o++] = n);
    t.length = o, this.afterTickToLabelConversion();
  }
  _getLabelSizes() {
    let t = this._labelSizes;
    if (!t) {
      const e = this.options.ticks.sampleSize;
      let s = this.ticks;
      e < s.length && (s = $s(s, e)), this._labelSizes = t = this._computeLabelSizes(s, s.length, this.options.ticks.maxTicksLimit);
    }
    return t;
  }
  _computeLabelSizes(t, e, s) {
    const { ctx: n, _longestTextCache: o } = this, r = [], a = [], l = Math.floor(e / js(e, s));
    let c = 0, h = 0, d, u, f, g, p, m, _, b, v, x, y;
    for (d = 0; d < e; d += l) {
      if (g = t[d].label, p = this._resolveTickFontOptions(d), n.font = m = p.string, _ = o[m] = o[m] || {
        data: {},
        gc: []
      }, b = p.lineHeight, v = x = 0, !E(g) && !R(g))
        v = Ye(n, _.data, _.gc, v, g), x = b;
      else if (R(g))
        for (u = 0, f = g.length; u < f; ++u)
          y = g[u], !E(y) && !R(y) && (v = Ye(n, _.data, _.gc, v, y), x += b);
      r.push(v), a.push(x), c = Math.max(v, c), h = Math.max(x, h);
    }
    _c(o, e);
    const M = r.indexOf(c), w = a.indexOf(h), k = (C) => ({
      width: r[C] || 0,
      height: a[C] || 0
    });
    return {
      first: k(0),
      last: k(e - 1),
      widest: k(M),
      highest: k(w),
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
      const s = e[t];
      return s.$context || (s.$context = yc(this.getContext(), t, s));
    }
    return this.$context || (this.$context = xc(this.chart.getContext(), this));
  }
  _tickSize() {
    const t = this.options.ticks, e = _t(this.labelRotation), s = Math.abs(Math.cos(e)), n = Math.abs(Math.sin(e)), o = this._getLabelSizes(), r = t.autoSkipPadding || 0, a = o ? o.widest.width + r : 0, l = o ? o.highest.height + r : 0;
    return this.isHorizontal() ? l * s > a * n ? a / s : l / n : l * n < a * s ? l / s : a / n;
  }
  _isVisible() {
    const t = this.options.display;
    return t !== "auto" ? !!t : this.getMatchingVisibleMetas().length > 0;
  }
  _computeGridLineItems(t) {
    const e = this.axis, s = this.chart, n = this.options, { grid: o, position: r, border: a } = n, l = o.offset, c = this.isHorizontal(), d = this.ticks.length + (l ? 1 : 0), u = ce(o), f = [], g = a.setContext(this.getContext()), p = g.display ? g.width : 0, m = p / 2, _ = function(A) {
      return Ht(s, A, p);
    };
    let b, v, x, y, M, w, k, C, L, D, T, K;
    if (r === "top")
      b = _(this.bottom), w = this.bottom - u, C = b - m, D = _(t.top) + m, K = t.bottom;
    else if (r === "bottom")
      b = _(this.top), D = t.top, K = _(t.bottom) - m, w = b + m, C = this.top + u;
    else if (r === "left")
      b = _(this.right), M = this.right - u, k = b - m, L = _(t.left) + m, T = t.right;
    else if (r === "right")
      b = _(this.left), L = t.left, T = _(t.right) - m, M = b + m, k = this.left + u;
    else if (e === "x") {
      if (r === "center")
        b = _((t.top + t.bottom) / 2 + 0.5);
      else if (O(r)) {
        const A = Object.keys(r)[0], S = r[A];
        b = _(this.chart.scales[A].getPixelForValue(S));
      }
      D = t.top, K = t.bottom, w = b + m, C = w + u;
    } else if (e === "y") {
      if (r === "center")
        b = _((t.left + t.right) / 2);
      else if (O(r)) {
        const A = Object.keys(r)[0], S = r[A];
        b = _(this.chart.scales[A].getPixelForValue(S));
      }
      M = b - m, k = M - u, L = t.left, T = t.right;
    }
    const G = P(n.ticks.maxTicksLimit, d), lt = Math.max(1, Math.ceil(d / G));
    for (v = 0; v < d; v += lt) {
      const A = this.getContext(v), S = o.setContext(A), B = a.setContext(A), V = S.lineWidth, W = S.color, J = B.dash || [], F = B.dashOffset, X = S.tickWidth, z = S.tickColor, it = S.tickBorderDash || [], st = S.tickBorderDashOffset;
      x = bc(this, v, l), x !== void 0 && (y = Ht(s, x, V), c ? M = k = L = T = y : w = C = D = K = y, f.push({
        tx1: M,
        ty1: w,
        tx2: k,
        ty2: C,
        x1: L,
        y1: D,
        x2: T,
        y2: K,
        width: V,
        color: W,
        borderDash: J,
        borderDashOffset: F,
        tickWidth: X,
        tickColor: z,
        tickBorderDash: it,
        tickBorderDashOffset: st
      }));
    }
    return this._ticksLength = d, this._borderValue = b, f;
  }
  _computeLabelItems(t) {
    const e = this.axis, s = this.options, { position: n, ticks: o } = s, r = this.isHorizontal(), a = this.ticks, { align: l, crossAlign: c, padding: h, mirror: d } = o, u = ce(s.grid), f = u + h, g = d ? -h : f, p = -_t(this.labelRotation), m = [];
    let _, b, v, x, y, M, w, k, C, L, D, T, K = "middle";
    if (n === "top")
      M = this.bottom - g, w = this._getXAxisLabelAlignment();
    else if (n === "bottom")
      M = this.top + g, w = this._getXAxisLabelAlignment();
    else if (n === "left") {
      const S = this._getYAxisLabelAlignment(u);
      w = S.textAlign, y = S.x;
    } else if (n === "right") {
      const S = this._getYAxisLabelAlignment(u);
      w = S.textAlign, y = S.x;
    } else if (e === "x") {
      if (n === "center")
        M = (t.top + t.bottom) / 2 + f;
      else if (O(n)) {
        const S = Object.keys(n)[0], B = n[S];
        M = this.chart.scales[S].getPixelForValue(B) + f;
      }
      w = this._getXAxisLabelAlignment();
    } else if (e === "y") {
      if (n === "center")
        y = (t.left + t.right) / 2 - f;
      else if (O(n)) {
        const S = Object.keys(n)[0], B = n[S];
        y = this.chart.scales[S].getPixelForValue(B);
      }
      w = this._getYAxisLabelAlignment(u).textAlign;
    }
    e === "y" && (l === "start" ? K = "top" : l === "end" && (K = "bottom"));
    const G = this._getLabelSizes(), lt = a.length - 1, A = lt > 0 && this.getPixelForTick(0) > this.getPixelForTick(lt);
    for (_ = 0, b = a.length; _ < b; ++_) {
      v = a[_], x = v.label;
      const S = o.setContext(this.getContext(_));
      k = this.getPixelForTick(_) + o.labelOffset, C = this._resolveTickFontOptions(_), L = C.lineHeight, D = R(x) ? x.length : 1;
      const B = D / 2, V = S.color, W = S.textStrokeColor, J = S.textStrokeWidth;
      let F = w;
      r ? (y = k, w === "inner" && (_ === b - 1 ? F = A ? "left" : "right" : _ === 0 ? F = A ? "right" : "left" : F = "center"), n === "top" ? c === "near" || p !== 0 ? T = -D * L + L / 2 : c === "center" ? T = -G.highest.height / 2 - B * L + L : T = -G.highest.height + L / 2 : c === "near" || p !== 0 ? T = L / 2 : c === "center" ? T = G.highest.height / 2 - B * L : T = G.highest.height - D * L, d && (T *= -1), p !== 0 && !S.showLabelBackdrop && (y += L / 2 * Math.sin(p))) : (M = k, T = (1 - D) * L / 2);
      let X;
      if (S.showLabelBackdrop) {
        const z = et(S.backdropPadding), it = G.heights[_], st = G.widths[_];
        let dt = T - z.top, Y = 0 - z.left;
        switch (K) {
          case "middle":
            dt -= it / 2;
            break;
          case "bottom":
            dt -= it;
            break;
        }
        switch (F) {
          case "center":
            Y -= st / 2;
            break;
          case "right":
            Y -= st;
            break;
        }
        X = {
          left: Y,
          top: dt,
          width: st + z.width,
          height: it + z.height,
          color: S.backdropColor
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
          textBaseline: K,
          translation: [
            y,
            M
          ],
          backdrop: X
        }
      });
    }
    return m;
  }
  _getXAxisLabelAlignment() {
    const { position: t, ticks: e } = this.options;
    if (-_t(this.labelRotation))
      return t === "top" ? "left" : "right";
    let n = "center";
    return e.align === "start" ? n = "left" : e.align === "end" ? n = "right" : e.align === "inner" && (n = "inner"), n;
  }
  _getYAxisLabelAlignment(t) {
    const { position: e, ticks: { crossAlign: s, mirror: n, padding: o } } = this.options, r = this._getLabelSizes(), a = t + o, l = r.widest.width;
    let c, h;
    return e === "left" ? n ? (h = this.right + o, s === "near" ? c = "left" : s === "center" ? (c = "center", h += l / 2) : (c = "right", h += l)) : (h = this.right - a, s === "near" ? c = "right" : s === "center" ? (c = "center", h -= l / 2) : (c = "left", h = this.left)) : e === "right" ? n ? (h = this.left + o, s === "near" ? c = "right" : s === "center" ? (c = "center", h -= l / 2) : (c = "left", h -= l)) : (h = this.left + a, s === "near" ? c = "left" : s === "center" ? (c = "center", h += l / 2) : (c = "right", h = this.right)) : c = "right", {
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
    const { ctx: t, options: { backgroundColor: e }, left: s, top: n, width: o, height: r } = this;
    e && (t.save(), t.fillStyle = e, t.fillRect(s, n, o, r), t.restore());
  }
  getLineWidthForValue(t) {
    const e = this.options.grid;
    if (!this._isVisible() || !e.display)
      return 0;
    const n = this.ticks.findIndex((o) => o.value === t);
    return n >= 0 ? e.setContext(this.getContext(n)).lineWidth : 0;
  }
  drawGrid(t) {
    const e = this.options.grid, s = this.ctx, n = this._gridLineItems || (this._gridLineItems = this._computeGridLineItems(t));
    let o, r;
    const a = (l, c, h) => {
      !h.width || !h.color || (s.save(), s.lineWidth = h.width, s.strokeStyle = h.color, s.setLineDash(h.borderDash || []), s.lineDashOffset = h.borderDashOffset, s.beginPath(), s.moveTo(l.x, l.y), s.lineTo(c.x, c.y), s.stroke(), s.restore());
    };
    if (e.display)
      for (o = 0, r = n.length; o < r; ++o) {
        const l = n[o];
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
    const { chart: t, ctx: e, options: { border: s, grid: n } } = this, o = s.setContext(this.getContext()), r = s.display ? o.width : 0;
    if (!r)
      return;
    const a = n.setContext(this.getContext(0)).lineWidth, l = this._borderValue;
    let c, h, d, u;
    this.isHorizontal() ? (c = Ht(t, this.left, r) - r / 2, h = Ht(t, this.right, a) + a / 2, d = u = l) : (d = Ht(t, this.top, r) - r / 2, u = Ht(t, this.bottom, a) + a / 2, c = h = l), e.save(), e.lineWidth = o.width, e.strokeStyle = o.color, e.beginPath(), e.moveTo(c, d), e.lineTo(h, u), e.stroke(), e.restore();
  }
  drawLabels(t) {
    if (!this.options.ticks.display)
      return;
    const s = this.ctx, n = this._computeLabelArea();
    n && ti(s, n);
    const o = this.getLabelItems(t);
    for (const r of o) {
      const a = r.options, l = r.font, c = r.label, h = r.textOffset;
      Kt(s, c, 0, h, l, a);
    }
    n && ei(s);
  }
  drawTitle() {
    const { ctx: t, options: { position: e, title: s, reverse: n } } = this;
    if (!s.display)
      return;
    const o = Q(s.font), r = et(s.padding), a = s.align;
    let l = o.lineHeight / 2;
    e === "bottom" || e === "center" || O(e) ? (l += r.bottom, R(s.text) && (l += o.lineHeight * (s.text.length - 1))) : l += r.top;
    const { titleX: c, titleY: h, maxWidth: d, rotation: u } = Mc(this, l, e, a);
    Kt(t, s.text, 0, 0, o, {
      color: s.color,
      maxWidth: d,
      rotation: u,
      textAlign: vc(a, e, n),
      textBaseline: "middle",
      translation: [
        c,
        h
      ],
      strokeColor: s.strokeColor,
      strokeWidth: s.strokeWidth
    });
  }
  draw(t) {
    this._isVisible() && (this.drawBackground(), this.drawGrid(t), this.drawBorder(), this.drawTitle(), this.drawLabels(t));
  }
  _layers() {
    const t = this.options, e = t.ticks && t.ticks.z || 0, s = P(t.grid && t.grid.z, -1), n = P(t.border && t.border.z, 0);
    return !this._isVisible() || this.draw !== Qt.prototype.draw ? [
      {
        z: e,
        draw: (o) => {
          this.draw(o);
        }
      }
    ] : [
      {
        z: s,
        draw: (o) => {
          this.drawBackground(), this.drawGrid(o), this.drawTitle();
        }
      },
      {
        z: n,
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
    const e = this.chart.getSortedVisibleDatasetMetas(), s = this.axis + "AxisID", n = [];
    let o, r;
    for (o = 0, r = e.length; o < r; ++o) {
      const a = e[o];
      a[s] === this.id && (!t || a.type === t) && n.push(a);
    }
    return n;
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
  constructor(t, e, s) {
    this.type = t, this.scope = e, this.override = s, this.items = /* @__PURE__ */ Object.create(null);
  }
  isForType(t) {
    return Object.prototype.isPrototypeOf.call(this.type.prototype, t.prototype);
  }
  register(t) {
    const e = Object.getPrototypeOf(t);
    let s;
    Sc(e) && (s = this.register(e));
    const n = this.items, o = t.id, r = this.scope + "." + o;
    if (!o)
      throw new Error("class does not have id: " + t);
    return o in n || (n[o] = t, wc(t, r, s), this.override && U.override(t.id, t.overrides)), r;
  }
  get(t) {
    return this.items[t];
  }
  unregister(t) {
    const e = this.items, s = t.id, n = this.scope;
    s in e && delete e[s], n && s in U[n] && (delete U[n][s], this.override && delete Xt[s]);
  }
}
function wc(i, t, e) {
  const s = be(/* @__PURE__ */ Object.create(null), [
    e ? U.get(e) : {},
    U.get(t),
    i.defaults
  ]);
  U.set(t, s), i.defaultRoutes && kc(t, i.defaultRoutes), i.descriptors && U.describe(t, i.descriptors);
}
function kc(i, t) {
  Object.keys(t).forEach((e) => {
    const s = e.split("."), n = s.pop(), o = [
      i
    ].concat(s).join("."), r = t[e].split("."), a = r.pop(), l = r.join(".");
    U.route(o, n, l, a);
  });
}
function Sc(i) {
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
  _each(t, e, s) {
    [
      ...e
    ].forEach((n) => {
      const o = s || this._getRegistryForType(n);
      s || o.isForType(n) || o === this.plugins && n.id ? this._exec(t, o, n) : n && typeof n == "object" && Object.values(n).forEach((r) => {
        const a = s || this._getRegistryForType(r);
        this._exec(t, a, r);
      });
    });
  }
  _exec(t, e, s) {
    const n = ji(t);
    $(s["before" + n], [], s), e[t](s), $(s["after" + n], [], s);
  }
  _getRegistryForType(t) {
    for (let e = 0; e < this._typedRegistries.length; e++) {
      const s = this._typedRegistries[e];
      if (s.isForType(t))
        return s;
    }
    return this.plugins;
  }
  _get(t, e, s) {
    const n = e.get(t);
    if (n === void 0)
      throw new Error('"' + t + '" is not a registered ' + s + ".");
    return n;
  }
}
var bt = /* @__PURE__ */ new Cc();
class Ac {
  constructor() {
    this._init = void 0;
  }
  notify(t, e, s, n) {
    if (e === "beforeInit" && (this._init = this._createDescriptors(t, !0), this._notify(this._init, t, "install")), this._init === void 0)
      return;
    const o = n ? this._descriptors(t).filter(n) : this._descriptors(t), r = this._notify(o, t, e, s);
    return e === "afterDestroy" && (this._notify(o, t, "stop"), this._notify(this._init, t, "uninstall"), this._init = void 0), r;
  }
  _notify(t, e, s, n) {
    n = n || {};
    for (const o of t) {
      const r = o.plugin, a = r[s], l = [
        e,
        n,
        o.options
      ];
      if ($(a, l, r) === !1 && n.cancelable)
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
    const s = t && t.config, n = P(s.options && s.options.plugins, {}), o = Dc(s);
    return n === !1 && !e ? [] : Oc(t, o, n, e);
  }
  _notifyStateChanges(t) {
    const e = this._oldCache || [], s = this._cache, n = (o, r) => o.filter((a) => !r.some((l) => a.plugin.id === l.plugin.id));
    this._notify(n(e, s), t, "stop"), this._notify(n(s, e), t, "start");
  }
}
function Dc(i) {
  const t = {}, e = [], s = Object.keys(bt.plugins.items);
  for (let o = 0; o < s.length; o++)
    e.push(bt.getPlugin(s[o]));
  const n = i.plugins || [];
  for (let o = 0; o < n.length; o++) {
    const r = n[o];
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
function Oc(i, { plugins: t, localIds: e }, s, n) {
  const o = [], r = i.getContext();
  for (const a of t) {
    const l = a.id, c = Pc(s[l], n);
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
function Tc(i, { plugin: t, local: e }, s, n) {
  const o = i.pluginScopeKeys(t), r = i.getOptionScopes(s, o);
  return e && t.defaults && r.push(t.defaults), i.createResolver(r, n, [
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
  const e = bt.scales.get(t), s = U.scales[t] || {};
  return Rc(i, e) || s.axis || Oo(s.position) || (e && Ze(e.prototype) ? "r" : void 0);
}
function Ei(i, t, e) {
  if (Po(i))
    return i;
  const s = t.axis || Oo(t.position) || e || Ic(i, t.type);
  if (s)
    return s;
  throw new Error(`Cannot determine type of '${i}' axis. Please provide 'axis' or 'position' option.`);
}
function Fc(i, t) {
  const s = (t.data && t.data.datasets || []).find((n) => n.xAxisID === i || n.yAxisID === i || n.rAxisID === i);
  if (s)
    return [
      "x",
      "y",
      "r"
    ].find((n) => s[n + "AxisID"] === i);
}
const yi = (i) => O(i) && $i(i, "type");
function zc(i, t, e) {
  const s = Xt[i.type] || {
    scales: {}
  }, n = t.scales || {}, o = Li(i.type, t), r = /* @__PURE__ */ Object.create(null), a = /* @__PURE__ */ Object.create(null);
  return Object.keys(n).forEach((l) => {
    const c = n[l];
    if (!O(c))
      return console.error(`Invalid scale configuration for scale: ${l}`);
    if (c._proxy)
      return console.warn(`Ignoring resolver passed as options for scale: ${l}`);
    const h = Ei(l, c, Fc(l, i)), d = Ec(h, o), u = s.scales || {}, f = e.get(c) || {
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
    const c = l.type || i.type, h = l.indexAxis || Li(c, t), u = (Xt[c] || {}).scales || {};
    Object.keys(u).forEach((f) => {
      const g = Lc(f, h), p = l[g + "AxisID"] || g;
      if (!r[p]) {
        const m = e.get(n[p]) || {
          implied: !0
        };
        r[p] = wt(/* @__PURE__ */ Object.create(null), [
          {
            axis: g
          },
          n[p]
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
    const { chart: s, datasets: n, scaleType: o, implied: r } = i[e], a = t[e] = /* @__PURE__ */ Object.create(null);
    r || wt(a, s), wt(a, n), wt(a, o);
  }), {
    scales: t
  };
}
function Vc(i, t, e) {
  const { stored: s, sources: n } = zc(i, t, e);
  return Object.keys(s).forEach((o) => {
    const { chart: r, datasets: a, scaleType: l } = n[o];
    wt(s[o], r), wt(s[o], a), wt(s[o], [
      l,
      U.scale
    ]);
  }), t.scales = s, n;
}
function Ys(i, t) {
  const e = i.options || (i.options = {});
  return e.plugins = P(e.plugins, {}), Vc(i, e, t);
}
function To(i) {
  return i = i || {}, i.datasets = i.datasets || [], i.labels = i.labels || [], i;
}
function Nc(i) {
  return i = i || {}, i.data = To(i.data), i;
}
const Gs = /* @__PURE__ */ new Map(), Lo = /* @__PURE__ */ new Set();
function Re(i, t) {
  let e = Gs.get(i);
  return e || (e = t(), Gs.set(i, e), Lo.add(e)), e;
}
const he = (i, t, e) => {
  const s = Bt(t, e);
  s !== void 0 && i.add(s);
};
class Wc {
  constructor(t) {
    this._config = Nc(t), this._scaleRecords = /* @__PURE__ */ new WeakMap(), this._scaleSources = Ys(this._config, this._scaleRecords), this._derived = void 0, this._scopeCache = /* @__PURE__ */ new Map(), this._resolverCache = /* @__PURE__ */ new Map();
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
    this.clearCache(), this._scaleSources = Ys(t, this._scaleRecords), this._derived = void 0;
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
    const e = t.id, s = this.type;
    return Re(`${s}-plugin-${e}`, () => [
      [
        `plugins.${e}`,
        ...t.additionalOptionScopes || []
      ]
    ]);
  }
  _cachedScopes(t, e) {
    const s = this._scopeCache;
    let n = s.get(t);
    return (!n || e) && (n = /* @__PURE__ */ new Map(), s.set(t, n)), n;
  }
  getOptionScopes(t, e, s) {
    const { options: n, type: o } = this, r = this._cachedScopes(t, s), a = r.get(e);
    if (a)
      return a;
    const l = /* @__PURE__ */ new Set();
    e.forEach((h) => {
      t && (l.add(t), h.forEach((d) => he(l, t, d))), h.forEach((d) => he(l, n, d)), h.forEach((d) => he(l, Xt[o] || {}, d)), h.forEach((d) => he(l, U, d)), h.forEach((d) => he(l, Oi, d));
    });
    const c = Array.from(l);
    return c.length === 0 && c.push(/* @__PURE__ */ Object.create(null)), Lo.has(e) && r.set(e, c), c;
  }
  chartOptionScopes() {
    const { options: t, type: e } = this;
    return [
      t,
      Xt[e] || {},
      U.datasets[e] || {},
      {
        type: e
      },
      U,
      Oi
    ];
  }
  resolveNamedOptions(t, e, s, n = [
    ""
  ]) {
    const o = {
      $shared: !0
    }, { resolver: r, subPrefixes: a } = qs(this._resolverCache, t, n);
    let l = r;
    if (jc(r, e)) {
      o.$shared = !1, s = St(s) ? s() : s;
      const c = this.createResolver(t, s, a);
      l = se(r, s, c);
    }
    for (const c of e)
      o[c] = l[c];
    return o;
  }
  createResolver(t, e, s = [
    ""
  ], n) {
    const { resolver: o } = qs(this._resolverCache, t, s);
    return O(e) ? se(o, e, void 0, n) : o;
  }
}
function qs(i, t, e) {
  let s = i.get(t);
  s || (s = /* @__PURE__ */ new Map(), i.set(t, s));
  const n = e.join();
  let o = s.get(n);
  return o || (o = {
    resolver: Yi(t, e),
    subPrefixes: e.filter((a) => !a.toLowerCase().includes("hover"))
  }, s.set(n, o)), o;
}
const Hc = (i) => O(i) && Object.getOwnPropertyNames(i).some((t) => St(i[t]));
function jc(i, t) {
  const { isScriptable: e, isIndexable: s } = ge(i);
  for (const n of t) {
    const o = e(n), r = s(n), a = (r || o) && i[n];
    if (o && (St(a) || Hc(a)) || r && R(a))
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
function Ks(i, t) {
  return i === "top" || i === "bottom" || Uc.indexOf(i) === -1 && t === "x";
}
function Xs(i, t) {
  return function(e, s) {
    return e[i] === s[i] ? e[t] - s[t] : e[i] - s[i];
  };
}
function Qs(i) {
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
  return Ki() && typeof i == "string" ? i = document.getElementById(i) : i && i.length && (i = i[0]), i && i.canvas && (i = i.canvas), i;
}
const Ne = {}, Js = (i) => {
  const t = Eo(i);
  return Object.values(Ne).filter((e) => e.canvas === t).pop();
};
function Gc(i, t, e) {
  const s = Object.keys(i);
  for (const n of s) {
    const o = +n;
    if (o >= t) {
      const r = i[n];
      delete i[n], (e > 0 || o > t) && (i[o + e] = r);
    }
  }
}
function qc(i, t, e, s) {
  return !e || i.type === "mouseout" ? null : s ? t : i;
}
class Ke {
  static defaults = U;
  static instances = Ne;
  static overrides = Xt;
  static registry = bt;
  static version = $c;
  static getChart = Js;
  static register(...t) {
    bt.add(...t), Zs();
  }
  static unregister(...t) {
    bt.remove(...t), Zs();
  }
  constructor(t, e) {
    const s = this.config = new Wc(e), n = Eo(t), o = Js(n);
    if (o)
      throw new Error("Canvas is already in use. Chart with ID '" + o.id + "' must be destroyed before the canvas with ID '" + o.canvas.id + "' can be reused.");
    const r = s.createResolver(s.chartOptionScopes(), this.getContext());
    this.platform = new (s.platform || rc(n))(), this.platform.updateConfig(s);
    const a = this.platform.acquireContext(n, r.aspectRatio), l = a && a.canvas, c = l && l.height, h = l && l.width;
    if (this.id = kr(), this.ctx = a, this.canvas = l, this.width = h, this.height = c, this._options = r, this._aspectRatio = this.aspectRatio, this._layers = [], this._metasets = [], this._metasetByDataset = /* @__PURE__ */ new Map(), this._stacks = void 0, this.boxes = [], this.currentDevicePixelRatio = void 0, this.chartArea = void 0, this._active = [], this._activeSetByCode = !1, this._lastEvent = void 0, this._listeners = {}, this._responsiveListeners = void 0, this._sortedMetasets = [], this.scales = {}, this._plugins = new Ac(), this.$proxies = {}, this._hiddenIndices = {}, this.attached = !1, this._animationsDisabled = void 0, this.$context = void 0, this._doResize = _a((d) => this.update(d), r.resizeDelay || 0), this._dataChanges = [], Ne[this.id] = this, !a || !l) {
      console.error("Failed to create chart: can't acquire context from the given item");
      return;
    }
    Dt.listen(this, "complete", Qs), Dt.listen(this, "progress", Yc), this._initialize(), this.attached && this.update();
  }
  get aspectRatio() {
    const { options: { aspectRatio: t, maintainAspectRatio: e }, width: s, height: n, _aspectRatio: o } = this;
    return E(t) ? e && o ? o : n ? s / n : null : t;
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
    return this.notifyPlugins("beforeInit"), this.options.responsive ? this.resize() : ps(this, this.options.devicePixelRatio), this.bindEvents(), this.notifyPlugins("afterInit"), this;
  }
  clear() {
    return ds(this.canvas, this.ctx), this;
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
    const s = this.options, n = this.canvas, o = s.maintainAspectRatio && this.aspectRatio, r = this.platform.getMaximumSize(n, t, e, o), a = s.devicePixelRatio || this.platform.getDevicePixelRatio(), l = this.width ? "resize" : "attach";
    this.width = r.width, this.height = r.height, this._aspectRatio = this.aspectRatio, ps(this, a, !0) && (this.notifyPlugins("resize", {
      size: r
    }), $(s.onResize, [
      this,
      r
    ], this), this.attached && this.canvas && (l === "attach" || !this.chartArea ? this.update(l) : this._doResize(l) && this.render()));
  }
  ensureScalesHaveIDs() {
    const e = this.options.scales || {};
    H(e, (s, n) => {
      s.id = n;
    });
  }
  buildOrUpdateScales() {
    const t = this.options, e = t.scales, s = this.scales, n = Object.keys(s).reduce((r, a) => (r[a] = !1, r), {});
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
      (a.position === void 0 || Ks(a.position, c) !== Ks(r.dposition)) && (a.position = r.dposition), n[l] = !0;
      let d = null;
      if (l in s && s[l].type === h)
        d = s[l];
      else {
        const u = bt.getScale(h);
        d = new u({
          id: l,
          type: h,
          ctx: this.ctx,
          chart: this
        }), s[d.id] = d;
      }
      d.init(a, t);
    }), H(n, (r, a) => {
      r || delete s[a];
    }), H(s, (r) => {
      rt.configure(this, r, r.options), rt.addBox(this, r);
    });
  }
  _updateMetasets() {
    const t = this._metasets, e = this.data.datasets.length, s = t.length;
    if (t.sort((n, o) => n.index - o.index), s > e) {
      for (let n = e; n < s; ++n)
        this._destroyDatasetMeta(n);
      t.splice(e, s - e);
    }
    this._sortedMetasets = t.slice(0).sort(Xs("order", "index"));
  }
  _removeUnreferencedMetasets() {
    const { _metasets: t, data: { datasets: e } } = this;
    t.length > e.length && delete this._stacks;
    const s = new Set(e);
    t.forEach((n, o) => {
      s.has(n._dataset) || this._destroyDatasetMeta(o);
    });
  }
  buildOrUpdateControllers() {
    const t = [], e = this.data.datasets;
    let s, n;
    for (this._removeUnreferencedMetasets(), s = 0, n = e.length; s < n; s++) {
      const o = e[s];
      let r = this.getDatasetMeta(s);
      const a = o.type || this.config.type;
      if (r.type && r.type !== a && (this._destroyDatasetMeta(this._metasets.indexOf(r)), r = this.getDatasetMeta(s)), r.type = a, r.indexAxis = o.indexAxis || Li(a, this.options), r.order = o.order || 0, r.index = s, r.label = "" + o.label, r.visible = this.isDatasetVisible(s), r.controller)
        r.controller.updateIndex(s), r.controller.linkScales();
      else {
        const l = bt.getController(a), { datasetElementType: c, dataElementType: h } = U.datasets[a];
        Object.assign(l, {
          dataElementType: bt.getElement(h),
          datasetElementType: c && bt.getElement(c)
        }), r.controller = new l(this, s), t.push(r.controller);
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
    const s = this._options = e.createResolver(e.chartOptionScopes(), this.getContext()), n = this._animationsDisabled = !s.animation;
    if (this._updateScales(), this._checkEventBindings(), this._updateHiddenIndices(), this._plugins.invalidate(), this.notifyPlugins("beforeUpdate", {
      mode: t,
      cancelable: !0
    }) === !1)
      return;
    const o = this.buildOrUpdateControllers();
    this.notifyPlugins("beforeElementsUpdate");
    let r = 0;
    for (let a = 0, l = this.data.datasets.length; a < l; a++) {
      const { controller: c } = this.getDatasetMeta(a), h = !n && o.indexOf(c) === -1;
      c.buildOrUpdateElements(h), r = Math.max(+c.getMaxOverflow(), r);
    }
    r = this._minPadding = s.layout.autoPadding ? r : 0, this._updateLayout(r), n || H(o, (a) => {
      a.reset();
    }), this._deactivateHidden(), this._updateDatasets(t), this.notifyPlugins("afterUpdate", {
      mode: t
    }), this._layers.sort(Xs("z", "_idx")), this._replayActive(), this.render();
  }
  _deactivateHidden() {
    const t = this._active;
    if (!t.length)
      return;
    const e = this._activeFilter(), s = [], n = /* @__PURE__ */ new Set();
    let o, r;
    for (const a of t) {
      if (e(a)) {
        s.push(a);
        continue;
      }
      a.datasetIndex !== o && (o = a.datasetIndex, n.add(o), r = this.data.datasets[o] && this.getDatasetMeta(o).controller), r ? r._clearHoverStyle(a.element, a.index) : a.element.active = !1;
    }
    s.length !== t.length && (this._active = s, this.options.hover.mode === "dataset" && this._deactivateDatasetElements(n, s));
  }
  _deactivateDatasetElements(t, e) {
    for (const { datasetIndex: s } of e)
      t.delete(s);
    for (const s of t) {
      const n = this.data.datasets[s] && this.getDatasetMeta(s);
      n && n.dataset && (n.dataset.active = !1);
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
    const t = this.options, e = new Set(Object.keys(this._listeners)), s = new Set(t.events);
    (!ls(e, s) || !!this._responsiveListeners !== t.responsive) && (this.unbindEvents(), this.bindEvents());
  }
  _updateHiddenIndices() {
    const { _hiddenIndices: t } = this, e = this._getUniformDataChanges() || [];
    for (const { method: s, start: n, count: o } of e) {
      const r = s === "_removeElements" ? -o : o;
      Gc(t, n, r);
    }
  }
  _getUniformDataChanges() {
    const t = this._dataChanges;
    if (!t || !t.length)
      return;
    this._dataChanges = [];
    const e = this.data.datasets.length, s = (o) => new Set(t.filter((r) => r[0] === o).map((r, a) => a + "," + r.splice(1).join(","))), n = s(0);
    for (let o = 1; o < e; o++)
      if (!ls(n, s(o)))
        return;
    return Array.from(n).map((o) => o.split(",")).map((o) => ({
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
    const e = this.chartArea, s = e.width <= 0 || e.height <= 0;
    this._layers = [], H(this.boxes, (n) => {
      s && n.position === "chartArea" || (n.configure && n.configure(), this._layers.push(...n._layers()));
    }, this), this._layers.forEach((n, o) => {
      n._idx = o;
    }), this.notifyPlugins("afterLayout");
  }
  _updateDatasets(t) {
    if (this.notifyPlugins("beforeDatasetsUpdate", {
      mode: t,
      cancelable: !0
    }) !== !1) {
      for (let e = 0, s = this.data.datasets.length; e < s; ++e)
        this.getDatasetMeta(e).controller.configure();
      for (let e = 0, s = this.data.datasets.length; e < s; ++e)
        this._updateDataset(e, St(t) ? t({
          datasetIndex: e
        }) : t);
      this.notifyPlugins("afterDatasetsUpdate", {
        mode: t
      });
    }
  }
  _updateDataset(t, e) {
    const s = this.getDatasetMeta(t), n = {
      meta: s,
      index: t,
      mode: e,
      cancelable: !0
    };
    this.notifyPlugins("beforeDatasetUpdate", n) !== !1 && (s.controller._update(e), n.cancelable = !1, this.notifyPlugins("afterDatasetUpdate", n));
  }
  render() {
    this.notifyPlugins("beforeRender", {
      cancelable: !0
    }) !== !1 && (Dt.has(this) ? this.attached && !Dt.running(this) && Dt.start(this) : (this.draw(), Qs({
      chart: this
    })));
  }
  draw() {
    let t;
    if (this._resizeBeforeDraw) {
      const { width: s, height: n } = this._resizeBeforeDraw;
      this._resizeBeforeDraw = null, this._resize(s, n);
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
    const e = this._sortedMetasets, s = [];
    let n, o;
    for (n = 0, o = e.length; n < o; ++n) {
      const r = e[n];
      (!t || r.visible) && s.push(r);
    }
    return s;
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
    const e = this.ctx, s = {
      meta: t,
      index: t.index,
      cancelable: !0
    }, n = _o(this, t);
    this.notifyPlugins("beforeDatasetDraw", s) !== !1 && (n && ti(e, n), t.controller.draw(), n && ei(e), s.cancelable = !1, this.notifyPlugins("afterDatasetDraw", s));
  }
  isPointInArea(t) {
    return xt(t, this.chartArea, this._minPadding);
  }
  getElementsAtEventForMode(t, e, s, n) {
    const o = Vl.modes[e];
    return typeof o == "function" ? o(this, t, s, n) : [];
  }
  getDatasetMeta(t) {
    const e = this.data.datasets[t];
    let s = this._metasetByDataset.get(e);
    return s || (s = {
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
    }, this._metasets.push(s), this._metasetByDataset.set(e, s)), s;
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
    const s = this.getDatasetMeta(t);
    return typeof s.hidden == "boolean" ? !s.hidden : !e.hidden;
  }
  setDatasetVisibility(t, e) {
    const s = this.getDatasetMeta(t);
    s.hidden = !e;
  }
  toggleDataVisibility(t) {
    this._hiddenIndices[t] = !this._hiddenIndices[t];
  }
  getDataVisibility(t) {
    return !this._hiddenIndices[t];
  }
  _updateVisibility(t, e, s) {
    const n = s ? "show" : "hide", o = this.getDatasetMeta(t), r = o.controller._resolveAnimations(void 0, n);
    xe(e) ? (o.data[e].hidden = !s, this.update()) : (this.setDatasetVisibility(t, s), r.update(o, {
      visible: s
    }), this.update((a) => a.datasetIndex === t ? n : void 0));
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
    this._stop(), this._doResize.cancel(), this.config.clearCache(), t && (this.unbindEvents(), ds(t, e), this.platform.releaseContext(e), this.canvas = null, this.ctx = null), delete Ne[this.id], this.notifyPlugins("afterDestroy");
  }
  toBase64Image(...t) {
    return this.canvas.toDataURL(...t);
  }
  bindEvents() {
    this.bindUserEvents(), this.options.responsive ? this.bindResponsiveEvents() : this.attached = !0;
  }
  bindUserEvents() {
    const t = this._listeners, e = this.platform, s = (o, r) => {
      e.addEventListener(this, o, r), t[o] = r;
    }, n = (o, r, a) => {
      o.offsetX = r, o.offsetY = a, this._eventHandler(o);
    };
    H(this.options.events, (o) => s(o, n));
  }
  bindResponsiveEvents() {
    this._responsiveListeners || (this._responsiveListeners = {});
    const t = this._responsiveListeners, e = this.platform, s = (l, c) => {
      e.addEventListener(this, l, c), t[l] = c;
    }, n = (l, c) => {
      t[l] && (e.removeEventListener(this, l, c), delete t[l]);
    }, o = (l, c) => {
      this.canvas && this.resize(l, c);
    };
    let r;
    const a = () => {
      n("attach", a), this.attached = !0, this.resize(), s("resize", o), s("detach", r);
    };
    r = () => {
      this.attached = !1, n("resize", o), this._stop(), this._resize(0, 0), s("attach", a);
    }, e.isAttached(this.canvas) ? a() : r();
  }
  unbindEvents() {
    H(this._listeners, (t, e) => {
      this.platform.removeEventListener(this, e, t);
    }), this._listeners = {}, H(this._responsiveListeners, (t, e) => {
      this.platform.removeEventListener(this, e, t);
    }), this._responsiveListeners = void 0;
  }
  updateHoverStyle(t, e, s) {
    const n = s ? "set" : "remove";
    let o, r, a, l;
    for (e === "dataset" && (o = this.getDatasetMeta(t[0].datasetIndex), o.controller["_" + n + "DatasetHoverStyle"]()), a = 0, l = t.length; a < l; ++a) {
      r = t[a];
      const c = r && this.getDatasetMeta(r.datasetIndex).controller;
      c && c[n + "HoverStyle"](r.element, r.datasetIndex, r.index);
    }
  }
  getActiveElements() {
    return this._active || [];
  }
  setActiveElements(t) {
    const e = this._active || [], s = this._filterActive(t.map(({ datasetIndex: o, index: r }) => {
      const a = this.getDatasetMeta(o);
      if (!a)
        throw new Error("No dataset found at index " + o);
      return {
        datasetIndex: o,
        element: a.data[r],
        index: r
      };
    }).filter(({ element: o }) => o));
    this._activeSetByCode = !0, !He(s, e) && (this._active = s, this._lastEvent = null, this._updateHoverStyles(s, e));
  }
  notifyPlugins(t, e, s) {
    return this._plugins.notify(this, t, e, s);
  }
  isPluginEnabled(t) {
    return this._plugins._cache.filter((e) => e.plugin.id === t).length === 1;
  }
  _updateHoverStyles(t, e, s) {
    const n = this.options.hover, o = (l, c) => l.filter((h) => !c.some((d) => h.datasetIndex === d.datasetIndex && h.index === d.index)), r = o(e, t), a = s ? t : o(t, e);
    r.length && this.updateHoverStyle(r, n.mode, !1), a.length && n.mode && this.updateHoverStyle(a, n.mode, !0);
  }
  _activeFilter() {
    let t, e;
    return (s) => (s.datasetIndex !== t && (t = s.datasetIndex, e = this.isDatasetVisible(t) && this.getDatasetMeta(t).controller), !!e && !!e._cachedMeta.data[s.index] && e._isDataVisible(s.index));
  }
  _filterActive(t) {
    return t.length ? t.filter(this._activeFilter()) : t;
  }
  _eventHandler(t, e) {
    const s = {
      event: t,
      replay: e,
      cancelable: !0,
      inChartArea: this.isPointInArea(t)
    }, n = (r) => (r.options.events || this.options.events).includes(t.native.type);
    if (this.notifyPlugins("beforeEvent", s, n) === !1)
      return;
    const o = this._handleEvent(t, e, s.inChartArea);
    return s.cancelable = !1, this.notifyPlugins("afterEvent", s, n), (o || s.changed) && this.render(), this;
  }
  _handleEvent(t, e, s) {
    const { _active: n = [], options: o } = this, r = e;
    let a = this._filterActive(this._getActiveElements(t, n, s, r)), l = n;
    const c = $n(t, o.events), h = qc(t, this._lastEvent, s, c);
    s && (this._lastEvent = null, $(o.onHover, [
      t,
      a,
      this
    ], this), c && $(o.onClick, [
      t,
      a,
      this
    ], this), a = this._filterActive(a), l = this._active);
    const d = !He(a, l);
    return (d || e) && (this._active = a, this._updateHoverStyles(a, l, e)), Un(s, e, d) && (this._activeSetByCode = !1), this._lastEvent = h, d;
  }
  _getActiveElements(t, e, s, n) {
    if (t.type === "mouseout")
      return [];
    if (!s)
      return this._activeSetByCode ? e : [];
    const o = this.options.hover;
    return this.getElementsAtEventForMode(t, o.mode, o, n);
  }
}
function Zs() {
  return H(Ke.instances, (i) => i._plugins.invalidate());
}
function Kc(i, t, e) {
  const { startAngle: s, x: n, y: o, outerRadius: r, innerRadius: a, options: l } = t, { borderWidth: c, borderJoinStyle: h } = l, d = Math.min(c / r, ot(s - e));
  if (i.beginPath(), i.arc(n, o, r - c / 2, s + d / 2, e - d / 2), a > 0) {
    const u = Math.min(c / a, ot(s - e));
    i.arc(n, o, a + c / 2, e - u / 2, s + u / 2, !0);
  } else {
    const u = Math.min(c / 2, r * ot(s - e));
    if (h === "round")
      i.arc(n, o, u, e - I / 2, s + I / 2, !0);
    else if (h === "bevel") {
      const f = 2 * u * u, g = -f * Math.cos(e + I / 2) + n, p = -f * Math.sin(e + I / 2) + o, m = f * Math.cos(s + I / 2) + n, _ = f * Math.sin(s + I / 2) + o;
      i.lineTo(g, p), i.lineTo(m, _);
    }
  }
  i.closePath(), i.moveTo(0, 0), i.rect(0, 0, i.canvas.width, i.canvas.height), i.clip("evenodd");
}
function Xc(i, t, e) {
  const { startAngle: s, pixelMargin: n, x: o, y: r, outerRadius: a, innerRadius: l } = t;
  let c = n / a;
  i.beginPath(), i.arc(o, r, a, s - c, e + c), l > n ? (c = n / l, i.arc(o, r, l, e + c, s - c, !0)) : i.arc(o, r, n, e + q, s - q), i.closePath(), i.clip();
}
function Qc(i) {
  return Qi(i, [
    "outerStart",
    "outerEnd",
    "innerStart",
    "innerEnd"
  ]);
}
function Jc(i, t, e, s) {
  const n = Qc(i.options.borderRadius), o = (e - t) / 2, r = Math.min(o, s * t / 2), a = (l) => {
    const c = (e - Math.min(o, l)) * s / 2;
    return Z(l, 0, Math.min(o, c));
  };
  return {
    outerStart: a(n.outerStart),
    outerEnd: a(n.outerEnd),
    innerStart: Z(n.innerStart, 0, r),
    innerEnd: Z(n.innerEnd, 0, r)
  };
}
function Jt(i, t, e, s) {
  return {
    x: e + i * Math.cos(t),
    y: s + i * Math.sin(t)
  };
}
function Zc(i, t, e, s) {
  const { x: n, y: o, startAngle: r, pixelMargin: a, innerRadius: l } = t, c = Math.max(t.outerRadius + s + e - a, 0), h = l > 0 ? l + s + e + a : 0;
  i.beginPath(), i.arc(n, o, c, r, r + N), h > 0 && (i.moveTo(n + Math.cos(r) * h, o + Math.sin(r) * h), i.arc(n, o, h, r + N, r, !0)), i.closePath();
}
function Xe(i, t, e, s, n, o) {
  const { x: r, y: a, startAngle: l, pixelMargin: c, innerRadius: h } = t, { spacingMode: d = "angular" } = t.options, u = n - l;
  if (o && t.options.selfJoin && Math.abs(u) >= N - 1e-4) {
    Zc(i, t, e, s);
    return;
  }
  const f = Math.max(t.outerRadius + s + e - c, 0);
  let g = h > 0 ? h + s + e + c : 0, p = 0, m = 0;
  const _ = f > 0 ? Math.max(1e-3, u * f - e / I) / f : 1e-3, b = (u - _) / 2;
  if (s) {
    const W = h > 0 ? h - s : 0, J = f > 0 ? f - s : 0, F = (W + J) / 2, X = (() => {
      const dt = F !== 0 ? u * F / (F + s) : u;
      return (u - dt) / 2;
    })(), z = F > 0 ? Math.asin(Math.min(1, s / F)) : 0, it = Math.max(0, _ / 2 - 1e-3), st = Math.sin(it);
    if (d === "parallel") {
      if (g === 0 && st > 0) {
        const pt = s / st, ut = Math.max(0, f - 1e-3);
        g = Math.min(pt, ut);
      }
      const dt = Math.min(f > 0 ? f * st : Number.POSITIVE_INFINITY, g > 0 ? g * st : Number.POSITIVE_INFINITY), Y = Math.min(s, dt);
      p = f > 0 ? Math.asin(Math.min(1, Y / f)) : Math.min(it, z), m = g > 0 ? Math.asin(Math.min(1, Y / g)) : p;
    } else d === "proportional" ? (p = Math.min(it, X), m = Math.min(it, X)) : (p = Math.min(it, z), m = Math.min(it, z));
  }
  const v = l + b + p, x = n - b - p, y = l + b + m, M = n - b - m, w = Math.min(x - v, M - y), { outerStart: k, outerEnd: C, innerStart: L, innerEnd: D } = Jc(t, g, f, w), T = f - k, K = f - C, G = v + k / T, lt = x - C / K, A = g + L, S = g + D, B = y + L / A, V = M - D / S;
  if (i.beginPath(), o) {
    const W = (G + lt) / 2;
    if (i.arc(r, a, f, G, W), i.arc(r, a, f, W, lt), C > 0) {
      const z = Jt(K, lt, r, a);
      i.arc(z.x, z.y, C, lt, x + q);
    }
    const J = Jt(S, M, r, a);
    if (i.lineTo(J.x, J.y), D > 0) {
      const z = Jt(S, V, r, a);
      i.arc(z.x, z.y, D, M + q, V + Math.PI);
    }
    const F = (M - D / g + (y + L / g)) / 2;
    if (i.arc(r, a, g, M - D / g, F, !0), i.arc(r, a, g, F, y + L / g, !0), L > 0) {
      const z = Jt(A, B, r, a);
      i.arc(z.x, z.y, L, B + Math.PI, y - q);
    }
    const X = Jt(T, v, r, a);
    if (i.lineTo(X.x, X.y), k > 0) {
      const z = Jt(T, G, r, a);
      i.arc(z.x, z.y, k, v - q, G);
    }
  } else {
    i.moveTo(r, a);
    const W = Math.cos(G) * f + r, J = Math.sin(G) * f + a;
    i.lineTo(W, J);
    const F = Math.cos(lt) * f + r, X = Math.sin(lt) * f + a;
    i.lineTo(F, X);
  }
  i.closePath();
}
function th(i, t, e, s, n) {
  const { fullCircles: o, startAngle: r, circumference: a } = t;
  let l = t.endAngle;
  if (o) {
    Xe(i, t, e, s, l, n);
    for (let c = 0; c < o; ++c)
      i.fill();
    isNaN(a) || (l = r + (a % N || N));
  }
  return Xe(i, t, e, s, l, n), i.fill(), l;
}
function eh(i, t, e, s, n) {
  const { fullCircles: o, startAngle: r, circumference: a, options: l } = t, { borderWidth: c, borderJoinStyle: h, borderDash: d, borderDashOffset: u, borderRadius: f } = l, g = l.borderAlign === "inner";
  if (!c)
    return;
  i.setLineDash(d || []), i.lineDashOffset = u, g ? (i.lineWidth = c * 2, i.lineJoin = h || "round") : (i.lineWidth = c, i.lineJoin = h || "bevel");
  let p = t.endAngle;
  const m = Math.abs(p - r) >= N - 1e-4;
  if (o) {
    Xe(i, t, e, s, p, n);
    for (let b = 0; b < o; ++b)
      i.stroke();
    isNaN(a) || (p = r + (a % N || N));
  }
  g && Xc(i, t, p), !(m && t.innerRadius > 0) && l.selfJoin && p - r >= I && f === 0 && h !== "miter" && Kc(i, t, p), o || (Xe(i, t, e, s, p, n), i.stroke());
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
  inRange(t, e, s) {
    const n = this.getProps([
      "x",
      "y"
    ], s), { angle: o, distance: r } = Gn(n, {
      x: t,
      y: e
    }), { startAngle: a, endAngle: l, innerRadius: c, outerRadius: h, circumference: d } = this.getProps([
      "startAngle",
      "endAngle",
      "innerRadius",
      "outerRadius",
      "circumference"
    ], s), u = (this.options.spacing + this.options.borderWidth) / 2, f = P(d, l - a), g = ye(o, a, l) && a !== l, p = f >= N || g, m = Et(r, c + u, h + u);
    return p && m;
  }
  getCenterPoint(t) {
    const { x: e, y: s, startAngle: n, endAngle: o, innerRadius: r, outerRadius: a } = this.getProps([
      "x",
      "y",
      "startAngle",
      "endAngle",
      "innerRadius",
      "outerRadius"
    ], t), { offset: l, spacing: c } = this.options, h = (n + o) / 2, d = (r + a + c + l) / 2;
    return {
      x: e + Math.cos(h) * d,
      y: s + Math.sin(h) * d
    };
  }
  tooltipPosition(t) {
    return this.getCenterPoint(t);
  }
  draw(t) {
    const { options: e, circumference: s } = this, n = (e.offset || 0) / 4, o = (e.spacing || 0) / 2, r = e.circular;
    if (this.pixelMargin = e.borderAlign === "inner" ? 0.33 : 0, this.fullCircles = s > N ? Math.floor(s / N) : 0, s === 0 || this.innerRadius < 0 || this.outerRadius < 0)
      return;
    t.save();
    const a = (this.startAngle + this.endAngle) / 2;
    t.translate(Math.cos(a) * n, Math.sin(a) * n);
    const l = 1 - Math.sin(Math.min(I, s || 0)), c = n * l;
    t.fillStyle = e.backgroundColor, t.strokeStyle = e.borderColor, th(t, this, c, o, r), eh(t, this, c, o, r), t.restore();
  }
}
function Ro(i, t, e = t) {
  i.lineCap = P(e.borderCapStyle, t.borderCapStyle), i.setLineDash(P(e.borderDash, t.borderDash)), i.lineDashOffset = P(e.borderDashOffset, t.borderDashOffset), i.lineJoin = P(e.borderJoinStyle, t.borderJoinStyle), i.lineWidth = P(e.borderWidth, t.borderWidth), i.strokeStyle = P(e.borderColor, t.borderColor);
}
function sh(i, t, e) {
  i.lineTo(e.x, e.y);
}
function nh(i) {
  return i.stepped ? Br : i.tension || i.cubicInterpolationMode === "monotone" ? Vr : sh;
}
function Io(i, t, e = {}) {
  const s = i.length, { start: n = 0, end: o = s - 1 } = e, { start: r, end: a } = t, l = Math.max(n, r), c = Math.min(o, a), h = n < r && o < r || n > a && o > a;
  return {
    count: s,
    start: l,
    loop: t.loop,
    ilen: c < l && !h ? s + c - l : c - l
  };
}
function oh(i, t, e, s) {
  const { points: n, options: o } = t, { count: r, start: a, loop: l, ilen: c } = Io(n, e, s), h = nh(o);
  let { move: d = !0, reverse: u } = s || {}, f, g, p;
  for (f = 0; f <= c; ++f)
    g = n[(a + (u ? c - f : f)) % r], !g.skip && (d ? (i.moveTo(g.x, g.y), d = !1) : h(i, p, g, u, o.stepped), p = g);
  return l && (g = n[(a + (u ? c : 0)) % r], h(i, p, g, u, o.stepped)), !!l;
}
function rh(i, t, e, s) {
  const n = t.points, { count: o, start: r, ilen: a } = Io(n, e, s), { move: l = !0, reverse: c } = s || {};
  let h = 0, d = 0, u, f, g, p, m, _;
  for (l && (f = n[(r + (c ? a : 0)) % o], i.moveTo(f.x, f.y)), u = 0; u <= a; ++u) {
    if (f = n[(r + (c ? a - u : u)) % o], f.skip)
      continue;
    const b = f.x, v = f.y, x = b | 0;
    x === g ? (v < p ? p = v : v > m && (m = v), h = (d * h + b) / ++d) : (tn(i, h, p, m, _), i.lineTo(b, v), g = x, d = 0, p = m = v), _ = v;
  }
  tn(i, h, p, m, _);
}
function tn(i, t, e, s, n) {
  e !== s && (i.lineTo(t, s), i.lineTo(t, e), i.lineTo(t, n));
}
function Ri(i) {
  const t = i.options, e = t.borderDash && t.borderDash.length;
  return !i._decimated && !i._loop && !t.tension && t.cubicInterpolationMode !== "monotone" && !t.stepped && !e ? rh : oh;
}
function ah(i) {
  return i.stepped ? xa : i.tension || i.cubicInterpolationMode === "monotone" ? ya : Yt;
}
function lh(i, t, e, s) {
  let n = t._path;
  n || (n = t._path = new Path2D(), t.path(n, e, s) && n.closePath()), Ro(i, t.options), i.stroke(n);
}
function ch(i, t, e, s) {
  const { segments: n, options: o } = t, r = Ri(t);
  for (const a of n)
    Ro(i, o, a.style), i.beginPath(), r(i, t, a, {
      start: e,
      end: e + s - 1
    }) && i.closePath(), i.stroke();
}
const hh = typeof Path2D == "function";
function dh(i, t, e, s) {
  hh && !t.options.segment ? lh(i, t, e, s) : ch(i, t, e, s);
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
    const s = this.options;
    if ((s.tension || s.cubicInterpolationMode === "monotone") && !s.stepped && !this._pointsUpdated) {
      const n = s.spanGaps ? this._loop : this._fullLoop;
      ca(this._points, s, t, n, e), this._pointsUpdated = !0;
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
    const t = this.segments, e = this.points, s = t.length;
    return s && e[t[s - 1].end];
  }
  interpolate(t, e) {
    const s = this.options, n = t[e], o = this.points, r = bo(this, {
      property: e,
      start: n,
      end: n
    });
    if (!r.length)
      return;
    const a = [], l = ah(s);
    let c, h;
    for (c = 0, h = r.length; c < h; ++c) {
      const { start: d, end: u } = r[c], f = o[d], g = o[u];
      if (f === g) {
        a.push(f);
        continue;
      }
      const p = Math.abs((n - f[e]) / (g[e] - f[e])), m = l(f, g, p, s.stepped);
      m[e] = t[e], a.push(m);
    }
    return a.length === 1 ? a[0] : a;
  }
  pathSegment(t, e, s) {
    return Ri(this)(t, this, e, s);
  }
  path(t, e, s) {
    const n = this.segments, o = Ri(this);
    let r = this._loop;
    e = e || 0, s = s || this.points.length - e;
    for (const a of n)
      r &= o(t, this, a, {
        start: e,
        end: e + s - 1
      });
    return !!r;
  }
  draw(t, e, s, n) {
    const o = this.options || {};
    (this.points || []).length && o.borderWidth && (t.save(), dh(t, this, s, n), t.restore()), this.animated && (this._pointsUpdated = !1, this._path = void 0);
  }
}
function en(i, t, e, s) {
  const n = i.options, { [e]: o } = i.getProps([
    e
  ], s);
  return Math.abs(t - o) < n.radius + n.hitRadius;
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
  inRange(t, e, s) {
    const n = this.options, { x: o, y: r } = this.getProps([
      "x",
      "y"
    ], s);
    return Math.pow(t - o, 2) + Math.pow(e - r, 2) < Math.pow(n.hitRadius + n.radius, 2);
  }
  inXRange(t, e) {
    return en(this, t, "x", e);
  }
  inYRange(t, e) {
    return en(this, t, "y", e);
  }
  getCenterPoint(t) {
    const { x: e, y: s } = this.getProps([
      "x",
      "y"
    ], t);
    return {
      x: e,
      y: s
    };
  }
  size(t) {
    t = t || this.options || {};
    let e = t.radius || 0;
    e = Math.max(e, e && t.hoverRadius || 0);
    const s = e && t.borderWidth || 0;
    return (e + s) * 2;
  }
  draw(t, e) {
    const s = this.options;
    this.skip || s.radius < 0.1 || !xt(this, e, this.size(s) / 2) || (t.strokeStyle = s.borderColor, t.lineWidth = s.borderWidth, t.fillStyle = s.backgroundColor, Pi(t, s, this.x, this.y));
  }
  getRange() {
    const t = this.options || {};
    return t.radius + t.hitRadius;
  }
}
function ts(i, t) {
  const { x: e, y: s, base: n, width: o, height: r } = i.getProps([
    "x",
    "y",
    "base",
    "width",
    "height"
  ], t);
  let a, l, c, h, d;
  return i.horizontal ? (d = r / 2, a = Math.min(e, n), l = Math.max(e, n), c = s - d, h = s + d) : (d = o / 2, a = e - d, l = e + d, c = Math.min(s, n), h = Math.max(s, n)), {
    left: a,
    top: c,
    right: l,
    bottom: h
  };
}
function Ft(i, t, e, s) {
  return i ? 0 : Z(t, e, s);
}
function fh(i, t, e) {
  const s = i.options.borderWidth, n = i.borderSkipped, o = uo(s);
  return {
    t: Ft(n.top, o.top, 0, e),
    r: Ft(n.right, o.right, 0, t),
    b: Ft(n.bottom, o.bottom, 0, e),
    l: Ft(n.left, o.left, 0, t)
  };
}
function gh(i, t, e) {
  const { enableBorderRadius: s } = i.getProps([
    "enableBorderRadius"
  ]), n = i.options.borderRadius, o = qt(n), r = Math.min(t, e), a = i.borderSkipped, l = s || O(n);
  return {
    topLeft: Ft(!l || a.top || a.left, o.topLeft, 0, r),
    topRight: Ft(!l || a.top || a.right, o.topRight, 0, r),
    bottomLeft: Ft(!l || a.bottom || a.left, o.bottomLeft, 0, r),
    bottomRight: Ft(!l || a.bottom || a.right, o.bottomRight, 0, r)
  };
}
function ph(i) {
  const t = ts(i), e = t.right - t.left, s = t.bottom - t.top, n = fh(i, e / 2, s / 2), o = gh(i, e / 2, s / 2);
  return {
    outer: {
      x: t.left,
      y: t.top,
      w: e,
      h: s,
      radius: o
    },
    inner: {
      x: t.left + n.l,
      y: t.top + n.t,
      w: e - n.l - n.r,
      h: s - n.t - n.b,
      radius: {
        topLeft: Math.max(0, o.topLeft - Math.max(n.t, n.l)),
        topRight: Math.max(0, o.topRight - Math.max(n.t, n.r)),
        bottomLeft: Math.max(0, o.bottomLeft - Math.max(n.b, n.l)),
        bottomRight: Math.max(0, o.bottomRight - Math.max(n.b, n.r))
      }
    }
  };
}
function vi(i, t, e, s) {
  const n = t === null, o = e === null, a = i && !(n && o) && ts(i, s);
  return a && (n || Et(t, a.left, a.right)) && (o || Et(e, a.top, a.bottom));
}
function mh(i) {
  return i.topLeft || i.topRight || i.bottomLeft || i.bottomRight;
}
function bh(i, t) {
  i.rect(t.x, t.y, t.w, t.h);
}
function Mi(i, t, e = {}) {
  const s = i.x !== e.x ? -t : 0, n = i.y !== e.y ? -t : 0, o = (i.x + i.w !== e.x + e.w ? t : 0) - s, r = (i.y + i.h !== e.y + e.h ? t : 0) - n;
  return {
    x: i.x + s,
    y: i.y + n,
    w: i.w + o,
    h: i.h + r,
    radius: i.radius
  };
}
class es extends It {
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
    const { inflateAmount: e, options: { borderColor: s, backgroundColor: n } } = this, { inner: o, outer: r } = ph(this), a = mh(r.radius) ? ve : bh;
    t.save(), (r.w !== o.w || r.h !== o.h) && (t.beginPath(), a(t, Mi(r, e, o)), t.clip(), a(t, Mi(o, -e, r)), t.fillStyle = s, t.fill("evenodd")), t.beginPath(), a(t, Mi(o, e)), t.fillStyle = n, t.fill(), t.restore();
  }
  inRange(t, e, s) {
    return vi(this, t, e, s);
  }
  inXRange(t, e) {
    return vi(this, t, null, e);
  }
  inYRange(t, e) {
    return vi(this, null, t, e);
  }
  getCenterPoint(t) {
    const { x: e, y: s, base: n, horizontal: o } = this.getProps([
      "x",
      "y",
      "base",
      "horizontal"
    ], t);
    return {
      x: o ? (e + n) / 2 : e,
      y: o ? s : (s + n) / 2
    };
  }
  _getAreaCenter(t, e) {
    if (this.getCenterPoint !== es.prototype.getCenterPoint)
      return;
    const s = ts(this, e), n = Math.max(s.left, t.left), o = Math.min(s.right, t.right), r = Math.max(s.top, t.top), a = Math.min(s.bottom, t.bottom);
    return n <= o && r <= a ? {
      x: (n + o) / 2,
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
  BarElement: es,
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
], sn = /* @__PURE__ */ Ii.map((i) => i.replace("rgb(", "rgba(").replace(")", ", 0.5)"));
function Fo(i) {
  return Ii[i % Ii.length];
}
function zo(i) {
  return sn[i % sn.length];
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
  return (e, s) => {
    const n = i.getDatasetMeta(s).controller;
    n instanceof Ji ? t = yh(e, t) : n instanceof Mo ? t = vh(e, t) : n && (t = xh(e, t));
  };
}
function nn(i) {
  let t;
  for (t in i)
    if (i[t].borderColor || i[t].backgroundColor)
      return !0;
  return !1;
}
function wh(i) {
  return i && (i.borderColor || i.backgroundColor);
}
function kh() {
  return U.borderColor !== "rgba(0,0,0,0.1)" || U.backgroundColor !== "rgba(0,0,0,0.1)";
}
var Sh = {
  id: "colors",
  defaults: {
    enabled: !0,
    forceOverride: !1
  },
  beforeLayout(i, t, e) {
    if (!e.enabled)
      return;
    const { data: { datasets: s }, options: n } = i.config, { elements: o } = n, r = nn(s) || wh(n) || o && nn(o) || kh();
    if (!e.forceOverride && r)
      return;
    const a = Mh(i);
    s.forEach(a);
  }
};
function Ch(i, t, e, s, n) {
  const o = n.samples || s;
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
    const M = Math.floor(d * a) + 1 + t, w = Math.min(Math.floor((d + 1) * a) + 1, e) + t, { x: k, y: C } = i[h];
    for (f = g = -1, b = M; b < w; b++)
      g = 0.5 * Math.abs((k - m) * (i[b].y - C) - (k - i[b].x) * (_ - C)), g > f && (f = g, u = i[b], p = b);
    r[l++] = u, h = p;
  }
  return r[l++] = i[c], r;
}
function Ah(i, t, e, s) {
  let n = 0, o = 0, r, a, l, c, h, d, u, f, g, p;
  const m = [], _ = t + e - 1, b = i[t].x, x = i[_].x - b;
  for (r = t; r < t + e; ++r) {
    a = i[r], l = (a.x - b) / x * s, c = a.y;
    const y = l | 0;
    if (y === h)
      c < g ? (g = c, d = r) : c > p && (p = c, u = r), n = (o * n + a.x) / ++o;
    else {
      const M = r - 1;
      if (!E(d) && !E(u)) {
        const w = Math.min(d, u), k = Math.max(d, u);
        w !== f && w !== M && m.push({
          ...i[w],
          x: n
        }), k !== f && k !== M && m.push({
          ...i[k],
          x: n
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
function on(i) {
  i.data.datasets.forEach((t) => {
    Bo(t);
  });
}
function Dh(i, t) {
  const e = t.length;
  let s = 0, n;
  const { iScale: o } = i, { min: r, max: a, minDefined: l, maxDefined: c } = o.getUserBounds();
  return l && (s = Z(Mt(t, o.axis, r).lo, 0, e - 1)), c ? n = Z(Mt(t, o.axis, a).hi + 1, s, e) - s : n = e - s, {
    start: s,
    count: n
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
      on(i);
      return;
    }
    const s = i.width;
    i.data.datasets.forEach((n, o) => {
      const { _data: r, indexAxis: a } = n, l = i.getDatasetMeta(o), c = r || n.data;
      if (!Object.isExtensible(n) || ue([
        a,
        i.options.indexAxis
      ]) === "y" || !l.controller.supportsDecimation)
        return;
      const h = i.scales[l.xAxisID];
      if (h.type !== "linear" && h.type !== "time" || i.options.parsing)
        return;
      let { start: d, count: u } = Dh(l, c);
      const f = e.threshold || 4 * s;
      if (u <= f) {
        Bo(n);
        return;
      }
      E(r) && (n._data = c, delete n.data, Object.defineProperty(n, "data", {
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
          g = Ch(c, d, u, s, e);
          break;
        case "min-max":
          g = Ah(c, d, u, s);
          break;
        default:
          throw new Error(`Unsupported decimation algorithm '${e.algorithm}'`);
      }
      n._decimated = g;
    });
  },
  stop(i) {
    on(i);
  }
};
function Oh(i, t, e) {
  const s = i.segments, n = i.points, o = t.points, r = [];
  for (const a of s) {
    let { start: l, end: c } = a;
    c = ri(l, c, n);
    const h = Fi(e, n[l], n[c], a.loop);
    if (!t.segments) {
      r.push({
        source: a,
        target: h,
        start: n[l],
        end: n[c]
      });
      continue;
    }
    const d = bo(t, h);
    for (const u of d) {
      const f = Fi(e, o[u.start], o[u.end], u.loop), g = mo(a, n, f);
      for (const p of g)
        r.push({
          source: p,
          target: u,
          start: {
            [e]: rn(h, f, "start", Math.max)
          },
          end: {
            [e]: rn(h, f, "end", Math.min)
          }
        });
    }
  }
  return r;
}
function Fi(i, t, e, s) {
  if (s)
    return;
  let n = t[i], o = e[i];
  return i === "angle" && (n = ot(n), o = ot(o)), {
    property: i,
    start: n,
    end: o
  };
}
function Th(i, t) {
  const { x: e = null, y: s = null } = i || {}, n = t.points, o = [];
  return t.segments.forEach(({ start: r, end: a }) => {
    a = ri(r, a, n);
    const l = n[r], c = n[a];
    s !== null ? (o.push({
      x: l.x,
      y: s
    }), o.push({
      x: c.x,
      y: s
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
    const s = e[t];
    if (!isNaN(s.x) && !isNaN(s.y))
      break;
  }
  return t;
}
function rn(i, t, e, s) {
  return i && t ? s(i[e], t[e]) : i ? i[e] : t ? t[e] : 0;
}
function Vo(i, t) {
  let e = [], s = !1;
  return R(i) ? (s = !0, e = i) : e = Th(i, t), e.length ? new oi({
    points: e,
    options: {
      tension: 0
    },
    _loop: s,
    _fullLoop: s
  }) : null;
}
function an(i) {
  return i && i.fill !== !1;
}
function Lh(i, t, e) {
  let n = i[t].fill;
  const o = [
    t
  ];
  let r;
  if (!e)
    return n;
  for (; n !== !1 && o.indexOf(n) === -1; ) {
    if (!j(n))
      return n;
    if (r = i[n], !r)
      return !1;
    if (r.visible)
      return n;
    o.push(n), n = r.fill;
  }
  return !1;
}
function Eh(i, t, e) {
  const s = zh(i);
  if (O(s))
    return isNaN(s.value) ? !1 : s;
  let n = parseFloat(s);
  return j(n) && Math.floor(n) === n ? Rh(s[0], t, n, e) : [
    "origin",
    "start",
    "end",
    "stack",
    "shape"
  ].indexOf(s) >= 0 && s;
}
function Rh(i, t, e, s) {
  return (i === "-" || i === "+") && (e = t + e), e === t || e < 0 || e >= s ? !1 : e;
}
function Ih(i, t) {
  let e = null;
  return i === "start" ? e = t.bottom : i === "end" ? e = t.top : O(i) ? e = t.getPixelForValue(i.value) : t.getBasePixel && (e = t.getBasePixel()), e;
}
function Fh(i, t, e) {
  let s;
  return i === "start" ? s = e : i === "end" ? s = t.options.reverse ? t.min : t.max : O(i) ? s = i.value : s = t.getBaseValue(), s;
}
function zh(i) {
  const t = i.options, e = t.fill;
  let s = P(e && e.target, e);
  return s === void 0 && (s = !!t.backgroundColor), s === !1 || s === null ? !1 : s === !0 ? "origin" : s;
}
function Bh(i) {
  const { scale: t, index: e, line: s } = i, n = [], o = s.segments, r = s.points, a = Vh(t, e);
  a.push(Vo({
    x: null,
    y: t.bottom
  }, s));
  for (let l = 0; l < o.length; l++) {
    const c = o[l];
    for (let h = c.start; h <= c.end; h++)
      Nh(n, r[h], a);
  }
  return new oi({
    points: n,
    options: {}
  });
}
function Vh(i, t) {
  const e = [], s = i.getMatchingVisibleMetas("line");
  for (let n = 0; n < s.length; n++) {
    const o = s[n];
    if (o.index === t)
      break;
    o.hidden || e.unshift(o.dataset);
  }
  return e;
}
function Nh(i, t, e) {
  const s = [];
  for (let n = 0; n < e.length; n++) {
    const o = e[n], { first: r, last: a, point: l } = Wh(o, t, "x");
    if (!(!l || r && a)) {
      if (r)
        s.unshift(l);
      else if (i.push(l), !a)
        break;
    }
  }
  i.push(...s);
}
function Wh(i, t, e) {
  const s = i.interpolate(t, e);
  if (!s)
    return {};
  const n = s[e], o = i.segments, r = i.points;
  let a = !1, l = !1;
  for (let c = 0; c < o.length; c++) {
    const h = o[c], d = r[h.start][e], u = r[h.end][e];
    if (Et(n, d, u)) {
      a = n === d, l = n === u;
      break;
    }
  }
  return {
    first: a,
    last: l,
    point: s
  };
}
class No {
  constructor(t) {
    this.x = t.x, this.y = t.y, this.radius = t.radius;
  }
  pathSegment(t, e, s) {
    const { x: n, y: o, radius: r } = this;
    return e = e || {
      start: 0,
      end: N
    }, t.arc(n, o, r, e.end, e.start, !0), !s.bounds;
  }
  interpolate(t) {
    const { x: e, y: s, radius: n } = this, o = t.angle;
    return {
      x: e + Math.cos(o) * n,
      y: s + Math.sin(o) * n,
      angle: o
    };
  }
}
function Hh(i) {
  const { chart: t, fill: e, line: s } = i;
  if (j(e))
    return jh(t, e);
  if (e === "stack")
    return Bh(i);
  if (e === "shape")
    return !0;
  const n = $h(i);
  return n instanceof No ? n : Vo(n, s);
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
  const { scale: t = {}, fill: e } = i, s = Ih(e, t);
  if (j(s)) {
    const n = t.isHorizontal();
    return {
      x: n ? s : null,
      y: n ? null : s
    };
  }
  return null;
}
function Yh(i) {
  const { scale: t, fill: e } = i, s = t.options, n = t.getLabels().length, o = s.reverse ? t.max : t.min, r = Fh(e, t, o), a = [];
  if (s.grid.circular) {
    const l = t.getPointPositionForValue(0, o);
    return new No({
      x: l.x,
      y: l.y,
      radius: t.getDistanceFromCenterForValue(r)
    });
  }
  for (let l = 0; l < n; ++l)
    a.push(t.getPointPositionForValue(l, r));
  return a;
}
function wi(i, t, e) {
  const s = Hh(t), { chart: n, index: o, line: r, scale: a, axis: l } = t, c = r.options, h = c.fill, d = c.backgroundColor, { above: u = d, below: f = d } = h || {}, g = n.getDatasetMeta(o), p = _o(n, g);
  s && r.points.length && (ti(i, Gh(e, g.iScale)), qh(i, {
    line: r,
    target: s,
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
  const e = t.getPixelForValue(t.min), s = t.getPixelForValue(t.max), n = Math.min(e, s), o = Math.max(e, s);
  return t.isHorizontal() ? {
    ...i,
    left: Math.max(i.left, n),
    right: Math.min(i.right, o)
  } : {
    ...i,
    top: Math.max(i.top, n),
    bottom: Math.min(i.bottom, o)
  };
}
function qh(i, t) {
  const { line: e, target: s, above: n, below: o, area: r, scale: a, clip: l } = t, c = e._loop ? "angle" : t.axis;
  i.save();
  let h = o;
  o !== n && (c === "x" ? (ln(i, s, r.top), ki(i, {
    line: e,
    target: s,
    color: n,
    scale: a,
    property: c,
    clip: l
  }), i.restore(), i.save(), ln(i, s, r.bottom)) : c === "y" && (cn(i, s, r.left), ki(i, {
    line: e,
    target: s,
    color: o,
    scale: a,
    property: c,
    clip: l
  }), i.restore(), i.save(), cn(i, s, r.right), h = n)), ki(i, {
    line: e,
    target: s,
    color: h,
    scale: a,
    property: c,
    clip: l
  }), i.restore();
}
function ln(i, t, e) {
  const { segments: s, points: n } = t;
  let o = !0, r = !1;
  i.beginPath();
  for (const a of s) {
    const { start: l, end: c } = a, h = n[l], d = n[ri(l, c, n)];
    o ? (i.moveTo(h.x, h.y), o = !1) : (i.lineTo(h.x, e), i.lineTo(h.x, h.y)), r = !!t.pathSegment(i, a, {
      move: r
    }), r ? i.closePath() : i.lineTo(d.x, e);
  }
  i.lineTo(t.first().x, e), i.closePath(), i.clip();
}
function cn(i, t, e) {
  const { segments: s, points: n } = t;
  let o = !0, r = !1;
  i.beginPath();
  for (const a of s) {
    const { start: l, end: c } = a, h = n[l], d = n[ri(l, c, n)];
    o ? (i.moveTo(h.x, h.y), o = !1) : (i.lineTo(e, h.y), i.lineTo(h.x, h.y)), r = !!t.pathSegment(i, a, {
      move: r
    }), r ? i.closePath() : i.lineTo(e, d.y);
  }
  i.lineTo(e, t.first().y), i.closePath(), i.clip();
}
function ki(i, t) {
  const { line: e, target: s, property: n, color: o, scale: r, clip: a } = t, l = Oh(e, s, n);
  for (const { source: c, target: h, start: d, end: u } of l) {
    const { style: { backgroundColor: f = o } = {} } = c, g = s !== !0;
    i.save(), i.fillStyle = f, Kh(i, r, a, g && Fi(n, d, u)), i.beginPath();
    const p = !!e.pathSegment(i, c);
    let m;
    if (g) {
      p ? i.closePath() : hn(i, s, u, n);
      const _ = !!s.pathSegment(i, h, {
        move: p,
        reverse: !0
      });
      m = p && _, m || hn(i, s, d, n);
    }
    i.closePath(), i.fill(m ? "evenodd" : "nonzero"), i.restore();
  }
}
function Kh(i, t, e, s) {
  const n = t.chart.chartArea, { property: o, start: r, end: a } = s || {};
  if (o === "x" || o === "y") {
    let l, c, h, d;
    o === "x" ? (l = r, c = n.top, h = a, d = n.bottom) : (l = n.left, c = r, h = n.right, d = a), i.beginPath(), e && (l = Math.max(l, e.left), h = Math.min(h, e.right), c = Math.max(c, e.top), d = Math.min(d, e.bottom)), i.rect(l, c, h - l, d - c), i.clip();
  }
}
function hn(i, t, e, s) {
  const n = t.interpolate(e, s);
  n && i.lineTo(n.x, n.y);
}
var Xh = {
  id: "filler",
  afterDatasetsUpdate(i, t, e) {
    const s = (i.data.datasets || []).length, n = [];
    let o, r, a, l;
    for (r = 0; r < s; ++r)
      o = i.getDatasetMeta(r), a = o.dataset, l = null, a && a.options && a instanceof oi && (l = {
        visible: i.isDatasetVisible(r),
        index: r,
        fill: Eh(a, r, s),
        chart: i,
        axis: o.controller.options.indexAxis,
        scale: o.vScale,
        line: a
      }), o.$filler = l, n.push(l);
    for (r = 0; r < s; ++r)
      l = n[r], !(!l || l.fill === !1) && (l.fill = Lh(n, r, e.propagate));
  },
  beforeDraw(i, t, e) {
    const s = e.drawTime === "beforeDraw", n = i.getSortedVisibleDatasetMetas(), o = i.chartArea;
    for (let r = n.length - 1; r >= 0; --r) {
      const a = n[r].$filler;
      a && (a.line.updateControlPoints(o, a.axis), s && a.fill && wi(i.ctx, a, o));
    }
  },
  beforeDatasetsDraw(i, t, e) {
    if (e.drawTime !== "beforeDatasetsDraw")
      return;
    const s = i.getSortedVisibleDatasetMetas();
    for (let n = s.length - 1; n >= 0; --n) {
      const o = s[n].$filler;
      an(o) && wi(i.ctx, o, i.chartArea);
    }
  },
  beforeDatasetDraw(i, t, e) {
    const s = t.meta.$filler;
    !an(s) || e.drawTime !== "beforeDatasetDraw" || wi(i.ctx, s, i.chartArea);
  },
  defaults: {
    propagate: !0,
    drawTime: "beforeDatasetDraw"
  }
};
const Qh = (i, t) => {
  let { boxHeight: e = t, boxWidth: s = t } = i;
  return i.usePointStyle && (e = Math.min(e, t), s = i.pointStyleWidth || Math.min(s, t)), {
    boxWidth: s,
    boxHeight: e,
    itemHeight: Math.max(t, e)
  };
}, Jh = (i, t) => i !== null && t !== null && i.datasetIndex === t.datasetIndex && i.index === t.index;
function Zh(i, t, e, s, n, o) {
  const a = ro(n, i + e + s / 2, o, !1) - (n === "center" ? t / 2 : n === "right" ? t : 0), l = Math.min(i, a);
  return {
    left: l,
    width: Math.max(i + e, a + t) - l
  };
}
function dn(i, t) {
  return i ? i.textAlign || (i.textAlign = t) : t;
}
function un({ layout: { font: i, boxWidth: t, boxHeight: e, itemHeight: s, usePointStyle: n }, rtlHelper: o, rtl: r }, a, l, c, h) {
  const d = i.size / 2, u = a.top, f = o.x(c), g = a._symbol, p = a._text;
  n ? (g.x = o.xPlus(f, t / 2), g.y = u + d) : (g.x = o.leftForLtr(f, t), g.y = u + Math.max((i.size - e) / 2, 0)), p.align = o.textAlign(l), p.x = o.x(ro(p.align, c + t + d, h, r)), p.y = u + s / 2;
}
function td({ layout: { font: i, boxWidth: t }, rtlHelper: e }, s, n, o, r) {
  const a = Zh(o, s._text.width, t, i.size, n, r);
  s.width = a.width, s.left = e.leftForLtr(e.x(a.left), s.width);
}
class fn extends It {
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
  update(t, e, s) {
    this.maxWidth = t, this.maxHeight = e, this._margins = s, this.setDimensions(), this.buildLabels(), this.fit();
  }
  setDimensions() {
    this.isHorizontal() ? (this.width = this.maxWidth, this.left = this._margins.left, this.right = this.width) : (this.height = this.maxHeight, this.top = this._margins.top, this.bottom = this.height);
  }
  buildLabels() {
    const t = this.options.labels;
    let e = $(t.generateLabels, [
      this.chart
    ], this) || [];
    t.filter && (e = e.filter((s) => t.filter(s, this.chart.data))), t.sort && (e = e.sort((s, n) => t.sort(s, n, this.chart.data))), this.options.reverse && e.reverse(), this.legendItems = e;
  }
  fit() {
    const { options: t, ctx: e } = this;
    if (!t.display) {
      this.width = this.height = 0;
      return;
    }
    const s = t.labels, n = Q(s.font), o = this._computeTitleHeight(), r = this._labelLayout = {
      font: n,
      ...Qh(s, n.size),
      usePointStyle: s.usePointStyle,
      pointStyleWidth: s.pointStyleWidth
    };
    if (e.font = n.string, this.isHorizontal()) {
      const a = Math.min(this.maxWidth, t.maxWidth || 1 / 0);
      this.width = a, this.height = Math.min(this._fitRows(o, r, a) + 10, t.maxHeight || this.maxHeight);
    } else {
      const a = Math.min(this.maxHeight, t.maxHeight || 1 / 0);
      this.height = a;
      const l = Math.max(this._fitCols(o, r, a), this._computeTitleWidth()) + 10;
      this.width = Math.min(l, t.maxWidth || this.maxWidth);
    }
  }
  _fitRows(t, e, s) {
    const { ctx: n, legendItems: o, options: { labels: { padding: r } } } = this, { font: a, boxWidth: l, itemHeight: c } = e, h = a.size, d = this.legendHitBoxes = [], u = this.lineWidths = [
      0
    ];
    n.textAlign = "left", n.textBaseline = "middle";
    let f = 0, g = 0, p = 0;
    for (let m = 0; m < o.length; m++) {
      const _ = o[m], b = R(_.text), v = b ? gn(_, n) : n.measureText(_.text).width, x = l + h / 2 + v, y = b ? pn(c, _, a.lineHeight) : c;
      m > 0 && u[u.length - 1] + x + 2 * r > s && (u.push(0), g += p + r, p = 0, f++), p = Math.max(p, y), d[m] = {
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
  _fitCols(t, e, s) {
    const { font: n, boxWidth: o, itemHeight: r } = e, { ctx: a, options: { labels: { padding: l } } } = this, c = this.legendHitBoxes = [], h = this.columnSizes = [], d = s - t;
    let u = l, f = 0, g = 0, p = 0, m = 0;
    return this.legendItems.forEach((_, b) => {
      const v = gn(_, a), x = o + n.size / 2 + v, y = pn(r, _, n.lineHeight);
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
    const t = this._computeTitleHeight(), { legendHitBoxes: e, legendItems: s, options: { align: n, rtl: o, labels: { padding: r, textAlign: a } } } = this, l = ee(o, this.left, this.width), c = {
      layout: this._labelLayout,
      rtlHelper: l,
      rtl: o
    };
    if (this.isHorizontal()) {
      let h = 0, d = ft(n, this.left + r, this.right - this.lineWidths[h]);
      for (let u = 0; u < e.length; u++) {
        const f = e[u];
        h !== f.row && (h = f.row, d = ft(n, this.left + r, this.right - this.lineWidths[h])), f.top += this.top + t + r, un(c, f, dn(s[u], a), d, d + f.width), f.left = l.leftForLtr(l.x(d), f.width), d += f.width + r;
      }
    } else {
      let h = 0, d = ft(n, this.top + t + r, this.bottom - this.columnSizes[h].height);
      for (let u = 0; u < e.length; u++) {
        const f = e[u];
        f.col !== h && (h = f.col, d = ft(n, this.top + t + r, this.bottom - this.columnSizes[h].height)), f.top = d;
        const g = f.left + this.left + r, p = this._columnRight(g, h), m = dn(s[u], a);
        un(c, f, m, g, p), td(c, f, m, g, p), d += f.height + r;
      }
    }
  }
  _columnRight(t, e) {
    const { columnSizes: s } = this;
    return e < s.length - 1 ? t + s[e].width : this.right;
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
    const { options: t, ctx: e, legendHitBoxes: s } = this, { font: n, boxWidth: o, boxHeight: r, usePointStyle: a, pointStyleWidth: l } = this._labelLayout, c = U.color, h = ee(t.rtl, this.left, this.width);
    this.drawTitle(), e.textAlign = h.textAlign("left"), e.textBaseline = "middle", e.lineWidth = 0.5, e.font = n.string;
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
        qn(e, m, u, f, l && o);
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
      const g = s[f];
      if (!g)
        return;
      const { _symbol: p, _text: m } = g;
      e.strokeStyle = u.fontColor, e.fillStyle = u.fontColor, d(p.x, p.y, u), Kt(e, u.text, m.x, m.y, n, {
        strikethrough: u.hidden,
        textAlign: m.align
      });
    }), go(this.ctx);
  }
  drawTitle() {
    const t = this.options, e = t.title, s = Q(e.font), n = et(e.padding);
    if (!e.display)
      return;
    const o = ee(t.rtl, this.left, this.width), r = this.ctx, a = e.position, l = s.size / 2, c = n.top + l;
    let h, d = this.left, u = this.width;
    if (this.isHorizontal())
      u = Math.max(...this.lineWidths), h = this.top + c, d = ft(t.align, d, this.right - u);
    else {
      const g = this.columnSizes.reduce((p, m) => Math.max(p, m.height), 0);
      h = c + ft(t.align, this.top, this.bottom - g - t.labels.padding - this._computeTitleHeight());
    }
    const f = ft(a, d + n.left, d + u - n.right);
    r.textAlign = o.textAlign(Xi(a)), r.textBaseline = "middle", r.strokeStyle = e.color, r.fillStyle = e.color, r.font = s.string, Kt(r, e.text, f, h, s);
  }
  _computeTitleHeight() {
    const t = this.options.title, e = Q(t.font), s = et(t.padding);
    return t.display ? e.lineHeight + s.height : 0;
  }
  _computeTitleWidth() {
    const { ctx: t, options: { title: e } } = this;
    if (!e.display)
      return 0;
    t.save(), t.font = Q(e.font).string;
    const s = R(e.text) ? e.text : [
      e.text
    ];
    let n = 0;
    for (const o of s)
      n = Math.max(n, t.measureText(o).width);
    return t.restore(), n + et(e.padding).width;
  }
  _getLegendItemAt(t, e) {
    let s, n, o;
    if (Et(t, this.left, this.right) && Et(e, this.top, this.bottom)) {
      for (o = this.legendHitBoxes, s = 0; s < o.length; ++s)
        if (n = o[s], Et(t, n.left, n.left + n.width) && Et(e, n.top, n.top + n.height))
          return this.legendItems[s];
    }
    return null;
  }
  handleEvent(t) {
    const e = this.options;
    if (!ed(t, e, this.chart))
      return;
    const s = t.type === "mouseout" ? null : this._getLegendItemAt(t.x, t.y);
    if (t.type === "mousemove" || t.type === "mouseout") {
      const n = this._hoveredItem, o = Jh(n, s);
      n && !o && $(e.onLeave, [
        t,
        n,
        this
      ], this), this._hoveredItem = s, s && !o && $(e.onHover, [
        t,
        s,
        this
      ], this);
    } else s && $(e.onClick, [
      t,
      s,
      this
    ], this);
  }
}
function gn(i, t) {
  const e = i.text;
  if (!R(e))
    return t.measureText(e).width;
  let s = 0;
  for (const n of e)
    s = Math.max(s, t.measureText(n).width);
  return s;
}
function pn(i, t, e) {
  const s = t.text;
  return R(s) ? Math.max(i, e * s.length) : i;
}
function ed(i, t, e) {
  const s = i.type;
  if ((s === "mousemove" || s === "mouseout") && (t.onHover || t.onLeave))
    return !0;
  const n = t.events || e.options.events;
  return !!t.onClick && s !== "contextmenu" && $n(i, n);
}
var id = {
  id: "legend",
  _element: fn,
  start(i, t, e) {
    const s = i.legend = new fn({
      ctx: i.ctx,
      options: e,
      chart: i
    });
    rt.configure(i, s, e), rt.addBox(i, s);
  },
  stop(i) {
    rt.removeBox(i, i.legend), delete i.legend;
  },
  beforeUpdate(i, t, e) {
    const s = i.legend;
    rt.configure(i, s, e), s.options = e;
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
      const s = t.datasetIndex, n = e.chart;
      n.isDatasetVisible(s) ? (n.hide(s), t.hidden = !0) : (n.show(s), t.hidden = !1);
    },
    onHover: null,
    onLeave: null,
    labels: {
      color: (i) => i.chart.options.color,
      boxWidth: 40,
      padding: 10,
      generateLabels(i) {
        const t = i.data.datasets, { labels: { usePointStyle: e, pointStyle: s, textAlign: n, color: o, useBorderRadius: r, borderRadius: a } } = i.legend.options;
        return i._getSortedDatasetMetas().map((l) => {
          const c = l.controller.getStyle(e ? 0 : void 0), h = et(c.borderWidth), d = s || c.pointStyle, u = e && d === "line" ? l.controller.getStyle(void 0) : c;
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
            textAlign: n || c.textAlign,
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
class is extends It {
  constructor(t) {
    super(), this.chart = t.chart, this.options = t.options, this.ctx = t.ctx, this._padding = void 0, this.top = void 0, this.bottom = void 0, this.left = void 0, this.right = void 0, this.width = void 0, this.height = void 0, this.position = void 0, this.weight = void 0, this.fullSize = void 0;
  }
  update(t, e) {
    const s = this.options;
    if (this.left = 0, this.top = 0, !s.display) {
      this.width = this.height = this.right = this.bottom = 0;
      return;
    }
    this.width = this.right = t, this.height = this.bottom = e;
    const n = R(s.text) ? s.text.length : 1;
    this._padding = et(s.padding);
    const o = n * Q(s.font).lineHeight + this._padding.height;
    this.isHorizontal() ? this.height = o : this.width = o;
  }
  isHorizontal() {
    const t = this.options.position;
    return t === "top" || t === "bottom";
  }
  _drawArgs(t) {
    const { top: e, left: s, bottom: n, right: o, options: r } = this, a = r.align;
    let l = 0, c, h, d;
    return this.isHorizontal() ? (h = ft(a, s, o), d = e + t, c = o - s) : (r.position === "left" ? (h = s + t, d = ft(a, n, e), l = I * -0.5) : (h = o - t, d = ft(a, e, n), l = I * 0.5), c = n - e), {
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
    const s = Q(e.font), o = s.lineHeight / 2 + this._padding.top, { titleX: r, titleY: a, maxWidth: l, rotation: c } = this._drawArgs(o);
    Kt(t, e.text, 0, 0, s, {
      color: e.color,
      maxWidth: l,
      rotation: c,
      textAlign: Xi(e.align),
      textBaseline: "middle",
      translation: [
        r,
        a
      ]
    });
  }
}
function sd(i, t) {
  const e = new is({
    ctx: i.ctx,
    options: t,
    chart: i
  });
  rt.configure(i, e, t), rt.addBox(i, e), i.titleBlock = e;
}
var nd = {
  id: "title",
  _element: is,
  start(i, t, e) {
    sd(i, e);
  },
  stop(i) {
    const t = i.titleBlock;
    rt.removeBox(i, t), delete i.titleBlock;
  },
  beforeUpdate(i, t, e) {
    const s = i.titleBlock;
    rt.configure(i, s, e), s.options = e;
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
    const s = new is({
      ctx: i.ctx,
      options: e,
      chart: i
    });
    rt.configure(i, s, e), rt.addBox(i, s), Ie.set(i, s);
  },
  stop(i) {
    rt.removeBox(i, Ie.get(i)), Ie.delete(i);
  },
  beforeUpdate(i, t, e) {
    const s = Ie.get(i);
    rt.configure(i, s, e), s.options = e;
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
function mn(i) {
  return i && i.chart ? i.chart.chartArea : void 0;
}
function rd(i, t) {
  return t && i._getAreaCenter && i._getAreaCenter(t) || i.getCenterPoint();
}
function bn(i, t) {
  const e = i.tooltipPosition(), s = t && i._getAreaCenter && i._getAreaCenter(t);
  if (!s)
    return e;
  const n = i.getCenterPoint(), o = {
    x: 2 * n.x - e.x,
    y: 2 * n.y - e.y
  };
  return xt(e, t) && xt(o, t) ? e : s;
}
const Zt = {
  average(i) {
    if (!i.length)
      return !1;
    const t = mn(this);
    let e, s, n = /* @__PURE__ */ new Set(), o = 0, r = 0;
    for (e = 0, s = i.length; e < s; ++e) {
      const l = i[e].element;
      if (l && l.hasValue()) {
        const c = bn(l, t);
        n.add(c.x), o += c.y, ++r;
      }
    }
    return r === 0 || n.size === 0 ? !1 : {
      x: [
        ...n
      ].reduce((l, c) => l + c) / n.size,
      y: o / r
    };
  },
  nearest(i, t) {
    if (!i.length)
      return !1;
    const e = mn(this);
    let s = t.x, n = t.y, o = Number.POSITIVE_INFINITY, r, a, l;
    for (r = 0, a = i.length; r < a; ++r) {
      const c = i[r].element;
      if (c && c.hasValue()) {
        const h = rd(c, e), d = Di(t, h);
        d < o && (o = d, l = c);
      }
    }
    if (l) {
      const c = bn(l, e);
      s = c.x, n = c.y;
    }
    return {
      x: s,
      y: n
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
  const { element: e, datasetIndex: s, index: n } = t, o = i.getDatasetMeta(s).controller, { label: r, value: a } = o.getLabelAndValue(n);
  return {
    chart: i,
    label: r,
    parsed: o.getParsed(n),
    raw: i.data.datasets[s].data[n],
    formattedValue: a,
    dataset: o.getDataset(),
    dataIndex: n,
    datasetIndex: s,
    element: e
  };
}
function _n(i, t) {
  const e = i.chart.ctx, { body: s, footer: n, title: o } = i, { boxWidth: r, boxHeight: a } = t, l = Q(t.bodyFont), c = Q(t.titleFont), h = Q(t.footerFont), d = o.length, u = n.length, f = s.length, g = et(t.padding);
  let p = g.height, m = 0, _ = s.reduce((x, y) => x + y.before.length + y.lines.length + y.after.length, 0);
  if (_ += i.beforeBody.length + i.afterBody.length, d && (p += d * c.lineHeight + (d - 1) * t.titleSpacing + t.titleMarginBottom), _) {
    const x = t.displayColors ? Math.max(a, l.lineHeight) : l.lineHeight;
    p += f * x + (_ - f) * l.lineHeight + (_ - 1) * t.bodySpacing;
  }
  u && (p += t.footerMarginTop + u * h.lineHeight + (u - 1) * t.footerSpacing);
  let b = 0;
  const v = function(x) {
    m = Math.max(m, e.measureText(x).width + b);
  };
  return e.save(), e.font = c.string, H(i.title, v), e.font = l.string, H(i.beforeBody.concat(i.afterBody), v), b = t.displayColors ? r + 2 + t.boxPadding : 0, H(s, (x) => {
    H(x.before, v), H(x.lines, v), H(x.after, v);
  }), b = 0, e.font = h.string, H(i.footer, v), e.restore(), m += g.width, {
    width: m,
    height: p
  };
}
function ld(i, t) {
  const { y: e, height: s } = t;
  return e < s / 2 ? "top" : e > i.height - s / 2 ? "bottom" : "center";
}
function cd(i, t, e, s) {
  const { x: n, width: o } = s, r = e.caretSize + e.caretPadding;
  if (i === "left" && n + o + r > t.width || i === "right" && n - o - r < 0)
    return !0;
}
function hd(i, t, e, s) {
  const { x: n, width: o } = e, { width: r, chartArea: { left: a, right: l } } = i;
  let c = "center";
  return s === "center" ? c = n <= (a + l) / 2 ? "left" : "right" : n <= o / 2 ? c = "left" : n >= r - o / 2 && (c = "right"), cd(c, i, t, e) && (c = "center"), c;
}
function xn(i, t, e) {
  const s = e.yAlign || t.yAlign || ld(i, e);
  return {
    xAlign: e.xAlign || t.xAlign || hd(i, t, e, s),
    yAlign: s
  };
}
function dd(i, t) {
  let { x: e, width: s } = i;
  return t === "right" ? e -= s : t === "center" && (e -= s / 2), e;
}
function ud(i, t, e) {
  let { y: s, height: n } = i;
  return t === "top" ? s += e : t === "bottom" ? s -= n + e : s -= n / 2, s;
}
function yn(i, t, e, s) {
  const { caretSize: n, caretPadding: o, cornerRadius: r } = i, { xAlign: a, yAlign: l } = e, c = n + o, { topLeft: h, topRight: d, bottomLeft: u, bottomRight: f } = qt(r);
  let g = dd(t, a);
  const p = ud(t, l, c);
  return l === "center" ? a === "left" ? g += c : a === "right" && (g -= c) : a === "left" ? g -= Math.max(h, u) + n : a === "right" && (g += Math.max(d, f) + n), {
    x: Z(g, 0, s.width - t.width),
    y: Z(p, 0, s.height - t.height)
  };
}
function Fe(i, t, e) {
  const s = et(e.padding);
  return t === "center" ? i.x + i.width / 2 : t === "right" ? i.x + i.width - s.right : i.x + s.left;
}
function vn(i) {
  return yt([], Pt(i));
}
function fd(i, t, e) {
  return Vt(i, {
    tooltip: t,
    tooltipItems: e,
    type: "tooltip"
  });
}
function Mn(i, t) {
  const e = t && t.dataset && t.dataset.tooltip && t.dataset.tooltip.callbacks;
  return e ? i.override(e) : i;
}
const Wo = {
  beforeTitle: At,
  title(i) {
    if (i.length > 0) {
      const t = i[0], e = t.chart.data.labels, s = e ? e.length : 0;
      if (this && this.options && this.options.mode === "dataset")
        return t.dataset.label || "";
      if (t.label)
        return t.label;
      if (s > 0 && t.dataIndex < s)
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
function ct(i, t, e, s) {
  const n = i[t].call(e, s);
  return typeof n > "u" ? Wo[t].call(e, s) : n;
}
class wn extends It {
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
    const e = this.chart, s = this.options.setContext(this.getContext()), n = s.enabled && e.options.animation && s.animations, o = new xo(this.chart, n);
    return n._cacheable && (this._cachedAnimations = Object.freeze(o)), o;
  }
  getContext() {
    return this.$context || (this.$context = fd(this.chart.getContext(), this, this._tooltipItems));
  }
  getTitle(t, e) {
    const { callbacks: s } = e, n = ct(s, "beforeTitle", this, t), o = ct(s, "title", this, t), r = ct(s, "afterTitle", this, t);
    let a = [];
    return a = yt(a, Pt(n)), a = yt(a, Pt(o)), a = yt(a, Pt(r)), a;
  }
  getBeforeBody(t, e) {
    return vn(ct(e.callbacks, "beforeBody", this, t));
  }
  getBody(t, e) {
    const { callbacks: s } = e, n = [];
    return H(t, (o) => {
      const r = {
        before: [],
        lines: [],
        after: []
      }, a = Mn(s, o);
      yt(r.before, Pt(ct(a, "beforeLabel", this, o))), yt(r.lines, ct(a, "label", this, o)), yt(r.after, Pt(ct(a, "afterLabel", this, o))), n.push(r);
    }), n;
  }
  getAfterBody(t, e) {
    return vn(ct(e.callbacks, "afterBody", this, t));
  }
  getFooter(t, e) {
    const { callbacks: s } = e, n = ct(s, "beforeFooter", this, t), o = ct(s, "footer", this, t), r = ct(s, "afterFooter", this, t);
    let a = [];
    return a = yt(a, Pt(n)), a = yt(a, Pt(o)), a = yt(a, Pt(r)), a;
  }
  _createItems(t) {
    const e = this._active, s = this.chart.data, n = [], o = [], r = [];
    let a = [], l, c;
    for (l = 0, c = e.length; l < c; ++l)
      a.push(ad(this.chart, e[l]));
    return t.filter && (a = a.filter((h, d, u) => t.filter(h, d, u, s))), t.itemSort && (a = a.sort((h, d) => t.itemSort(h, d, s))), H(a, (h) => {
      const d = Mn(t.callbacks, h);
      n.push(ct(d, "labelColor", this, h)), o.push(ct(d, "labelPointStyle", this, h)), r.push(ct(d, "labelTextColor", this, h));
    }), this.labelColors = n, this.labelPointStyles = o, this.labelTextColors = r, this.dataPoints = a, a;
  }
  update(t, e) {
    const s = this.options.setContext(this.getContext()), n = this._active;
    let o, r = [];
    if (n.length && (r = this._createItems(s)), r.length) {
      const a = Zt[s.position].call(this, n, this._eventPosition);
      this.title = this.getTitle(r, s), this.beforeBody = this.getBeforeBody(r, s), this.body = this.getBody(r, s), this.afterBody = this.getAfterBody(r, s), this.footer = this.getFooter(r, s);
      const l = this._size = _n(this, s), c = Object.assign({}, a, l), h = xn(this.chart, s, c), d = yn(s, c, h, this.chart);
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
      if (n.length) {
        this.title = [], this.beforeBody = [], this.body = [], this.afterBody = [], this.footer = [];
        const a = Zt[s.position].call(this, n, this._eventPosition);
        a !== !1 && (this.caretX = a.x, this.caretY = a.y);
      }
      this.opacity !== 0 && (o = {
        opacity: 0
      });
    }
    this._tooltipItems = r, this.$context = void 0, o && this._resolveAnimations().update(this, o), t && s.external && s.external.call(this, {
      chart: this.chart,
      tooltip: this,
      replay: e
    });
  }
  drawCaret(t, e, s, n) {
    const o = this.getCaretPosition(t, s, n);
    e.lineTo(o.x1, o.y1), e.lineTo(o.x2, o.y2), e.lineTo(o.x3, o.y3);
  }
  getCaretPosition(t, e, s) {
    const { xAlign: n, yAlign: o } = this, { caretSize: r, cornerRadius: a } = s, { topLeft: l, topRight: c, bottomLeft: h, bottomRight: d } = qt(a), { x: u, y: f } = t, { width: g, height: p } = e;
    let m, _, b, v, x, y;
    return o === "center" ? (x = f + p / 2, n === "left" ? (m = u, _ = m - r, v = x + r, y = x - r) : (m = u + g, _ = m + r, v = x - r, y = x + r), b = m) : (n === "left" ? _ = u + Math.max(l, h) + r : n === "right" ? _ = u + g - Math.max(c, d) - r : _ = this.caretX, o === "top" ? (v = f, x = v - r, m = _ - r, b = _ + r) : (v = f + p, x = v + r, m = _ + r, b = _ - r), y = v), {
      x1: m,
      x2: _,
      x3: b,
      y1: v,
      y2: x,
      y3: y
    };
  }
  drawTitle(t, e, s) {
    const n = this.title, o = n.length;
    let r, a, l;
    if (o) {
      const c = ee(s.rtl, this.x, this.width);
      for (t.x = Fe(this, s.titleAlign, s), e.textAlign = c.textAlign(s.titleAlign), e.textBaseline = "middle", r = Q(s.titleFont), a = s.titleSpacing, e.fillStyle = s.titleColor, e.font = r.string, l = 0; l < o; ++l)
        e.fillText(n[l], c.x(t.x), t.y + r.lineHeight / 2), t.y += r.lineHeight + a, l + 1 === o && (t.y += s.titleMarginBottom - a);
    }
  }
  _drawColorBox(t, e, s, n, o) {
    const r = this.labelColors[s], a = this.labelPointStyles[s], { boxHeight: l, boxWidth: c } = o, h = Q(o.bodyFont), d = Fe(this, "left", o), u = n.x(d), f = l < h.lineHeight ? (h.lineHeight - l) / 2 : 0, g = e.y + f;
    if (o.usePointStyle) {
      const p = {
        radius: Math.min(c, l) / 2,
        pointStyle: a.pointStyle,
        rotation: a.rotation,
        borderWidth: 1
      }, m = n.leftForLtr(u, c) + c / 2, _ = g + l / 2;
      t.strokeStyle = o.multiKeyBackground, t.fillStyle = o.multiKeyBackground, Pi(t, p, m, _), t.strokeStyle = r.borderColor, t.fillStyle = r.backgroundColor, Pi(t, p, m, _);
    } else {
      t.lineWidth = O(r.borderWidth) ? Math.max(...Object.values(r.borderWidth)) : r.borderWidth || 1, t.strokeStyle = r.borderColor, t.setLineDash(r.borderDash || []), t.lineDashOffset = r.borderDashOffset || 0;
      const p = n.leftForLtr(u, c), m = n.leftForLtr(n.xPlus(u, 1), c - 2), _ = qt(r.borderRadius);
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
    t.fillStyle = this.labelTextColors[s];
  }
  drawBody(t, e, s) {
    const { body: n } = this, { bodySpacing: o, bodyAlign: r, displayColors: a, boxHeight: l, boxWidth: c, boxPadding: h } = s, d = Q(s.bodyFont);
    let u = d.lineHeight, f = 0;
    const g = ee(s.rtl, this.x, this.width), p = function(k) {
      e.fillText(k, g.x(t.x + f), t.y + u / 2), t.y += u + o;
    }, m = g.textAlign(r);
    let _, b, v, x, y, M, w;
    for (e.textAlign = r, e.textBaseline = "middle", e.font = d.string, t.x = Fe(this, m, s), e.fillStyle = s.bodyColor, H(this.beforeBody, p), f = a && m !== "right" ? r === "center" ? c / 2 + h : c + 2 + h : 0, x = 0, M = n.length; x < M; ++x) {
      for (_ = n[x], b = this.labelTextColors[x], e.fillStyle = b, H(_.before, p), v = _.lines, a && v.length && (this._drawColorBox(e, t, x, g, s), u = Math.max(d.lineHeight, l)), y = 0, w = v.length; y < w; ++y)
        p(v[y]), u = d.lineHeight;
      H(_.after, p);
    }
    f = 0, u = d.lineHeight, H(this.afterBody, p), t.y -= o;
  }
  drawFooter(t, e, s) {
    const n = this.footer, o = n.length;
    let r, a;
    if (o) {
      const l = ee(s.rtl, this.x, this.width);
      for (t.x = Fe(this, s.footerAlign, s), t.y += s.footerMarginTop, e.textAlign = l.textAlign(s.footerAlign), e.textBaseline = "middle", r = Q(s.footerFont), e.fillStyle = s.footerColor, e.font = r.string, a = 0; a < o; ++a)
        e.fillText(n[a], l.x(t.x), t.y + r.lineHeight / 2), t.y += r.lineHeight + s.footerSpacing;
    }
  }
  drawBackground(t, e, s, n) {
    const { xAlign: o, yAlign: r } = this, { x: a, y: l } = t, { width: c, height: h } = s, { topLeft: d, topRight: u, bottomLeft: f, bottomRight: g } = qt(n.cornerRadius);
    e.fillStyle = n.backgroundColor, e.strokeStyle = n.borderColor, e.lineWidth = n.borderWidth, e.beginPath(), e.moveTo(a + d, l), r === "top" && this.drawCaret(t, e, s, n), e.lineTo(a + c - u, l), e.quadraticCurveTo(a + c, l, a + c, l + u), r === "center" && o === "right" && this.drawCaret(t, e, s, n), e.lineTo(a + c, l + h - g), e.quadraticCurveTo(a + c, l + h, a + c - g, l + h), r === "bottom" && this.drawCaret(t, e, s, n), e.lineTo(a + f, l + h), e.quadraticCurveTo(a, l + h, a, l + h - f), r === "center" && o === "left" && this.drawCaret(t, e, s, n), e.lineTo(a, l + d), e.quadraticCurveTo(a, l, a + d, l), e.closePath(), e.fill(), n.borderWidth > 0 && e.stroke();
  }
  _updateAnimationTarget(t) {
    const e = this.chart, s = this.$animations, n = s && s.x, o = s && s.y;
    if (n || o) {
      const r = Zt[t.position].call(this, this._active, this._eventPosition);
      if (!r)
        return;
      const a = this._size = _n(this, t), l = Object.assign({}, r, this._size), c = xn(e, t, l), h = yn(t, l, c, e);
      (n._to !== h.x || o._to !== h.y) && (this.xAlign = c.xAlign, this.yAlign = c.yAlign, this.width = a.width, this.height = a.height, this.caretX = r.x, this.caretY = r.y, this._resolveAnimations().update(this, h));
    }
  }
  _willRender() {
    return !!this.opacity;
  }
  draw(t) {
    const e = this.options.setContext(this.getContext());
    let s = this.opacity;
    if (!s)
      return;
    this._updateAnimationTarget(e);
    const n = {
      width: this.width,
      height: this.height
    }, o = {
      x: this.x,
      y: this.y
    };
    s = Math.abs(s) < 1e-3 ? 0 : s;
    const r = et(e.padding), a = this.title.length || this.beforeBody.length || this.body.length || this.afterBody.length || this.footer.length;
    e.enabled && a && (t.save(), t.globalAlpha = s, this.drawBackground(o, t, n, e), fo(t, e.textDirection), o.y += r.top, this.drawTitle(o, t, e), this.drawBody(o, t, e), this.drawFooter(o, t, e), go(t), t.restore());
  }
  _dropHiddenActive() {
    const t = this._active, e = this.chart._filterActive(t);
    e.length !== t.length && (this._active = e, (this.options.enabled || this.options.external) && this.update(!0));
  }
  getActiveElements() {
    return this._active || [];
  }
  setActiveElements(t, e) {
    const s = this._active, n = t.map(({ datasetIndex: a, index: l }) => {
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
    const o = !He(s, n), r = this._positionChanged(n, e);
    (o || r) && (this._active = n, this._eventPosition = e, this._ignoreReplayEvents = !0, this.update(!0));
  }
  handleEvent(t, e, s = !0) {
    if (e && this._ignoreReplayEvents)
      return !1;
    this._ignoreReplayEvents = !1;
    const n = this.options, o = this._active || [], r = this._getActiveElements(t, o, e, s), a = this._positionChanged(r, t), l = !He(r, o), c = e || l || a;
    return Un(s, e, l) && (this._activeSetByCode = !1), c && (this._active = r, (n.enabled || n.external) && (this._eventPosition = {
      x: t.x,
      y: t.y
    }, this.update(!0, e))), c;
  }
  _getActiveElements(t, e, s, n) {
    const o = this.options;
    if (t.type === "mouseout")
      return [];
    if (!n)
      return this._activeSetByCode ? this.chart._filterActive(e) : [];
    const r = this.chart.getElementsAtEventForMode(t, o.mode, o, s);
    return o.reverse && r.reverse(), r;
  }
  _positionChanged(t, e) {
    const { caretX: s, caretY: n, options: o } = this, r = Zt[o.position].call(this, t, e);
    return r !== !1 && (s !== r.x || n !== r.y);
  }
}
var gd = {
  id: "tooltip",
  _element: wn,
  positioners: Zt,
  afterInit(i, t, e) {
    e && (i.tooltip = new wn({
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
  Colors: Sh,
  Decimation: Ph,
  Filler: Xh,
  Legend: id,
  SubTitle: od,
  Title: nd,
  Tooltip: gd
});
const zi = (i, t) => i === t || R(i) && R(t) && i.length === t.length && i.every((e, s) => e === t[s]);
function kn(i, t, e) {
  if (!R(t))
    return e ? i.lastIndexOf(t) : i.indexOf(t);
  if (!e)
    return i.findIndex((n) => zi(n, t));
  let s = i.length - 1;
  for (; s >= 0 && !zi(i[s], t); )
    s--;
  return s;
}
const md = (i, t, e) => (typeof t == "string" || R(t) ? e = i.push(t) - 1 : isNaN(t) && (e = null), e);
function bd(i, t, e) {
  const s = kn(i, t);
  if (s === -1)
    return md(i, t, e);
  const n = kn(i, t, !0);
  return s !== n ? e : s;
}
const _d = (i, t) => i === null ? null : Z(Math.round(i), 0, t);
function Sn(i) {
  const t = this.getLabels();
  return i >= 0 && i < t.length ? t[i] : i;
}
class xd extends Qt {
  static id = "category";
  static defaults = {
    ticks: {
      callback: Sn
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
    const s = this.getLabels();
    return e = isFinite(e) && zi(s[e], t) ? e : bd(s, t, P(e, t)), _d(e, s.length - 1);
  }
  determineDataLimits() {
    const { minDefined: t, maxDefined: e } = this.getUserBounds();
    let { min: s, max: n } = this.getMinMax(!0);
    this.options.bounds === "ticks" && (t || (s = 0), e || (n = this.getLabels().length - 1)), this.min = s, this.max = n;
  }
  buildTicks() {
    const t = this.min, e = this.max, s = this.options.offset, n = [];
    let o = this.getLabels();
    o = t === 0 && e === o.length - 1 ? o : o.slice(t, e + 1), this._valueRange = Math.max(o.length - (s ? 0 : 1), 1), this._startValue = this.min - (s ? 0.5 : 0);
    for (let r = t; r <= e; r++)
      n.push({
        value: r
      });
    return n;
  }
  getLabelForValue(t) {
    return Sn.call(this, t);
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
function Cn(i, t, e) {
  const s = Math.max((Math.abs(t) + Math.abs(i)) / e * 2 * Number.EPSILON, 1e-14);
  return Er((t - i) / e, s);
}
function yd(i, t) {
  const e = [], { bounds: n, step: o, min: r, max: a, precision: l, count: c, maxTicks: h, maxDigits: d, includeBounds: u } = i, f = o || 1, g = h - 1, { min: p, max: m } = t, _ = !E(r), b = !E(a), v = !E(c), x = (m - p) / (d + 1);
  let y = hs((m - p) / g / f) * f, M, w, k, C;
  if (y < 1e-14 && !_ && !b)
    return [
      {
        value: p
      },
      {
        value: m
      }
    ];
  if (C = Math.ceil(m / y) - Math.floor(p / y), C > g && (y = hs(C * y / g / f) * f), E(l) || (M = Math.pow(10, l), y = Math.ceil(y * M) / M), n === "ticks") {
    const T = Math.pow(10, hi(y));
    w = at(Math.round(Math.floor(p / y) * y * T) / T, p), k = at(Math.round(Math.ceil(m / y) * y * T) / T, m);
  } else
    w = p, k = m;
  if (_ && b && o && Cn(r, a, o) ? (C = Math.round(Math.min((a - r) / y, h)), y = (a - r) / C, w = r, k = a) : v ? (w = _ ? r : w, k = b ? a : k, C = c - 1, y = (k - w) / C) : (C = (k - w) / y, Cn(w, k, y) ? C = Math.round(C) : C = Math.ceil(C)), !j(C) || !j(y))
    return [
      {
        value: w
      },
      {
        value: k
      }
    ];
  const L = Math.max(hi(y), hi(w));
  if (M = Math.pow(10, E(l) ? L : l), !j(Math.max(Math.abs(w), Math.abs(k)) * M))
    return [
      {
        value: w
      },
      {
        value: k
      }
    ];
  w = Math.round(w * M) / M, k = Math.round(k * M) / M;
  let D = 0;
  for (_ && (u && w !== r ? (e.push({
    value: r
  }), w < r && D++, Ue(Math.round((w + D * y) * M) / M, r, An(r, x, i)) && D++) : w < r && D++); D < C; ++D) {
    const T = Math.round((w + D * y) * M) / M;
    if (b && T > a)
      break;
    e.push({
      value: T
    });
  }
  return b && u && k !== a ? e.length && Ue(e[e.length - 1].value, a, An(a, x, i)) ? e[e.length - 1].value = a : e.push({
    value: a
  }) : (!b || k === a) && (!e.length || e[e.length - 1].value !== k) && e.push({
    value: k
  }), e;
}
function An(i, t, { horizontal: e, minRotation: s }) {
  const n = _t(s), o = (e ? Math.sin(n) : Math.cos(n)) || 1e-3, r = 0.75 * t * ("" + i).length;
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
    const { beginAtZero: t } = this.options, { minDefined: e, maxDefined: s } = this.getUserBounds();
    let { min: n, max: o } = this;
    const r = (l) => n = e ? n : l, a = (l) => o = s ? o : l;
    if (t) {
      const l = kt(n), c = kt(o);
      l < 0 && c < 0 ? a(0) : l > 0 && c > 0 && r(0);
    }
    if (n === o) {
      let l = o === 0 ? 1 : Math.abs(o * 0.05);
      a(o + l), t || r(n - l);
    }
    this.min = n, this.max = o;
  }
  getTickLimit() {
    const t = this.options.ticks;
    let { maxTicksLimit: e, stepSize: s } = t, n;
    if (s) {
      const { min: o, max: r } = this._range || this;
      n = Math.ceil(r / s) - Math.floor(o / s) + 1, n > 1e3 && (console.warn(`scales.${this.id}.ticks.stepSize: ${s} would result generating up to ${n} ticks. Limiting to 1000.`), n = 1e3);
    } else
      n = this.computeTickLimit(), e = e || 11;
    return e && (n = Math.min(e, n)), n;
  }
  computeTickLimit() {
    return Number.POSITIVE_INFINITY;
  }
  buildTicks() {
    const t = this.options, e = t.ticks;
    let s = this.getTickLimit();
    s = Math.max(2, s);
    const n = {
      maxTicks: s,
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
    }, o = this._range || this, r = yd(n, o);
    return t.bounds === "ticks" && Yn(r, this, "value"), t.reverse ? (r.reverse(), this.start = this.max, this.end = this.min) : (this.start = this.min, this.end = this.max), r;
  }
  configure() {
    const t = this.ticks;
    let e = this.min, s = this.max;
    if (super.configure(), this.options.offset && t.length) {
      const n = (s - e) / Math.max(t.length - 1, 1) / 2;
      e -= n, s += n;
    }
    this._startValue = e, this._endValue = s, this._valueRange = s - e;
  }
  getLabelForValue(t) {
    return oe(t, this.chart.options.locale, this.options.ticks.format);
  }
}
class vd extends Qe {
  static id = "linear";
  static defaults = {
    ticks: {
      callback: si.formatters.numeric
    }
  };
  determineDataLimits() {
    const { min: t, max: e } = this.getMinMax(!0);
    this.min = j(t) ? t : 0, this.max = j(e) ? e : 1, this.handleTickRangeOptions();
  }
  computeTickLimit() {
    const t = this.isHorizontal(), e = t ? this.width : this.height, s = _t(this.options.ticks.minRotation), n = (t ? Math.sin(s) : Math.cos(s)) || 1e-3, o = this._resolveTickFontOptions(0);
    return Math.ceil(e / Math.min(40, o.lineHeight / n));
  }
  getPixelForValue(t) {
    return t === null ? NaN : this.getPixelForDecimal((t - this._startValue) / this._valueRange);
  }
  getValueForPixel(t) {
    return this._startValue + this.getDecimalForPixel(t) * this._valueRange;
  }
}
const we = (i) => Math.floor(Tt(i)), $t = (i, t) => Math.pow(10, we(i) + t);
function Dn(i) {
  return i / Math.pow(10, we(i)) === 1;
}
function Pn(i, t, e) {
  const s = Math.pow(10, e), n = Math.floor(i / s);
  return Math.ceil(t / s) - n;
}
function Md(i, t) {
  const e = t - i;
  let s = we(e);
  for (; Pn(i, t, s) > 10; )
    s++;
  for (; Pn(i, t, s) < 10; )
    s--;
  return Math.min(s, we(i));
}
function wd(i, { min: t, max: e }) {
  t = at(i.min, t);
  const s = [], n = we(t);
  let o = Md(t, e), r = o < 0 ? Math.pow(10, Math.abs(o)) : 1;
  const a = Math.pow(10, o), l = n > o ? Math.pow(10, n) : 0, c = Math.round((t - l) * r), h = Math.floor((t - l) / a / 10) * a * 10;
  let d = Math.floor((c - Math.round(h * r)) / Math.round(a * r)), u = at(i.min, Math.round((l + h + d * Math.pow(10, o)) * r) / r);
  for (; u < e; )
    s.push({
      value: u,
      major: Dn(u),
      significand: d
    }), d >= 10 ? d = d < 15 ? 15 : 20 : d++, d >= 20 && (o++, d = 2, r = o >= 0 ? 1 : r), u = Math.round((l + h + d * Math.pow(10, o)) * r) / r;
  const f = at(i.max, u);
  return s.push({
    value: f,
    major: Dn(f),
    significand: d
  }), s;
}
class kd extends Qt {
  static id = "logarithmic";
  static defaults = {
    ticks: {
      callback: si.formatters.logarithmic,
      major: {
        enabled: !0
      }
    }
  };
  constructor(t) {
    super(t), this.start = void 0, this.end = void 0, this._startValue = void 0, this._valueRange = 0;
  }
  parse(t, e) {
    const s = Qe.prototype.parse.apply(this, [
      t,
      e
    ]);
    if (s === 0) {
      this._zero = !0;
      return;
    }
    return j(s) && s > 0 ? s : null;
  }
  determineDataLimits() {
    const { min: t, max: e } = this.getMinMax(!0);
    this.min = j(t) ? Math.max(0, t) : null, this.max = j(e) ? Math.max(0, e) : null, this.options.beginAtZero && (this._zero = !0), this._zero && this.min !== this._suggestedMin && !j(this._userMin) && (this.min = t === $t(this.min, 0) ? $t(this.min, -1) : $t(this.min, 0)), this.handleTickRangeOptions();
  }
  handleTickRangeOptions() {
    const { minDefined: t, maxDefined: e } = this.getUserBounds();
    let s = this.min, n = this.max;
    const o = (a) => s = t ? s : a, r = (a) => n = e ? n : a;
    s === n && (s <= 0 ? (o(1), r(10)) : (o($t(s, -1)), r($t(n, 1)))), s <= 0 && o($t(n, -1)), n <= 0 && r($t(s, 1)), this.min = s, this.max = n;
  }
  buildTicks() {
    const t = this.options, e = {
      min: this._userMin,
      max: this._userMax
    }, s = wd(e, this);
    return t.bounds === "ticks" && Yn(s, this, "value"), t.reverse ? (s.reverse(), this.start = this.max, this.end = this.min) : (this.start = this.min, this.end = this.max), s;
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
function Sd(i, t, e) {
  return e = R(e) ? e : [
    e
  ], {
    w: zr(i, t.string, e),
    h: e.length * t.lineHeight
  };
}
function On(i, t, e, s, n) {
  return i === s || i === n ? {
    start: t - e / 2,
    end: t + e / 2
  } : i < s || i > n ? {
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
  }, e = Object.assign({}, t), s = [], n = [], o = i._pointLabels.length, r = i.options.pointLabels, a = r.centerPointLabels ? I / o : 0;
  for (let l = 0; l < o; l++) {
    const c = r.setContext(i.getPointLabelContext(l));
    n[l] = c.padding;
    const h = i.getPointPosition(l, i.drawingArea + n[l], a), d = Q(c.font), u = Sd(i.ctx, d, i._pointLabels[l]);
    s[l] = u;
    const f = ot(i.getIndexAngle(l) + a), g = Math.round(Ui(f)), p = On(g, h.x, u.w, 0, 180), m = On(g, h.y, u.h, 90, 270);
    Ad(e, t, f, p, m);
  }
  i.setCenterPoint(t.l - e.l, e.r - t.r, t.t - e.t, e.b - t.b), i._pointLabelItems = Od(i, s, n);
}
function Ad(i, t, e, s, n) {
  const o = Math.abs(Math.sin(e)), r = Math.abs(Math.cos(e));
  let a = 0, l = 0;
  s.start < t.l ? (a = (t.l - s.start) / o, i.l = Math.min(i.l, t.l - a)) : s.end > t.r && (a = (s.end - t.r) / o, i.r = Math.max(i.r, t.r + a)), n.start < t.t ? (l = (t.t - n.start) / r, i.t = Math.min(i.t, t.t - l)) : n.end > t.b && (l = (n.end - t.b) / r, i.b = Math.max(i.b, t.b + l));
}
function Dd(i, t, e) {
  const s = i.drawingArea, { extra: n, additionalAngle: o, padding: r, size: a } = e, l = i.getPointPosition(t, s + n + r, o), c = Math.round(Ui(ot(l.angle + q))), h = Ed(l.y, a.h, c), d = Td(c), u = Ld(l.x, a.w, d);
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
  const { left: e, top: s, right: n, bottom: o } = i;
  return !(xt({
    x: e,
    y: s
  }, t) || xt({
    x: e,
    y: o
  }, t) || xt({
    x: n,
    y: s
  }, t) || xt({
    x: n,
    y: o
  }, t));
}
function Od(i, t, e) {
  const s = [], n = i._pointLabels.length, o = i.options, { centerPointLabels: r, display: a } = o.pointLabels, l = {
    extra: Bi(o) / 2,
    additionalAngle: r ? I / n : 0
  };
  let c;
  for (let h = 0; h < n; h++) {
    l.padding = e[h], l.size = t[h];
    const d = Dd(i, h, l);
    s.push(d), a === "auto" && (d.visible = Pd(d, c), d.visible && (c = d));
  }
  return s;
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
  const { left: s, top: n, right: o, bottom: r } = e, { backdropColor: a } = t;
  if (!E(a)) {
    const l = qt(t.borderRadius), c = et(t.backdropPadding);
    i.fillStyle = a;
    const h = s - c.left, d = n - c.top, u = o - s + c.width, f = r - n + c.height;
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
  const { ctx: e, options: { pointLabels: s } } = i;
  for (let n = t - 1; n >= 0; n--) {
    const o = i._pointLabelItems[n];
    if (!o.visible)
      continue;
    const r = s.setContext(i.getPointLabelContext(n));
    Rd(e, r, o);
    const a = Q(r.font), { x: l, y: c, textAlign: h } = o;
    Kt(e, i._pointLabels[n], l, c + a.lineHeight / 2, a, {
      color: r.color,
      textAlign: h,
      textBaseline: "middle"
    });
  }
}
function Ho(i, t, e, s) {
  const { ctx: n } = i;
  if (e)
    n.arc(i.xCenter, i.yCenter, t, 0, N);
  else {
    let o = i.getPointPosition(0, t);
    n.moveTo(o.x, o.y);
    for (let r = 1; r < s; r++)
      o = i.getPointPosition(r, t), n.lineTo(o.x, o.y);
  }
}
function Fd(i, t, e, s, n) {
  const o = i.ctx, r = t.circular, { color: a, lineWidth: l } = t;
  !r && !s || !a || !l || e < 0 || (o.save(), o.strokeStyle = a, o.lineWidth = l, o.setLineDash(n.dash || []), o.lineDashOffset = n.dashOffset, o.beginPath(), Ho(i, e, r, s), o.closePath(), o.stroke(), o.restore());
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
      callback: si.formatters.numeric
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
    const t = this._padding = et(Bi(this.options) / 2), e = this.width = this.maxWidth - t.width, s = this.height = this.maxHeight - t.height;
    this.xCenter = Math.floor(this.left + e / 2 + t.left), this.yCenter = Math.floor(this.top + s / 2 + t.top), this.drawingArea = Math.floor(Math.min(e, s) / 2);
  }
  determineDataLimits() {
    const { min: t, max: e } = this.getMinMax(!1);
    this.min = j(t) && !isNaN(t) ? t : 0, this.max = j(e) && !isNaN(e) ? e : 0, this.handleTickRangeOptions();
  }
  computeTickLimit() {
    return Math.ceil(this.drawingArea / Bi(this.options));
  }
  generateTickLabels(t) {
    Qe.prototype.generateTickLabels.call(this, t), this._pointLabels = this.getLabels().map((e, s) => {
      const n = $(this.options.pointLabels.callback, [
        e,
        s
      ], this);
      return n || n === 0 ? n : "";
    }).filter((e, s) => this.chart.getDataVisibility(s));
  }
  fit() {
    const t = this.options;
    t.display && t.pointLabels.display ? Cd(this) : this.setCenterPoint(0, 0, 0, 0);
  }
  setCenterPoint(t, e, s, n) {
    this.xCenter += Math.floor((t - e) / 2), this.yCenter += Math.floor((s - n) / 2), this.drawingArea -= Math.min(this.drawingArea / 2, Math.max(t, e, s, n));
  }
  getIndexAngle(t) {
    const e = N / (this._pointLabels.length || 1), s = this.options.startAngle || 0;
    return ot(t * e + _t(s));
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
      const s = e[t];
      return zd(this.getContext(), t, s);
    }
  }
  getPointPosition(t, e, s = 0) {
    const n = this.getIndexAngle(t) - q + s;
    return {
      x: Math.cos(n) * e + this.xCenter,
      y: Math.sin(n) * e + this.yCenter,
      angle: n
    };
  }
  getPointPositionForValue(t, e) {
    return this.getPointPosition(t, this.getDistanceFromCenterForValue(e));
  }
  getBasePosition(t) {
    return this.getPointPositionForValue(t || 0, this.getBaseValue());
  }
  getPointLabelPosition(t) {
    const { left: e, top: s, right: n, bottom: o } = this._pointLabelItems[t];
    return {
      left: e,
      top: s,
      right: n,
      bottom: o
    };
  }
  drawBackground() {
    const { backgroundColor: t, grid: { circular: e } } = this.options;
    if (t) {
      const s = this.ctx;
      s.save(), s.beginPath(), Ho(this, this.getDistanceFromCenterForValue(this._endValue), e, this._pointLabels.length), s.closePath(), s.fillStyle = t, s.fill(), s.restore();
    }
  }
  drawGrid() {
    const t = this.ctx, e = this.options, { angleLines: s, grid: n, border: o } = e, r = this._pointLabels.length;
    let a, l, c;
    if (e.pointLabels.display && Id(this, r), n.display && this.ticks.forEach((h, d) => {
      if (d !== 0 || d === 0 && this.min < 0) {
        l = this.getDistanceFromCenterForValue(h.value);
        const u = this.getContext(d), f = n.setContext(u), g = o.setContext(u);
        Fd(this, f, l, r, g);
      }
    }), s.display) {
      for (t.save(), a = r - 1; a >= 0; a--) {
        const h = s.setContext(this.getPointLabelContext(a)), { color: d, lineWidth: u } = h;
        !u || !d || (t.lineWidth = u, t.strokeStyle = d, t.setLineDash(h.borderDash), t.lineDashOffset = h.borderDashOffset, l = this.getDistanceFromCenterForValue(e.reverse ? this.min : this.max), c = this.getPointPosition(a, l), t.beginPath(), t.moveTo(this.xCenter, this.yCenter), t.lineTo(c.x, c.y), t.stroke());
      }
      t.restore();
    }
  }
  drawBorder() {
  }
  drawLabels() {
    const t = this.ctx, e = this.options, s = e.ticks;
    if (!s.display)
      return;
    const n = this.getIndexAngle(0);
    let o, r;
    t.save(), t.translate(this.xCenter, this.yCenter), t.rotate(n), t.textAlign = "center", t.textBaseline = "middle", this.ticks.forEach((a, l) => {
      if (l === 0 && this.min >= 0 && !e.reverse)
        return;
      const c = s.setContext(this.getContext(l)), h = Q(c.font);
      if (o = this.getDistanceFromCenterForValue(this.ticks[l].value), c.showLabelBackdrop) {
        t.font = h.string, r = t.measureText(a.label).width, t.fillStyle = c.backdropColor;
        const d = et(c.backdropPadding);
        t.fillRect(-r / 2 - d.left, -o - h.size / 2 - d.top, r + d.width, h.size + d.height);
      }
      Kt(t, a.label, 0, -o, h, {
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
function Tn(i, t) {
  if (E(t))
    return null;
  const e = i._adapter, { parser: s, round: n, isoWeekday: o } = i._parseOpts;
  let r = t;
  return typeof s == "function" && (r = s(r)), j(r) || (r = typeof s == "string" ? e.parse(r, s) : e.parse(r)), r === null ? null : (n && (r = n === "week" && (ie(o) || o === !0) ? e.startOf(r, "isoWeek", o) : e.startOf(r, n)), +r);
}
function Ln(i, t, e, s) {
  const n = ht.length;
  for (let o = ht.indexOf(i); o < n - 1; ++o) {
    const r = ai[ht[o]], a = r.steps ? r.steps : Number.MAX_SAFE_INTEGER;
    if (r.common && Math.ceil((e - t) / (a * r.size)) <= s)
      return ht[o];
  }
  return ht[n - 1];
}
function Nd(i, t, e, s, n) {
  for (let o = ht.length - 1; o >= ht.indexOf(e); o--) {
    const r = ht[o];
    if (ai[r].common && i._adapter.diff(n, s, r) >= t - 1)
      return r;
  }
  return ht[e ? ht.indexOf(e) : 0];
}
function Wd(i) {
  for (let t = ht.indexOf(i) + 1, e = ht.length; t < e; ++t)
    if (ai[ht[t]].common)
      return ht[t];
}
function En(i, t, e) {
  let s = t;
  if (e) {
    if (!e.length)
      return;
    const { lo: n, hi: o } = jr(e, t);
    s = e[n] >= t ? e[n] : e[o];
  }
  i[i.length - 1] !== s && i.push(s);
}
function Hd(i, t, e, s) {
  const n = i._adapter, o = +n.startOf(t[0].value, s), r = t[t.length - 1].value;
  let a, l;
  for (a = o; a <= r; a = +n.add(a, 1, s))
    l = e.get(a), l >= 0 && (t[l].major = !0);
  return t;
}
function Rn(i, t, e) {
  const s = t.length, n = new Array(s);
  let o;
  for (o = 0; o < s; ++o)
    n[o] = {
      value: t[o],
      major: !1
    };
  if (s === 0 || !e)
    return n;
  const r = /* @__PURE__ */ new Map();
  for (o = 0; o < s; ++o)
    r.set(t[o], o);
  return Hd(i, n, r, e);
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
    const s = t.time || (t.time = {}), n = this._adapter = new Rl._date(t.adapters.date);
    n.init(e), wt(s.displayFormats, n.formats()), this._parseOpts = {
      parser: s.parser,
      round: s.round,
      isoWeekday: s.isoWeekday
    }, super.init(t), this._normalized = e.normalized;
  }
  parse(t, e) {
    return t === void 0 ? null : Tn(this, t);
  }
  beforeLayout() {
    super.beforeLayout(), this._cache = {
      data: [],
      labels: [],
      all: []
    };
  }
  determineDataLimits() {
    const t = this.options, e = this._adapter, s = t.time.unit || "day";
    let { min: n, max: o, minDefined: r, maxDefined: a } = this.getUserBounds();
    function l(c) {
      !r && !isNaN(c.min) && (n = Math.min(n, c.min)), !a && !isNaN(c.max) && (o = Math.max(o, c.max));
    }
    (!r || !a) && (l(this._getLabelBounds()), (t.bounds !== "ticks" || t.ticks.source !== "labels") && l(this.getMinMax(!1))), n = j(n) && !isNaN(n) ? n : +e.startOf(Date.now(), s), o = j(o) && !isNaN(o) ? o : +e.endOf(Date.now(), s) + 1, this.min = Math.min(n, o - 1), this.max = Math.max(n + 1, o);
  }
  _getLabelBounds() {
    const t = this.getLabelTimestamps();
    let e = Number.POSITIVE_INFINITY, s = Number.NEGATIVE_INFINITY;
    return t.length && (e = t[0], s = t[t.length - 1]), {
      min: e,
      max: s
    };
  }
  buildTicks() {
    const t = this.options, e = t.time, s = t.ticks, n = s.source === "labels" ? this.getLabelTimestamps() : this._generate();
    t.bounds === "ticks" && n.length && (this.min = this._userMin || n[0], this.max = this._userMax || n[n.length - 1]);
    const o = this.min, r = this.max, a = Ur(n, o, r);
    this._unit = e.unit || (s.autoSkip ? Ln(e.minUnit, this.min, this.max, this._getLabelCapacity(o)) : Nd(this, a.length, e.minUnit, this.min, this.max)), this._majorUnit = !s.major.enabled || this._unit === "year" ? void 0 : Wd(this._unit), this.initOffsets(n);
    const l = Rn(this, a, this._majorUnit);
    return t.reverse ? l.reverse() : l;
  }
  afterAutoSkip() {
    this.options.offsetAfterAutoskip && this.initOffsets(this.ticks.map((t) => +t.value));
  }
  initOffsets(t = []) {
    let e = 0, s = 0, n, o;
    this.options.offset && t.length && (n = this.getDecimalForValue(t[0]), t.length === 1 ? e = 1 - n : e = (this.getDecimalForValue(t[1]) - n) / 2, o = this.getDecimalForValue(t[t.length - 1]), t.length === 1 ? s = o : s = (o - this.getDecimalForValue(t[t.length - 2])) / 2);
    const r = t.length < 3 ? 0.5 : 0.25;
    e = Z(e, 0, r), s = Z(s, 0, r), this._offsets = {
      start: e,
      end: s,
      factor: 1 / (e + 1 + s)
    };
  }
  _generate() {
    const t = this._adapter, e = this.min, s = this.max, n = this.options, o = n.time, r = o.unit || Ln(o.minUnit, e, s, this._getLabelCapacity(e)), a = P(n.ticks.stepSize, 1), l = r === "week" ? o.isoWeekday : !1, c = ie(l) || l === !0, h = [];
    let d = e, u, f;
    if (c && (d = +t.startOf(d, "isoWeek", l)), d = +t.startOf(d, c ? "day" : r), t.diff(s, e, r) > 1e5 * a)
      throw new Error(e + " and " + s + " are too far apart with stepSize of " + a + " " + r);
    const g = n.ticks.source === "data" && this.getDataTimestamps();
    for (u = d, f = 0; u < s; u = +t.add(u, a, r), f++)
      En(h, u, g);
    return (u === s || n.bounds === "ticks" || f === 1) && En(h, u, g), h;
  }
  getLabelForValue(t) {
    const e = this._adapter, s = this.options.time;
    return s.tooltipFormat ? e.format(t, s.tooltipFormat) : e.format(t, s.displayFormats.datetime);
  }
  format(t, e) {
    const n = this.options.time.displayFormats, o = this._unit, r = e || n[o];
    return this._adapter.format(t, r);
  }
  _tickFormatFunction(t, e, s, n) {
    const o = this.options, r = o.ticks.callback;
    if (r)
      return $(r, [
        t,
        e,
        s
      ], this);
    const a = o.time.displayFormats, l = this._unit, c = this._majorUnit, h = l && a[l], d = c && a[c], u = s[e], f = c && d && u && u.major;
    return this._adapter.format(t, n || (f ? d : h));
  }
  generateTickLabels(t) {
    const e = this.options.ticks.callback;
    let s, n, o;
    for (s = 0, n = t.length; s < n; ++s)
      o = t[s], o.label = e ? $(e, [
        o.value,
        s,
        t
      ], this) : this._tickFormatFunction(o.value, s, t);
  }
  getDecimalForValue(t) {
    return t === null ? NaN : (t - this.min) / (this.max - this.min);
  }
  getPixelForValue(t) {
    const e = this._offsets, s = this.getDecimalForValue(t);
    return this.getPixelForDecimal((e.start + s) * e.factor);
  }
  getValueForPixel(t) {
    const e = this._offsets, s = this.getDecimalForPixel(t) / e.factor - e.start;
    return this.min + s * (this.max - this.min);
  }
  _getLabelSize(t) {
    const e = this.options.ticks, s = this.ctx.measureText(t).width, n = _t(this.isHorizontal() ? e.maxRotation : e.minRotation), o = Math.cos(n), r = Math.sin(n), a = this._resolveTickFontOptions(0).size;
    return {
      w: s * o + a * r,
      h: s * r + a * o
    };
  }
  _getLabelCapacity(t) {
    const e = this.options.time, s = e.displayFormats, n = s[e.unit] || s.millisecond, o = this._tickFormatFunction(t, 0, Rn(this, [
      t
    ], this._majorUnit), n), r = this._getLabelSize(o), a = Math.floor(this.isHorizontal() ? this.width / r.w : this.height / r.h) - 1;
    return a > 0 ? a : 1;
  }
  getDataTimestamps() {
    let t = this._cache.data || [], e, s;
    if (t.length)
      return t;
    const n = this.getMatchingVisibleMetas();
    if (this._normalized && n.length)
      return this._cache.data = n[0].controller.getAllParsedValues(this);
    for (e = 0, s = n.length; e < s; ++e)
      t = t.concat(n[e].controller.getAllParsedValues(this));
    return this._cache.data = this.normalize(t);
  }
  getLabelTimestamps() {
    const t = this._cache.labels || [];
    let e, s;
    if (t.length)
      return t;
    const n = this.getLabels();
    for (e = 0, s = n.length; e < s; ++e)
      t.push(Tn(this, n[e]));
    return this._cache.labels = this._normalized ? t : this.normalize(t);
  }
  normalize(t) {
    return Xn(t.sort(Vd));
  }
}
function ze(i, t, e) {
  let s = 0, n = i.length - 1, o, r, a, l;
  e ? (t >= i[s].pos && t <= i[n].pos && ({ lo: s, hi: n } = Mt(i, "pos", t)), { pos: o, time: a } = i[s], { pos: r, time: l } = i[n]) : (t >= i[s].time && t <= i[n].time && ({ lo: s, hi: n } = Mt(i, "time", t)), { time: o, pos: a } = i[s], { time: r, pos: l } = i[n]);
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
    const { min: e, max: s } = this, n = [], o = [];
    let r, a, l, c, h;
    for (r = 0, a = t.length; r < a; ++r)
      c = t[r], c >= e && c <= s && n.push(c);
    if (n.length < 2)
      return [
        {
          time: e,
          pos: 0
        },
        {
          time: s,
          pos: 1
        }
      ];
    for (r = 0, a = n.length; r < a; ++r)
      h = n[r + 1], l = n[r - 1], c = n[r], Math.round((h + l) / 2) !== c && o.push({
        time: c,
        pos: r / (a - 1)
      });
    return o;
  }
  _generate() {
    const t = this.min, e = this.max;
    let s = super.getDataTimestamps();
    return (!s.includes(t) || !s.length) && s.splice(0, 0, t), (!s.includes(e) || s.length === 1) && s.push(e), s.sort((n, o) => n - o);
  }
  _getTimestampsForTable() {
    let t = this._cache.all || [];
    if (t.length)
      return t;
    const e = this.getDataTimestamps(), s = this.getLabelTimestamps();
    return e.length && s.length ? t = this.normalize(e.concat(s)) : t = e.length ? e : s, t = this._cache.all = t, t;
  }
  getDecimalForValue(t) {
    return (ze(this._table, t) - this._minPos) / this._tableRange;
  }
  getValueForPixel(t) {
    const e = this._offsets, s = this.getDecimalForPixel(t) / e.factor - e.start;
    return ze(this._table, s * this._tableRange + this._minPos, !0);
  }
}
var $d = /* @__PURE__ */ Object.freeze({
  __proto__: null,
  CategoryScale: xd,
  LinearScale: vd,
  LogarithmicScale: kd,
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
Ke.register(...Ud);
class Gt {
  static instances = /* @__PURE__ */ new Map();
  _id;
  _chart;
  _canvas;
  _currentConfig;
  _themeObserver;
  _keyboardObserver;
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
    this.destroy(), Gt.instances.set(this._id, this), this._canvas = e, this._currentConfig = t, this._chart = new Ke(e, this.applyTheme(t, e)), this.observeThemeChanges(e), this.bindKeyboardAccessibility(e), this.observeKeyboardAccessibility(e);
  }
  update(t) {
    const e = this._chart, s = this._canvas;
    if (!e || !s)
      throw new Error("Chart is not initialized. Call init() before update().");
    this._currentConfig = t, this.applyConfiguration(this.applyTheme(t, s));
  }
  applyConfiguration(t) {
    const e = this._chart;
    if (!e)
      return;
    e.data.labels = t.data.labels ? [...t.data.labels] : [], this.syncDatasets(e, t.data.datasets);
    const s = t.options;
    s && (e.options = {
      ...e.options,
      ...s,
      plugins: s.plugins ?? {},
      scales: s.scales ?? {}
    }), t.plugins !== void 0 && (e.config.plugins = t.plugins ? [...t.plugins] : []), e.update(), this.keepKeyboardSelectionInRange(), this._canvas && this.ensureKeyboardAccessibility(this._canvas);
  }
  ensureKeyboardAccessibility(t) {
    const e = t.parentElement, s = document.getElementById(this._id + "-chart-keyboard-help"), n = document.getElementById(this._id + "-chart-keyboard-status");
    if (this._keyboardCleanup && e && s && n && s.parentElement === e && n.parentElement === e) {
      (!t.hasAttribute("tabindex") || Number.parseInt(t.getAttribute("tabindex") ?? "", 10) < 0) && (t.tabIndex = 0), (t.getAttribute("aria-keyshortcuts") || "").trim() || t.setAttribute("aria-keyshortcuts", "ArrowLeft ArrowRight ArrowUp ArrowDown Home End Escape");
      const o = (t.getAttribute("aria-describedby") || "").split(" ").filter(Boolean);
      o.includes(s.id) || o.push(s.id), o.includes(n.id) || o.push(n.id);
      const r = o.join(" ");
      t.getAttribute("aria-describedby") !== r && t.setAttribute("aria-describedby", r);
      return;
    }
    this._keyboardCleanup?.(), this._keyboardCleanup = void 0, this.bindKeyboardAccessibility(t), this.observeKeyboardAccessibility(t);
  }
  observeKeyboardAccessibility(t) {
    if (this._keyboardObserver?.disconnect(), typeof MutationObserver > "u") return;
    const e = t.parentElement;
    if (!e) return;
    const s = new MutationObserver(() => {
      t.isConnected && (t.parentElement !== e && this.observeKeyboardAccessibility(t), this.ensureKeyboardAccessibility(t));
    });
    s.observe(t, {
      attributes: !0,
      attributeFilter: ["tabindex", "aria-keyshortcuts", "aria-describedby"]
    }), s.observe(e, { childList: !0 }), this._keyboardObserver = s;
  }
  /**
   * Resolve Bluent Fluent 2 CSS tokens at the canvas. Explicit Chart.js
   * options and dataset colors override these per-instance theme defaults.
   */
  applyTheme(t, e) {
    const s = getComputedStyle(e), n = (A, S) => s.getPropertyValue(A).trim() || S, o = window.matchMedia("(forced-colors: active)").matches, r = window.matchMedia("(prefers-reduced-motion: reduce)").matches, a = o ? "CanvasText" : n("--colorNeutralForeground1", s.color || "#242424"), l = o ? "CanvasText" : n("--colorNeutralForeground2", a), c = o ? "CanvasText" : n("--colorNeutralStroke1", "#d1d1d1"), h = o ? "CanvasText" : n("--colorNeutralStroke2", c), d = o ? "Canvas" : n("--colorNeutralBackground1", "#ffffff"), u = o ? "Highlight" : n("--colorBrandForeground1", "#1267B4"), f = o ? ["CanvasText", "Highlight", "LinkText", "MarkText", "ButtonText", "GrayText"] : [
      u,
      n("--colorPaletteGreenBorder2", "#107C10"),
      n("--colorPaletteDarkOrangeBorder2", "#DA3B01"),
      n("--colorPaletteBerryBorder2", "#C239B3"),
      n("--colorPaletteLightGreenBorder2", "#13A10E"),
      n("--colorPaletteMarigoldBorder2", "#EAA300")
    ], g = s.direction === "rtl", p = g ? "rtl" : "ltr", m = Number.parseFloat(s.fontSize), _ = {
      family: s.fontFamily || "sans-serif",
      size: Number.isFinite(m) && m > 0 ? m : 12,
      weight: s.fontWeight || "400"
    }, b = t.options ?? {}, v = b.plugins ?? {}, x = v.colors?.enabled === !0, y = (A) => !!A && (!!A.borderColor || !!A.backgroundColor), M = Ke.defaults, w = (t.data.datasets ?? []).some((A) => y(A)) || y(b) || Object.values(b.elements ?? {}).some((A) => y(A)) || M.borderColor !== "rgba(0,0,0,0.1)" || M.backgroundColor !== "rgba(0,0,0,0.1)", k = x && !w, C = (A, S) => {
      const V = document.createElement("canvas").getContext("2d");
      if (!V) return A;
      V.fillStyle = A;
      const W = V.fillStyle, J = /^#([0-9a-f]{6})$/i.exec(W);
      if (J) {
        const z = J[1], it = Number.parseInt(z.slice(0, 2), 16), st = Number.parseInt(z.slice(2, 4), 16), dt = Number.parseInt(z.slice(4, 6), 16);
        return "rgba(" + it + ", " + st + ", " + dt + ", " + S + ")";
      }
      const F = /^rgb[(] *([0-9]+) *, *([0-9]+) *, *([0-9]+) *[)]$/i.exec(W);
      if (F)
        return "rgba(" + F[1] + ", " + F[2] + ", " + F[3] + ", " + S + ")";
      const X = /^rgba[(](.+), *[0-9.]+ *[)]$/i.exec(W);
      return X ? "rgba(" + X[1] + ", " + S + ")" : W;
    }, L = f.map((A) => C(A, 0.5));
    let D = 0;
    const T = {
      ...t.data,
      datasets: (t.data.datasets ?? []).map((A, S) => {
        const B = A, V = { ...B }, W = String(B.type ?? t.type ?? "bar"), J = f[S % f.length];
        if (x) {
          if (k)
            if (["pie", "doughnut", "polarArea"].includes(W)) {
              const F = Array.isArray(B.data) ? B.data : [];
              V.backgroundColor = F.map(() => {
                const X = f[D++ % f.length];
                return W === "polarArea" ? L[(D - 1) % f.length] : X;
              });
            } else {
              const F = f[D++ % f.length];
              B.borderColor === void 0 && (V.borderColor = F), B.backgroundColor === void 0 && (V.backgroundColor = L[(D - 1) % f.length]);
            }
        } else
          B.borderColor === void 0 && (V.borderColor = J), B.backgroundColor === void 0 && (V.backgroundColor = ["pie", "doughnut", "polarArea"].includes(W) ? f : J);
        return V;
      })
    }, K = {
      ...b,
      color: b.color ?? a,
      font: { ..._, ...b.font ?? {} },
      responsive: b.responsive ?? !0,
      animation: r ? !1 : b.animation
    }, G = { ...v };
    if (v.legend !== !1) {
      const A = v.legend ?? {}, S = A.labels ?? {};
      G.legend = {
        rtl: A.rtl ?? g,
        textDirection: A.textDirection ?? p,
        ...A,
        labels: { color: l, ...S }
      };
    }
    for (const A of ["title", "subtitle"]) {
      const S = v[A];
      S !== !1 && (G[A] = {
        color: A === "subtitle" ? l : a,
        ...S ?? {}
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
    if (K.plugins = G, t.data.datasets.some((A) => {
      const S = String(A.type ?? t.type ?? "bar");
      return !["pie", "doughnut", "polarArea"].includes(S);
    })) {
      const S = { ...b.scales ?? {} };
      for (const B of ["x", "y"]) {
        const V = S[B];
        if (V === !1)
          continue;
        const W = V ?? {};
        S[B] = {
          ...W,
          grid: { color: h, ...W.grid ?? {} },
          ticks: { color: l, ...W.ticks ?? {} },
          border: { color: c, ...W.border ?? {} },
          ...W.title === void 0 ? {} : { title: { color: a, ...W.title } }
        };
      }
      K.scales = S;
    }
    return { ...t, data: T, options: K };
  }
  observeThemeChanges(t) {
    if (typeof MutationObserver < "u") {
      this._themeObserver = new MutationObserver((s) => {
        s.some((n) => this.affectsChartTheme(n)) && this.refreshTheme();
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
      const s = window.matchMedia(e);
      s.addEventListener("change", this.refreshTheme), this._mediaQueries.push(s);
    }
  }
  affectsChartTheme(t) {
    if (t.attributeName !== "style" || !(t.target instanceof Element))
      return !0;
    const e = document.createElement("div");
    e.style.cssText = t.oldValue ?? "";
    const s = document.createElement("div");
    s.style.cssText = t.target.getAttribute("style") ?? "";
    const n = /* @__PURE__ */ new Set(["width", "height", "display", "box-sizing"]), o = /* @__PURE__ */ new Set();
    for (let r = 0; r < e.style.length; r++)
      o.add(e.style.item(r));
    for (let r = 0; r < s.style.length; r++)
      o.add(s.style.item(r));
    for (const r of o)
      if (!n.has(r) && (e.style.getPropertyValue(r) !== s.style.getPropertyValue(r) || e.style.getPropertyPriority(r) !== s.style.getPropertyPriority(r)))
        return !0;
    return !1;
  }
  refreshTheme = () => {
    !this._chart || !this._canvas || !this._currentConfig || this.applyConfiguration(this.applyTheme(this._currentConfig, this._canvas));
  };
  bindKeyboardAccessibility(t) {
    const e = t.parentElement;
    if (!e || !this._chart) return;
    const s = document.createElement("span"), n = document.createElement("span"), o = this._id + "-chart-keyboard-help", r = this._id + "-chart-keyboard-status", a = "position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0";
    s.id = o, s.textContent = getComputedStyle(t).direction === "rtl" ? "از چپ و راست برای حرکت بین داده‌ها و از بالا و پایین برای تغییر سری استفاده کنید. Home و End به ابتدا و انتها می‌روند؛ Escape انتخاب را پاک می‌کند." : "Use Left and Right to move between data points. Up and Down change the series. Home and End move to the first and last points. Escape clears the selection.", s.style.cssText = a, n.id = r, n.setAttribute("role", "status"), n.setAttribute("aria-live", "polite"), n.setAttribute("aria-atomic", "true"), n.style.cssText = a, e.append(s, n);
    const l = t.getAttribute("tabindex"), c = t.getAttribute("aria-keyshortcuts"), h = t.getAttribute("aria-describedby");
    (!t.hasAttribute("tabindex") || Number.parseInt(t.getAttribute("tabindex") ?? "", 10) < 0) && (t.tabIndex = 0), (t.getAttribute("aria-keyshortcuts") || "").trim() || t.setAttribute("aria-keyshortcuts", "ArrowLeft ArrowRight ArrowUp ArrowDown Home End Escape");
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
      const k = y == null ? "Data point " + (_ + 1) : String(y);
      n.textContent = M + ", " + k + ": " + w + ".";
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
      _ < 0 ? n.textContent = "No chart data is available." : f(_, 0);
    }, p = (m) => {
      if (m.altKey || m.ctrlKey || m.metaKey || !this._chart) return;
      if (m.key === "Escape") {
        m.preventDefault(), this._selectedDatasetIndex = -1, this._selectedDataIndex = -1, this._chart.setActiveElements([]), this._chart.tooltip?.setActiveElements([], { x: 0, y: 0 }), this._chart.update("none"), n.textContent = "Chart point selection cleared.";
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
          const x = m.key === "ArrowDown" ? 1 : -1, y = this._chart.data.datasets.map((k, C) => ({ index: C, length: Array.isArray(k.data) ? k.data.length : 0 })).filter((k) => k.length > b), M = y.findIndex((k) => k.index === _), w = Math.max(0, Math.min(y.length - 1, M + x));
          if (y.length === 0) return;
          m.preventDefault(), f(y[w].index, b);
        }
      }
    };
    t.addEventListener("focusin", g), t.addEventListener("keydown", p), document.activeElement === t && (this._selectedDatasetIndex >= 0 && this._selectedDataIndex >= 0 ? u(this._selectedDatasetIndex, this._selectedDataIndex) : g()), this._keyboardCleanup = () => {
      t.removeEventListener("focusin", g), t.removeEventListener("keydown", p), s.remove(), n.remove(), l === null ? t.removeAttribute("tabindex") : t.setAttribute("tabindex", l), c === null ? t.removeAttribute("aria-keyshortcuts") : t.setAttribute("aria-keyshortcuts", c), h === null ? t.removeAttribute("aria-describedby") : t.setAttribute("aria-describedby", h);
    };
  }
  keepKeyboardSelectionInRange() {
    const t = this._chart;
    if (!t || !this._canvas || this._selectedDatasetIndex < 0) return;
    const e = t.data.datasets[this._selectedDatasetIndex], s = Array.isArray(e?.data) ? e.data : [];
    if (s.length === 0) {
      this._selectedDatasetIndex = -1, this._selectedDataIndex = -1, t.setActiveElements([]), t.tooltip?.setActiveElements([], { x: 0, y: 0 });
      return;
    }
    this._selectedDataIndex = Math.min(this._selectedDataIndex, s.length - 1);
    const n = [{ datasetIndex: this._selectedDatasetIndex, index: this._selectedDataIndex }];
    t.setActiveElements(n);
    const r = t.getDatasetMeta(this._selectedDatasetIndex).data[this._selectedDataIndex]?.getCenterPoint?.();
    r && t.tooltip?.setActiveElements(n, r), t.update("none");
  }
  syncDatasets(t, e) {
    const s = t.data.datasets, n = e ?? [], o = /* @__PURE__ */ new Set(), r = /* @__PURE__ */ new Map(), a = (h) => {
      if (!(typeof h.label != "string" || h.label.length === 0))
        return String(h.type ?? "") + "\0" + h.label;
    };
    for (const h of s) {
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
    n.forEach((h, d) => {
      const u = a(h);
      let g = (u === void 0 ? void 0 : r.get(u))?.find((p) => !o.has(p));
      !g && d < s.length && !o.has(s[d]) && (g = s[d]), g ? o.add(g) : g = {};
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
    this._keyboardObserver?.disconnect(), this._keyboardObserver = void 0, this._keyboardCleanup?.(), this._keyboardCleanup = void 0, this._selectedDatasetIndex = -1, this._selectedDataIndex = -1, this._themeObserver?.disconnect(), this._themeObserver = void 0;
    for (const t of this._mediaQueries)
      t.removeEventListener("change", this.refreshTheme);
    this._mediaQueries.length = 0, this._chart?.destroy(), this._chart = void 0, this._canvas = void 0, this._currentConfig = void 0, Gt.instances.get(this._id) === this && Gt.instances.delete(this._id);
  }
  static create(t, e) {
    Gt.instances.get(e)?.destroy();
    const s = new Gt(t, e);
    return Gt.instances.set(e, s), s;
  }
}
function Yd(i) {
  return i && i.__esModule && Object.prototype.hasOwnProperty.call(i, "default") ? i.default : i;
}
var We = { exports: {} }, Gd = We.exports, In;
function qd() {
  return In || (In = 1, (function(i) {
    (function(t, e) {
      var s = e(t);
      i.exports ? i.exports = s : t.Gauge = s;
    })(typeof window > "u" ? Gd : window, function(t, e) {
      var s = t.document, n = Array.prototype.slice, o = t.requestAnimationFrame || t.mozRequestAnimationFrame || t.webkitRequestAnimationFrame || t.msRequestAnimationFrame || function(l) {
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
          var b = arguments[0], v = n.call(arguments, 1);
          return v.forEach(function(x) {
            for (var y in x)
              x.hasOwnProperty(y) && (b[y] = x[y]);
          }), b;
        }
        function u(b, v, x) {
          var y = s.createElementNS(l, b);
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
          var y = v, M = x.max, w = x.min, k = g(x.value, w, M), C = x.dialRadius, L = x.showValue, D = x.dialStartAngle, T = x.dialEndAngle, K = x.valueDialClass, G = x.valueClass;
          x.valueLabelClass;
          var lt = x.dialClass, A = x.gaugeClass, S = x.color, B, V, W = x.label, J = x.viewBox, F;
          if (D < T) {
            console.log("WARN! startAngle < endAngle, Swapping");
            var X = D;
            D = T, T = X;
          }
          function z(Y, pt, ut, mt) {
            var Ct = _(Y, pt, ut), ss = Ct.start, ns = Ct.end, $o = typeof mt > "u" ? 1 : mt;
            return [
              "M",
              ss.x,
              ss.y,
              "A",
              Y,
              Y,
              0,
              $o,
              1,
              ns.x,
              ns.y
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
              class: K,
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
          function st(Y, pt) {
            var ut = p(Y, w, M), mt = f(ut, 360 - Math.abs(D - T)), Ct = mt <= 180 ? 0 : 1;
            L && (B.textContent = W.call(x, Y)), V.setAttribute("d", z(C, D, mt + D, Ct));
          }
          function dt(Y, pt) {
            var ut = S.call(x, Y), mt = pt * 1e3, Ct = "stroke " + mt + "ms ease";
            V.style.stroke = ut, V.style["-webkit-transition"] = Ct, V.style["-moz-transition"] = Ct, V.style.transition = Ct;
          }
          return F = {
            setMaxValue: function(Y) {
              M = Y, st(k);
            },
            setValue: function(Y) {
              k = g(Y, w, M), S && dt(k, 0), st(k);
            },
            setValueAnimated: function(Y, pt) {
              var ut = k;
              k = g(Y, w, M), ut !== k && (S && dt(k, pt), r({
                start: ut || 0,
                end: k,
                duration: pt || 1,
                step: function(mt, Ct) {
                  st(mt);
                }
              }));
            },
            getValue: function() {
              return k;
            }
          }, it(y), F.setValue(k), F;
        };
      })();
      return a;
    });
  })(We)), We.exports;
}
var Si, Fn;
function Kd() {
  return Fn || (Fn = 1, Si = qd()), Si;
}
var Xd = Kd();
const Qd = /* @__PURE__ */ Yd(Xd);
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
    const s = {
      20: "var(--colorPaletteGreenBorder2, #107C10)",
      40: "var(--colorPaletteMarigoldBorder2, #EAA300)",
      60: "var(--colorPaletteDarkOrangeBorder2, #DA3B01)",
      100: "var(--colorPaletteRedBorder2, #C50F1F)"
    }, n = Object.entries(t.colors ?? s).map(([r, a]) => [Number(r), a]).filter(([r, a]) => Number.isFinite(r) && typeof a == "string" && a.trim().length > 0 && (typeof CSS > "u" || !CSS.supports || CSS.supports("stroke", a))), o = (n.length > 0 ? n : Object.entries(s).map(([r, a]) => [Number(r), a])).sort(([r], [a]) => r - a);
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
    const s = this.normalizeValue(t);
    this._currentValue = s, this._gauge.setValueAnimated(s, e), this.applyTheme(), this.updateLabelAsync(s);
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
    const e = t.querySelectorAll("path"), s = e.item(0), n = e.item(1);
    s?.setAttribute("stroke-width", "9"), n?.setAttribute("stroke-width", "9"), n?.setAttribute("stroke-linecap", "round"), t.setAttribute("aria-hidden", "true"), t.setAttribute("focusable", "false"), t.style.display = "block", t.style.width = "100%", t.style.maxWidth = "100%", t.style.height = "auto", this.applyTheme();
  }
  observeThemeChanges(t) {
    if (typeof MutationObserver < "u") {
      this._themeObserver = new MutationObserver((s) => {
        s.some((n) => n.attributeName !== "style" || this.affectsTheme(n)) && this.applyTheme();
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
        const s = window.matchMedia(e);
        s.addEventListener("change", this.refreshTheme), this._mediaQueries.push(s);
      }
  }
  affectsTheme(t) {
    if (t.attributeName !== "style" || !(t.target instanceof HTMLElement))
      return !0;
    const e = document.createElement("div");
    e.style.cssText = t.oldValue ?? "";
    const s = document.createElement("div");
    s.style.cssText = t.target.getAttribute("style") ?? "";
    const n = /* @__PURE__ */ new Set(["width", "height", "display", "box-sizing"]), o = /* @__PURE__ */ new Set();
    for (let r = 0; r < e.style.length; r++)
      o.add(e.style.item(r));
    for (let r = 0; r < s.style.length; r++)
      o.add(s.style.item(r));
    for (const r of o)
      if (!n.has(r) && (e.style.getPropertyValue(r) !== s.style.getPropertyValue(r) || e.style.getPropertyPriority(r) !== s.style.getPropertyPriority(r)))
        return !0;
    return !1;
  }
  applyTheme() {
    const t = this._container?.querySelector("svg");
    if (!t)
      return;
    const e = typeof window.matchMedia == "function" && window.matchMedia("(forced-colors: active)").matches, s = t.querySelectorAll("path"), n = s.item(0), o = s.item(1), r = t.querySelector("text");
    n && n.setAttribute(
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
      const s = await this._dotNetRef.invokeMethodAsync("GetLabelAsync", t);
      if (this._disposed || e !== this._labelRequest || typeof s != "string")
        return;
      this._labelText = s;
      const n = this._container;
      if (this._showValue) {
        const o = this._valueClass.split(/\s+/).filter(Boolean)[0], r = o ? n?.getElementsByClassName(o).item(0) : null;
        r ? r.textContent = s : this._gauge?.setValue(t);
      }
      n?.setAttribute("aria-valuetext", s);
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
