function zt(i) {
  return i + 0.5 | 0;
}
var Lt = (i, t, e) => Math.max(Math.min(i, e), t);
function he(i) {
  return Lt(zt(i * 255 / 100), 0, 255);
}
function q(i) {
  return Lt(zt(i * 255), 0, 255);
}
function ft(i) {
  return Lt(zt(i / 2.55) / 100, 0, 1);
}
function on(i) {
  return Lt(zt(i * 100), 0, 100);
}
function Fs(i, t) {
  if (i === void 0)
    return 255;
  const e = i === "none" ? 0 : +i;
  return t ? he(e) : q(e);
}
var Q = {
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
}, ki = [..."0123456789ABCDEF"], Uo = (i) => ki[i & 15], Yo = (i) => ki[(i & 240) >> 4] + ki[i & 15], ke = (i) => (i & 240) >> 4 === (i & 15), Go = (i) => ke(i.r) && ke(i.g) && ke(i.b) && ke(i.a);
function Xo(i) {
  if (i[0] !== "#")
    return;
  const t = i.length;
  if (t === 4 || t === 5)
    return {
      a: t === 5 ? Q[i[4]] << 4 | Q[i[4]] : 255,
      b: Q[i[3]] << 4 | Q[i[3]],
      g: Q[i[2]] << 4 | Q[i[2]],
      r: Q[i[1]] << 4 | Q[i[1]]
    };
  if (t === 7 || t === 9)
    return {
      a: t === 9 ? Q[i[7]] << 4 | Q[i[8]] : 255,
      b: Q[i[5]] << 4 | Q[i[6]],
      g: Q[i[3]] << 4 | Q[i[4]],
      r: Q[i[1]] << 4 | Q[i[2]]
    };
}
var qo = (i, t) => i < 255 ? t(i) : "";
function Ko(i) {
  const t = i && Go(i) ? Uo : Yo;
  return i ? `#${t(i.r)}${t(i.g)}${t(i.b)}${qo(i.a, t)}` : void 0;
}
var Jo = /^(hsla?|hwb|hsv)\(\s*([-+.e\d]+)(?:deg)?[\s,]+([-+.e\d]+)%[\s,]+([-+.e\d]+)%(?:[\s,/]+([-+.e\d]+)(%)?)?\s*\)$/;
function Ke(i, t, e) {
  const n = t * Math.min(e, 1 - e), s = (o, a = (o + i / 30) % 12) => e - n * Math.max(Math.min(a - 3, 9 - a, 1), -1);
  return [s(0), s(8), s(4)];
}
function Qo(i, t, e) {
  const n = (s, o = (s + i / 60) % 6) => e - e * t * Math.max(Math.min(o, 4 - o, 1), 0);
  return [n(5), n(3), n(1)];
}
function Zo(i, t, e) {
  const n = Ke(i, 1, 0.5);
  let s;
  for (t + e > 1 && (s = 1 / (t + e), t *= s, e *= s), s = 0; s < 3; s++)
    n[s] *= 1 - t - e, n[s] += t;
  return n;
}
function ta(i, t, e, n, s) {
  return i === s ? (t - e) / n + (t < e ? 6 : 0) : t === s ? (e - i) / n + 2 : (i - t) / n + 4;
}
function Bi(i) {
  const e = i.r / 255, n = i.g / 255, s = i.b / 255, o = Math.max(e, n, s), a = Math.min(e, n, s), r = (o + a) / 2;
  let l = 0, c = 0, h;
  return o !== a && (h = o - a, c = r > 0.5 ? h / (2 - o - a) : h / (o + a), l = ta(e, n, s, h, o), l = l * 60 + 0.5), [l | 0, c || 0, r];
}
function Vi(i, t, e, n) {
  return (Array.isArray(t) ? i(t[0], t[1], t[2]) : i(t, e, n)).map(q);
}
function ea(i, t, e) {
  return Vi(Ke, i, t, e);
}
function ia(i, t, e) {
  return Vi(Zo, i, t, e);
}
function na(i, t, e) {
  return Vi(Qo, i, t, e);
}
function zs(i) {
  return (i % 360 + 360) % 360;
}
function sa(i) {
  const t = Jo.exec(i);
  let e;
  if (!t)
    return;
  const n = Fs(t[5], t[6]), s = zs(+t[2]), o = +t[3] / 100, a = +t[4] / 100;
  return t[1] === "hwb" ? e = ia(s, o, a) : t[1] === "hsv" ? e = na(s, o, a) : e = ea(s, o, a), {
    a: n,
    b: e[2],
    g: e[1],
    r: e[0]
  };
}
function oa(i, t) {
  const e = Bi(i), n = Ke(zs(e[0] + t), e[1], e[2]);
  i.r = q(n[0]), i.g = q(n[1]), i.b = q(n[2]);
}
function aa(i) {
  if (!i)
    return;
  const t = Bi(i), e = t[0], n = on(t[1]), s = on(t[2]);
  return i.a < 255 ? `hsla(${e}, ${n}%, ${s}%, ${ft(i.a)})` : `hsl(${e}, ${n}%, ${s}%)`;
}
var ra = "alicebluef0f8ff antiquewhitefaebd7 aqua00ffff aquamarine7fffd4 azuref0ffff beigef5f5dc bisqueffe4c4 black000000 blanchedalmondffebcd blue0000ff blueviolet8a2be2 browna52a2a burlywooddeb887 cadetblue5f9ea0 chartreuse7fff00 chocolated2691e coralff7f50 cornflowerblue6495ed cornsilkfff8dc crimsondc143c cyan00ffff darkblue00008b darkcyan008b8b darkgoldenrodb8860b darkgraya9a9a9 darkgreen006400 darkgreya9a9a9 darkkhakibdb76b darkmagenta8b008b darkolivegreen556b2f darkorangeff8c00 darkorchid9932cc darkred8b0000 darksalmone9967a darkseagreen8fbc8f darkslateblue483d8b darkslategray2f4f4f darkslategrey2f4f4f darkturquoise00ced1 darkviolet9400d3 deeppinkff1493 deepskyblue00bfff dimgray696969 dimgrey696969 dodgerblue1e90ff firebrickb22222 floralwhitefffaf0 forestgreen228b22 fuchsiaff00ff gainsborodcdcdc ghostwhitef8f8ff goldffd700 goldenroddaa520 gray808080 green008000 greenyellowadff2f grey808080 honeydewf0fff0 hotpinkff69b4 indianredcd5c5c indigo4b0082 ivoryfffff0 khakif0e68c lavendere6e6fa lavenderblushfff0f5 lawngreen7cfc00 lemonchiffonfffacd lightblueadd8e6 lightcoralf08080 lightcyane0ffff lightgoldenrodyellowfafad2 lightgrayd3d3d3 lightgreen90ee90 lightgreyd3d3d3 lightpinkffb6c1 lightsalmonffa07a lightseagreen20b2aa lightskyblue87cefa lightslategray778899 lightslategrey778899 lightsteelblueb0c4de lightyellowffffe0 lime00ff00 limegreen32cd32 linenfaf0e6 magentaff00ff maroon800000 mediumaquamarine66cdaa mediumblue0000cd mediumorchidba55d3 mediumpurple9370db mediumseagreen3cb371 mediumslateblue7b68ee mediumspringgreen00fa9a mediumturquoise48d1cc mediumvioletredc71585 midnightblue191970 mintcreamf5fffa mistyroseffe4e1 moccasinffe4b5 navajowhiteffdead navy000080 oldlacefdf5e6 olive808000 olivedrab6b8e23 orangeffa500 orangeredff4500 orchidda70d6 palegoldenrodeee8aa palegreen98fb98 paleturquoiseafeeee palevioletreddb7093 papayawhipffefd5 peachpuffffdab9 perucd853f pinkffc0cb plumdda0dd powderblueb0e0e6 purple800080 rebeccapurple663399 redff0000 rosybrownbc8f8f royalblue4169e1 saddlebrown8b4513 salmonfa8072 sandybrownf4a460 seagreen2e8b57 seashellfff5ee siennaa0522d silverc0c0c0 skyblue87ceeb slateblue6a5acd slategray708090 slategrey708090 snowfffafa springgreen00ff7f steelblue4682b4 tand2b48c teal008080 thistled8bfd8 tomatoff6347 turquoise40e0d0 violetee82ee wheatf5deb3 whiteffffff whitesmokef5f5f5 yellowffff00 yellowgreen9acd32";
function la() {
  const i = {};
  for (const t of ra.split(" ")) {
    const e = parseInt(t.slice(-6), 16);
    i[t.slice(0, -6)] = [e >> 16 & 255, e >> 8 & 255, e & 255];
  }
  return i;
}
var Se;
function ca(i) {
  Se || (Se = la(), Se.transparent = [0, 0, 0, 0]);
  const t = Se[i.toLowerCase()];
  return t && {
    a: t.length === 4 ? t[3] : 255,
    b: t[2],
    g: t[1],
    r: t[0]
  };
}
function Zt(i) {
  return i <= 31308e-7 ? i * 12.92 : i ** (1 / 2.4) * 1.055 - 0.055;
}
function Ot(i) {
  return i <= 0.04045 ? i / 12.92 : ((i + 0.055) / 1.055) ** 2.4;
}
function ha(i, t, e) {
  const n = Ot(ft(i.r)), s = Ot(ft(i.g)), o = Ot(ft(i.b));
  return {
    a: i.a + e * (t.a - i.a),
    b: q(Zt(o + e * (Ot(ft(t.b)) - o))),
    g: q(Zt(s + e * (Ot(ft(t.g)) - s))),
    r: q(Zt(n + e * (Ot(ft(t.r)) - n)))
  };
}
var da = /^oklch\(\s*([-+.e\d]+|none)(%)?[\s,]+([-+.e\d]+|none)(%)?[\s,]+([-+.e\d]+|none)(deg|rad|grad|turn)?(?:[\s,/]+([-+.e\d]+|none)(%)?)?\s*\)$/, ua = {
  deg: 1,
  grad: 0.9,
  rad: 180 / Math.PI,
  turn: 360
};
function fa(i, t, e) {
  const n = Ot(i / 255), s = Ot(t / 255), o = Ot(e / 255), a = Math.cbrt(0.4122214708 * n + 0.5363325363 * s + 0.0514459929 * o), r = Math.cbrt(0.2119034982 * n + 0.6806995451 * s + 0.1073969566 * o), l = Math.cbrt(0.0883024619 * n + 0.2817188376 * s + 0.6299787005 * o);
  return [
    0.2104542553 * a + 0.793617785 * r - 0.0040720468 * l,
    1.9779984951 * a - 2.428592205 * r + 0.4505937099 * l,
    0.0259040371 * a + 0.7827717662 * r - 0.808675766 * l
  ];
}
function ga(i, t, e) {
  const n = i + 0.3963377774 * t + 0.2158037573 * e, s = i - 0.1055613458 * t - 0.0638541728 * e, o = i - 0.0894841775 * t - 1.291485548 * e, a = n * n * n, r = s * s * s, l = o * o * o;
  return [
    Zt(4.0767416621 * a - 3.3077115913 * r + 0.2309699292 * l),
    Zt(-1.2684380046 * a + 2.6097574011 * r - 0.3413193965 * l),
    Zt(-0.0041960863 * a - 0.7034186147 * r + 1.707614701 * l)
  ];
}
function pa(i) {
  const [t, e, n] = fa(i.r, i.g, i.b), s = Math.hypot(e, n);
  let o = 0;
  return s >= 1e-4 && (o = Math.atan2(n, e) * 180 / Math.PI, o < 0 && (o += 360)), [t, s, o];
}
function ma(i, t, e) {
  let n, s, o;
  Array.isArray(i) ? (n = i[0], s = i[1], o = i[2]) : (n = i, s = t, o = e);
  const a = o * Math.PI / 180, r = ga(n, s * Math.cos(a), s * Math.sin(a));
  return r[0] = q(r[0]), r[1] = q(r[1]), r[2] = q(r[2]), r;
}
function ai(i) {
  return i === "none" ? 0 : +i;
}
function ba(i) {
  const t = da.exec(i);
  if (!t)
    return;
  const e = ai(t[1]), n = Lt(t[2] ? e / 100 : e, 0, 1), s = ai(t[3]), o = Math.max(t[4] ? s / 100 * 0.4 : s, 0), a = ai(t[5]) * (t[6] ? ua[t[6]] : 1), r = Fs(t[7], !!t[8]), l = ma(n, o, a);
  return {
    a: r,
    b: l[2],
    g: l[1],
    r: l[0]
  };
}
function _a(i) {
  if (!i)
    return;
  const [t, e, n] = pa(i), s = Math.round(t * 1e4) / 1e4, o = Math.round(e * 1e4) / 1e4, a = Math.round(n * 100) / 100;
  return i.a < 255 ? `oklch(${s} ${o} ${a} / ${ft(i.a)})` : `oklch(${s} ${o} ${a})`;
}
var Ce = String.raw`([-+]?(?:\d*\.\d+|\d+)(?:[eE][-+]?\d+)?)`, xa = new RegExp(
  String.raw`^rgba?\(\s*${Ce}(%)?[\s,]+${Ce}(%)?[\s,]+${Ce}(%)?(?:[\s,/]+${Ce}(%)?)?\s*\)$`
);
function ya(i) {
  const t = xa.exec(i);
  let e = 255, n, s, o;
  if (t) {
    if (t[7] !== void 0) {
      const a = +t[7];
      e = t[8] ? he(a) : Lt(a * 255, 0, 255);
    }
    return n = +t[1], s = +t[3], o = +t[5], n = t[2] ? he(n) : zt(Lt(n, 0, 255)), s = t[4] ? he(s) : zt(Lt(s, 0, 255)), o = t[6] ? he(o) : zt(Lt(o, 0, 255)), {
      a: e,
      b: o,
      g: s,
      r: n
    };
  }
}
function va(i) {
  return i && (i.a < 255 ? `rgba(${i.r}, ${i.g}, ${i.b}, ${ft(i.a)})` : `rgb(${i.r}, ${i.g}, ${i.b})`);
}
var Ma = /\/\*[\s\S]*?\*\//g;
function De(i, t, e) {
  if (i) {
    const n = Bi(i);
    n[t] = Math.max(0, Math.min(n[t] + n[t] * e, t === 0 ? 360 : 1));
    const s = Ke(n[0], n[1], n[2]);
    i.r = q(s[0]), i.g = q(s[1]), i.b = q(s[2]);
  }
}
function Bs(i, t) {
  return i && Object.assign(t || {}, i);
}
function an(i) {
  let t = { a: 255, b: 0, g: 0, r: 0 };
  return Array.isArray(i) ? i.length >= 3 && (t = { a: 255, b: i[2], g: i[1], r: i[0] }, i.length > 3 && (t.a = q(i[3]))) : (t = Bs(i, { a: 1, b: 0, g: 0, r: 0 }), t.a = q(t.a)), t;
}
function wa(i) {
  const t = (i.indexOf("/*") === -1 ? i : i.replace(Ma, "")).trim(), e = t.charAt(0);
  return e === "r" ? ya(t) : e === "o" ? ba(t) : sa(t);
}
var Vs = class Si {
  /**
   * constructor
   * @param input
   */
  constructor(t) {
    if (t instanceof Si)
      return t;
    const e = typeof t;
    let n;
    e === "object" ? n = an(t) : e === "string" && (n = Xo(t) || ca(t) || wa(t)), this.h = n, this.i = !!n;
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
    const t = Bs(this.h);
    return t && (t.a = ft(t.a)), t;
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
    return this.i ? va(this.h) : void 0;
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
    return this.i ? aa(this.h) : void 0;
  }
  /**
   * oklch string
   * @return {string|undefined}
   */
  oklchString() {
    return this.i ? _a(this.h) : void 0;
  }
  /**
   * Mix another color to this color.
   * @param color - Color to mix in
   * @param weight - 0..1
   * @returns {Color}
   */
  mix(t, e = 0.5) {
    if (t) {
      const n = this.h, s = t.h, o = ft(n.a), a = ft(s.a), r = 2 * e - 1, l = o - a, c = ((r * l === -1 ? r : (r + l) / (1 + r * l)) + 1) / 2, h = 1 - c;
      n.r = 255 & c * n.r + h * s.r + 0.5, n.g = 255 & c * n.g + h * s.g + 0.5, n.b = 255 & c * n.b + h * s.b + 0.5, n.a = q(e * o + (1 - e) * a);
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
    return t && (this.h = ha(this.h, t.h, e)), this;
  }
  /**
   * Clone
   * @returns {Color}
   */
  clone() {
    return new Si(this.rgb);
  }
  /**
   * Set alpha
   * @param a - the alpha [0..1]
   * @returns {Color}
   */
  alpha(t) {
    return this.h.a = q(t), this;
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
    return oa(this.h, t), this;
  }
};
function Ni(i) {
  if (i && typeof i == "object") {
    const t = i.toString();
    return t === "[object CanvasPattern]" || t === "[object CanvasGradient]";
  }
  return !1;
}
function rn(i) {
  return Ni(i) ? i : new Vs(i);
}
function ri(i) {
  return Ni(i) ? i : new Vs(i).saturate(0.5).darken(0.1).hexString();
}
function Dt() {
}
const ka = /* @__PURE__ */ (() => {
  let i = 0;
  return () => i++;
})();
function L(i) {
  return i == null;
}
function E(i) {
  if (Array.isArray && Array.isArray(i))
    return !0;
  const t = Object.prototype.toString.call(i);
  return t.slice(0, 7) === "[object" && t.slice(-6) === "Array]";
}
function O(i) {
  return i !== null && Object.prototype.toString.call(i) === "[object Object]";
}
function z(i) {
  return (typeof i == "number" || i instanceof Number) && isFinite(+i);
}
function it(i, t) {
  return z(i) ? i : t;
}
function P(i, t) {
  return typeof i > "u" ? t : i;
}
const Sa = (i, t) => typeof i == "string" && i.endsWith("%") ? parseFloat(i) / 100 : +i / t, Ns = (i, t) => typeof i == "string" && i.endsWith("%") ? parseFloat(i) / 100 * t : +i;
function B(i, t, e) {
  if (i && typeof i.call == "function")
    return i.apply(e, t);
}
function F(i, t, e, n) {
  let s, o, a;
  if (E(i))
    for (o = i.length, s = 0; s < o; s++)
      t.call(e, i[s], s);
  else if (O(i))
    for (a = Object.keys(i), o = a.length, s = 0; s < o; s++)
      t.call(e, i[a[s]], a[s]);
}
function We(i, t) {
  let e, n, s, o;
  if (!i || !t || i.length !== t.length)
    return !1;
  for (e = 0, n = i.length; e < n; ++e)
    if (s = i[e], o = t[e], s.datasetIndex !== o.datasetIndex || s.index !== o.index)
      return !1;
  return !0;
}
function He(i) {
  if (E(i))
    return i.map(He);
  if (O(i)) {
    const t = /* @__PURE__ */ Object.create(null), e = Object.keys(i), n = e.length;
    let s = 0;
    for (; s < n; ++s)
      t[e[s]] = He(i[e[s]]);
    return t;
  }
  return i;
}
function Ws(i) {
  return [
    "__proto__",
    "prototype",
    "constructor"
  ].indexOf(i) === -1;
}
function Hs(i, t, e, n) {
  if (!Ws(i))
    return;
  const s = t[i], o = e[i];
  O(s) && O(o) ? me(s, o, n) : t[i] = He(o);
}
function me(i, t, e) {
  const n = E(t) ? t : [
    t
  ], s = n.length;
  if (!O(i))
    return i;
  e = e || {};
  const o = e.merger || Hs;
  let a;
  for (let r = 0; r < s; ++r) {
    if (a = n[r], !O(a))
      continue;
    const l = Object.keys(a);
    for (let c = 0, h = l.length; c < h; ++c)
      o(l[c], i, a, e);
  }
  return i;
}
function wt(i, t) {
  return me(i, t, {
    merger: Ca
  });
}
function Ca(i, t, e) {
  if (!Ws(i))
    return;
  const n = t[i], s = e[i];
  O(n) && O(s) ? wt(n, s) : Object.prototype.hasOwnProperty.call(t, i) || (t[i] = He(s));
}
const be = /* @__PURE__ */ Object.create(null);
be[""] = (i) => i;
be.x = (i) => i.x;
be.y = (i) => i.y;
function Da(i) {
  const t = i.split("."), e = [];
  let n = "";
  for (const s of t)
    n += s, n.endsWith("\\") ? n = n.slice(0, -1) + "." : (e.push(n), n = "");
  return e;
}
function Aa(i) {
  const t = Da(i);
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
  return (be[t] || (be[t] = Aa(t)))(i);
}
function Wi(i) {
  return i.charAt(0).toUpperCase() + i.slice(1);
}
const _e = (i) => typeof i < "u", St = (i) => typeof i == "function", ln = (i, t) => {
  if (i.size !== t.size)
    return !1;
  for (const e of i)
    if (!t.has(e))
      return !1;
  return !0;
};
function js(i, t) {
  return i.type === "mouseup" ? !t || !t.includes("click") : i.type === "click" || i.type === "contextmenu";
}
function $s(i, t, e) {
  return i && (!t || e);
}
function Hi(i, t) {
  return Object.prototype.hasOwnProperty.call(i, t);
}
function Je(i) {
  return !!i && St(i.getPointPositionForValue);
}
const R = Math.PI, I = 2 * R, Pa = I + R, je = Number.POSITIVE_INFINITY, Oa = R / 180, $ = R / 2, Wt = R / 4, cn = R * 2 / 3, Tt = Math.log10, kt = Math.sign;
function $e(i, t, e) {
  return Math.abs(i - t) < e;
}
function hn(i) {
  const t = Math.round(i);
  i = $e(i, t, i / 1e3) ? t : i;
  const e = Math.pow(10, Math.floor(Tt(i))), n = i / e;
  return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10) * e;
}
function Ta(i) {
  const t = [], e = Math.sqrt(i);
  let n;
  for (n = 1; n < e; n++)
    i % n === 0 && (t.push(n), t.push(i / n));
  return e === (e | 0) && t.push(e), t.sort((s, o) => s - o).pop(), t;
}
function La(i) {
  return typeof i == "symbol" || typeof i == "object" && i !== null && !(Symbol.toPrimitive in i || "toString" in i || "valueOf" in i);
}
function ee(i) {
  return !La(i) && !isNaN(parseFloat(i)) && isFinite(i);
}
function Ea(i, t) {
  const e = Math.round(i);
  return e - t <= i && e + t >= i;
}
function Us(i, t, e) {
  let n, s, o;
  for (n = 0, s = i.length; n < s; n++)
    o = i[n][e], isNaN(o) || (t.min = Math.min(t.min, o), t.max = Math.max(t.max, o));
}
function bt(i) {
  return i * (R / 180);
}
function ji(i) {
  return i * (180 / R);
}
function li(i) {
  if (!z(i))
    return;
  let t = 1, e = 0;
  for (; Math.round(i * t) / t !== i; )
    if (t *= 10, e++, !isFinite(t))
      return;
  return e;
}
function Ys(i, t) {
  const e = t.x - i.x, n = t.y - i.y, s = Math.sqrt(e * e + n * n);
  let o = Math.atan2(n, e);
  return o < -0.5 * R && (o += I), {
    angle: o,
    distance: s
  };
}
function Ci(i, t) {
  return Math.sqrt(Math.pow(t.x - i.x, 2) + Math.pow(t.y - i.y, 2));
}
function Ra(i, t) {
  return (i - t + Pa) % I - R;
}
function Z(i) {
  return (i % I + I) % I;
}
function xe(i, t, e, n) {
  const s = Z(i), o = Z(t), a = Z(e), r = Z(o - s), l = Z(a - s), c = Z(s - o), h = Z(s - a);
  return s === o || s === a || n && o === a || r > l && c < h;
}
function X(i, t, e) {
  return Math.max(t, Math.min(e, i));
}
function Ia(i) {
  return X(i, -32768, 32767);
}
function Et(i, t, e, n = 1e-6) {
  return i >= Math.min(t, e) - n && i <= Math.max(t, e) + n;
}
function Fa(i) {
  return !i || L(i.size) || L(i.family) ? null : (i.style ? i.style + " " : "") + (i.weight ? i.weight + " " : "") + i.size + "px " + i.family;
}
function Ue(i, t, e, n, s) {
  let o = t[s];
  return o || (o = t[s] = i.measureText(s).width, e.push(s)), o > n && (n = o), n;
}
function za(i, t, e, n) {
  n = n || {};
  let s = n.data = n.data || {}, o = n.garbageCollect = n.garbageCollect || [];
  n.font !== t && (s = n.data = {}, o = n.garbageCollect = [], n.font = t), i.save(), i.font = t;
  let a = 0;
  const r = e.length;
  let l, c, h, d, u;
  for (l = 0; l < r; l++)
    if (d = e[l], d != null && !E(d))
      a = Ue(i, s, o, a, d);
    else if (E(d))
      for (c = 0, h = d.length; c < h; c++)
        u = d[c], u != null && !E(u) && (a = Ue(i, s, o, a, u));
  i.restore();
  const f = o.length / 2;
  if (f > e.length) {
    for (l = 0; l < f; l++)
      delete s[o[l]];
    o.splice(0, f);
  }
  return a;
}
function Ht(i, t, e) {
  const n = i.currentDevicePixelRatio, s = e !== 0 ? Math.max(e / 2, 0.5) : 0;
  return Math.round((t - s) * n) / n + s;
}
function dn(i, t) {
  !t && !i || (t = t || i.getContext("2d"), t.save(), t.resetTransform(), t.clearRect(0, 0, i.width, i.height), t.restore());
}
function Di(i, t, e, n) {
  Gs(i, t, e, n, null);
}
function Gs(i, t, e, n, s) {
  let o, a, r, l, c, h, d, u;
  const f = t.pointStyle, g = t.rotation, p = t.radius;
  let m = (g || 0) * Oa;
  if (f && typeof f == "object" && (o = f.toString(), o === "[object HTMLImageElement]" || o === "[object HTMLCanvasElement]")) {
    i.save(), i.translate(e, n), i.rotate(m), i.drawImage(f, -f.width / 2, -f.height / 2, f.width, f.height), i.restore();
    return;
  }
  if (!(isNaN(p) || p <= 0)) {
    switch (i.beginPath(), f) {
      default:
        s ? i.ellipse(e, n, s / 2, p, 0, 0, I) : i.arc(e, n, p, 0, I), i.closePath();
        break;
      case "triangle":
        h = s ? s / 2 : p, i.moveTo(e + Math.sin(m) * h, n - Math.cos(m) * p), m += cn, i.lineTo(e + Math.sin(m) * h, n - Math.cos(m) * p), m += cn, i.lineTo(e + Math.sin(m) * h, n - Math.cos(m) * p), i.closePath();
        break;
      case "rectRounded":
        c = p * 0.516, l = p - c, a = Math.cos(m + Wt) * l, d = Math.cos(m + Wt) * (s ? s / 2 - c : l), r = Math.sin(m + Wt) * l, u = Math.sin(m + Wt) * (s ? s / 2 - c : l), i.arc(e - d, n - r, c, m - R, m - $), i.arc(e + u, n - a, c, m - $, m), i.arc(e + d, n + r, c, m, m + $), i.arc(e - u, n + a, c, m + $, m + R), i.closePath();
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
        d = Math.cos(m) * (s ? s / 2 : p), a = Math.cos(m) * p, r = Math.sin(m) * p, u = Math.sin(m) * (s ? s / 2 : p), i.moveTo(e - d, n - r), i.lineTo(e + u, n - a), i.lineTo(e + d, n + r), i.lineTo(e - u, n + a), i.closePath();
        break;
      case "crossRot":
      case "cross":
        f === "crossRot" && (m += Wt), d = Math.cos(m) * (s ? s / 2 : p), a = Math.cos(m) * p, r = Math.sin(m) * p, u = Math.sin(m) * (s ? s / 2 : p), i.moveTo(e - d, n - r), i.lineTo(e + d, n + r), i.moveTo(e + u, n - a), i.lineTo(e - u, n + a);
        break;
      case "star":
        d = Math.cos(m) * (s ? s / 2 : p), a = Math.cos(m) * p, r = Math.sin(m) * p, u = Math.sin(m) * (s ? s / 2 : p), i.moveTo(e - d, n - r), i.lineTo(e + d, n + r), i.moveTo(e + u, n - a), i.lineTo(e - u, n + a), m += Wt, d = Math.cos(m) * (s ? s / 2 : p), a = Math.cos(m) * p, r = Math.sin(m) * p, u = Math.sin(m) * (s ? s / 2 : p), i.moveTo(e - d, n - r), i.lineTo(e + d, n + r), i.moveTo(e + u, n - a), i.lineTo(e - u, n + a);
        break;
      case "line":
        a = s ? s / 2 : Math.cos(m) * p, r = Math.sin(m) * p, i.moveTo(e - a, n - r), i.lineTo(e + a, n + r);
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
function _t(i, t, e) {
  return e = e || 0.5, !t || i && i.x > t.left - e && i.x < t.right + e && i.y > t.top - e && i.y < t.bottom + e;
}
function Qe(i, t) {
  i.save(), i.beginPath(), i.rect(t.left, t.top, t.right - t.left, t.bottom - t.top), i.clip();
}
function Ze(i) {
  i.restore();
}
function Ba(i, t, e, n, s) {
  if (!t)
    return i.lineTo(e.x, e.y);
  if (s === "middle") {
    const o = (t.x + e.x) / 2;
    i.lineTo(o, t.y), i.lineTo(o, e.y);
  } else s === "after" != !!n ? i.lineTo(t.x, e.y) : i.lineTo(e.x, t.y);
  i.lineTo(e.x, e.y);
}
function Va(i, t, e, n) {
  if (!t)
    return i.lineTo(e.x, e.y);
  i.bezierCurveTo(n ? t.cp1x : t.cp2x, n ? t.cp1y : t.cp2y, n ? e.cp2x : e.cp1x, n ? e.cp2y : e.cp1y, e.x, e.y);
}
function Na(i, t) {
  t.translation && i.translate(t.translation[0], t.translation[1]), L(t.rotation) || i.rotate(t.rotation), t.color && (i.fillStyle = t.color), t.textAlign && (i.textAlign = t.textAlign), t.textBaseline && (i.textBaseline = t.textBaseline);
}
function Wa(i, t, e, n, s) {
  if (s.strikethrough || s.underline) {
    const o = i.measureText(n), a = t - o.actualBoundingBoxLeft, r = t + o.actualBoundingBoxRight, l = e - o.actualBoundingBoxAscent, c = e + o.actualBoundingBoxDescent, h = s.strikethrough ? (l + c) / 2 : c;
    i.strokeStyle = i.fillStyle, i.beginPath(), i.lineWidth = s.decorationWidth || 2, i.moveTo(a, h), i.lineTo(r, h), i.stroke();
  }
}
function Ha(i, t) {
  const e = i.fillStyle;
  i.fillStyle = t.color, i.fillRect(t.left, t.top, t.width, t.height), i.fillStyle = e;
}
function Xt(i, t, e, n, s, o = {}) {
  const a = E(t) ? t : [
    t
  ], r = o.strokeWidth > 0 && o.strokeColor !== "";
  let l, c;
  for (i.save(), i.font = s.string, Na(i, o), l = 0; l < a.length; ++l)
    c = a[l], o.backdrop && Ha(i, o.backdrop), r && (o.strokeColor && (i.strokeStyle = o.strokeColor), L(o.strokeWidth) || (i.lineWidth = o.strokeWidth), i.strokeText(c, e, n, o.maxWidth)), i.fillText(c, e, n, o.maxWidth), Wa(i, e, n, c, o), n += Number(s.lineHeight);
  i.restore();
}
function ye(i, t) {
  const { x: e, y: n, w: s, h: o, radius: a } = t;
  i.arc(e + a.topLeft, n + a.topLeft, a.topLeft, 1.5 * R, R, !0), i.lineTo(e, n + o - a.bottomLeft), i.arc(e + a.bottomLeft, n + o - a.bottomLeft, a.bottomLeft, R, $, !0), i.lineTo(e + s - a.bottomRight, n + o), i.arc(e + s - a.bottomRight, n + o - a.bottomRight, a.bottomRight, $, 0, !0), i.lineTo(e + s, n + a.topRight), i.arc(e + s - a.topRight, n + a.topRight, a.topRight, 0, -$, !0), i.lineTo(e + a.topLeft, n);
}
function ja(i, t, e) {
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
    const a = o + s >> 1, r = i[a][t];
    r < e || n && r === e && i[a + 1][t] === e ? o = a : s = a;
  }
  return {
    lo: o,
    hi: s
  };
}
function $a(i, t, e) {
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
function Ua(i, t, e) {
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
function Ya(i, t, e) {
  const n = i.length, s = e[0], o = () => {
    const l = Math.trunc(+s) || 0;
    return e[0] = l < 0 ? Math.max(n + l, 0) : Math.min(l, n), e[0];
  }, a = t === Array.prototype.splice;
  if (a && s !== null && (typeof s == "object" || typeof s == "function") ? e[0] = {
    valueOf: o
  } : o(), !a) {
    const l = n - e[0];
    e[1] = e.length === 1 ? l : Math.min(Math.max(Math.trunc(+e[1]) || 0, 0), l);
  }
  const r = t.apply(i, e);
  return a && (e[1] = r.length), r;
}
function Ga(i, t) {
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
    const n = "_onData" + Wi(e), s = i[e];
    Object.defineProperty(i, e, {
      configurable: !0,
      enumerable: !1,
      value(...o) {
        const a = e === "splice" && o.length ? Ya(this, s, o) : s.apply(this, o);
        return i._chartjs.listeners.forEach((r) => {
          typeof r[n] == "function" && r[n](...o);
        }), a;
      }
    });
  });
}
function un(i, t) {
  const e = i._chartjs;
  if (!e)
    return;
  const n = e.listeners, s = n.indexOf(t);
  s !== -1 && n.splice(s, 1), !(n.length > 0) && (Xs.forEach((o) => {
    delete i[o];
  }), delete i._chartjs);
}
function qs(i) {
  const t = new Set(i);
  return t.size === i.length ? i : Array.from(t);
}
function $i(i, t = [
  ""
], e, n, s = () => i[0]) {
  const o = e || i;
  typeof n > "u" && (n = Zs("_fallback", i));
  const a = {
    [Symbol.toStringTag]: "Object",
    _cacheable: !0,
    _scopes: i,
    _rootScopes: o,
    _fallback: n,
    _getTarget: s,
    override: (r) => $i([
      r,
      ...i
    ], t, o, n)
  };
  return new Proxy(a, {
    deleteProperty(r, l) {
      return delete r[l], delete r._keys, delete i[0][l], !0;
    },
    get(r, l) {
      return Ks(r, l) ? r[l] : Js(r, l, er(l, t, i, r));
    },
    getOwnPropertyDescriptor(r, l) {
      return Reflect.getOwnPropertyDescriptor(r._scopes[0], l);
    },
    getPrototypeOf() {
      return Reflect.getPrototypeOf(i[0]);
    },
    has(r, l) {
      return gn(r).includes(l);
    },
    ownKeys(r) {
      return gn(r);
    },
    set(r, l, c) {
      const h = r._storage || (r._storage = s());
      return r[l] = h[l] = c, delete r._keys, !0;
    }
  });
}
function ie(i, t, e, n) {
  const s = {
    _cacheable: !1,
    _proxy: i,
    _context: t,
    _subProxy: e,
    _stack: /* @__PURE__ */ new Set(),
    _descriptors: fe(i, n),
    setContext: (o) => ie(i, o, e && e.setContext(o), n),
    override: (o) => ie(i.override(o), t, e && e.override(o), n)
  };
  return new Proxy(s, {
    deleteProperty(o, a) {
      return delete o[a], delete i[a], !0;
    },
    get(o, a, r) {
      return Ks(o, a) ? o[a] : Js(o, a, qa(o, a, r));
    },
    getOwnPropertyDescriptor(o, a) {
      return o._descriptors.allKeys ? Reflect.has(i, a) ? {
        enumerable: !0,
        configurable: !0
      } : void 0 : Reflect.getOwnPropertyDescriptor(i, a);
    },
    getPrototypeOf() {
      return Reflect.getPrototypeOf(i);
    },
    has(o, a) {
      return Reflect.has(i, a);
    },
    ownKeys() {
      return Reflect.ownKeys(i);
    },
    set(o, a, r) {
      return i[a] = r, delete o[a], !0;
    }
  });
}
function fe(i, t = {
  scriptable: !0,
  indexable: !0
}) {
  const { _scriptable: e = t.scriptable, _indexable: n = t.indexable, _allKeys: s = t.allKeys } = i;
  return {
    allKeys: s,
    scriptable: e,
    indexable: n,
    isScriptable: St(e) ? e : () => e,
    isIndexable: St(n) ? n : () => n
  };
}
const Xa = (i, t) => i ? i + Wi(t) : t, Ui = (i, t) => O(t) && i !== "adapters" && (Object.getPrototypeOf(t) === null || t.constructor === Object);
function Ks(i, t) {
  return Object.prototype.hasOwnProperty.call(i, t) || t === "constructor";
}
function Js(i, t, e) {
  return i[t] = e, e;
}
function qa(i, t, e) {
  const { _proxy: n, _context: s, _subProxy: o, _descriptors: a } = i;
  let r = n[t];
  return St(r) && a.isScriptable(t) && (r = Ka(t, r, i, e)), E(r) && r.length && (r = Ja(t, r, i, a.isIndexable)), Ui(t, r) && (r = ie(r, s, o && o[t], a)), r;
}
function Ka(i, t, e, n) {
  const { _proxy: s, _context: o, _subProxy: a, _stack: r } = e;
  if (r.has(i))
    throw new Error("Recursion detected: " + Array.from(r).join("->") + "->" + i);
  r.add(i);
  let l = t(o, a || n);
  return r.delete(i), Ui(i, l) && (l = Yi(s._scopes, s, i, l)), l;
}
function Ja(i, t, e, n) {
  const { _proxy: s, _context: o, _descriptors: a } = e;
  if (typeof o.index < "u" && n(i))
    return t[o.index % t.length];
  if (O(t[0])) {
    const r = t, l = s._scopes.filter((c) => c !== r);
    t = [];
    for (const c of r) {
      const h = Yi(l, s, i, c);
      t.push(ie(h, o, void 0, a));
    }
  }
  return t;
}
function Qs(i, t, e) {
  return St(i) ? i(t, e) : i;
}
const Qa = (i, t) => i === !0 ? t : typeof i == "string" ? Bt(t, i) : void 0;
function Za(i, t, e, n, s) {
  for (const o of t) {
    const a = Qa(e, o);
    if (!E(a)) {
      if (a) {
        i.add(a);
        const r = Qs(a._fallback, e, s);
        if (typeof r < "u" && r !== e && r !== n)
          return r;
      } else if (a === !1 && typeof n < "u" && e !== n)
        return null;
    }
  }
  return !1;
}
function Yi(i, t, e, n) {
  const s = t._rootScopes, o = Qs(t._fallback, e, n), a = [
    ...i,
    ...s
  ], r = /* @__PURE__ */ new Set();
  r.add(n);
  let l = fn(r, a, e, o || e, n);
  return l === null || typeof o < "u" && o !== e && (l = fn(r, a, o, l, n), l === null) ? !1 : $i(Array.from(r), [
    ""
  ], s, o, () => tr(t, e, n));
}
function fn(i, t, e, n, s) {
  for (; e; )
    e = Za(i, t, e, n, s);
  return e;
}
function tr(i, t, e) {
  const n = i._getTarget();
  t in n || (n[t] = {});
  const s = n[t];
  return E(s) && O(e) ? e : s || {};
}
function er(i, t, e, n) {
  let s;
  for (const o of t)
    if (s = Zs(Xa(o, i), e), typeof s < "u")
      return Ui(i, s) ? Yi(e, n, i, s) : s;
}
function Zs(i, t) {
  for (const e of t) {
    if (!e)
      continue;
    const n = e[i];
    if (typeof n < "u")
      return n;
  }
}
function gn(i) {
  let t = i._keys;
  return t || (t = i._keys = ir(i._scopes)), t;
}
function ir(i) {
  const t = /* @__PURE__ */ new Set();
  for (const e of i)
    for (const n of Object.keys(e).filter((s) => !s.startsWith("_")))
      t.add(n);
  return Array.from(t);
}
function to(i, t, e, n) {
  const { iScale: s } = i, { key: o = "r" } = this._parsing, a = new Array(n);
  let r, l, c, h;
  for (r = 0, l = n; r < l; ++r)
    c = r + e, h = t[c], a[r] = {
      r: s.parse(Bt(h, o), c)
    };
  return a;
}
const nr = Number.EPSILON || 1e-14, ne = (i, t) => t < i.length && !i[t].skip && i[t], eo = (i) => i === "x" ? "y" : "x";
function sr(i, t, e, n) {
  const s = i.skip ? t : i, o = t, a = e.skip ? t : e, r = Ci(o, s), l = Ci(a, o);
  let c = r / (r + l), h = l / (r + l);
  c = isNaN(c) ? 0 : c, h = isNaN(h) ? 0 : h;
  const d = n * c, u = n * h;
  return {
    previous: {
      x: o.x - d * (a.x - s.x),
      y: o.y - d * (a.y - s.y)
    },
    next: {
      x: o.x + u * (a.x - s.x),
      y: o.y + u * (a.y - s.y)
    }
  };
}
function or(i, t, e) {
  const n = i.length;
  let s, o, a, r, l, c = ne(i, 0);
  for (let h = 0; h < n - 1; ++h)
    if (l = c, c = ne(i, h + 1), !(!l || !c)) {
      if ($e(t[h], 0, nr)) {
        e[h] = e[h + 1] = 0;
        continue;
      }
      s = e[h] / t[h], o = e[h + 1] / t[h], r = Math.pow(s, 2) + Math.pow(o, 2), !(r <= 9) && (a = 3 / Math.sqrt(r), e[h] = s * a * t[h], e[h + 1] = o * a * t[h]);
    }
}
function ar(i, t, e = "x") {
  const n = eo(e), s = i.length;
  let o, a, r, l = ne(i, 0);
  for (let c = 0; c < s; ++c) {
    if (a = r, r = l, l = ne(i, c + 1), !r)
      continue;
    const h = r[e], d = r[n];
    a && (o = (h - a[e]) / 3, r[`cp1${e}`] = h - o, r[`cp1${n}`] = d - o * t[c]), l && (o = (l[e] - h) / 3, r[`cp2${e}`] = h + o, r[`cp2${n}`] = d + o * t[c]);
  }
}
function rr(i, t = "x") {
  const e = eo(t), n = i.length, s = Array(n).fill(0), o = Array(n);
  let a, r, l, c = ne(i, 0);
  for (a = 0; a < n; ++a)
    if (r = l, l = c, c = ne(i, a + 1), !!l) {
      if (c) {
        const h = c[t] - l[t];
        s[a] = h !== 0 ? (c[e] - l[e]) / h : 0;
      }
      o[a] = r ? c ? kt(s[a - 1]) !== kt(s[a]) ? 0 : (s[a - 1] + s[a]) / 2 : s[a - 1] : s[a];
    }
  or(i, s, o), ar(i, o, t);
}
function Ae(i, t, e) {
  return Math.max(Math.min(i, e), t);
}
function lr(i, t) {
  let e, n, s, o, a, r = _t(i[0], t);
  for (e = 0, n = i.length; e < n; ++e)
    a = o, o = r, r = e < n - 1 && _t(i[e + 1], t), o && (s = i[e], a && (s.cp1x = Ae(s.cp1x, t.left, t.right), s.cp1y = Ae(s.cp1y, t.top, t.bottom)), r && (s.cp2x = Ae(s.cp2x, t.left, t.right), s.cp2y = Ae(s.cp2y, t.top, t.bottom)));
}
function cr(i, t, e, n, s) {
  let o, a, r, l;
  if (t.spanGaps && (i = i.filter((c) => !c.skip)), t.cubicInterpolationMode === "monotone")
    rr(i, s);
  else {
    let c = n ? i[i.length - 1] : i[0];
    for (o = 0, a = i.length; o < a; ++o)
      r = i[o], l = sr(c, r, i[Math.min(o + 1, a - (n ? 0 : 1)) % a], t.tension), r.cp1x = l.previous.x, r.cp1y = l.previous.y, r.cp2x = l.next.x, r.cp2y = l.next.y, c = r;
  }
  t.capBezierPoints && lr(i, e);
}
function Gi() {
  return typeof window < "u" && typeof document < "u";
}
function ti(i) {
  let t = i.parentNode;
  return t && t.toString() === "[object ShadowRoot]" && (t = t.host), t;
}
function Ye(i, t, e) {
  let n;
  return typeof i == "string" ? (n = parseInt(i, 10), i.indexOf("%") !== -1 && (n = n / 100 * t.parentNode[e])) : n = i, n;
}
const io = {}, we = (i) => {
  const t = i.ownerDocument.defaultView;
  return t ? t.getComputedStyle(i, null) : io;
};
function hr(i, t) {
  const e = we(i);
  return e === io ? "" : e.getPropertyValue(t);
}
const dr = [
  "top",
  "right",
  "bottom",
  "left"
];
function Rt(i, t, e) {
  const n = {};
  e = e ? "-" + e : "";
  for (let s = 0; s < 4; s++) {
    const o = dr[s];
    n[o] = parseFloat(i[t + "-" + o + e]) || 0;
  }
  return n.width = n.left + n.right, n.height = n.top + n.bottom, n;
}
const ur = (i, t, e) => (i > 0 || t > 0) && (!e || !e.shadowRoot);
function fr(i, t) {
  const e = i.touches, n = e && e.length ? e[0] : i, { offsetX: s, offsetY: o } = n;
  let a = !1, r, l;
  if (ur(s, o, i.target))
    r = s, l = o;
  else {
    const c = t.getBoundingClientRect();
    r = n.clientX - c.left, l = n.clientY - c.top, a = !0;
  }
  return {
    x: r,
    y: l,
    box: a
  };
}
function Ut(i, t) {
  if ("native" in i)
    return i;
  const { canvas: e, currentDevicePixelRatio: n } = t, s = we(e), o = s.boxSizing === "border-box", a = Rt(s, "padding"), r = Rt(s, "border", "width"), { x: l, y: c, box: h } = fr(i, e), d = a.left + (h && r.left), u = a.top + (h && r.top);
  let { width: f, height: g } = t;
  return o && (f -= a.width + r.width, g -= a.height + r.height), {
    x: Math.round((l - d) / f * e.width / n),
    y: Math.round((c - u) / g * e.height / n)
  };
}
function gr(i, t, e) {
  let n, s;
  if (t === void 0 || e === void 0) {
    const o = i && ti(i);
    if (!o)
      t = i.clientWidth, e = i.clientHeight;
    else {
      const a = o.getBoundingClientRect(), r = we(o), l = Rt(r, "border", "width"), c = Rt(r, "padding");
      t = a.width - c.width - l.width, e = a.height - c.height - l.height, n = Ye(r.maxWidth, o, "clientWidth"), s = Ye(r.maxHeight, o, "clientHeight");
    }
  }
  return {
    width: t,
    height: e,
    maxWidth: n || je,
    maxHeight: s || je
  };
}
const vt = (i) => Math.round(i * 10) / 10;
function pr(i, t) {
  const e = ti(i), n = i.style;
  if (!e || !n)
    return;
  const s = n.height;
  n.height = `${t}px`;
  const o = we(e);
  let a = parseFloat(o.height);
  return o.boxSizing === "border-box" && (a -= Rt(o, "padding").height + Rt(o, "border", "width").height), n.height = s, isNaN(a) ? void 0 : a;
}
function mr(i, t, e, n) {
  const s = we(i), o = Rt(s, "margin"), a = Ye(s.maxWidth, i, "clientWidth") || je, r = Ye(s.maxHeight, i, "clientHeight") || je, l = gr(i, t, e);
  let { width: c, height: h } = l;
  if (s.boxSizing === "content-box") {
    const u = Rt(s, "border", "width"), f = Rt(s, "padding");
    c -= f.width + u.width, h -= f.height + u.height;
  }
  if (c = Math.max(0, c - o.width), h = Math.max(0, n ? c / n : h - o.height), c = vt(Math.min(c, a, l.maxWidth)), h = vt(Math.min(h, r, l.maxHeight)), c && !h && (h = vt(c / 2)), (t !== void 0 || e !== void 0) && n && l.height && h > l.height) {
    const u = pr(i, h);
    u === void 0 ? (h = l.height, c = vt(Math.floor(h * n))) : u < h - 0.5 && (h = vt(u), c = vt(Math.floor(h * n)));
  }
  return {
    width: c,
    height: h
  };
}
function pn(i, t, e) {
  const n = t || 1, s = vt(i.height * n), o = vt(i.width * n);
  i.height = vt(i.height), i.width = vt(i.width);
  const a = i.canvas;
  a.style && (e || !a.style.height && !a.style.width) && (a.style.height = `${i.height}px`, a.style.width = `${i.width}px`);
  const r = Math.floor(s), l = Math.floor(o);
  return i.currentDevicePixelRatio !== n || a.height !== r || a.width !== l ? (i.currentDevicePixelRatio = n, a.height = r, a.width = l, i.ctx.setTransform(n, 0, 0, n, 0, 0), !0) : !1;
}
const br = (function() {
  let i = !1;
  try {
    const t = {
      get passive() {
        return i = !0, !1;
      }
    };
    Gi() && (window.addEventListener("test", null, t), window.removeEventListener("test", null, t));
  } catch {
  }
  return i;
})();
function mn(i, t) {
  const e = hr(i, t), n = e && e.match(/^(\d+)(\.\d+)?px$/);
  return n ? +n[1] : void 0;
}
const Pe = (i) => i === 0 || i === 1, bn = (i, t, e) => -(Math.pow(2, 10 * (i -= 1)) * Math.sin((i - t) * I / e)), _n = (i, t, e) => Math.pow(2, -10 * i) * Math.sin((i - t) * I / e) + 1, ge = {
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
  easeInSine: (i) => -Math.cos(i * $) + 1,
  easeOutSine: (i) => Math.sin(i * $),
  easeInOutSine: (i) => -0.5 * (Math.cos(R * i) - 1),
  easeInExpo: (i) => i === 0 ? 0 : Math.pow(2, 10 * (i - 1)),
  easeOutExpo: (i) => i === 1 ? 1 : -Math.pow(2, -10 * i) + 1,
  easeInOutExpo: (i) => Pe(i) ? i : i < 0.5 ? 0.5 * Math.pow(2, 10 * (i * 2 - 1)) : 0.5 * (-Math.pow(2, -10 * (i * 2 - 1)) + 2),
  easeInCirc: (i) => i >= 1 ? i : -(Math.sqrt(1 - i * i) - 1),
  easeOutCirc: (i) => Math.sqrt(1 - (i -= 1) * i),
  easeInOutCirc: (i) => (i /= 0.5) < 1 ? -0.5 * (Math.sqrt(1 - i * i) - 1) : 0.5 * (Math.sqrt(1 - (i -= 2) * i) + 1),
  easeInElastic: (i) => Pe(i) ? i : bn(i, 0.075, 0.3),
  easeOutElastic: (i) => Pe(i) ? i : _n(i, 0.075, 0.3),
  easeInOutElastic(i) {
    return Pe(i) ? i : i < 0.5 ? 0.5 * bn(i * 2, 0.1125, 0.45) : 0.5 + 0.5 * _n(i * 2 - 1, 0.1125, 0.45);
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
  easeInBounce: (i) => 1 - ge.easeOutBounce(1 - i),
  easeOutBounce(i) {
    return i < 1 / 2.75 ? 7.5625 * i * i : i < 2 / 2.75 ? 7.5625 * (i -= 1.5 / 2.75) * i + 0.75 : i < 2.5 / 2.75 ? 7.5625 * (i -= 2.25 / 2.75) * i + 0.9375 : 7.5625 * (i -= 2.625 / 2.75) * i + 0.984375;
  },
  easeInOutBounce: (i) => i < 0.5 ? ge.easeInBounce(i * 2) * 0.5 : ge.easeOutBounce(i * 2 - 1) * 0.5 + 0.5
}, no = (function() {
  return typeof window > "u" ? function(i) {
    return i();
  } : window.requestAnimationFrame;
})();
function so(i, t) {
  let e = [], n = !1;
  return function(...s) {
    e = s, n || (n = !0, no.call(window, () => {
      n = !1, i.apply(t, e);
    }));
  };
}
function _r(i, t) {
  let e;
  const n = function(...s) {
    return t ? (clearTimeout(e), e = setTimeout(i, t, ...s)) : i.apply(this, s), t;
  };
  return n.cancel = () => clearTimeout(e), n;
}
const Xi = (i) => i === "start" ? "left" : i === "end" ? "right" : "center", ut = (i, t, e) => i === "start" ? t : i === "end" ? e : (t + e) / 2, oo = (i, t, e, n) => i === (n ? "left" : "right") ? e : i === "center" ? (t + e) / 2 : t;
function ao(i, t, e) {
  const n = t.length;
  let s = 0, o = n;
  if (i._sorted) {
    const { iScale: a, vScale: r, _parsed: l } = i, c = i.dataset && i.dataset.options ? i.dataset.options.spanGaps : null, h = a.axis, { min: d, max: u, minDefined: f, maxDefined: g } = a.getUserBounds();
    if (f) {
      if (s = Math.min(
        Mt(l, h, d).lo,
        e ? n : Mt(t, h, a.getPixelForValue(d)).lo
      ), c) {
        const p = l.slice(0, s + 1).reverse().findIndex((m) => !L(m[r.axis]));
        s -= Math.max(0, p);
      }
      s = X(s, 0, n - 1);
    }
    if (g) {
      let p = Math.max(
        Mt(l, a.axis, u, !0).hi + 1,
        e ? 0 : Mt(t, h, a.getPixelForValue(u), !0).hi + 1
      );
      if (c) {
        const m = l.slice(p - 1).findIndex((_) => !L(_[r.axis]));
        p += Math.max(0, m);
      }
      o = X(p, s, n) - s;
    } else
      o = n - s;
  }
  return {
    start: s,
    count: o
  };
}
function ro(i) {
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
function xr(i, t, e, n) {
  return {
    x: i.x + e * (t.x - i.x),
    y: n === "middle" ? e < 0.5 ? i.y : t.y : n === "after" ? e < 1 ? i.y : t.y : e > 0 ? t.y : i.y
  };
}
function yr(i, t, e, n) {
  const s = {
    x: i.cp2x,
    y: i.cp2y
  }, o = {
    x: t.cp1x,
    y: t.cp1y
  }, a = Yt(i, s, e), r = Yt(s, o, e), l = Yt(o, t, e), c = Yt(a, r, e), h = Yt(r, l, e);
  return Yt(c, h, e);
}
const xn = /* @__PURE__ */ new Map();
function vr(i, t) {
  t = t || {};
  const e = i + JSON.stringify(t);
  let n = xn.get(e);
  return n || (n = new Intl.NumberFormat(i, t), xn.set(e, n)), n;
}
function se(i, t, e) {
  return vr(t, e).format(i);
}
const Mr = [
  "x",
  "y",
  "borderWidth",
  "radius",
  "tension"
], wr = [
  "color",
  "borderColor",
  "backgroundColor"
];
function kr(i) {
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
      properties: wr
    },
    numbers: {
      type: "number",
      properties: Mr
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
function Sr(i) {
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
function yn(i, t) {
  return Object.assign(i, t), i.minimumFractionDigits > i.maximumFractionDigits && (t.minimumFractionDigits === void 0 ? i.minimumFractionDigits = i.maximumFractionDigits : t.maximumFractionDigits === void 0 && (i.maximumFractionDigits = i.minimumFractionDigits)), i;
}
const lo = {
  values(i) {
    return E(i) ? i : "" + i;
  },
  numeric(i, t, e) {
    const n = this.chart.options.locale;
    if (i === 0)
      return se(0, n, yn({
        minimumFractionDigits: 0,
        maximumFractionDigits: 0
      }, this.options.ticks.format));
    let s, o = i;
    if (e.length > 1) {
      const c = Math.max(Math.abs(e[0].value), Math.abs(e[e.length - 1].value));
      (c < 1e-4 || c > 1e15) && (s = "scientific"), o = Cr(i, e);
    }
    const a = Tt(Math.abs(o)), r = isNaN(a) ? 1 : Math.max(Math.min(-1 * Math.floor(a), 20), 0);
    return se(i, n, yn({
      notation: s,
      minimumFractionDigits: r,
      maximumFractionDigits: r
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
    ].includes(n) || t > 0.8 * e.length ? lo.numeric.call(this, i, t, e) : "";
  }
};
function Cr(i, t) {
  let e = t.length > 3 ? t[2].value - t[1].value : t[1].value - t[0].value;
  return Math.abs(e) >= 1 && i !== Math.floor(i) && (e = i - Math.floor(i)), e;
}
var ei = {
  formatters: lo
};
function Dr(i) {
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
      callback: ei.formatters.values,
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
const qt = /* @__PURE__ */ Object.create(null), Ai = /* @__PURE__ */ Object.create(null), Ar = [
  "__proto__",
  "prototype",
  "constructor"
];
function Pr(i, t, e) {
  if (Ar.includes(t) || i && !Hi(i, t) && t in Object(i))
    throw new Error(`Invalid defaults scope: ${e}`);
}
function co(i, t, e) {
  for (const n of t)
    Pr(i, n, e), i = i && i[n];
}
const ze = (i) => i ? i.split(".") : [];
function pe(i, t) {
  const e = ze(t);
  co(i, e, t);
  for (const n of e)
    i = i[n] || (i[n] = /* @__PURE__ */ Object.create(null));
  return i;
}
function vn(i, t, e, n) {
  (Hi(t, i) || !(i in t)) && Hs(i, t, e, n);
}
function ci(i, t, e) {
  return typeof t == "string" ? me(pe(i, t), e, {
    merger: vn
  }) : me(pe(i, ""), t, {
    merger: vn
  });
}
class Or {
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
    }, this.hover = {}, this.hoverBackgroundColor = (n, s) => ri(s.backgroundColor), this.hoverBorderColor = (n, s) => ri(s.borderColor), this.hoverColor = (n, s) => ri(s.color), this.indexAxis = "x", this.interaction = {
      mode: "nearest",
      intersect: !0,
      includeInvisible: !1
    }, this.maintainAspectRatio = !0, this.onHover = null, this.onClick = null, this.parsing = !0, this.plugins = {}, this.responsive = !0, this.scale = void 0, this.scales = {}, this.showLine = !0, this.drawActiveElementsOnTop = !0, this.describe(t), this.apply(e);
  }
  set(t, e) {
    return ci(this, t, e);
  }
  get(t) {
    return pe(this, t);
  }
  describe(t, e) {
    return ci(Ai, t, e);
  }
  override(t, e) {
    return ci(qt, t, e);
  }
  route(t, e, n, s) {
    const o = "_" + e;
    [
      ze(t).concat(e),
      ze(t).concat(o),
      ze(n).concat(s)
    ].forEach((h) => co(this, h, h.join(".")));
    const r = pe(this, t), l = pe(this, n), c = function() {
      const h = this[o], d = l[s];
      return O(h) ? Object.assign({}, d, h) : P(h, d);
    };
    c.route = Object.freeze({
      scope: t,
      name: e,
      targetScope: n,
      targetName: s
    }), Object.defineProperties(r, {
      [o]: {
        value: r[e],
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
const N = /* @__PURE__ */ new Or({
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
  kr,
  Sr,
  Dr
]), Tr = /^(normal|(\d+(?:\.\d+)?)(px|em|%)?)$/, Lr = /^(normal|italic|initial|inherit|unset|(oblique( -?[0-9]?[0-9]deg)?))$/;
function Er(i, t) {
  const e = ("" + i).match(Tr);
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
const Rr = (i) => +i || 0;
function qi(i, t) {
  const e = {}, n = O(t), s = n ? Object.keys(t) : t, o = O(i) ? n ? (a) => P(i[a], i[t[a]]) : (a) => i[a] : () => i;
  for (const a of s)
    e[a] = Rr(o(a));
  return e;
}
function ho(i) {
  return qi(i, {
    top: "y",
    right: "x",
    bottom: "y",
    left: "x"
  });
}
function Gt(i) {
  return qi(i, [
    "topLeft",
    "topRight",
    "bottomLeft",
    "bottomRight"
  ]);
}
function K(i) {
  const t = ho(i);
  return t.width = t.left + t.right, t.height = t.top + t.bottom, t;
}
function Y(i, t) {
  i = i || {}, t = t || N.font;
  let e = P(i.size, t.size);
  typeof e == "string" && (e = parseInt(e, 10));
  let n = P(i.style, t.style);
  n && !("" + n).match(Lr) && (console.warn('Invalid font style specified: "' + n + '"'), n = void 0);
  const s = {
    family: P(i.family, t.family),
    lineHeight: Er(P(i.lineHeight, t.lineHeight), e),
    size: e,
    style: n,
    weight: P(i.weight, t.weight),
    string: ""
  };
  return s.string = Fa(s), s;
}
function de(i, t, e, n) {
  let s, o, a;
  for (s = 0, o = i.length; s < o; ++s)
    if (a = i[s], a !== void 0 && a !== void 0)
      return a;
}
function Ir(i, t, e) {
  const { min: n, max: s } = i, o = Ns(t, (s - n) / 2), a = (r, l) => e && r === 0 ? 0 : r + l;
  return {
    min: a(n, -Math.abs(o)),
    max: a(s, o)
  };
}
function Vt(i, t) {
  return Object.assign(Object.create(i), t);
}
const Fr = function(i, t) {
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
}, zr = function() {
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
function te(i, t, e) {
  return i ? Fr(t, e) : zr();
}
function uo(i, t) {
  (t === "ltr" || t === "rtl") && (i.prevTextDirection = i.direction, i.direction = t);
}
function fo(i, t) {
  const e = i.prevTextDirection;
  e !== void 0 && (delete i.prevTextDirection, i.direction = e);
}
const Br = {
  between: xe,
  compare: Ra,
  normalize: Z
}, Vr = {
  between: Et,
  compare: (i, t) => i - t,
  normalize: (i) => i
};
function go(i) {
  return i === "angle" ? Br : Vr;
}
function Nr({ between: i, compare: t }, e, n, s, o) {
  return e || i(n, s, o) && t(n, s) !== 0;
}
function Wr({ between: i, compare: t }, e, n, s, o) {
  return !e || t(n, o) === 0 || i(n, s, o);
}
function Mn({ start: i, end: t, count: e, loop: n, style: s }) {
  return {
    start: i % e,
    end: t % e,
    loop: n && (t - i + 1) % e === 0,
    style: s
  };
}
function Hr(i, t, e) {
  const { property: n, start: s, end: o } = e, { between: a, normalize: r } = go(n), l = t.length;
  let { start: c, end: h, loop: d } = i, u, f;
  if (d) {
    for (c += l, h += l, u = 0, f = l; u < f && a(r(t[c % l][n]), s, o); ++u)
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
function po(i, t, e) {
  if (!e)
    return [
      i
    ];
  const { property: n, start: s, end: o } = e, a = t.length, r = go(n), { compare: l, between: c, normalize: h } = r, { start: d, end: u, loop: f, style: g } = Hr(i, t, e), p = [];
  let m = !1, _ = null, b, v, x;
  for (let y = d, w = d; y <= u; ++y)
    v = t[y % a], !v.skip && (b = h(v[n]), b !== x && (m = c(b, s, o), _ === null && Nr(r, m, s, x, b) && (_ = l(b, s) === 0 ? y : w), _ !== null && Wr(r, m, o, x, b) && (p.push(Mn({
      start: _,
      end: y,
      loop: f,
      count: a,
      style: g
    })), _ = null), w = y, x = b));
  return _ !== null && p.push(Mn({
    start: _,
    end: u,
    loop: f,
    count: a,
    style: g
  })), p;
}
function mo(i, t) {
  const e = [], n = i.segments;
  for (let s = 0; s < n.length; s++) {
    const o = po(n[s], i.points, t);
    o.length && e.push(...o);
  }
  return e;
}
function jr(i, t, e, n) {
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
function $r(i, t, e, n) {
  const s = i.length, o = [];
  let a = t, r = i[t], l;
  for (l = t + 1; l <= e; ++l) {
    const c = i[l % s];
    c.skip || c.stop ? r.skip || (n = !1, o.push({
      start: t % s,
      end: (l - 1) % s,
      loop: n
    }), t = a = c.stop ? l : null) : (a = l, r.skip && (t = l)), r = c;
  }
  return a !== null && o.push({
    start: t % s,
    end: a % s,
    loop: n
  }), o;
}
function Ur(i, t) {
  const e = i.points, n = i.options.spanGaps, s = e.length;
  if (!s)
    return [];
  const o = !!i._loop, { start: a, end: r } = jr(e, s, o, n);
  if (n === !0)
    return wn(i, [
      {
        start: a,
        end: r,
        loop: o
      }
    ], e, t);
  const l = r < a ? r + s : r, c = !!i._fullLoop && a === 0 && r === s - 1;
  return wn(i, $r(e, a, l, c), e, t);
}
function wn(i, t, e, n) {
  return !n || !n.setContext || !e ? t : Yr(i, t, e, n);
}
function Yr(i, t, e, n) {
  const s = i._chart.getContext(), o = kn(i.options), { _datasetIndex: a, options: { spanGaps: r } } = i, l = e.length, c = [];
  let h = o, d = t[0].start, u = d;
  function f(g, p, m, _) {
    const b = r ? -1 : 1;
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
    d = r ? d : g.start;
    let p = e[d % l], m;
    for (u = d + 1; u <= g.end; u++) {
      const _ = e[u % l];
      m = kn(n.setContext(Vt(s, {
        type: "segment",
        p0: p,
        p1: _,
        p0DataIndex: (u - 1) % l,
        p1DataIndex: u % l,
        datasetIndex: a
      }))), Gr(m, h) && f(d, u - 1, g.loop, h), p = _, h = m;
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
function Gr(i, t) {
  if (!t)
    return !1;
  const e = [], n = function(s, o) {
    return Ni(o) ? (e.includes(o) || e.push(o), e.indexOf(o)) : o;
  };
  return JSON.stringify(i, n) !== JSON.stringify(t, n);
}
function Oe(i, t, e) {
  return i.options.clip ? i[e] : t[e];
}
function Xr(i, t) {
  const { xScale: e, yScale: n } = i;
  return e && n ? {
    left: Oe(e, t, "left"),
    right: Oe(e, t, "right"),
    top: Oe(n, t, "top"),
    bottom: Oe(n, t, "bottom")
  } : t;
}
function bo(i, t) {
  const e = t._clip;
  if (e.disabled)
    return !1;
  const n = Xr(t, i.chartArea);
  return {
    left: e.left === !1 ? 0 : n.left - (e.left === !0 ? 0 : e.left),
    right: e.right === !1 ? i.width : n.right + (e.right === !0 ? 0 : e.right),
    top: e.top === !1 ? 0 : n.top - (e.top === !0 ? 0 : e.top),
    bottom: e.bottom === !1 ? i.height : n.bottom + (e.bottom === !0 ? 0 : e.bottom)
  };
}
class qr {
  constructor() {
    this._request = null, this._charts = /* @__PURE__ */ new Map(), this._running = !1, this._lastDate = void 0;
  }
  _notify(t, e, n, s) {
    const o = e.listeners[s], a = e.duration;
    o.forEach((r) => r({
      chart: t,
      initial: e.initial,
      numSteps: a,
      currentStep: Math.min(n - e.start, a)
    }));
  }
  _refresh() {
    this._request || (this._running = !0, this._request = no.call(window, () => {
      this._update(), this._request = null, this._running && this._refresh();
    }));
  }
  _update(t = Date.now()) {
    let e = 0;
    this._charts.forEach((n, s) => {
      if (!n.running || !n.items.length)
        return;
      const o = n.items;
      let a = o.length - 1, r = !1, l;
      for (; a >= 0; --a)
        l = o[a], l._active ? (l._total > n.duration && (n.duration = l._total), l.tick(t), r = !0) : (o[a] = o[o.length - 1], o.pop());
      r && (s.draw(), this._notify(s, n, t, "progress")), o.length || (n.running = !1, this._notify(s, n, t, "complete"), n.initial = !1), e += o.length;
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
var At = /* @__PURE__ */ new qr();
const Sn = "transparent", Kr = {
  boolean(i, t, e) {
    return e > 0.5 ? t : i;
  },
  color(i, t, e) {
    const n = rn(i || Sn), s = n.valid && rn(t || Sn);
    return s && s.valid ? s.mix(n, e).hexString() : t;
  },
  number(i, t, e) {
    return i + (t - i) * e;
  }
};
class Jr {
  constructor(t, e, n, s) {
    const o = e[n];
    s = de([
      t.to,
      s,
      o,
      t.from
    ]);
    const a = de([
      t.from,
      o,
      s
    ]);
    this._active = !0, this._fn = t.fn || Kr[t.type || typeof a], this._easing = ge[t.easing] || ge.linear, this._start = Math.floor(Date.now() + (t.delay || 0)), this._duration = this._total = Math.floor(t.duration), this._loop = !!t.loop, this._target = e, this._prop = n, this._from = a, this._to = s, this._promises = void 0;
  }
  active() {
    return this._active;
  }
  update(t, e, n) {
    if (this._active) {
      this._notify(!1);
      const s = this._target[this._prop], o = n - this._start, a = this._duration - o;
      this._start = n, this._duration = Math.floor(Math.max(a, t.duration)), this._total += o, this._loop = !!t.loop, this._to = de([
        t.to,
        e,
        s,
        t.from
      ]), this._from = de([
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
    const e = t - this._start, n = this._duration, s = this._prop, o = this._from, a = this._loop, r = this._to;
    let l;
    if (this._active = o !== r && (a || e < n), !this._active) {
      this._target[s] = r, this._notify(!0);
      return;
    }
    if (e < 0) {
      this._target[s] = o;
      return;
    }
    l = e / n % 2, l = a && l > 1 ? 2 - l : l, l = this._easing(Math.min(1, Math.max(0, l))), this._target[s] = this._fn(o, r, l);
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
class _o {
  constructor(t, e) {
    this._chart = t, this._properties = /* @__PURE__ */ new Map(), this.configure(e);
  }
  configure(t) {
    if (!O(t))
      return;
    const e = Object.keys(N.animation), n = this._properties;
    Object.getOwnPropertyNames(t).forEach((s) => {
      const o = t[s];
      if (!O(o))
        return;
      const a = {};
      for (const r of e)
        a[r] = o[r];
      (E(o.properties) && o.properties || [
        s
      ]).forEach((r) => {
        (r === s || !n.has(r)) && n.set(r, a);
      });
    });
  }
  _animateOptions(t, e) {
    const n = e.options, s = tl(t, n);
    if (!s)
      return [];
    const o = this._createAnimations(s, n);
    return n.$shared && Zr(t.options.$animations, n).then(() => {
      t.options = n;
    }, () => {
    }), o;
  }
  _createAnimations(t, e) {
    const n = this._properties, s = [], o = t.$animations || (t.$animations = {}), a = Object.keys(e), r = Date.now();
    let l;
    for (l = a.length - 1; l >= 0; --l) {
      const c = a[l];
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
          d.update(u, h, r);
          continue;
        } else
          d.cancel();
      if (!u || !u.duration) {
        t[c] = h;
        continue;
      }
      o[c] = d = new Jr(u, t, c, h), s.push(d);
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
      return At.add(this._chart, n), !0;
  }
}
function hi(i, t, e) {
  return i.isScriptable(t) && St(e) || i.isIndexable(t) && E(e);
}
function Qr(i) {
  const t = fe(i), e = i.animations;
  if (hi(t, "animations", e))
    return !0;
  if (!O(e))
    return !1;
  const n = fe(e, t), s = [
    ...Object.keys(N.animation),
    "properties"
  ];
  for (const o of Object.getOwnPropertyNames(e)) {
    const a = e[o];
    if (hi(n, o, a))
      return !0;
    if (!O(a))
      continue;
    const r = fe(a, n);
    for (const l of s)
      if (hi(r, l, a[l]))
        return !0;
  }
  return !1;
}
function Zr(i, t) {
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
function Cn(i, t) {
  const e = i && i.options || {}, n = e.reverse, s = e.min === void 0 ? t : 0, o = e.max === void 0 ? t : 0;
  return {
    start: n ? o : s,
    end: n ? s : o
  };
}
function el(i, t, e) {
  if (e === !1)
    return !1;
  const n = Cn(i, e), s = Cn(t, e);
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
function xo(i, t) {
  const e = [], n = i._getSortedDatasetMetas(t);
  let s, o;
  for (s = 0, o = n.length; s < o; ++s)
    e.push(n[s].index);
  return e;
}
function Dn(i, t, e, n = {}) {
  const s = i.keys, o = n.mode === "single";
  let a, r, l, c;
  if (t === null)
    return;
  let h = !1;
  for (a = 0, r = s.length; a < r; ++a) {
    if (l = +s[a], l === e) {
      if (h = !0, n.all)
        continue;
      break;
    }
    c = i.values[l], z(c) && (o || t === 0 || kt(t) === kt(c)) && (t += c);
  }
  return !h && !n.all ? 0 : t;
}
function nl(i, t) {
  const { iScale: e, vScale: n } = t, s = e.axis === "x" ? "x" : "y", o = n.axis === "x" ? "x" : "y", a = Object.keys(i), r = new Array(a.length);
  let l, c, h;
  for (l = 0, c = a.length; l < c; ++l)
    h = a[l], r[l] = {
      [s]: h,
      [o]: i[h]
    };
  return r;
}
function di(i, t) {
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
function al(i, t, e) {
  const n = i[t] || (i[t] = {});
  return n[e] || (n[e] = {});
}
function An(i, t, e, n) {
  for (const s of t.getMatchingVisibleMetas(n).reverse()) {
    const o = i[s.index];
    if (e && o > 0 || !e && o < 0)
      return s.index;
  }
  return null;
}
function Pn(i, t) {
  const { chart: e, _cachedMeta: n } = i, s = e._stacks || (e._stacks = {}), { iScale: o, vScale: a, index: r } = n, l = o.axis, c = a.axis, h = sl(o, a, n), d = t.length;
  let u;
  for (let f = 0; f < d; ++f) {
    const g = t[f], { [l]: p, [c]: m } = g, _ = g._stacks || (g._stacks = {});
    u = _[c] = al(s, h, p), u[r] = m, u._top = An(u, a, !0, n.type), u._bottom = An(u, a, !1, n.type);
    const b = u._visualValues || (u._visualValues = {});
    b[r] = m;
  }
}
function ui(i, t) {
  const e = i.scales;
  return Object.keys(e).filter((n) => e[n].axis === t).shift();
}
function rl(i, t) {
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
function oe(i, t) {
  const e = i.controller.index, n = i.vScale && i.vScale.axis;
  if (n) {
    t = t || i._parsed;
    for (let s = 0, o = t.length; s < o; ++s) {
      const a = t[s];
      a && cl(a._stacks, n, e);
    }
  }
}
function cl(i, t, e) {
  !i || i[t] === void 0 || i[t][e] === void 0 || (delete i[t][e], i[t]._visualValues !== void 0 && i[t]._visualValues[e] !== void 0 && delete i[t]._visualValues[e]);
}
function hl(i, t, e) {
  return i[e] === null || t && i[e] < t[e];
}
const fi = (i) => i === "reset" || i === "none", On = (i, t) => t ? i : Object.assign({}, i), dl = (i, t, e) => i && !t.hidden && t._stacked && {
  keys: xo(e, !0),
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
    this.configure(), this.linkScales(), t._stacked = di(t.vScale, t), this.addElements(), this.options.fill && !this.chart.isPluginEnabled("filler") && console.warn("Tried to use the 'fill' option without the 'Filler' plugin enabled. Please import and register the 'Filler' plugin and make sure it is not disabled in the options");
  }
  updateIndex(t) {
    this.index !== t && oe(this._cachedMeta), this.index = t;
  }
  linkScales() {
    const t = this.chart, e = this._cachedMeta, n = this.getDataset(), s = (d, u, f, g) => d === "x" ? u : d === "r" ? g : f, o = e.xAxisID = P(n.xAxisID, ui(t, "x")), a = e.yAxisID = P(n.yAxisID, ui(t, "y")), r = e.rAxisID = P(n.rAxisID, ui(t, "r")), l = e.indexAxis, c = e.iAxisID = s(l, o, a, r), h = e.vAxisID = s(l, a, o, r);
    e.xScale = this.getScaleForId(o), e.yScale = this.getScaleForId(a), e.rScale = this.getScaleForId(r), e.iScale = this.getScaleForId(c), e.vScale = this.getScaleForId(h);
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
    this._data && un(this._data, this), t._stacked && oe(t);
  }
  _dataCheck() {
    const t = this.getDataset(), e = t.data || (t.data = []), n = this._data;
    if (O(e)) {
      const s = this._cachedMeta;
      this._data = nl(e, s);
    } else if (n !== e) {
      if (n) {
        un(n, this);
        const s = this._cachedMeta;
        oe(s), s._parsed = [];
      }
      e && Object.isExtensible(e) && Ga(e, this), this._syncList = [], this._data = e;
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
    e._stacked = di(e.vScale, e), e.stack !== n.stack && (s = !0, oe(e), e.stack = n.stack), this._resyncElements(t), (s || o !== e._stacked) && (Pn(this, e._parsed), e._stacked = di(e.vScale, e));
  }
  configure() {
    const t = this.chart.config, e = t.datasetScopeKeys(this._type), n = t.getOptionScopes(this.getDataset(), e, !0);
    this.options = t.createResolver(n, this.getContext()), this._parsing = this.options.parsing, this._cachedDataOpts = {};
  }
  parse(t, e) {
    const { _cachedMeta: n, _data: s } = this, { iScale: o, _stacked: a } = n, r = o.axis;
    let l = t === 0 && e === s.length ? !0 : n._sorted, c = t > 0 && n._parsed[t - 1], h, d, u;
    if (this._parsing === !1)
      n._parsed = s, n._sorted = !0, u = s;
    else {
      E(s[t]) ? u = this.parseArrayData(n, s, t, e) : O(s[t]) ? u = this.parseObjectData(n, s, t, e) : u = this.parsePrimitiveData(n, s, t, e);
      const f = n._parsed;
      for (f.length < t + e && (f.length = t + e), h = 0; h < e; ++h)
        f[h + t] = d = u[h], l && (hl(d, c, r) && (l = !1), c = d);
      n._sorted = l;
    }
    a && Pn(this, u);
  }
  parsePrimitiveData(t, e, n, s) {
    const { iScale: o, vScale: a } = t, r = o.axis, l = a.axis, c = o.getLabels(), h = o === a, d = new Array(s);
    let u, f, g;
    for (u = 0, f = s; u < f; ++u)
      g = u + n, d[u] = {
        [r]: h || o.parse(c[g], g),
        [l]: a.parse(e[g], g)
      };
    return d;
  }
  parseArrayData(t, e, n, s) {
    const { xScale: o, yScale: a } = t, r = new Array(s);
    let l, c, h, d;
    for (l = 0, c = s; l < c; ++l)
      h = l + n, d = e[h], r[l] = {
        x: o.parse(d[0], h),
        y: a.parse(d[1], h)
      };
    return r;
  }
  parseObjectData(t, e, n, s) {
    const { xScale: o, yScale: a } = t, { xAxisKey: r = "x", yAxisKey: l = "y" } = this._parsing, c = new Array(s);
    let h, d, u, f;
    for (h = 0, d = s; h < d; ++h)
      u = h + n, f = e[u], c[h] = {
        x: o.parse(Bt(f, r), u),
        y: a.parse(Bt(f, l), u)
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
    const s = this.chart, o = this._cachedMeta, a = e[t.axis], r = {
      keys: xo(s, !0),
      values: e._stacks[t.axis]._visualValues
    };
    return Dn(r, a, o.index, {
      mode: n
    });
  }
  updateRangeFromParsed(t, e, n, s) {
    const o = n[e.axis];
    let a = o === null ? NaN : o;
    const r = s && n._stacks[e.axis];
    s && r && (s.values = r, a = Dn(s, o, this._cachedMeta.index)), t.min = Math.min(t.min, a), t.max = Math.max(t.max, a);
  }
  getMinMax(t, e) {
    const n = this._cachedMeta, s = n._parsed, o = n._sorted && t === n.iScale, a = s.length, r = this._getOtherScale(t), l = dl(e, n, this.chart), c = {
      min: Number.POSITIVE_INFINITY,
      max: Number.NEGATIVE_INFINITY
    }, { min: h, max: d } = ol(r);
    let u, f;
    function g() {
      f = s[u];
      const p = f[r.axis];
      return !z(f[t.axis]) || h > p || d < p;
    }
    for (u = 0; u < a && !(!g() && (this.updateRangeFromParsed(c, t, f, l), o)); ++u)
      ;
    if (o) {
      for (u = a - 1; u >= 0; --u)
        if (!g()) {
          this.updateRangeFromParsed(c, t, f, l);
          break;
        }
    }
    return c;
  }
  getAllParsedValues(t) {
    const e = this._cachedMeta._parsed, n = [];
    let s, o, a;
    for (s = 0, o = e.length; s < o; ++s)
      a = e[s][t.axis], z(a) && n.push(a);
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
    const t = this._ctx, e = this.chart, n = this._cachedMeta, s = n.data || [], o = e.chartArea, a = [], r = this._drawStart || 0, l = this._drawCount || s.length - r, c = this.options.drawActiveElementsOnTop;
    let h;
    for (n.dataset && n.dataset.draw(t, o, r, l), h = r; h < r + l; ++h) {
      const d = s[h];
      d.hidden || (d.active && c ? a.push(d) : d.draw(t, o));
    }
    for (h = 0; h < a.length; ++h)
      a[h].draw(t, o);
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
      const a = this._cachedMeta.data[t];
      o = a.$context || (a.$context = ll(this.getContext(), t, a)), o.parsed = this.getParsed(t), o.raw = s.data[t], o.index = o.dataIndex = t;
    } else
      o = this.$context || (this.$context = rl(this.chart.getContext(), this.index)), o.dataset = s, o.index = o.datasetIndex = this.index;
    return o.active = !!e, o.mode = n, o;
  }
  resolveDatasetElementOptions(t) {
    return this._resolveElementOptions(this.datasetElementType.id, t);
  }
  resolveDataElementOptions(t, e) {
    return this._resolveElementOptions(this.dataElementType.id, e, t);
  }
  _resolveElementOptions(t, e = "default", n) {
    const s = e === "active", o = this._cachedDataOpts, a = t + "-" + e, r = o[a], l = this.enableOptionSharing && _e(n);
    if (r)
      return On(r, l);
    const c = this.chart.config, h = c.datasetElementScopeKeys(this._type, t), d = s ? [
      `${t}Hover`,
      "hover",
      t,
      ""
    ] : [
      t,
      ""
    ], u = c.getOptionScopes(this.getDataset(), h), f = Object.keys(N.elements[t]), g = () => this.getContext(n, s, e), p = c.resolveNamedOptions(u, f, g, d);
    return p.$shared && (p.$shared = l, o[a] = Object.freeze(On(p, l))), p;
  }
  _resolveAnimations(t, e, n) {
    const s = this.chart, o = this._cachedDataOpts, a = `animation-${e}`, r = o[a];
    if (r)
      return r;
    let l, c = !0;
    if (s.options.animation !== !1) {
      const d = this.chart.config, u = d.datasetAnimationScopeKeys(this._type, e), f = d.getOptionScopes(this.getDataset(), u);
      l = d.createResolver(f), (r === !1 || Qr(l)) && (c = !1, o[a] = !1, l = d.createResolver(f, this.getContext(t, n, e)));
    }
    const h = new _o(s, l && l.animations);
    return c && (o[a] = Object.freeze(h)), h;
  }
  getSharedOptions(t) {
    if (t.$shared)
      return this._sharedOptions || (this._sharedOptions = Object.assign({}, t));
  }
  includeOptions(t, e) {
    return !e || fi(t) || this.chart._animationsDisabled;
  }
  _getSharedOptions(t, e) {
    const n = this.resolveDataElementOptions(t, e), s = this._sharedOptions, o = this.getSharedOptions(n), a = this.includeOptions(e, o) || o !== s;
    return this.updateSharedOptions(o, e, n), {
      sharedOptions: o,
      includeOptions: a
    };
  }
  updateElement(t, e, n, s) {
    fi(s) ? Object.assign(t, n) : this._resolveAnimations(e, s).update(t, n);
  }
  updateSharedOptions(t, e, n) {
    t && !fi(e) && this._resolveAnimations(void 0, e).update(t, n);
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
    const o = n.length, a = e.length, r = Math.min(a, o);
    r && this.parse(0, r), a > o ? this._insertElements(o, a - o, t) : a < o && this._removeElements(a, o - a), this._resetElements(s);
  }
  _resetElements(t) {
    if (!t.length)
      return;
    const e = this._cachedMeta.data, n = new Set(t);
    let s = -1;
    for (let o = 0; o <= e.length; o++) {
      const a = o < e.length && n.has(e[o]);
      a && s < 0 ? s = o : !a && s >= 0 && (this.updateElements(e, s, o - s, "reset"), s = -1);
    }
  }
  _insertElements(t, e, n = !0) {
    const s = this._cachedMeta, o = s.data, a = t + e;
    let r;
    const l = (c) => {
      for (c.length += e, r = c.length - 1; r >= a; r--)
        c[r] = c[r - e];
    };
    for (l(o), r = t; r < a; ++r)
      o[r] = new this.dataElementType();
    if (this._parsing && l(s._parsed), this._newElements) {
      this._newElements.push(...o.slice(t, a));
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
      n._stacked && oe(n, s);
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
    i._cache.$bar = qs(n.sort((s, o) => s - o));
  }
  return i._cache.$bar;
}
function fl(i, t, e, n) {
  const s = t.axis + "AxisID", o = i._getSortedDatasetMetas().filter((r) => r[s] === t.id && r.type === e && r.controller.options.grouped);
  if (t.options.stacked === !1)
    return o.filter((r) => r.visible);
  if (o.every((r) => r.visible))
    return o;
  const a = new Set(o.filter((r) => r.visible && n(r)).map((r) => r.stack));
  return o.filter((r) => r.visible || r.stack !== void 0 && a.has(r.stack));
}
function gl(i, t, e, n) {
  const s = i._parsed;
  if (!i._sorted)
    return s.find((c) => c[t] === e);
  const o = s[n], a = n === 0 || s[n - 1] && s[n - 1][t] !== e;
  if (o && o[t] === e && a)
    return o;
  const { lo: r, hi: l } = Mt(s, t, e);
  for (const c of [
    s[r],
    s[l]
  ])
    if (c && c[t] === e)
      return c;
}
function pl(i) {
  const t = i.iScale, e = ul(t, i.type);
  let n = t._length, s, o, a, r;
  const l = () => {
    a === 32767 || a === -32768 || (_e(r) && (n = Math.min(n, Math.abs(a - r) || n)), r = a);
  };
  for (s = 0, o = e.length; s < o; ++s)
    a = t.getPixelForValue(e[s]), l();
  for (r = void 0, s = 0, o = t.ticks.length; s < o; ++s)
    a = t.getPixelForTick(s), l();
  return n;
}
function ml(i, t, e, n) {
  const s = e.barThickness;
  let o, a;
  return L(s) ? (o = t.min * e.categoryPercentage, a = e.barPercentage) : (o = s * n, a = 1), {
    chunk: o / n,
    ratio: a,
    start: t.pixels[i] - o / 2
  };
}
function bl(i, t, e, n) {
  const s = t.pixels, o = s[i];
  let a = i > 0 ? s[i - 1] : null, r = i < s.length - 1 ? s[i + 1] : null;
  const l = e.categoryPercentage;
  a === null && (a = o - (r === null ? t.end - t.start : r - o)), r === null && (r = o + o - a);
  const c = o - (o - Math.min(a, r)) / 2 * l;
  return {
    chunk: Math.abs(r - a) / 2 * l / n,
    ratio: e.barPercentage,
    start: c
  };
}
function _l(i, t, e, n) {
  const s = e.parse(i[0], n), o = e.parse(i[1], n), a = Math.min(s, o), r = Math.max(s, o);
  let l = a, c = r;
  Math.abs(a) > Math.abs(r) && (l = r, c = a), t[e.axis] = c, t._custom = {
    barStart: l,
    barEnd: c,
    start: s,
    end: o,
    min: a,
    max: r
  };
}
function yo(i, t, e, n) {
  return E(i) ? _l(i, t, e, n) : t[e.axis] = e.parse(i, n), t;
}
function Tn(i, t, e, n) {
  const s = i.iScale, o = i.vScale, a = s.getLabels(), r = s === o, l = [];
  let c, h, d, u;
  for (c = e, h = e + n; c < h; ++c)
    u = t[c], d = {}, d[s.axis] = r || s.parse(a[c], c), l.push(yo(u, d, o, c));
  return l;
}
function gi(i) {
  return i && i.barStart !== void 0 && i.barEnd !== void 0;
}
function xl(i, t, e) {
  return i !== 0 ? kt(i) : (t.isHorizontal() ? 1 : -1) * (t.min >= e ? 1 : -1);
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
  const { start: a, end: r, reverse: l, top: c, bottom: h } = yl(i);
  s === "middle" && e && (i.enableBorderRadius = !0, (e._top || 0) === n ? s = c : (e._bottom || 0) === n ? s = h : (o[Ln(h, a, r, l)] = !0, s = c)), o[Ln(s, a, r, l)] = !0, i.borderSkipped = o;
}
function Ln(i, t, e, n) {
  return n ? (i = Ml(i, t, e), i = En(i, e, t)) : i = En(i, t, e), i;
}
function Ml(i, t, e) {
  return i === t ? e : i === e ? t : i;
}
function En(i, t, e) {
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
  parsePrimitiveData(t, e, n, s) {
    return Tn(t, e, n, s);
  }
  parseArrayData(t, e, n, s) {
    return Tn(t, e, n, s);
  }
  parseObjectData(t, e, n, s) {
    const { iScale: o, vScale: a } = t, { xAxisKey: r = "x", yAxisKey: l = "y" } = this._parsing, c = o.axis === "x" ? r : l, h = a.axis === "x" ? r : l, d = [];
    let u, f, g, p;
    for (u = n, f = n + s; u < f; ++u)
      p = e[u], g = {}, g[o.axis] = o.parse(Bt(p, c), u), d.push(yo(Bt(p, h), g, a, u));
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
    const e = this._cachedMeta, { iScale: n, vScale: s } = e, o = this.getParsed(t), a = o._custom, r = gi(a) ? "[" + a.start + ", " + a.end + "]" : "" + s.getLabelForValue(o[s.axis]);
    return {
      label: "" + n.getLabelForValue(o[n.axis]),
      value: r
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
    const o = s === "reset", { index: a, _cachedMeta: { vScale: r } } = this, l = r.getBasePixel(), c = r.isHorizontal(), h = this._getRuler(), { sharedOptions: d, includeOptions: u } = this._getSharedOptions(e, s);
    for (let f = e; f < e + n; f++) {
      const g = this.getParsed(f), p = o || L(g[r.axis]) ? {
        base: l,
        head: l
      } : this._calculateBarValuePixels(f), m = this._calculateBarIndexPixels(f, h), _ = (g._stacks || {})[r.axis], b = {
        horizontal: c,
        base: p.base,
        enableBorderRadius: !_ || gi(g._custom) || a === _._top || a === _._bottom,
        x: c ? p.head : m.center,
        y: c ? m.center : p.head,
        height: c ? m.size : Math.abs(p.size),
        width: c ? Math.abs(p.size) : m.size
      };
      u && (b.options = d || this.resolveDataElementOptions(f, t[f].active ? "active" : s));
      const v = b.options || t[f].options;
      vl(b, v, _, a), wl(b, v, h.ratio), this.updateElement(t[f], f, b, s);
    }
  }
  _getStacks(t, e) {
    const { iScale: n } = this._cachedMeta, s = n.options.stacked, o = [], a = this._cachedMeta.controller.getParsed(e), r = a && a[n.axis], l = (h) => {
      const d = gl(h, n.axis, r, e), u = d && d[h.vScale.axis];
      if (L(u) || isNaN(u))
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
    let o, a;
    for (o = 0, a = e.data.length; o < a; ++o)
      s.push(n.getPixelForValue(this.getParsed(o)[n.axis], o));
    const r = t.barThickness;
    return {
      min: r || pl(e),
      pixels: s,
      start: n._startPixel,
      end: n._endPixel,
      stackCount: this._getStackCount(),
      scale: n,
      grouped: t.grouped,
      ratio: r ? 1 : t.categoryPercentage * t.barPercentage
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
    const { _cachedMeta: { vScale: e, _stacked: n, index: s }, options: { minBarLength: o } } = this, a = this._resolveBase(t), r = a || 0, l = this.getParsed(t), c = l._custom, h = gi(c);
    let d = l[e.axis], u = 0, f = n ? this.applyStack(e, l, n) : d, g, p;
    f !== d && (u = f - d, f = d), h && (d = c.barStart, f = c.barEnd - c.barStart, d !== 0 && kt(d) !== kt(c.barEnd) && (u = 0), u += d);
    const m = !L(a) && !h ? a : u;
    let _ = e.getPixelForValue(m);
    if (this.chart.getDataVisibility(t) ? g = e.getPixelForValue(u + f) : g = _, p = g - _, Math.abs(p) < o) {
      p = xl(p, e, r) * o, d === r && (_ -= p / 2);
      const b = e.getPixelForDecimal(0), v = e.getPixelForDecimal(1), x = Math.min(b, v), y = Math.max(b, v);
      _ = Math.max(Math.min(_, y), x), g = _ + p, n && !h && (l._stacks[e.axis]._visualValues[s] = e.getValueForPixel(g) - e.getValueForPixel(_));
    }
    if (_ === e.getPixelForValue(r)) {
      const b = kt(p) * e.getLineWidthForValue(r) / 2;
      _ += b, p -= b;
    }
    return {
      size: p,
      base: _,
      head: g
    };
  }
  _calculateBarIndexPixels(t, e) {
    const n = e.scale, s = this.options, o = s.skipNull, a = P(s.maxBarThickness, 1 / 0);
    let r, l;
    const c = this._getAxisCount();
    if (e.grouped) {
      const h = o ? this._getStackCount(t) : e.stackCount, d = s.barThickness === "flex" ? bl(t, e, s, h * c) : ml(t, e, s, h * c), u = this.chart.options.indexAxis === "x" ? this.getDataset().xAxisID : this.getDataset().yAxisID, f = this._getAxis().indexOf(P(u, this.getFirstScaleIdForIndexAxis())), g = this._getStackIndex(this.index, this._cachedMeta.stack, o ? t : void 0) + f;
      r = d.start + d.chunk * g + d.chunk / 2, l = Math.min(a, d.chunk * d.ratio);
    } else
      r = n.getPixelForValue(this.getParsed(t)[n.axis], t), l = Math.min(a, e.min * e.ratio);
    return {
      base: r - l / 2,
      head: r + l / 2,
      center: r,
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
function Sl({ iScale: i, vScale: t }, e) {
  const n = i.type === "category" ? i : t.type === "category" ? t : null, s = n ? e[n.axis] : null;
  return z(s) ? n.getLabelForValue(s) : "";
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
    for (let a = 0; a < o.length; a++)
      o[a]._custom = this.resolveDataElementOptions(a + n).radius;
    return o;
  }
  parseArrayData(t, e, n, s) {
    const o = super.parseArrayData(t, e, n, s);
    for (let a = 0; a < o.length; a++) {
      const r = e[n + a];
      o[a]._custom = P(r[2], this.resolveDataElementOptions(a + n).radius);
    }
    return o;
  }
  parseObjectData(t, e, n, s) {
    const o = super.parseObjectData(t, e, n, s);
    for (let a = 0; a < o.length; a++) {
      const r = e[n + a];
      o[a]._custom = P(r && r.r && +r.r, this.resolveDataElementOptions(a + n).radius);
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
    const e = this._cachedMeta, n = this.chart.data.labels || [], { xScale: s, yScale: o } = e, a = this.getParsed(t), r = s.getLabelForValue(a.x), l = o.getLabelForValue(a.y), c = a._custom;
    return {
      label: n[t] || Sl(e, a),
      value: "(" + r + ", " + l + (c ? ", " + c : "") + ")"
    };
  }
  update(t) {
    const e = this._cachedMeta.data;
    this.updateElements(e, 0, e.length, t);
  }
  updateElements(t, e, n, s) {
    const o = s === "reset", { iScale: a, vScale: r } = this._cachedMeta, { sharedOptions: l, includeOptions: c } = this._getSharedOptions(e, s), h = a.axis, d = r.axis;
    for (let u = e; u < e + n; u++) {
      const f = t[u], g = !o && this.getParsed(u), p = {}, m = p[h] = o ? a.getPixelForDecimal(0.5) : a.getPixelForValue(g[h]), _ = p[d] = o ? r.getBasePixel() : r.getPixelForValue(g[d]);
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
function Dl(i, t, e) {
  let n = 1, s = 1, o = 0, a = 0;
  if (t < I) {
    const r = i, l = r + t, c = Math.cos(r), h = Math.sin(r), d = Math.cos(l), u = Math.sin(l), f = (v, x, y) => xe(v, r, l, !0) ? 1 : Math.max(x, x * e, y, y * e), g = (v, x, y) => xe(v, r, l, !0) ? -1 : Math.min(x, x * e, y, y * e), p = f(0, c, d), m = f($, h, u), _ = g(R, c, d), b = g(R + $, h, u);
    n = (p - _) / 2, s = (m - b) / 2, o = -(p + _) / 2, a = -(m + b) / 2;
  }
  return {
    ratioX: n,
    ratioY: s,
    offsetX: o,
    offsetY: a
  };
}
class Ki extends Nt {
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
            const e = t.data, { labels: { pointStyle: n, textAlign: s, color: o, useBorderRadius: a, borderRadius: r } } = t.legend.options;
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
                borderRadius: a && (r || d.borderRadius),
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
      let a, r;
      for (a = t, r = t + e; a < r; ++a)
        s._parsed[a] = o(a);
    }
  }
  _getRotation() {
    return bt(this.options.rotation - 90);
  }
  _getCircumference() {
    return bt(this.options.circumference);
  }
  _getRotationExtents() {
    let t = I, e = -I;
    for (let n = 0; n < this.chart.data.datasets.length; ++n)
      if (this.chart.isDatasetVisible(n) && this.chart.getDatasetMeta(n).type === this._type) {
        const s = this.chart.getDatasetMeta(n).controller, o = s._getRotation(), a = s._getCircumference();
        t = Math.min(t, o), e = Math.max(e, o + a);
      }
    return {
      rotation: t,
      circumference: e - t
    };
  }
  update(t) {
    const e = this.chart, { chartArea: n } = e, s = this._cachedMeta, o = s.data, a = this.getMaxBorderWidth() + this.getMaxOffset(o) + this.options.spacing, r = Math.max((Math.min(n.width, n.height) - a) / 2, 0), l = Math.min(Sa(this.options.cutout, r), 1), c = this._getRingWeight(this.index), { circumference: h, rotation: d } = this._getRotationExtents(), { ratioX: u, ratioY: f, offsetX: g, offsetY: p } = Dl(d, h, l), m = (n.width - a) / u, _ = (n.height - a) / f, b = Math.max(Math.min(m, _) / 2, 0), v = Ns(this.options.radius, b), x = Math.max(v * l, 0), y = (v - x) / this._getVisibleDatasetWeightTotal();
    this.offsetX = g * v, this.offsetY = p * v, s.total = this.calculateTotal(), this.outerRadius = v - y * this._getRingWeightOffset(this.index), this.innerRadius = Math.max(this.outerRadius - y * c, 0), this.updateElements(o, 0, o.length, t);
  }
  _circumference(t, e) {
    const n = this.options, s = this._cachedMeta, o = this._getCircumference();
    return e && n.animation.animateRotate || !this.chart.getDataVisibility(t) || s._parsed[t] === null || s.data[t].hidden ? 0 : this.calculateCircumference(s._parsed[t] * o / I);
  }
  updateElements(t, e, n, s) {
    const o = s === "reset", a = this.chart, r = a.chartArea, c = a.options.animation, h = (r.left + r.right) / 2, d = (r.top + r.bottom) / 2, u = o && c.animateScale, f = u ? 0 : this.innerRadius, g = u ? 0 : this.outerRadius, { sharedOptions: p, includeOptions: m } = this._getSharedOptions(e, s);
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
    return e > 0 && !isNaN(t) ? I * (Math.abs(t) / e) : 0;
  }
  getLabelAndValue(t) {
    const e = this._cachedMeta, n = this.chart, s = n.data.labels || [], o = se(e._parsed[t], n.options.locale);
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
    let s, o, a, r, l;
    if (!t) {
      for (s = 0, o = n.data.datasets.length; s < o; ++s)
        if (n.isDatasetVisible(s)) {
          a = n.getDatasetMeta(s), t = a.data, r = a.controller;
          break;
        }
    }
    if (!t)
      return 0;
    for (s = 0, o = t.length; s < o; ++s)
      l = r.resolveDataElementOptions(s), l.borderAlign !== "inner" && (e = Math.max(e, l.borderWidth || 0, l.hoverBorderWidth || 0));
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
class Al extends Nt {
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
    const e = this._cachedMeta, { dataset: n, data: s = [], _dataset: o } = e, a = this.chart._animationsDisabled;
    let { start: r, count: l } = ao(e, s, a);
    this._drawStart = r, this._drawCount = l, ro(e) && (r = 0, l = s.length), n._chart = this.chart, n._datasetIndex = this.index, n._decimated = !!o._decimated, n.points = s;
    const c = this.resolveDatasetElementOptions(t);
    this.options.showLine || (c.borderWidth = 0), c.segment = this.options.segment, this.updateElement(n, void 0, {
      animated: !a,
      options: c
    }, t), this.updateElements(s, r, l, t);
  }
  updateElements(t, e, n, s) {
    const o = s === "reset", { iScale: a, vScale: r, _stacked: l, _dataset: c } = this._cachedMeta, { sharedOptions: h, includeOptions: d } = this._getSharedOptions(e, s), u = a.axis, f = r.axis, { spanGaps: g, segment: p } = this.options, m = ee(g) ? g : Number.POSITIVE_INFINITY, _ = this.chart._animationsDisabled || o || s === "none", b = e + n, v = t.length;
    let x = e > 0 && this.getParsed(e - 1);
    for (let y = 0; y < v; ++y) {
      const w = t[y], M = _ ? w : {};
      if (y < e || y >= b) {
        M.skip = !0;
        continue;
      }
      const k = this.getParsed(y), S = L(k[f]), C = M[u] = a.getPixelForValue(k[u], y), D = M[f] = o || S ? r.getBasePixel() : r.getPixelForValue(l ? this.applyStack(r, k, l) : k[f], y);
      M.skip = isNaN(C) || isNaN(D) || S, M.stop = y > 0 && Math.abs(k[u] - x[u]) > m, p && (M.parsed = k, M.raw = c.data[y]), d && (M.options = h || this.resolveDataElementOptions(y, w.active ? "active" : s)), _ || this.updateElement(w, y, M, s), x = k;
    }
  }
  getMaxOverflow() {
    const t = this._cachedMeta, e = t.dataset, n = e.options && e.options.borderWidth || 0, s = t.data || [];
    if (!s.length)
      return n;
    const o = s[0].size(this.resolveDataElementOptions(0)), a = s[s.length - 1].size(this.resolveDataElementOptions(s.length - 1));
    return Math.max(n, o, a) / 2;
  }
  draw() {
    const t = this._cachedMeta;
    t.dataset.updateControlPoints(this.chart.chartArea, t.iScale.axis), super.draw();
  }
}
class vo extends Nt {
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
              return e.labels.map((o, a) => {
                const l = t.getDatasetMeta(0).controller.getStyle(a);
                return {
                  text: o,
                  fillStyle: l.backgroundColor,
                  strokeStyle: l.borderColor,
                  fontColor: s,
                  lineWidth: l.borderWidth,
                  pointStyle: n,
                  hidden: !t.getDataVisibility(a),
                  index: a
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
    const e = this._cachedMeta, n = this.chart, s = n.data.labels || [], o = se(e._parsed[t].r, n.options.locale);
    return {
      label: s[t] || "",
      value: o
    };
  }
  _isDataVisible(t) {
    return this.chart.getDataVisibility(t) && super._isDataVisible(t);
  }
  parseObjectData(t, e, n, s) {
    return to.bind(this)(t, e, n, s);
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
    const t = this.chart, e = t.chartArea, n = t.options, s = Math.min(e.right - e.left, e.bottom - e.top), o = Math.max(s / 2, 0), a = Math.max(n.cutoutPercentage ? o / 100 * n.cutoutPercentage : 1, 0), r = (o - a) / t.getVisibleDatasetCount();
    this.outerRadius = o - r * this.index, this.innerRadius = this.outerRadius - r;
  }
  updateElements(t, e, n, s) {
    const o = s === "reset", a = this.chart, l = a.options.animation, c = this._cachedMeta.rScale, h = c.xCenter, d = c.yCenter, u = c.getIndexAngle(0) - 0.5 * R;
    let f = u, g;
    const p = 360 / this.countVisibleElements();
    for (g = 0; g < e; ++g)
      f += this._computeAngle(g, s, p);
    for (g = e; g < e + n; g++) {
      const m = t[g];
      let _ = f, b = f + this._computeAngle(g, s, p), v = a.getDataVisibility(g) ? c.getDistanceFromCenterForValue(this.getParsed(g).r) : 0;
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
    return this.chart.getDataVisibility(t) ? bt(this.resolveDataElementOptions(t, e).angle || n) : 0;
  }
}
class Pl extends Ki {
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
    return to.bind(this)(t, e, n, s);
  }
  update(t) {
    const e = this._cachedMeta, n = e.dataset, s = e.data || [], o = e.iScale.getLabels();
    if (n.points = s, t !== "resize") {
      const a = this.resolveDatasetElementOptions(t);
      this.options.showLine || (a.borderWidth = 0);
      const r = {
        _loop: !0,
        _fullLoop: o.length === s.length,
        options: a
      };
      this.updateElement(n, void 0, r, t);
    }
    this.updateElements(s, 0, s.length, t);
  }
  updateElements(t, e, n, s) {
    const o = this._cachedMeta.rScale, a = s === "reset";
    for (let r = e; r < e + n; r++) {
      const l = t[r], c = this.resolveDataElementOptions(r, l.active ? "active" : s), h = o.getPointPositionForValue(r, this.getParsed(r).r), d = a ? o.xCenter : h.x, u = a ? o.yCenter : h.y, f = {
        x: d,
        y: u,
        angle: h.angle,
        skip: isNaN(d) || isNaN(u),
        options: c
      };
      this.updateElement(l, r, f, s);
    }
  }
}
function Tl({ iScale: i, vScale: t }, e) {
  const n = i.type === "category" ? i : t.type === "category" ? t : null, s = n ? e[n.axis] : null;
  return z(s) ? n.getLabelForValue(s) : "";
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
    const e = this._cachedMeta, n = this.chart.data.labels || [], { xScale: s, yScale: o } = e, a = this.getParsed(t), r = s.getLabelForValue(a.x), l = o.getLabelForValue(a.y);
    return {
      label: n[t] || Tl(e, a),
      value: "(" + r + ", " + l + ")"
    };
  }
  update(t) {
    const e = this._cachedMeta, { data: n = [] } = e, s = this.chart._animationsDisabled;
    let { start: o, count: a } = ao(e, n, s);
    if (this._drawStart = o, this._drawCount = a, ro(e) && (o = 0, a = n.length), this.options.showLine) {
      this.datasetElementType || this.addElements();
      const { dataset: r, _dataset: l } = e;
      r._chart = this.chart, r._datasetIndex = this.index, r._decimated = !!l._decimated, r.points = n;
      const c = this.resolveDatasetElementOptions(t);
      c.segment = this.options.segment, this.updateElement(r, void 0, {
        animated: !s,
        options: c
      }, t);
    } else this.datasetElementType && (delete e.dataset, this.datasetElementType = !1);
    this.updateElements(n, o, a, t);
  }
  addElements() {
    const { showLine: t } = this.options;
    !this.datasetElementType && t && (this.datasetElementType = this.chart.registry.getElement("line")), super.addElements();
  }
  updateElements(t, e, n, s) {
    const o = s === "reset", { iScale: a, vScale: r, _stacked: l, _dataset: c } = this._cachedMeta, h = this.resolveDataElementOptions(e, s), d = this.getSharedOptions(h), u = this.includeOptions(s, d), f = a.axis, g = r.axis, { spanGaps: p, segment: m } = this.options, _ = ee(p) ? p : Number.POSITIVE_INFINITY, b = this.chart._animationsDisabled || o || s === "none";
    let v = e > 0 && this.getParsed(e - 1);
    for (let x = e; x < e + n; ++x) {
      const y = t[x], w = this.getParsed(x), M = b ? y : {}, k = L(w[g]), S = M[f] = a.getPixelForValue(w[f], x), C = M[g] = o || k ? r.getBasePixel() : r.getPixelForValue(l ? this.applyStack(r, w, l) : w[g], x);
      M.skip = isNaN(S) || isNaN(C) || k, M.stop = x > 0 && Math.abs(w[f] - v[f]) > _, m && (M.parsed = w, M.raw = c.data[x]), u && (M.options = d || this.resolveDataElementOptions(x, y.active ? "active" : s)), b || this.updateElement(y, x, M, s), v = w;
    }
    this.updateSharedOptions(d, s, h);
  }
  getMaxOverflow() {
    const t = this._cachedMeta, e = t.data || [];
    if (!this.options.showLine) {
      let r = 0;
      for (let l = e.length - 1; l >= 0; --l)
        r = Math.max(r, e[l].size(this.resolveDataElementOptions(l)) / 2);
      return r > 0 && r;
    }
    const n = t.dataset, s = n.options && n.options.borderWidth || 0;
    if (!e.length)
      return s;
    const o = e[0].size(this.resolveDataElementOptions(0)), a = e[e.length - 1].size(this.resolveDataElementOptions(e.length - 1));
    return Math.max(s, o, a) / 2;
  }
}
var El = /* @__PURE__ */ Object.freeze({
  __proto__: null,
  BarController: kl,
  BubbleController: Cl,
  DoughnutController: Ki,
  LineController: Al,
  PieController: Pl,
  PolarAreaController: vo,
  RadarController: Ol,
  ScatterController: Ll
});
function jt() {
  throw new Error("This method is not implemented: Check that a complete date adapter is provided.");
}
class Ji {
  static override(t) {
    Object.assign(Ji.prototype, t);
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
  _date: Ji
};
function Mo(i, t, e) {
  return i._getAreaCenter ? i._getAreaCenter(t, e) : void 0;
}
function Il(i, t, e, n) {
  const { controller: s, data: o, _sorted: a } = i, r = s._cachedMeta.iScale, l = i.dataset && i.dataset.options ? i.dataset.options.spanGaps : null;
  if (r && t === r.axis && t !== "r" && a && o.length) {
    const c = r._reversePixels ? $a : Mt;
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
        const { vScale: d } = s._cachedMeta, { _parsed: u } = i, f = u.slice(0, h.lo + 1).reverse().findIndex((p) => !L(p[d.axis]));
        h.lo -= Math.max(0, f);
        const g = u.slice(h.hi).findIndex((p) => !L(p[d.axis]));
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
function ii(i, t, e, n, s) {
  const o = i.getSortedVisibleDatasetMetas(), a = e[t];
  for (let r = 0, l = o.length; r < l; ++r) {
    const { index: c, data: h } = o[r], { lo: d, hi: u } = Il(o[r], t, a, s);
    for (let f = d; f <= u; ++f) {
      const g = h[f];
      g.skip || n(g, c, f);
    }
  }
}
function Fl(i) {
  const t = i.indexOf("x") !== -1, e = i.indexOf("y") !== -1;
  return function(n, s) {
    const o = t ? Math.abs(n.x - s.x) : 0, a = e ? Math.abs(n.y - s.y) : 0;
    return Math.sqrt(Math.pow(o, 2) + Math.pow(a, 2));
  };
}
function pi(i, t, e, n, s) {
  const o = [];
  return !s && !i.isPointInArea(t) || ii(i, e, t, function(r, l, c) {
    if (r.inRange(t.x, t.y, n)) {
      if (!s) {
        const h = Mo(r, i.chartArea, n);
        if (!(h === void 0 ? _t(r, i.chartArea, 0) : h !== null))
          return;
      }
      o.push({
        element: r,
        datasetIndex: l,
        index: c
      });
    }
  }, !0), o;
}
function zl(i, t, e, n) {
  let s = [];
  function o(a, r, l) {
    const { startAngle: c, endAngle: h } = a.getProps([
      "startAngle",
      "endAngle"
    ], n), { angle: d } = Ys(a, {
      x: t.x,
      y: t.y
    });
    xe(d, c, h) && s.push({
      element: a,
      datasetIndex: r,
      index: l
    });
  }
  return ii(i, e, t, o), s;
}
function Bl(i, t, e, n, s, o) {
  let a = [];
  const r = Fl(e);
  let l = Number.POSITIVE_INFINITY;
  function c(d, u, f) {
    const g = d.inRange(t.x, t.y, s);
    if (n && !g)
      return;
    const p = Mo(d, i.chartArea, s);
    if (p !== void 0) {
      const b = p || (o ? d.getCenterPoint(s) : null);
      b && h(r(t, b), d, u, f);
      return;
    }
    const m = d.getCenterPoint(s);
    !(o || i.isPointInArea(m)) && !g || h(r(t, m), d, u, f);
  }
  function h(d, u, f, g) {
    d < l ? (a = [
      {
        element: u,
        datasetIndex: f,
        index: g
      }
    ], l = d) : d === l && a.push({
      element: u,
      datasetIndex: f,
      index: g
    });
  }
  return ii(i, e, t, c), a;
}
function mi(i, t, e, n, s, o) {
  return !o && !i.isPointInArea(t) ? [] : e === "r" && !n ? zl(i, t, e, s) : Bl(i, t, e, n, s, o);
}
function Rn(i, t, e, n, s) {
  const o = [], a = e === "x" ? "inXRange" : "inYRange";
  let r = !1;
  return ii(i, e, t, (l, c, h) => {
    l[a] && l[a](t[e], s) && (o.push({
      element: l,
      datasetIndex: c,
      index: h
    }), r = r || l.inRange(t.x, t.y, s));
  }), n && !r ? [] : o;
}
var Vl = {
  modes: {
    index(i, t, e, n) {
      const s = Ut(t, i), o = e.axis || "x", a = e.includeInvisible || !1, r = e.intersect ? pi(i, s, o, n, a) : mi(i, s, o, !1, n, a), l = [];
      return r.length ? (i.getSortedVisibleDatasetMetas().forEach((c) => {
        const h = r[0].index, d = c.data[h];
        d && !d.skip && l.push({
          element: d,
          datasetIndex: c.index,
          index: h
        });
      }), l) : [];
    },
    dataset(i, t, e, n) {
      const s = Ut(t, i), o = e.axis || "xy", a = e.includeInvisible || !1;
      let r = e.intersect ? pi(i, s, o, n, a) : mi(i, s, o, !1, n, a);
      if (r.length > 0) {
        const l = r[0].datasetIndex, c = i.getDatasetMeta(l).data;
        r = [];
        for (let h = 0; h < c.length; ++h)
          r.push({
            element: c[h],
            datasetIndex: l,
            index: h
          });
      }
      return r;
    },
    point(i, t, e, n) {
      const s = Ut(t, i), o = e.axis || "xy", a = e.includeInvisible || !1;
      return pi(i, s, o, n, a);
    },
    nearest(i, t, e, n) {
      const s = Ut(t, i), o = e.axis || "xy", a = e.includeInvisible || !1;
      return mi(i, s, o, e.intersect, n, a);
    },
    x(i, t, e, n) {
      const s = Ut(t, i);
      return Rn(i, s, "x", e.intersect, n);
    },
    y(i, t, e, n) {
      const s = Ut(t, i);
      return Rn(i, s, "y", e.intersect, n);
    }
  }
};
const wo = [
  "left",
  "top",
  "right",
  "bottom"
];
function ae(i, t) {
  return i.filter((e) => e.pos === t);
}
function In(i, t) {
  return i.filter((e) => wo.indexOf(e.pos) === -1 && e.box.axis === t);
}
function re(i, t) {
  return i.sort((e, n) => {
    const s = t ? n : e, o = t ? e : n;
    return s.weight === o.weight ? s.index - o.index : s.weight - o.weight;
  });
}
function Nl(i) {
  const t = [];
  let e, n, s, o, a, r;
  for (e = 0, n = (i || []).length; e < n; ++e)
    s = i[e], { position: o, options: { stack: a, stackWeight: r = 1 } } = s, t.push({
      index: e,
      box: s,
      pos: o,
      horizontal: s.isHorizontal(),
      weight: s.weight,
      stack: a && o + a,
      stackWeight: r
    });
  return t;
}
function Wl(i) {
  const t = {};
  for (const e of i) {
    const { stack: n, pos: s, stackWeight: o } = e;
    if (!n || !wo.includes(s))
      continue;
    const a = t[n] || (t[n] = {
      count: 0,
      placed: 0,
      weight: 0,
      size: 0
    });
    a.count++, a.weight += o;
  }
  return t;
}
function Hl(i, t) {
  const e = Wl(i), { vBoxMaxWidth: n, hBoxMaxHeight: s } = t;
  let o, a, r;
  for (o = 0, a = i.length; o < a; ++o) {
    r = i[o];
    const { fullSize: l } = r.box, c = e[r.stack], h = c && r.stackWeight / c.weight;
    r.horizontal ? (r.width = h ? h * n : l && t.availableWidth, r.height = s) : (r.width = n, r.height = h ? h * s : l && t.availableHeight);
  }
  return e;
}
function jl(i) {
  const t = Nl(i), e = re(t.filter((c) => c.box.fullSize), !0), n = re(ae(t, "left"), !0), s = re(ae(t, "right")), o = re(ae(t, "top"), !0), a = re(ae(t, "bottom")), r = In(t, "x"), l = In(t, "y");
  return {
    fullSize: e,
    leftAndTop: n.concat(o),
    rightAndBottom: s.concat(l).concat(a).concat(r),
    chartArea: ae(t, "chartArea"),
    vertical: n.concat(s).concat(l),
    horizontal: o.concat(a).concat(r)
  };
}
function Fn(i, t, e, n) {
  return Math.max(i[e], t[e]) + Math.max(i[n], t[n]);
}
function ko(i, t) {
  i.top = Math.max(i.top, t.top), i.left = Math.max(i.left, t.left), i.bottom = Math.max(i.bottom, t.bottom), i.right = Math.max(i.right, t.right);
}
function $l(i, t, e, n) {
  const { pos: s, box: o } = e, a = i.maxPadding;
  if (!O(s)) {
    e.size && (i[s] -= e.size);
    const d = n[e.stack] || {
      size: 0,
      count: 1
    };
    d.size = Math.max(d.size, e.horizontal ? o.height : o.width), e.size = d.size / d.count, i[s] += e.size;
  }
  o.getPadding && ko(a, o.getPadding());
  const r = Math.max(0, t.outerWidth - Fn(a, i, "left", "right")), l = Math.max(0, t.outerHeight - Fn(a, i, "top", "bottom")), c = r !== i.w, h = l !== i.h;
  return i.w = r, i.h = l, e.horizontal ? {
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
    return s.forEach((a) => {
      o[a] = Math.max(t[a], e[a]);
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
function ue(i, t, e, n) {
  const s = [];
  let o, a, r, l, c, h;
  for (o = 0, a = i.length, c = 0; o < a; ++o) {
    r = i[o], l = r.box, l.update(r.width || t.w, r.height || t.h, Yl(r.horizontal, t));
    const { same: d, other: u } = $l(t, e, r, n);
    c |= d && s.length, h = h || u, l.fullSize || s.push(r);
  }
  return c && ue(s, t, e, n) || h;
}
function Te(i, t, e, n, s) {
  i.top = e, i.left = t, i.right = t + n, i.bottom = e + s, i.width = n, i.height = s;
}
function zn(i, t, e, n) {
  const s = e.padding;
  let { x: o, y: a } = t;
  for (const r of i) {
    const l = r.box, c = n[r.stack] || {
      placed: 0,
      weight: 1
    }, h = r.stackWeight / c.weight || 1;
    if (r.horizontal) {
      const d = t.w * h, u = c.size || l.height;
      _e(c.start) && (a = c.start), l.fullSize ? Te(l, s.left, a, e.outerWidth - s.right - s.left, u) : Te(l, t.left + c.placed, a, d, u), c.start = a, c.placed += d, a = l.bottom;
    } else {
      const d = t.h * h, u = c.size || l.width;
      _e(c.start) && (o = c.start), l.fullSize ? Te(l, o, s.top, u, e.outerHeight - s.bottom - s.top) : Te(l, o, t.top + c.placed, u, d), c.start = o, c.placed += d, o = l.right;
    }
  }
  t.x = o, t.y = a;
}
var tt = {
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
    const s = K(i.options.layout.padding), o = Math.max(t - s.width, 0), a = Math.max(e - s.height, 0), r = jl(i.boxes), l = r.vertical, c = r.horizontal;
    F(i.boxes, (p) => {
      typeof p.beforeLayout == "function" && p.beforeLayout();
    });
    const h = l.reduce((p, m) => m.box.options && m.box.options.display === !1 ? p : p + 1, 0) || 1, d = Object.freeze({
      outerWidth: t,
      outerHeight: e,
      padding: s,
      availableWidth: o,
      availableHeight: a,
      vBoxMaxWidth: o / 2 / h,
      hBoxMaxHeight: a / 2
    }), u = Object.assign({}, s);
    ko(u, K(n));
    const f = Object.assign({
      maxPadding: u,
      w: o,
      h: a,
      x: s.left,
      y: s.top
    }, s), g = Hl(l.concat(c), d);
    ue(r.fullSize, f, d, g), ue(l, f, d, g), ue(c, f, d, g) && ue(l, f, d, g), Ul(f), zn(r.leftAndTop, f, d, g), f.x += f.w, f.y += f.h, zn(r.rightAndBottom, f, d, g), i.chartArea = {
      left: f.left,
      top: f.top,
      right: f.left + f.w,
      bottom: f.top + f.h,
      height: f.h,
      width: f.w
    }, F(r.chartArea, (p) => {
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
class So {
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
class Gl extends So {
  acquireContext(t) {
    return t && t.getContext && t.getContext("2d") || null;
  }
  updateConfig(t) {
    t.options.animation = !1;
  }
}
const Be = "$chartjs", Xl = {
  touchstart: "mousedown",
  touchmove: "mousemove",
  touchend: "mouseup",
  pointerenter: "mouseenter",
  pointerdown: "mousedown",
  pointermove: "mousemove",
  pointerup: "mouseup",
  pointerleave: "mouseout",
  pointerout: "mouseout"
}, Bn = (i) => i === null || i === "";
function ql(i, t) {
  const e = i.style, n = i.getAttribute("height"), s = i.getAttribute("width");
  if (i[Be] = {
    initial: {
      height: n,
      width: s,
      style: {
        display: e.display,
        height: e.height,
        width: e.width
      }
    }
  }, e.display = e.display || "block", e.boxSizing = e.boxSizing || "border-box", Bn(s)) {
    const o = mn(i, "width");
    o !== void 0 && (i.width = o);
  }
  if (Bn(n))
    if (i.style.height === "")
      i.height = i.width / (t || 2);
    else {
      const o = mn(i, "height");
      o !== void 0 && (i.height = o);
    }
  return i;
}
const Co = br ? {
  passive: !0
} : !1;
function Kl(i, t, e) {
  i && i.addEventListener(t, e, Co);
}
function Jl(i, t, e) {
  i && i.canvas && i.canvas.removeEventListener(t, e, Co);
}
function Ql(i, t) {
  const e = Xl[i.type] || i.type, { x: n, y: s } = Ut(i, t);
  return {
    type: e,
    chart: t,
    native: i,
    x: n !== void 0 ? n : null,
    y: s !== void 0 ? s : null
  };
}
function Ge(i, t) {
  for (const e of i)
    if (e === t || e.contains(t))
      return !0;
}
function Zl(i, t, e) {
  const n = i.canvas, s = new MutationObserver((o) => {
    let a = !1;
    for (const r of o)
      a = a || Ge(r.addedNodes, n), a = a && !Ge(r.removedNodes, n);
    a && e();
  });
  return s.observe(document, {
    childList: !0,
    subtree: !0
  }), s;
}
function tc(i, t, e) {
  const n = i.canvas, s = new MutationObserver((o) => {
    let a = !1;
    for (const r of o)
      a = a || Ge(r.removedNodes, n), a = a && !Ge(r.addedNodes, n);
    a && e();
  });
  return s.observe(document, {
    childList: !0,
    subtree: !0
  }), s;
}
const ve = /* @__PURE__ */ new Map();
let Vn = 0;
function Do() {
  const i = window.devicePixelRatio;
  i !== Vn && (Vn = i, ve.forEach((t, e) => {
    e.currentDevicePixelRatio !== i && t();
  }));
}
function ec(i, t) {
  ve.size || window.addEventListener("resize", Do), ve.set(i, t);
}
function ic(i) {
  ve.delete(i), ve.size || window.removeEventListener("resize", Do);
}
function nc(i, t, e) {
  const n = i.canvas, s = n && ti(n);
  if (!s)
    return;
  const o = so((r, l) => {
    const c = s.clientWidth;
    e(r, l), c < s.clientWidth && e();
  }, window), a = new ResizeObserver((r) => {
    const l = r[0], c = l.contentRect.width, h = l.contentRect.height;
    c === 0 && h === 0 || o(c, h);
  });
  return a.observe(s), ec(i, o), a;
}
function bi(i, t, e) {
  e && e.disconnect(), t === "resize" && ic(i);
}
function sc(i, t, e) {
  const n = i.canvas, s = so((o) => {
    i.ctx !== null && e(Ql(o, i));
  }, i);
  return Kl(n, t, s), s;
}
class oc extends So {
  acquireContext(t, e) {
    const n = t && t.getContext && t.getContext("2d");
    return n && n.canvas === t ? (ql(t, e), n) : null;
  }
  releaseContext(t) {
    const e = t.canvas;
    if (!e[Be])
      return !1;
    const n = e[Be].initial;
    [
      "height",
      "width"
    ].forEach((o) => {
      const a = n[o];
      L(a) ? e.removeAttribute(o) : e.setAttribute(o, a);
    });
    const s = n.style || {};
    return Object.keys(s).forEach((o) => {
      e.style[o] = s[o];
    }), e.width = e.width, delete e[Be], !0;
  }
  addEventListener(t, e, n) {
    this.removeEventListener(t, e);
    const s = t.$proxies || (t.$proxies = {}), a = {
      attach: Zl,
      detach: tc,
      resize: nc
    }[e] || sc;
    s[e] = a(t, e, n);
  }
  removeEventListener(t, e) {
    const n = t.$proxies || (t.$proxies = {}), s = n[e];
    if (!s)
      return;
    ({
      attach: bi,
      detach: bi,
      resize: bi
    }[e] || Jl)(t, e, s), n[e] = void 0;
  }
  getDevicePixelRatio() {
    return window.devicePixelRatio;
  }
  getMaximumSize(t, e, n, s) {
    return mr(t, e, n, s);
  }
  isAttached(t) {
    const e = t && ti(t);
    return !!(e && e.isConnected);
  }
}
function ac(i) {
  return !Gi() || typeof OffscreenCanvas < "u" && i instanceof OffscreenCanvas ? Gl : oc;
}
class It {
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
    return ee(this.x) && ee(this.y);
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
}
function rc(i, t) {
  const e = i.options.ticks, n = hc(i, t), s = Math.min(e.maxTicksLimit || n, n), o = e.major.enabled ? fc(t) : [], a = o.length, r = [];
  if (a > s)
    return gc(t, r, o, a / s), r;
  const l = Math.ceil(uc(o, t, s));
  if (a === 0)
    return Pi((c) => r.push(t[c]), l, 0, t.length - 1), r;
  if (cc(t)) {
    const c = t.length - 1;
    return lc(o, t.length), Nn(t.length, o, l, (h) => r.push(t[c - h])), r.reverse();
  }
  return Nn(t.length, o, l, (c) => r.push(t[c])), r;
}
function Nn(i, t, e, n) {
  const s = t.length, o = t[0], a = t[s - 1], r = s > 1 ? Math.round((a - o) / (s - 1)) : null, l = r === null ? 0 : Math.max(o - r, 0), c = r === null ? i - 1 : a + r - e;
  Pi(n, e, o - Math.floor((o - l) / e) * e, o - e);
  for (let h = 0; h < s; h++) {
    const d = h < s - 1 ? t[h + 1] - e : c;
    Pi(n, e, t[h], Math.min(Math.max(d, t[h]), i - 1));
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
  const e = i.options.offset, n = i._tickSize(), s = i._length / n + (e ? 0 : 1), o = i._maxLength / n, a = Math.floor(Math.min(s, o)), r = dc(i, t, n);
  return Number.isFinite(r) ? Math.min(a, r) : a;
}
function dc(i, t, e) {
  if (!t.length)
    return NaN;
  const n = Wn(i, t[0].value), s = Wn(i, t[t.length - 1].value), o = Math.abs(s - n) / i._valueRange * i._length / e;
  return Math.floor(o * (1 + 1e-9)) + 1;
}
function Wn(i, t) {
  return i._valueToAxis ? i._valueToAxis(t) : +t;
}
function uc(i, t, e) {
  const n = pc(i), s = t.length / e;
  if (!n)
    return Math.max(s, 1);
  for (const o of Ta(n))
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
  let s = 0, o = e[0], a;
  for (n = Math.ceil(n), a = 0; a < i.length; a++)
    a === o && (t.push(i[a]), s++, o = e[s * n]);
}
function Pi(i, t, e, n) {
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
const mc = (i) => i === "left" ? "right" : i === "right" ? "left" : i, Hn = (i, t, e) => t === "top" || t === "left" ? i[t] + e : i[t] - e, jn = (i, t) => Math.min(t || i, i);
function $n(i, t) {
  const e = [], n = i.length / t, s = i.length;
  let o = 0;
  for (; o < s; o += n)
    e.push(i[Math.floor(o)]);
  return e;
}
function bc(i, t, e) {
  const n = i.ticks.length, s = Math.min(t, n - 1), o = i._startPixel, a = i._endPixel, r = 1e-6;
  let l = i.getPixelForTick(s), c;
  if (!(e && (n === 1 ? c = Math.max(l - o, a - l) : t === 0 ? c = (i.getPixelForTick(1) - l) / 2 : c = (l - i.getPixelForTick(s - 1)) / 2, l += s < t ? c : -c, l < o - r || l > a + r)))
    return l;
}
function _c(i, t) {
  F(i, (e) => {
    const n = e.gc, s = n.length / 2;
    let o;
    if (s > t) {
      for (o = 0; o < s; ++o)
        delete e.data[n[o]];
      n.splice(0, s);
    }
  });
}
function le(i) {
  return i.drawTicks ? i.tickLength : 0;
}
function Un(i, t) {
  if (!i.display)
    return 0;
  const e = Y(i.font, t), n = K(i.padding);
  return (E(i.text) ? i.text.length : 1) * e.lineHeight + n.height;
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
  let n = Xi(i);
  return (e && t !== "right" || !e && t === "right") && (n = mc(n)), n;
}
function Mc(i, t, e, n) {
  const { top: s, left: o, bottom: a, right: r, chart: l } = i, { chartArea: c, scales: h } = l;
  let d = 0, u, f, g;
  const p = a - s, m = r - o;
  if (i.isHorizontal()) {
    if (f = ut(n, o, r), O(e)) {
      const _ = Object.keys(e)[0], b = e[_];
      g = h[_].getPixelForValue(b) + p - t;
    } else e === "center" ? g = (c.bottom + c.top) / 2 + p - t : g = Hn(i, e, t);
    u = r - o;
  } else {
    if (O(e)) {
      const _ = Object.keys(e)[0], b = e[_];
      f = h[_].getPixelForValue(b) - m + t;
    } else e === "center" ? f = (c.left + c.right) / 2 - m + t : f = Hn(i, e, t);
    g = ut(n, a, s), d = e === "left" ? -$ : $;
  }
  return {
    titleX: f,
    titleY: g,
    maxWidth: u,
    rotation: d
  };
}
class Kt extends It {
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
    return t = it(t, Number.POSITIVE_INFINITY), e = it(e, Number.NEGATIVE_INFINITY), n = it(n, Number.POSITIVE_INFINITY), s = it(s, Number.NEGATIVE_INFINITY), {
      min: it(t, n),
      max: it(e, s),
      minDefined: z(t),
      maxDefined: z(e)
    };
  }
  getMinMax(t) {
    let { min: e, max: n, minDefined: s, maxDefined: o } = this.getUserBounds(), a;
    if (s && o)
      return {
        min: e,
        max: n
      };
    const r = this.getMatchingVisibleMetas();
    for (let l = 0, c = r.length; l < c; ++l)
      a = r[l].controller.getMinMax(this, t), s || (e = Math.min(e, a.min)), o || (n = Math.max(n, a.max));
    return e = o && e > n ? n : e, n = s && e > n ? e : n, {
      min: it(e, it(n, e)),
      max: it(n, it(e, n))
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
    B(this.options.beforeUpdate, [
      this
    ]);
  }
  update(t, e, n) {
    const { beginAtZero: s, grace: o, ticks: a } = this.options, r = a.sampleSize;
    if (this.beforeUpdate(), this.maxWidth = t, this.maxHeight = e, this._margins = n = Object.assign({
      left: 0,
      right: 0,
      top: 0,
      bottom: 0
    }, n), this.ticks = null, this._labelSizes = null, this._gridLineItems = null, this._labelItems = null, this.beforeSetDimensions(), this.setDimensions(), this.afterSetDimensions(), this._maxLength = this.isHorizontal() ? this.width + n.left + n.right : this.height + n.top + n.bottom, !this._dataLimitsCached) {
      this.beforeDataLimits(), this.determineDataLimits(), this.afterDataLimits();
      const c = Ir(this, o, s), { minDefined: h, maxDefined: d } = this.getUserBounds();
      this._range = {
        min: h ? this.min : c.min,
        max: d ? this.max : c.max
      }, this._dataLimitsCached = !0;
    }
    this.beforeBuildTicks(), this.ticks = this.buildTicks() || [], this.afterBuildTicks();
    const l = r < this.ticks.length;
    this._convertTicksToLabels(l ? $n(this.ticks, r) : this.ticks), this.configure(), this.beforeCalculateLabelRotation(), this.calculateLabelRotation(), this.afterCalculateLabelRotation(), a.display && (a.autoSkip || a.source === "auto") && (this.ticks = rc(this, this.ticks), this._labelSizes = null, this.afterAutoSkip()), l && this._convertTicksToLabels(this.ticks), this.beforeFit(), this.fit(), this.afterFit(), this.afterUpdate();
  }
  configure() {
    let t = this.options.reverse, e, n;
    this.isHorizontal() ? (e = this.left, n = this.right) : (e = this.top, n = this.bottom, t = !t), this._startPixel = e, this._endPixel = n, this._reversePixels = t, this._length = n - e, this._alignToPixels = this.options.alignToPixels;
  }
  afterUpdate() {
    B(this.options.afterUpdate, [
      this
    ]);
  }
  beforeSetDimensions() {
    B(this.options.beforeSetDimensions, [
      this
    ]);
  }
  setDimensions() {
    this.isHorizontal() ? (this.width = this.maxWidth, this.left = 0, this.right = this.width) : (this.height = this.maxHeight, this.top = 0, this.bottom = this.height), this.paddingLeft = 0, this.paddingTop = 0, this.paddingRight = 0, this.paddingBottom = 0;
  }
  afterSetDimensions() {
    B(this.options.afterSetDimensions, [
      this
    ]);
  }
  _callHooks(t) {
    this.chart.notifyPlugins(t, this.getContext()), B(this.options[t], [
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
    B(this.options.beforeTickToLabelConversion, [
      this
    ]);
  }
  generateTickLabels(t) {
    const e = this.options.ticks;
    let n, s, o;
    for (n = 0, s = t.length; n < s; n++)
      o = t[n], o.label = B(e.callback, [
        o.value,
        n,
        t
      ], this);
  }
  afterTickToLabelConversion() {
    B(this.options.afterTickToLabelConversion, [
      this
    ]);
  }
  beforeCalculateLabelRotation() {
    B(this.options.beforeCalculateLabelRotation, [
      this
    ]);
  }
  calculateLabelRotation() {
    const t = this.options, e = t.ticks, n = jn(this.ticks.length, t.ticks.maxTicksLimit), s = e.minRotation || 0, o = e.maxRotation;
    let a = s, r, l, c;
    if (!this._isVisible() || !e.display || s >= o || n <= 1 || !this.isHorizontal()) {
      this.labelRotation = s;
      return;
    }
    const h = this._getLabelSizes(), d = h.widest.width, u = h.highest.height, f = X(this.chart.width - d, 0, this.maxWidth);
    r = t.offset ? this.maxWidth / n : f / (n - 1), d + 6 > r && (r = f / (n - (t.offset ? 0.5 : 1)), l = this.maxHeight - le(t.grid) - e.padding - Un(t.title, this.chart.options.font), c = Math.sqrt(d * d + u * u), a = ji(Math.min(Math.asin(X((h.highest.height + 6) / r, -1, 1)), Math.asin(X(l / c, -1, 1)) - Math.asin(X(u / c, -1, 1)))), a = Math.max(s, Math.min(o, a))), this.labelRotation = a;
  }
  afterCalculateLabelRotation() {
    B(this.options.afterCalculateLabelRotation, [
      this
    ]);
  }
  afterAutoSkip() {
  }
  beforeFit() {
    B(this.options.beforeFit, [
      this
    ]);
  }
  fit() {
    const t = {
      width: 0,
      height: 0
    }, { chart: e, options: { ticks: n, title: s, grid: o } } = this, a = this._isVisible(), r = this.isHorizontal();
    if (a) {
      const l = Un(s, e.options.font);
      if (r ? (t.width = this.maxWidth, t.height = le(o) + l) : (t.height = this.maxHeight, t.width = le(o) + l), n.display && this.ticks.length) {
        const { first: c, last: h, widest: d, highest: u } = this._getLabelSizes(), f = n.padding * 2, g = bt(this.labelRotation), p = Math.cos(g), m = Math.sin(g);
        if (r) {
          const _ = n.mirror ? 0 : m * d.width + p * u.height;
          t.height = Math.min(this.maxHeight, t.height + _ + f);
        } else {
          const _ = n.mirror ? 0 : p * d.width + m * u.height;
          t.width = Math.min(this.maxWidth, t.width + _ + f);
        }
        this._calculatePadding(c, h, m, p);
      }
    }
    this._handleMargins(), r ? (this.width = this._length = e.width - this._margins.left - this._margins.right, this.height = t.height) : (this.width = t.width, this.height = this._length = e.height - this._margins.top - this._margins.bottom);
  }
  _calculatePadding(t, e, n, s) {
    const { ticks: { align: o, padding: a }, position: r } = this.options, l = this.labelRotation !== 0, c = r !== "top" && this.axis === "x";
    if (this.isHorizontal()) {
      const h = this.getPixelForTick(0) - this.left, d = this.right - this.getPixelForTick(this.ticks.length - 1);
      let u = 0, f = 0;
      l ? c ? (u = s * t.width, f = n * e.height) : (u = n * t.height, f = s * e.width) : o === "start" ? f = e.width : o === "end" ? u = t.width : o !== "inner" && (u = t.width / 2, f = e.width / 2), this.paddingLeft = Math.max((u - h + a) * this.width / (this.width - h), 0), this.paddingRight = Math.max((f - d + a) * this.width / (this.width - d), 0);
    } else {
      let h = e.height / 2, d = t.height / 2;
      o === "start" ? (h = 0, d = t.height) : o === "end" && (h = e.height, d = 0), this.paddingTop = h + a, this.paddingBottom = d + a;
    }
  }
  _handleMargins() {
    this._margins && (this._margins.left = Math.max(this.paddingLeft, this._margins.left), this._margins.top = Math.max(this.paddingTop, this._margins.top), this._margins.right = Math.max(this.paddingRight, this._margins.right), this._margins.bottom = Math.max(this.paddingBottom, this._margins.bottom));
  }
  afterFit() {
    B(this.options.afterFit, [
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
      s = t[e], L(s.label) || (t[o++] = s);
    t.length = o, this.afterTickToLabelConversion();
  }
  _getLabelSizes() {
    let t = this._labelSizes;
    if (!t) {
      const e = this.options.ticks.sampleSize;
      let n = this.ticks;
      e < n.length && (n = $n(n, e)), this._labelSizes = t = this._computeLabelSizes(n, n.length, this.options.ticks.maxTicksLimit);
    }
    return t;
  }
  _computeLabelSizes(t, e, n) {
    const { ctx: s, _longestTextCache: o } = this, a = [], r = [], l = Math.floor(e / jn(e, n));
    let c = 0, h = 0, d, u, f, g, p, m, _, b, v, x, y;
    for (d = 0; d < e; d += l) {
      if (g = t[d].label, p = this._resolveTickFontOptions(d), s.font = m = p.string, _ = o[m] = o[m] || {
        data: {},
        gc: []
      }, b = p.lineHeight, v = x = 0, !L(g) && !E(g))
        v = Ue(s, _.data, _.gc, v, g), x = b;
      else if (E(g))
        for (u = 0, f = g.length; u < f; ++u)
          y = g[u], !L(y) && !E(y) && (v = Ue(s, _.data, _.gc, v, y), x += b);
      a.push(v), r.push(x), c = Math.max(v, c), h = Math.max(x, h);
    }
    _c(o, e);
    const w = a.indexOf(c), M = r.indexOf(h), k = (S) => ({
      width: a[S] || 0,
      height: r[S] || 0
    });
    return {
      first: k(0),
      last: k(e - 1),
      widest: k(w),
      highest: k(M),
      widths: a,
      heights: r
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
    return Ia(this._alignToPixels ? Ht(this.chart, e, 0) : e);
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
    const t = this.options.ticks, e = bt(this.labelRotation), n = Math.abs(Math.cos(e)), s = Math.abs(Math.sin(e)), o = this._getLabelSizes(), a = t.autoSkipPadding || 0, r = o ? o.widest.width + a : 0, l = o ? o.highest.height + a : 0;
    return this.isHorizontal() ? l * n > r * s ? r / n : l / s : l * s < r * n ? l / n : r / s;
  }
  _isVisible() {
    const t = this.options.display;
    return t !== "auto" ? !!t : this.getMatchingVisibleMetas().length > 0;
  }
  _computeGridLineItems(t) {
    const e = this.axis, n = this.chart, s = this.options, { grid: o, position: a, border: r } = s, l = o.offset, c = this.isHorizontal(), d = this.ticks.length + (l ? 1 : 0), u = le(o), f = [], g = r.setContext(this.getContext()), p = g.display ? g.width : 0, m = p / 2, _ = function(G) {
      return Ht(n, G, p);
    };
    let b, v, x, y, w, M, k, S, C, D, A, W;
    if (a === "top")
      b = _(this.bottom), M = this.bottom - u, S = b - m, D = _(t.top) + m, W = t.bottom;
    else if (a === "bottom")
      b = _(this.top), D = t.top, W = _(t.bottom) - m, M = b + m, S = this.top + u;
    else if (a === "left")
      b = _(this.right), w = this.right - u, k = b - m, C = _(t.left) + m, A = t.right;
    else if (a === "right")
      b = _(this.left), C = t.left, A = _(t.right) - m, w = b + m, k = this.left + u;
    else if (e === "x") {
      if (a === "center")
        b = _((t.top + t.bottom) / 2 + 0.5);
      else if (O(a)) {
        const G = Object.keys(a)[0], T = a[G];
        b = _(this.chart.scales[G].getPixelForValue(T));
      }
      D = t.top, W = t.bottom, M = b + m, S = M + u;
    } else if (e === "y") {
      if (a === "center")
        b = _((t.left + t.right) / 2);
      else if (O(a)) {
        const G = Object.keys(a)[0], T = a[G];
        b = _(this.chart.scales[G].getPixelForValue(T));
      }
      w = b - m, k = w - u, C = t.left, A = t.right;
    }
    const U = P(s.ticks.maxTicksLimit, d), lt = Math.max(1, Math.ceil(d / U));
    for (v = 0; v < d; v += lt) {
      const G = this.getContext(v), T = o.setContext(G), J = r.setContext(G), et = T.lineWidth, ct = T.color, ht = J.dash || [], j = J.dashOffset, nt = T.tickWidth, V = T.tickColor, st = T.tickBorderDash || [], ot = T.tickBorderDashOffset;
      x = bc(this, v, l), x !== void 0 && (y = Ht(n, x, et), c ? w = k = C = A = y : M = S = D = W = y, f.push({
        tx1: w,
        ty1: M,
        tx2: k,
        ty2: S,
        x1: C,
        y1: D,
        x2: A,
        y2: W,
        width: et,
        color: ct,
        borderDash: ht,
        borderDashOffset: j,
        tickWidth: nt,
        tickColor: V,
        tickBorderDash: st,
        tickBorderDashOffset: ot
      }));
    }
    return this._ticksLength = d, this._borderValue = b, f;
  }
  _computeLabelItems(t) {
    const e = this.axis, n = this.options, { position: s, ticks: o } = n, a = this.isHorizontal(), r = this.ticks, { align: l, crossAlign: c, padding: h, mirror: d } = o, u = le(n.grid), f = u + h, g = d ? -h : f, p = -bt(this.labelRotation), m = [];
    let _, b, v, x, y, w, M, k, S, C, D, A, W = "middle";
    if (s === "top")
      w = this.bottom - g, M = this._getXAxisLabelAlignment();
    else if (s === "bottom")
      w = this.top + g, M = this._getXAxisLabelAlignment();
    else if (s === "left") {
      const T = this._getYAxisLabelAlignment(u);
      M = T.textAlign, y = T.x;
    } else if (s === "right") {
      const T = this._getYAxisLabelAlignment(u);
      M = T.textAlign, y = T.x;
    } else if (e === "x") {
      if (s === "center")
        w = (t.top + t.bottom) / 2 + f;
      else if (O(s)) {
        const T = Object.keys(s)[0], J = s[T];
        w = this.chart.scales[T].getPixelForValue(J) + f;
      }
      M = this._getXAxisLabelAlignment();
    } else if (e === "y") {
      if (s === "center")
        y = (t.left + t.right) / 2 - f;
      else if (O(s)) {
        const T = Object.keys(s)[0], J = s[T];
        y = this.chart.scales[T].getPixelForValue(J);
      }
      M = this._getYAxisLabelAlignment(u).textAlign;
    }
    e === "y" && (l === "start" ? W = "top" : l === "end" && (W = "bottom"));
    const U = this._getLabelSizes(), lt = r.length - 1, G = lt > 0 && this.getPixelForTick(0) > this.getPixelForTick(lt);
    for (_ = 0, b = r.length; _ < b; ++_) {
      v = r[_], x = v.label;
      const T = o.setContext(this.getContext(_));
      k = this.getPixelForTick(_) + o.labelOffset, S = this._resolveTickFontOptions(_), C = S.lineHeight, D = E(x) ? x.length : 1;
      const J = D / 2, et = T.color, ct = T.textStrokeColor, ht = T.textStrokeWidth;
      let j = M;
      a ? (y = k, M === "inner" && (_ === b - 1 ? j = G ? "left" : "right" : _ === 0 ? j = G ? "right" : "left" : j = "center"), s === "top" ? c === "near" || p !== 0 ? A = -D * C + C / 2 : c === "center" ? A = -U.highest.height / 2 - J * C + C : A = -U.highest.height + C / 2 : c === "near" || p !== 0 ? A = C / 2 : c === "center" ? A = U.highest.height / 2 - J * C : A = U.highest.height - D * C, d && (A *= -1), p !== 0 && !T.showLabelBackdrop && (y += C / 2 * Math.sin(p))) : (w = k, A = (1 - D) * C / 2);
      let nt;
      if (T.showLabelBackdrop) {
        const V = K(T.backdropPadding), st = U.heights[_], ot = U.widths[_];
        let xt = A - V.top, H = 0 - V.left;
        switch (W) {
          case "middle":
            xt -= st / 2;
            break;
          case "bottom":
            xt -= st;
            break;
        }
        switch (j) {
          case "center":
            H -= ot / 2;
            break;
          case "right":
            H -= ot;
            break;
        }
        nt = {
          left: H,
          top: xt,
          width: ot + V.width,
          height: st + V.height,
          color: T.backdropColor
        };
      }
      m.push({
        label: x,
        font: S,
        textOffset: A,
        options: {
          rotation: p,
          color: et,
          strokeColor: ct,
          strokeWidth: ht,
          textAlign: j,
          textBaseline: W,
          translation: [
            y,
            w
          ],
          backdrop: nt
        }
      });
    }
    return m;
  }
  _getXAxisLabelAlignment() {
    const { position: t, ticks: e } = this.options;
    if (-bt(this.labelRotation))
      return t === "top" ? "left" : "right";
    let s = "center";
    return e.align === "start" ? s = "left" : e.align === "end" ? s = "right" : e.align === "inner" && (s = "inner"), s;
  }
  _getYAxisLabelAlignment(t) {
    const { position: e, ticks: { crossAlign: n, mirror: s, padding: o } } = this.options, a = this._getLabelSizes(), r = t + o, l = a.widest.width;
    let c, h;
    return e === "left" ? s ? (h = this.right + o, n === "near" ? c = "left" : n === "center" ? (c = "center", h += l / 2) : (c = "right", h += l)) : (h = this.right - r, n === "near" ? c = "right" : n === "center" ? (c = "center", h -= l / 2) : (c = "left", h = this.left)) : e === "right" ? s ? (h = this.left + o, n === "near" ? c = "right" : n === "center" ? (c = "center", h -= l / 2) : (c = "left", h -= l)) : (h = this.left + r, n === "near" ? c = "left" : n === "center" ? (c = "center", h += l / 2) : (c = "right", h = this.right)) : c = "right", {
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
    const { ctx: t, options: { backgroundColor: e }, left: n, top: s, width: o, height: a } = this;
    e && (t.save(), t.fillStyle = e, t.fillRect(n, s, o, a), t.restore());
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
    let o, a;
    const r = (l, c, h) => {
      !h.width || !h.color || (n.save(), n.lineWidth = h.width, n.strokeStyle = h.color, n.setLineDash(h.borderDash || []), n.lineDashOffset = h.borderDashOffset, n.beginPath(), n.moveTo(l.x, l.y), n.lineTo(c.x, c.y), n.stroke(), n.restore());
    };
    if (e.display)
      for (o = 0, a = s.length; o < a; ++o) {
        const l = s[o];
        e.drawOnChartArea && r({
          x: l.x1,
          y: l.y1
        }, {
          x: l.x2,
          y: l.y2
        }, l), e.drawTicks && r({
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
    const { chart: t, ctx: e, options: { border: n, grid: s } } = this, o = n.setContext(this.getContext()), a = n.display ? o.width : 0;
    if (!a)
      return;
    const r = s.setContext(this.getContext(0)).lineWidth, l = this._borderValue;
    let c, h, d, u;
    this.isHorizontal() ? (c = Ht(t, this.left, a) - a / 2, h = Ht(t, this.right, r) + r / 2, d = u = l) : (d = Ht(t, this.top, a) - a / 2, u = Ht(t, this.bottom, r) + r / 2, c = h = l), e.save(), e.lineWidth = o.width, e.strokeStyle = o.color, e.beginPath(), e.moveTo(c, d), e.lineTo(h, u), e.stroke(), e.restore();
  }
  drawLabels(t) {
    if (!this.options.ticks.display)
      return;
    const n = this.ctx, s = this._computeLabelArea();
    s && Qe(n, s);
    const o = this.getLabelItems(t);
    for (const a of o) {
      const r = a.options, l = a.font, c = a.label, h = a.textOffset;
      Xt(n, c, 0, h, l, r);
    }
    s && Ze(n);
  }
  drawTitle() {
    const { ctx: t, options: { position: e, title: n, reverse: s } } = this;
    if (!n.display)
      return;
    const o = Y(n.font), a = K(n.padding), r = n.align;
    let l = o.lineHeight / 2;
    e === "bottom" || e === "center" || O(e) ? (l += a.bottom, E(n.text) && (l += o.lineHeight * (n.text.length - 1))) : l += a.top;
    const { titleX: c, titleY: h, maxWidth: d, rotation: u } = Mc(this, l, e, r);
    Xt(t, n.text, 0, 0, o, {
      color: n.color,
      maxWidth: d,
      rotation: u,
      textAlign: vc(r, e, s),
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
    return !this._isVisible() || this.draw !== Kt.prototype.draw ? [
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
    let o, a;
    for (o = 0, a = e.length; o < a; ++o) {
      const r = e[o];
      r[n] === this.id && (!t || r.type === t) && s.push(r);
    }
    return s;
  }
  _resolveTickFontOptions(t) {
    const e = this.options.ticks.setContext(this.getContext(t));
    return Y(e.font);
  }
  _maxDigits() {
    const t = this._resolveTickFontOptions(0).lineHeight;
    return (this.isHorizontal() ? this.width : this.height) / t;
  }
}
class Le {
  constructor(t, e, n) {
    this.type = t, this.scope = e, this.override = n, this.items = /* @__PURE__ */ Object.create(null);
  }
  isForType(t) {
    return Object.prototype.isPrototypeOf.call(this.type.prototype, t.prototype);
  }
  register(t) {
    const e = Object.getPrototypeOf(t);
    let n;
    Sc(e) && (n = this.register(e));
    const s = this.items, o = t.id, a = this.scope + "." + o;
    if (!o)
      throw new Error("class does not have id: " + t);
    return o in s || (s[o] = t, wc(t, a, n), this.override && N.override(t.id, t.overrides)), a;
  }
  get(t) {
    return this.items[t];
  }
  unregister(t) {
    const e = this.items, n = t.id, s = this.scope;
    n in e && delete e[n], s && n in N[s] && (delete N[s][n], this.override && delete qt[n]);
  }
}
function wc(i, t, e) {
  const n = me(/* @__PURE__ */ Object.create(null), [
    e ? N.get(e) : {},
    N.get(t),
    i.defaults
  ]);
  N.set(t, n), i.defaultRoutes && kc(t, i.defaultRoutes), i.descriptors && N.describe(t, i.descriptors);
}
function kc(i, t) {
  Object.keys(t).forEach((e) => {
    const n = e.split("."), s = n.pop(), o = [
      i
    ].concat(n).join("."), a = t[e].split("."), r = a.pop(), l = a.join(".");
    N.route(o, s, l, r);
  });
}
function Sc(i) {
  return "id" in i && "defaults" in i;
}
class Cc {
  constructor() {
    this.controllers = new Le(Nt, "datasets", !0), this.elements = new Le(It, "elements"), this.plugins = new Le(Object, "plugins"), this.scales = new Le(Kt, "scales"), this._typedRegistries = [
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
      n || o.isForType(s) || o === this.plugins && s.id ? this._exec(t, o, s) : s && typeof s == "object" && Object.values(s).forEach((a) => {
        const r = n || this._getRegistryForType(a);
        this._exec(t, r, a);
      });
    });
  }
  _exec(t, e, n) {
    const s = Wi(t);
    B(n["before" + s], [], n), e[t](n), B(n["after" + s], [], n);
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
var mt = /* @__PURE__ */ new Cc();
class Dc {
  constructor() {
    this._init = void 0;
  }
  notify(t, e, n, s) {
    if (e === "beforeInit" && (this._init = this._createDescriptors(t, !0), this._notify(this._init, t, "install")), this._init === void 0)
      return;
    const o = s ? this._descriptors(t).filter(s) : this._descriptors(t), a = this._notify(o, t, e, n);
    return e === "afterDestroy" && (this._notify(o, t, "stop"), this._notify(this._init, t, "uninstall"), this._init = void 0), a;
  }
  _notify(t, e, n, s) {
    s = s || {};
    for (const o of t) {
      const a = o.plugin, r = a[n], l = [
        e,
        s,
        o.options
      ];
      if (B(r, l, a) === !1 && s.cancelable)
        return !1;
    }
    return !0;
  }
  invalidate() {
    L(this._cache) || (this._oldCache = this._cache, this._cache = void 0);
  }
  _descriptors(t) {
    if (this._cache)
      return this._cache;
    const e = this._cache = this._createDescriptors(t);
    return this._notifyStateChanges(t), e;
  }
  _createDescriptors(t, e) {
    const n = t && t.config, s = P(n.options && n.options.plugins, {}), o = Ac(n);
    return s === !1 && !e ? [] : Oc(t, o, s, e);
  }
  _notifyStateChanges(t) {
    const e = this._oldCache || [], n = this._cache, s = (o, a) => o.filter((r) => !a.some((l) => r.plugin.id === l.plugin.id));
    this._notify(s(e, n), t, "stop"), this._notify(s(n, e), t, "start");
  }
}
function Ac(i) {
  const t = {}, e = [], n = Object.keys(mt.plugins.items);
  for (let o = 0; o < n.length; o++)
    e.push(mt.getPlugin(n[o]));
  const s = i.plugins || [];
  for (let o = 0; o < s.length; o++) {
    const a = s[o];
    e.indexOf(a) === -1 && (e.push(a), t[a.id] = !0);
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
  const o = [], a = i.getContext();
  for (const r of t) {
    const l = r.id, c = Pc(n[l], s);
    c !== null && o.push({
      plugin: r,
      options: Tc(i.config, {
        plugin: r,
        local: e[l]
      }, c, a)
    });
  }
  return o;
}
function Tc(i, { plugin: t, local: e }, n, s) {
  const o = i.pluginScopeKeys(t), a = i.getOptionScopes(n, o);
  return e && t.defaults && a.push(t.defaults), i.createResolver(a, s, [
    ""
  ], {
    scriptable: !1,
    indexable: !1,
    allKeys: !0
  });
}
function Oi(i, t) {
  const e = N.datasets[i] || {};
  return ((t.datasets || {})[i] || {}).indexAxis || t.indexAxis || e.indexAxis || "x";
}
function Lc(i, t) {
  let e = i;
  return i === "_index_" ? e = t : i === "_value_" && (e = t === "x" ? "y" : "x"), e;
}
function Ec(i, t) {
  return i === t ? "_index_" : "_value_";
}
function Ao(i) {
  if (i === "x" || i === "y" || i === "r")
    return i;
}
function Po(i) {
  if (i === "top" || i === "bottom")
    return "x";
  if (i === "left" || i === "right")
    return "y";
}
function Rc(i, t) {
  const e = i.length > 1 && Ao(i[0].toLowerCase());
  return !e || !t || e === "r" === Je(t.prototype) ? e : void 0;
}
function Ic(i, t) {
  const e = mt.scales.get(t), n = N.scales[t] || {};
  return Rc(i, e) || n.axis || Po(n.position) || (e && Je(e.prototype) ? "r" : void 0);
}
function Ti(i, t, e) {
  if (Ao(i))
    return i;
  const n = t.axis || Po(t.position) || e || Ic(i, t.type);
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
const _i = (i) => O(i) && Hi(i, "type");
function zc(i, t, e) {
  const n = qt[i.type] || {
    scales: {}
  }, s = t.scales || {}, o = Oi(i.type, t), a = /* @__PURE__ */ Object.create(null), r = /* @__PURE__ */ Object.create(null);
  return Object.keys(s).forEach((l) => {
    const c = s[l];
    if (!O(c))
      return console.error(`Invalid scale configuration for scale: ${l}`);
    if (c._proxy)
      return console.warn(`Ignoring resolver passed as options for scale: ${l}`);
    const h = Ti(l, c, Fc(l, i)), d = Ec(h, o), u = n.scales || {}, f = e.get(c) || {
      implied: !1
    };
    a[l] = wt(/* @__PURE__ */ Object.create(null), [
      {
        axis: h
      },
      c
    ]), r[l] = {
      chart: [
        u[h],
        u[d]
      ],
      datasets: [],
      scaleType: void 0,
      implied: f.implied
    }, e.set(a[l], f);
  }), i.data.datasets.forEach((l) => {
    const c = l.type || i.type, h = l.indexAxis || Oi(c, t), u = (qt[c] || {}).scales || {};
    Object.keys(u).forEach((f) => {
      const g = Lc(f, h), p = l[g + "AxisID"] || g;
      if (!a[p]) {
        const m = e.get(s[p]) || {
          implied: !0
        };
        a[p] = wt(/* @__PURE__ */ Object.create(null), [
          {
            axis: g
          },
          s[p]
        ]), r[p] = {
          chart: [],
          datasets: [],
          scaleType: void 0,
          implied: m.implied
        }, e.set(a[p], m);
      }
      r[p].datasets.push(u[f]);
    });
  }), Object.keys(a).forEach((l) => {
    const { chart: c, datasets: h } = r[l], d = _i(a[l]) ? a[l] : c.find(_i) || h.find(_i);
    r[l].scaleType = N.scales[d && d.type];
  }), {
    stored: a,
    sources: r
  };
}
function Bc(i) {
  const t = /* @__PURE__ */ Object.create(null);
  return Object.keys(i).forEach((e) => {
    const { chart: n, datasets: s, scaleType: o, implied: a } = i[e], r = t[e] = /* @__PURE__ */ Object.create(null);
    a || wt(r, n), wt(r, s), wt(r, o);
  }), {
    scales: t
  };
}
function Vc(i, t, e) {
  const { stored: n, sources: s } = zc(i, t, e);
  return Object.keys(n).forEach((o) => {
    const { chart: a, datasets: r, scaleType: l } = s[o];
    wt(n[o], a), wt(n[o], r), wt(n[o], [
      l,
      N.scale
    ]);
  }), t.scales = n, s;
}
function Yn(i, t) {
  const e = i.options || (i.options = {});
  return e.plugins = P(e.plugins, {}), Vc(i, e, t);
}
function Oo(i) {
  return i = i || {}, i.datasets = i.datasets || [], i.labels = i.labels || [], i;
}
function Nc(i) {
  return i = i || {}, i.data = Oo(i.data), i;
}
const Gn = /* @__PURE__ */ new Map(), To = /* @__PURE__ */ new Set();
function Ee(i, t) {
  let e = Gn.get(i);
  return e || (e = t(), Gn.set(i, e), To.add(e)), e;
}
const ce = (i, t, e) => {
  const n = Bt(t, e);
  n !== void 0 && i.add(n);
};
class Wc {
  constructor(t) {
    this._config = Nc(t), this._scaleRecords = /* @__PURE__ */ new WeakMap(), this._scaleSources = Yn(this._config, this._scaleRecords), this._derived = void 0, this._scopeCache = /* @__PURE__ */ new Map(), this._resolverCache = /* @__PURE__ */ new Map();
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
    this._config.data = Oo(t);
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
    this.clearCache(), this._scaleSources = Yn(t, this._scaleRecords), this._derived = void 0;
  }
  clearCache() {
    this._scopeCache.clear(), this._resolverCache.clear();
  }
  datasetScopeKeys(t) {
    return Ee(t, () => [
      [
        `datasets.${t}`,
        ""
      ]
    ]);
  }
  datasetAnimationScopeKeys(t, e) {
    return Ee(`${t}.transition.${e}`, () => [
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
    return Ee(`${t}-${e}`, () => [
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
    return Ee(`${n}-plugin-${e}`, () => [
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
    const { options: s, type: o } = this, a = this._cachedScopes(t, n), r = a.get(e);
    if (r)
      return r;
    const l = /* @__PURE__ */ new Set();
    e.forEach((h) => {
      t && (l.add(t), h.forEach((d) => ce(l, t, d))), h.forEach((d) => ce(l, s, d)), h.forEach((d) => ce(l, qt[o] || {}, d)), h.forEach((d) => ce(l, N, d)), h.forEach((d) => ce(l, Ai, d));
    });
    const c = Array.from(l);
    return c.length === 0 && c.push(/* @__PURE__ */ Object.create(null)), To.has(e) && a.set(e, c), c;
  }
  chartOptionScopes() {
    const { options: t, type: e } = this;
    return [
      t,
      qt[e] || {},
      N.datasets[e] || {},
      {
        type: e
      },
      N,
      Ai
    ];
  }
  resolveNamedOptions(t, e, n, s = [
    ""
  ]) {
    const o = {
      $shared: !0
    }, { resolver: a, subPrefixes: r } = Xn(this._resolverCache, t, s);
    let l = a;
    if (jc(a, e)) {
      o.$shared = !1, n = St(n) ? n() : n;
      const c = this.createResolver(t, n, r);
      l = ie(a, n, c);
    }
    for (const c of e)
      o[c] = l[c];
    return o;
  }
  createResolver(t, e, n = [
    ""
  ], s) {
    const { resolver: o } = Xn(this._resolverCache, t, n);
    return O(e) ? ie(o, e, void 0, s) : o;
  }
}
function Xn(i, t, e) {
  let n = i.get(t);
  n || (n = /* @__PURE__ */ new Map(), i.set(t, n));
  const s = e.join();
  let o = n.get(s);
  return o || (o = {
    resolver: $i(t, e),
    subPrefixes: e.filter((r) => !r.toLowerCase().includes("hover"))
  }, n.set(s, o)), o;
}
const Hc = (i) => O(i) && Object.getOwnPropertyNames(i).some((t) => St(i[t]));
function jc(i, t) {
  const { isScriptable: e, isIndexable: n } = fe(i);
  for (const s of t) {
    const o = e(s), a = n(s), r = (a || o) && i[s];
    if (o && (St(r) || Hc(r)) || a && E(r))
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
function qn(i, t) {
  return i === "top" || i === "bottom" || Uc.indexOf(i) === -1 && t === "x";
}
function Kn(i, t) {
  return function(e, n) {
    return e[i] === n[i] ? e[t] - n[t] : e[i] - n[i];
  };
}
function Jn(i) {
  const t = i.chart, e = t.options.animation;
  t.notifyPlugins("afterRender"), B(e && e.onComplete, [
    i
  ], t);
}
function Yc(i) {
  const t = i.chart, e = t.options.animation;
  B(e && e.onProgress, [
    i
  ], t);
}
function Lo(i) {
  return Gi() && typeof i == "string" ? i = document.getElementById(i) : i && i.length && (i = i[0]), i && i.canvas && (i = i.canvas), i;
}
const Ve = {}, Qn = (i) => {
  const t = Lo(i);
  return Object.values(Ve).filter((e) => e.canvas === t).pop();
};
function Gc(i, t, e) {
  const n = Object.keys(i);
  for (const s of n) {
    const o = +s;
    if (o >= t) {
      const a = i[s];
      delete i[s], (e > 0 || o > t) && (i[o + e] = a);
    }
  }
}
function Xc(i, t, e, n) {
  return !e || i.type === "mouseout" ? null : n ? t : i;
}
class Qi {
  static defaults = N;
  static instances = Ve;
  static overrides = qt;
  static registry = mt;
  static version = $c;
  static getChart = Qn;
  static register(...t) {
    mt.add(...t), Zn();
  }
  static unregister(...t) {
    mt.remove(...t), Zn();
  }
  constructor(t, e) {
    const n = this.config = new Wc(e), s = Lo(t), o = Qn(s);
    if (o)
      throw new Error("Canvas is already in use. Chart with ID '" + o.id + "' must be destroyed before the canvas with ID '" + o.canvas.id + "' can be reused.");
    const a = n.createResolver(n.chartOptionScopes(), this.getContext());
    this.platform = new (n.platform || ac(s))(), this.platform.updateConfig(n);
    const r = this.platform.acquireContext(s, a.aspectRatio), l = r && r.canvas, c = l && l.height, h = l && l.width;
    if (this.id = ka(), this.ctx = r, this.canvas = l, this.width = h, this.height = c, this._options = a, this._aspectRatio = this.aspectRatio, this._layers = [], this._metasets = [], this._metasetByDataset = /* @__PURE__ */ new Map(), this._stacks = void 0, this.boxes = [], this.currentDevicePixelRatio = void 0, this.chartArea = void 0, this._active = [], this._activeSetByCode = !1, this._lastEvent = void 0, this._listeners = {}, this._responsiveListeners = void 0, this._sortedMetasets = [], this.scales = {}, this._plugins = new Dc(), this.$proxies = {}, this._hiddenIndices = {}, this.attached = !1, this._animationsDisabled = void 0, this.$context = void 0, this._doResize = _r((d) => this.update(d), a.resizeDelay || 0), this._dataChanges = [], Ve[this.id] = this, !r || !l) {
      console.error("Failed to create chart: can't acquire context from the given item");
      return;
    }
    At.listen(this, "complete", Jn), At.listen(this, "progress", Yc), this._initialize(), this.attached && this.update();
  }
  get aspectRatio() {
    const { options: { aspectRatio: t, maintainAspectRatio: e }, width: n, height: s, _aspectRatio: o } = this;
    return L(t) ? e && o ? o : s ? n / s : null : t;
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
    return mt;
  }
  _initialize() {
    return this.notifyPlugins("beforeInit"), this.options.responsive ? this.resize() : pn(this, this.options.devicePixelRatio), this.bindEvents(), this.notifyPlugins("afterInit"), this;
  }
  clear() {
    return dn(this.canvas, this.ctx), this;
  }
  stop() {
    return At.stop(this), this;
  }
  resize(t, e) {
    At.running(this) ? this._resizeBeforeDraw = {
      width: t,
      height: e
    } : this._resize(t, e);
  }
  _resize(t, e) {
    const n = this.options, s = this.canvas, o = n.maintainAspectRatio && this.aspectRatio, a = this.platform.getMaximumSize(s, t, e, o), r = n.devicePixelRatio || this.platform.getDevicePixelRatio(), l = this.width ? "resize" : "attach";
    this.width = a.width, this.height = a.height, this._aspectRatio = this.aspectRatio, pn(this, r, !0) && (this.notifyPlugins("resize", {
      size: a
    }), B(n.onResize, [
      this,
      a
    ], this), this.attached && this.canvas && (l === "attach" || !this.chartArea ? this.update(l) : this._doResize(l) && this.render()));
  }
  ensureScalesHaveIDs() {
    const e = this.options.scales || {};
    F(e, (n, s) => {
      n.id = s;
    });
  }
  buildOrUpdateScales() {
    const t = this.options, e = t.scales, n = this.scales, s = Object.keys(n).reduce((a, r) => (a[r] = !1, a), {});
    let o = [];
    e && (o = o.concat(Object.keys(e).map((a) => {
      const r = e[a], l = Ti(a, r), c = l === "r", h = l === "x";
      return {
        options: r,
        dposition: c ? "chartArea" : h ? "bottom" : "left",
        dtype: c ? "radialLinear" : h ? "category" : "linear"
      };
    }))), F(o, (a) => {
      const r = a.options, l = r.id, c = Ti(l, r), h = P(r.type, a.dtype);
      (r.position === void 0 || qn(r.position, c) !== qn(a.dposition)) && (r.position = a.dposition), s[l] = !0;
      let d = null;
      if (l in n && n[l].type === h)
        d = n[l];
      else {
        const u = mt.getScale(h);
        d = new u({
          id: l,
          type: h,
          ctx: this.ctx,
          chart: this
        }), n[d.id] = d;
      }
      d.init(r, t);
    }), F(s, (a, r) => {
      a || delete n[r];
    }), F(n, (a) => {
      tt.configure(this, a, a.options), tt.addBox(this, a);
    });
  }
  _updateMetasets() {
    const t = this._metasets, e = this.data.datasets.length, n = t.length;
    if (t.sort((s, o) => s.index - o.index), n > e) {
      for (let s = e; s < n; ++s)
        this._destroyDatasetMeta(s);
      t.splice(e, n - e);
    }
    this._sortedMetasets = t.slice(0).sort(Kn("order", "index"));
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
      let a = this.getDatasetMeta(n);
      const r = o.type || this.config.type;
      if (a.type && a.type !== r && (this._destroyDatasetMeta(this._metasets.indexOf(a)), a = this.getDatasetMeta(n)), a.type = r, a.indexAxis = o.indexAxis || Oi(r, this.options), a.order = o.order || 0, a.index = n, a.label = "" + o.label, a.visible = this.isDatasetVisible(n), a.controller)
        a.controller.updateIndex(n), a.controller.linkScales();
      else {
        const l = mt.getController(r), { datasetElementType: c, dataElementType: h } = N.datasets[r];
        Object.assign(l, {
          dataElementType: mt.getElement(h),
          datasetElementType: c && mt.getElement(c)
        }), a.controller = new l(this, n), t.push(a.controller);
      }
    }
    return this._updateMetasets(), t;
  }
  _resetElements() {
    F(this.data.datasets, (t, e) => {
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
    let a = 0;
    for (let r = 0, l = this.data.datasets.length; r < l; r++) {
      const { controller: c } = this.getDatasetMeta(r), h = !s && o.indexOf(c) === -1;
      c.buildOrUpdateElements(h), a = Math.max(+c.getMaxOverflow(), a);
    }
    a = this._minPadding = n.layout.autoPadding ? a : 0, this._updateLayout(a), s || F(o, (r) => {
      r.reset();
    }), this._deactivateHidden(), this._updateDatasets(t), this.notifyPlugins("afterUpdate", {
      mode: t
    }), this._layers.sort(Kn("z", "_idx")), this._replayActive(), this.render();
  }
  _deactivateHidden() {
    const t = this._active;
    if (!t.length)
      return;
    const e = this._activeFilter(), n = [], s = /* @__PURE__ */ new Set();
    let o, a;
    for (const r of t) {
      if (e(r)) {
        n.push(r);
        continue;
      }
      r.datasetIndex !== o && (o = r.datasetIndex, s.add(o), a = this.data.datasets[o] && this.getDatasetMeta(o).controller), a ? a._clearHoverStyle(r.element, r.index) : r.element.active = !1;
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
    F(this.scales, (t) => {
      tt.removeBox(this, t);
    }), this.ensureScalesHaveIDs(), this.buildOrUpdateScales();
  }
  _checkEventBindings() {
    const t = this.options, e = new Set(Object.keys(this._listeners)), n = new Set(t.events);
    (!ln(e, n) || !!this._responsiveListeners !== t.responsive) && (this.unbindEvents(), this.bindEvents());
  }
  _updateHiddenIndices() {
    const { _hiddenIndices: t } = this, e = this._getUniformDataChanges() || [];
    for (const { method: n, start: s, count: o } of e) {
      const a = n === "_removeElements" ? -o : o;
      Gc(t, s, a);
    }
  }
  _getUniformDataChanges() {
    const t = this._dataChanges;
    if (!t || !t.length)
      return;
    this._dataChanges = [];
    const e = this.data.datasets.length, n = (o) => new Set(t.filter((a) => a[0] === o).map((a, r) => r + "," + a.splice(1).join(","))), s = n(0);
    for (let o = 1; o < e; o++)
      if (!ln(s, n(o)))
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
    tt.update(this, this.width, this.height, t);
    const e = this.chartArea, n = e.width <= 0 || e.height <= 0;
    this._layers = [], F(this.boxes, (s) => {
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
        this._updateDataset(e, St(t) ? t({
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
    }) !== !1 && (At.has(this) ? this.attached && !At.running(this) && At.start(this) : (this.draw(), Jn({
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
      const a = e[s];
      (!t || a.visible) && n.push(a);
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
    }, s = bo(this, t);
    this.notifyPlugins("beforeDatasetDraw", n) !== !1 && (s && Qe(e, s), t.controller.draw(), s && Ze(e), n.cancelable = !1, this.notifyPlugins("afterDatasetDraw", n));
  }
  isPointInArea(t) {
    return _t(t, this.chartArea, this._minPadding);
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
    const s = n ? "show" : "hide", o = this.getDatasetMeta(t), a = o.controller._resolveAnimations(void 0, s);
    _e(e) ? (o.data[e].hidden = !n, this.update()) : (this.setDatasetVisibility(t, n), a.update(o, {
      visible: n
    }), this.update((r) => r.datasetIndex === t ? s : void 0));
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
    for (this.stop(), At.remove(this), t = 0, e = this.data.datasets.length; t < e; ++t)
      this._destroyDatasetMeta(t);
  }
  destroy() {
    this.notifyPlugins("beforeDestroy");
    const { canvas: t, ctx: e } = this;
    this._stop(), this._doResize.cancel(), this.config.clearCache(), t && (this.unbindEvents(), dn(t, e), this.platform.releaseContext(e), this.canvas = null, this.ctx = null), delete Ve[this.id], this.notifyPlugins("afterDestroy");
  }
  toBase64Image(...t) {
    return this.canvas.toDataURL(...t);
  }
  bindEvents() {
    this.bindUserEvents(), this.options.responsive ? this.bindResponsiveEvents() : this.attached = !0;
  }
  bindUserEvents() {
    const t = this._listeners, e = this.platform, n = (o, a) => {
      e.addEventListener(this, o, a), t[o] = a;
    }, s = (o, a, r) => {
      o.offsetX = a, o.offsetY = r, this._eventHandler(o);
    };
    F(this.options.events, (o) => n(o, s));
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
    let a;
    const r = () => {
      s("attach", r), this.attached = !0, this.resize(), n("resize", o), n("detach", a);
    };
    a = () => {
      this.attached = !1, s("resize", o), this._stop(), this._resize(0, 0), n("attach", r);
    }, e.isAttached(this.canvas) ? r() : a();
  }
  unbindEvents() {
    F(this._listeners, (t, e) => {
      this.platform.removeEventListener(this, e, t);
    }), this._listeners = {}, F(this._responsiveListeners, (t, e) => {
      this.platform.removeEventListener(this, e, t);
    }), this._responsiveListeners = void 0;
  }
  updateHoverStyle(t, e, n) {
    const s = n ? "set" : "remove";
    let o, a, r, l;
    for (e === "dataset" && (o = this.getDatasetMeta(t[0].datasetIndex), o.controller["_" + s + "DatasetHoverStyle"]()), r = 0, l = t.length; r < l; ++r) {
      a = t[r];
      const c = a && this.getDatasetMeta(a.datasetIndex).controller;
      c && c[s + "HoverStyle"](a.element, a.datasetIndex, a.index);
    }
  }
  getActiveElements() {
    return this._active || [];
  }
  setActiveElements(t) {
    const e = this._active || [], n = this._filterActive(t.map(({ datasetIndex: o, index: a }) => {
      const r = this.getDatasetMeta(o);
      if (!r)
        throw new Error("No dataset found at index " + o);
      return {
        datasetIndex: o,
        element: r.data[a],
        index: a
      };
    }).filter(({ element: o }) => o));
    this._activeSetByCode = !0, !We(n, e) && (this._active = n, this._lastEvent = null, this._updateHoverStyles(n, e));
  }
  notifyPlugins(t, e, n) {
    return this._plugins.notify(this, t, e, n);
  }
  isPluginEnabled(t) {
    return this._plugins._cache.filter((e) => e.plugin.id === t).length === 1;
  }
  _updateHoverStyles(t, e, n) {
    const s = this.options.hover, o = (l, c) => l.filter((h) => !c.some((d) => h.datasetIndex === d.datasetIndex && h.index === d.index)), a = o(e, t), r = n ? t : o(t, e);
    a.length && this.updateHoverStyle(a, s.mode, !1), r.length && s.mode && this.updateHoverStyle(r, s.mode, !0);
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
    }, s = (a) => (a.options.events || this.options.events).includes(t.native.type);
    if (this.notifyPlugins("beforeEvent", n, s) === !1)
      return;
    const o = this._handleEvent(t, e, n.inChartArea);
    return n.cancelable = !1, this.notifyPlugins("afterEvent", n, s), (o || n.changed) && this.render(), this;
  }
  _handleEvent(t, e, n) {
    const { _active: s = [], options: o } = this, a = e;
    let r = this._filterActive(this._getActiveElements(t, s, n, a)), l = s;
    const c = js(t, o.events), h = Xc(t, this._lastEvent, n, c);
    n && (this._lastEvent = null, B(o.onHover, [
      t,
      r,
      this
    ], this), c && B(o.onClick, [
      t,
      r,
      this
    ], this), r = this._filterActive(r), l = this._active);
    const d = !We(r, l);
    return (d || e) && (this._active = r, this._updateHoverStyles(r, l, e)), $s(n, e, d) && (this._activeSetByCode = !1), this._lastEvent = h, d;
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
function Zn() {
  return F(Qi.instances, (i) => i._plugins.invalidate());
}
function qc(i, t, e) {
  const { startAngle: n, x: s, y: o, outerRadius: a, innerRadius: r, options: l } = t, { borderWidth: c, borderJoinStyle: h } = l, d = Math.min(c / a, Z(n - e));
  if (i.beginPath(), i.arc(s, o, a - c / 2, n + d / 2, e - d / 2), r > 0) {
    const u = Math.min(c / r, Z(n - e));
    i.arc(s, o, r + c / 2, e - u / 2, n + u / 2, !0);
  } else {
    const u = Math.min(c / 2, a * Z(n - e));
    if (h === "round")
      i.arc(s, o, u, e - R / 2, n + R / 2, !0);
    else if (h === "bevel") {
      const f = 2 * u * u, g = -f * Math.cos(e + R / 2) + s, p = -f * Math.sin(e + R / 2) + o, m = f * Math.cos(n + R / 2) + s, _ = f * Math.sin(n + R / 2) + o;
      i.lineTo(g, p), i.lineTo(m, _);
    }
  }
  i.closePath(), i.moveTo(0, 0), i.rect(0, 0, i.canvas.width, i.canvas.height), i.clip("evenodd");
}
function Kc(i, t, e) {
  const { startAngle: n, pixelMargin: s, x: o, y: a, outerRadius: r, innerRadius: l } = t;
  let c = s / r;
  i.beginPath(), i.arc(o, a, r, n - c, e + c), l > s ? (c = s / l, i.arc(o, a, l, e + c, n - c, !0)) : i.arc(o, a, s, e + $, n - $), i.closePath(), i.clip();
}
function Jc(i) {
  return qi(i, [
    "outerStart",
    "outerEnd",
    "innerStart",
    "innerEnd"
  ]);
}
function Qc(i, t, e, n) {
  const s = Jc(i.options.borderRadius), o = (e - t) / 2, a = Math.min(o, n * t / 2), r = (l) => {
    const c = (e - Math.min(o, l)) * n / 2;
    return X(l, 0, Math.min(o, c));
  };
  return {
    outerStart: r(s.outerStart),
    outerEnd: r(s.outerEnd),
    innerStart: X(s.innerStart, 0, a),
    innerEnd: X(s.innerEnd, 0, a)
  };
}
function Jt(i, t, e, n) {
  return {
    x: e + i * Math.cos(t),
    y: n + i * Math.sin(t)
  };
}
function Zc(i, t, e, n) {
  const { x: s, y: o, startAngle: a, pixelMargin: r, innerRadius: l } = t, c = Math.max(t.outerRadius + n + e - r, 0), h = l > 0 ? l + n + e + r : 0;
  i.beginPath(), i.arc(s, o, c, a, a + I), h > 0 && (i.moveTo(s + Math.cos(a) * h, o + Math.sin(a) * h), i.arc(s, o, h, a + I, a, !0)), i.closePath();
}
function Xe(i, t, e, n, s, o) {
  const { x: a, y: r, startAngle: l, pixelMargin: c, innerRadius: h } = t, { spacingMode: d = "angular" } = t.options, u = s - l;
  if (o && t.options.selfJoin && Math.abs(u) >= I - 1e-4) {
    Zc(i, t, e, n);
    return;
  }
  const f = Math.max(t.outerRadius + n + e - c, 0);
  let g = h > 0 ? h + n + e + c : 0, p = 0, m = 0;
  const _ = f > 0 ? Math.max(1e-3, u * f - e / R) / f : 1e-3, b = (u - _) / 2;
  if (n) {
    const ct = h > 0 ? h - n : 0, ht = f > 0 ? f - n : 0, j = (ct + ht) / 2, nt = (() => {
      const xt = j !== 0 ? u * j / (j + n) : u;
      return (u - xt) / 2;
    })(), V = j > 0 ? Math.asin(Math.min(1, n / j)) : 0, st = Math.max(0, _ / 2 - 1e-3), ot = Math.sin(st);
    if (d === "parallel") {
      if (g === 0 && ot > 0) {
        const gt = n / ot, dt = Math.max(0, f - 1e-3);
        g = Math.min(gt, dt);
      }
      const xt = Math.min(f > 0 ? f * ot : Number.POSITIVE_INFINITY, g > 0 ? g * ot : Number.POSITIVE_INFINITY), H = Math.min(n, xt);
      p = f > 0 ? Math.asin(Math.min(1, H / f)) : Math.min(st, V), m = g > 0 ? Math.asin(Math.min(1, H / g)) : p;
    } else d === "proportional" ? (p = Math.min(st, nt), m = Math.min(st, nt)) : (p = Math.min(st, V), m = Math.min(st, V));
  }
  const v = l + b + p, x = s - b - p, y = l + b + m, w = s - b - m, M = Math.min(x - v, w - y), { outerStart: k, outerEnd: S, innerStart: C, innerEnd: D } = Qc(t, g, f, M), A = f - k, W = f - S, U = v + k / A, lt = x - S / W, G = g + C, T = g + D, J = y + C / G, et = w - D / T;
  if (i.beginPath(), o) {
    const ct = (U + lt) / 2;
    if (i.arc(a, r, f, U, ct), i.arc(a, r, f, ct, lt), S > 0) {
      const V = Jt(W, lt, a, r);
      i.arc(V.x, V.y, S, lt, x + $);
    }
    const ht = Jt(T, w, a, r);
    if (i.lineTo(ht.x, ht.y), D > 0) {
      const V = Jt(T, et, a, r);
      i.arc(V.x, V.y, D, w + $, et + Math.PI);
    }
    const j = (w - D / g + (y + C / g)) / 2;
    if (i.arc(a, r, g, w - D / g, j, !0), i.arc(a, r, g, j, y + C / g, !0), C > 0) {
      const V = Jt(G, J, a, r);
      i.arc(V.x, V.y, C, J + Math.PI, y - $);
    }
    const nt = Jt(A, v, a, r);
    if (i.lineTo(nt.x, nt.y), k > 0) {
      const V = Jt(A, U, a, r);
      i.arc(V.x, V.y, k, v - $, U);
    }
  } else {
    i.moveTo(a, r);
    const ct = Math.cos(U) * f + a, ht = Math.sin(U) * f + r;
    i.lineTo(ct, ht);
    const j = Math.cos(lt) * f + a, nt = Math.sin(lt) * f + r;
    i.lineTo(j, nt);
  }
  i.closePath();
}
function th(i, t, e, n, s) {
  const { fullCircles: o, startAngle: a, circumference: r } = t;
  let l = t.endAngle;
  if (o) {
    Xe(i, t, e, n, l, s);
    for (let c = 0; c < o; ++c)
      i.fill();
    isNaN(r) || (l = a + (r % I || I));
  }
  return Xe(i, t, e, n, l, s), i.fill(), l;
}
function eh(i, t, e, n, s) {
  const { fullCircles: o, startAngle: a, circumference: r, options: l } = t, { borderWidth: c, borderJoinStyle: h, borderDash: d, borderDashOffset: u, borderRadius: f } = l, g = l.borderAlign === "inner";
  if (!c)
    return;
  i.setLineDash(d || []), i.lineDashOffset = u, g ? (i.lineWidth = c * 2, i.lineJoin = h || "round") : (i.lineWidth = c, i.lineJoin = h || "bevel");
  let p = t.endAngle;
  const m = Math.abs(p - a) >= I - 1e-4;
  if (o) {
    Xe(i, t, e, n, p, s);
    for (let b = 0; b < o; ++b)
      i.stroke();
    isNaN(r) || (p = a + (r % I || I));
  }
  g && Kc(i, t, p), !(m && t.innerRadius > 0) && l.selfJoin && p - a >= R && f === 0 && h !== "miter" && qc(i, t, p), o || (Xe(i, t, e, n, p, s), i.stroke());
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
    ], n), { angle: o, distance: a } = Ys(s, {
      x: t,
      y: e
    }), { startAngle: r, endAngle: l, innerRadius: c, outerRadius: h, circumference: d } = this.getProps([
      "startAngle",
      "endAngle",
      "innerRadius",
      "outerRadius",
      "circumference"
    ], n), u = (this.options.spacing + this.options.borderWidth) / 2, f = P(d, l - r), g = xe(o, r, l) && r !== l, p = f >= I || g, m = Et(a, c + u, h + u);
    return p && m;
  }
  getCenterPoint(t) {
    const { x: e, y: n, startAngle: s, endAngle: o, innerRadius: a, outerRadius: r } = this.getProps([
      "x",
      "y",
      "startAngle",
      "endAngle",
      "innerRadius",
      "outerRadius"
    ], t), { offset: l, spacing: c } = this.options, h = (s + o) / 2, d = (a + r + c + l) / 2;
    return {
      x: e + Math.cos(h) * d,
      y: n + Math.sin(h) * d
    };
  }
  tooltipPosition(t) {
    return this.getCenterPoint(t);
  }
  draw(t) {
    const { options: e, circumference: n } = this, s = (e.offset || 0) / 4, o = (e.spacing || 0) / 2, a = e.circular;
    if (this.pixelMargin = e.borderAlign === "inner" ? 0.33 : 0, this.fullCircles = n > I ? Math.floor(n / I) : 0, n === 0 || this.innerRadius < 0 || this.outerRadius < 0)
      return;
    t.save();
    const r = (this.startAngle + this.endAngle) / 2;
    t.translate(Math.cos(r) * s, Math.sin(r) * s);
    const l = 1 - Math.sin(Math.min(R, n || 0)), c = s * l;
    t.fillStyle = e.backgroundColor, t.strokeStyle = e.borderColor, th(t, this, c, o, a), eh(t, this, c, o, a), t.restore();
  }
}
function Eo(i, t, e = t) {
  i.lineCap = P(e.borderCapStyle, t.borderCapStyle), i.setLineDash(P(e.borderDash, t.borderDash)), i.lineDashOffset = P(e.borderDashOffset, t.borderDashOffset), i.lineJoin = P(e.borderJoinStyle, t.borderJoinStyle), i.lineWidth = P(e.borderWidth, t.borderWidth), i.strokeStyle = P(e.borderColor, t.borderColor);
}
function nh(i, t, e) {
  i.lineTo(e.x, e.y);
}
function sh(i) {
  return i.stepped ? Ba : i.tension || i.cubicInterpolationMode === "monotone" ? Va : nh;
}
function Ro(i, t, e = {}) {
  const n = i.length, { start: s = 0, end: o = n - 1 } = e, { start: a, end: r } = t, l = Math.max(s, a), c = Math.min(o, r), h = s < a && o < a || s > r && o > r;
  return {
    count: n,
    start: l,
    loop: t.loop,
    ilen: c < l && !h ? n + c - l : c - l
  };
}
function oh(i, t, e, n) {
  const { points: s, options: o } = t, { count: a, start: r, loop: l, ilen: c } = Ro(s, e, n), h = sh(o);
  let { move: d = !0, reverse: u } = n || {}, f, g, p;
  for (f = 0; f <= c; ++f)
    g = s[(r + (u ? c - f : f)) % a], !g.skip && (d ? (i.moveTo(g.x, g.y), d = !1) : h(i, p, g, u, o.stepped), p = g);
  return l && (g = s[(r + (u ? c : 0)) % a], h(i, p, g, u, o.stepped)), !!l;
}
function ah(i, t, e, n) {
  const s = t.points, { count: o, start: a, ilen: r } = Ro(s, e, n), { move: l = !0, reverse: c } = n || {};
  let h = 0, d = 0, u, f, g, p, m, _;
  for (l && (f = s[(a + (c ? r : 0)) % o], i.moveTo(f.x, f.y)), u = 0; u <= r; ++u) {
    if (f = s[(a + (c ? r - u : u)) % o], f.skip)
      continue;
    const b = f.x, v = f.y, x = b | 0;
    x === g ? (v < p ? p = v : v > m && (m = v), h = (d * h + b) / ++d) : (ts(i, h, p, m, _), i.lineTo(b, v), g = x, d = 0, p = m = v), _ = v;
  }
  ts(i, h, p, m, _);
}
function ts(i, t, e, n, s) {
  e !== n && (i.lineTo(t, n), i.lineTo(t, e), i.lineTo(t, s));
}
function Li(i) {
  const t = i.options, e = t.borderDash && t.borderDash.length;
  return !i._decimated && !i._loop && !t.tension && t.cubicInterpolationMode !== "monotone" && !t.stepped && !e ? ah : oh;
}
function rh(i) {
  return i.stepped ? xr : i.tension || i.cubicInterpolationMode === "monotone" ? yr : Yt;
}
function lh(i, t, e, n) {
  let s = t._path;
  s || (s = t._path = new Path2D(), t.path(s, e, n) && s.closePath()), Eo(i, t.options), i.stroke(s);
}
function ch(i, t, e, n) {
  const { segments: s, options: o } = t, a = Li(t);
  for (const r of s)
    Eo(i, o, r.style), i.beginPath(), a(i, t, r, {
      start: e,
      end: e + n - 1
    }) && i.closePath(), i.stroke();
}
const hh = typeof Path2D == "function";
function dh(i, t, e, n) {
  hh && !t.options.segment ? lh(i, t, e, n) : ch(i, t, e, n);
}
class ni extends It {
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
      cr(this._points, n, t, s, e), this._pointsUpdated = !0;
    }
  }
  set points(t) {
    this._points = t, delete this._segments, delete this._path, this._pointsUpdated = !1;
  }
  get points() {
    return this._points;
  }
  get segments() {
    return this._segments || (this._segments = Ur(this, this.options.segment));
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
    const n = this.options, s = t[e], o = this.points, a = mo(this, {
      property: e,
      start: s,
      end: s
    });
    if (!a.length)
      return;
    const r = [], l = rh(n);
    let c, h;
    for (c = 0, h = a.length; c < h; ++c) {
      const { start: d, end: u } = a[c], f = o[d], g = o[u];
      if (f === g) {
        r.push(f);
        continue;
      }
      const p = Math.abs((s - f[e]) / (g[e] - f[e])), m = l(f, g, p, n.stepped);
      m[e] = t[e], r.push(m);
    }
    return r.length === 1 ? r[0] : r;
  }
  pathSegment(t, e, n) {
    return Li(this)(t, this, e, n);
  }
  path(t, e, n) {
    const s = this.segments, o = Li(this);
    let a = this._loop;
    e = e || 0, n = n || this.points.length - e;
    for (const r of s)
      a &= o(t, this, r, {
        start: e,
        end: e + n - 1
      });
    return !!a;
  }
  draw(t, e, n, s) {
    const o = this.options || {};
    (this.points || []).length && o.borderWidth && (t.save(), dh(t, this, n, s), t.restore()), this.animated && (this._pointsUpdated = !1, this._path = void 0);
  }
}
function es(i, t, e, n) {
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
    const s = this.options, { x: o, y: a } = this.getProps([
      "x",
      "y"
    ], n);
    return Math.pow(t - o, 2) + Math.pow(e - a, 2) < Math.pow(s.hitRadius + s.radius, 2);
  }
  inXRange(t, e) {
    return es(this, t, "x", e);
  }
  inYRange(t, e) {
    return es(this, t, "y", e);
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
    this.skip || n.radius < 0.1 || !_t(this, e, this.size(n) / 2) || (t.strokeStyle = n.borderColor, t.lineWidth = n.borderWidth, t.fillStyle = n.backgroundColor, Di(t, n, this.x, this.y));
  }
  getRange() {
    const t = this.options || {};
    return t.radius + t.hitRadius;
  }
}
function Zi(i, t) {
  const { x: e, y: n, base: s, width: o, height: a } = i.getProps([
    "x",
    "y",
    "base",
    "width",
    "height"
  ], t);
  let r, l, c, h, d;
  return i.horizontal ? (d = a / 2, r = Math.min(e, s), l = Math.max(e, s), c = n - d, h = n + d) : (d = o / 2, r = e - d, l = e + d, c = Math.min(n, s), h = Math.max(n, s)), {
    left: r,
    top: c,
    right: l,
    bottom: h
  };
}
function Ft(i, t, e, n) {
  return i ? 0 : X(t, e, n);
}
function fh(i, t, e) {
  const n = i.options.borderWidth, s = i.borderSkipped, o = ho(n);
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
  ]), s = i.options.borderRadius, o = Gt(s), a = Math.min(t, e), r = i.borderSkipped, l = n || O(s);
  return {
    topLeft: Ft(!l || r.top || r.left, o.topLeft, 0, a),
    topRight: Ft(!l || r.top || r.right, o.topRight, 0, a),
    bottomLeft: Ft(!l || r.bottom || r.left, o.bottomLeft, 0, a),
    bottomRight: Ft(!l || r.bottom || r.right, o.bottomRight, 0, a)
  };
}
function ph(i) {
  const t = Zi(i), e = t.right - t.left, n = t.bottom - t.top, s = fh(i, e / 2, n / 2), o = gh(i, e / 2, n / 2);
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
function xi(i, t, e, n) {
  const s = t === null, o = e === null, r = i && !(s && o) && Zi(i, n);
  return r && (s || Et(t, r.left, r.right)) && (o || Et(e, r.top, r.bottom));
}
function mh(i) {
  return i.topLeft || i.topRight || i.bottomLeft || i.bottomRight;
}
function bh(i, t) {
  i.rect(t.x, t.y, t.w, t.h);
}
function yi(i, t, e = {}) {
  const n = i.x !== e.x ? -t : 0, s = i.y !== e.y ? -t : 0, o = (i.x + i.w !== e.x + e.w ? t : 0) - n, a = (i.y + i.h !== e.y + e.h ? t : 0) - s;
  return {
    x: i.x + n,
    y: i.y + s,
    w: i.w + o,
    h: i.h + a,
    radius: i.radius
  };
}
class tn extends It {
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
    const { inflateAmount: e, options: { borderColor: n, backgroundColor: s } } = this, { inner: o, outer: a } = ph(this), r = mh(a.radius) ? ye : bh;
    t.save(), (a.w !== o.w || a.h !== o.h) && (t.beginPath(), r(t, yi(a, e, o)), t.clip(), r(t, yi(o, -e, a)), t.fillStyle = n, t.fill("evenodd")), t.beginPath(), r(t, yi(o, e)), t.fillStyle = s, t.fill(), t.restore();
  }
  inRange(t, e, n) {
    return xi(this, t, e, n);
  }
  inXRange(t, e) {
    return xi(this, t, null, e);
  }
  inYRange(t, e) {
    return xi(this, null, t, e);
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
    if (this.getCenterPoint !== tn.prototype.getCenterPoint)
      return;
    const n = Zi(this, e), s = Math.max(n.left, t.left), o = Math.min(n.right, t.right), a = Math.max(n.top, t.top), r = Math.min(n.bottom, t.bottom);
    return s <= o && a <= r ? {
      x: (s + o) / 2,
      y: (a + r) / 2
    } : null;
  }
  getRange(t) {
    return t === "x" ? this.width / 2 : this.height / 2;
  }
}
var _h = /* @__PURE__ */ Object.freeze({
  __proto__: null,
  ArcElement: ih,
  BarElement: tn,
  LineElement: ni,
  PointElement: uh
});
const Ei = [
  "rgb(54, 162, 235)",
  "rgb(255, 99, 132)",
  "rgb(255, 159, 64)",
  "rgb(255, 205, 86)",
  "rgb(75, 192, 192)",
  "rgb(153, 102, 255)",
  "rgb(201, 203, 207)"
], is = /* @__PURE__ */ Ei.map((i) => i.replace("rgb(", "rgba(").replace(")", ", 0.5)"));
function Io(i) {
  return Ei[i % Ei.length];
}
function Fo(i) {
  return is[i % is.length];
}
function xh(i, t) {
  return i.borderColor = Io(t), i.backgroundColor = Fo(t), ++t;
}
function yh(i, t) {
  return i.backgroundColor = i.data.map(() => Io(t++)), t;
}
function vh(i, t) {
  return i.backgroundColor = i.data.map(() => Fo(t++)), t;
}
function Mh(i) {
  let t = 0;
  return (e, n) => {
    const s = i.getDatasetMeta(n).controller;
    s instanceof Ki ? t = yh(e, t) : s instanceof vo ? t = vh(e, t) : s && (t = xh(e, t));
  };
}
function ns(i) {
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
  return N.borderColor !== "rgba(0,0,0,0.1)" || N.backgroundColor !== "rgba(0,0,0,0.1)";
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
    const { data: { datasets: n }, options: s } = i.config, { elements: o } = s, a = ns(n) || wh(s) || o && ns(o) || kh();
    if (!e.forceOverride && a)
      return;
    const r = Mh(i);
    n.forEach(r);
  }
};
function Ch(i, t, e, n, s) {
  const o = s.samples || n;
  if (o >= e)
    return i.slice(t, t + e);
  const a = [], r = (e - 2) / (o - 2);
  let l = 0;
  const c = t + e - 1;
  let h = t, d, u, f, g, p;
  for (a[l++] = i[h], d = 0; d < o - 2; d++) {
    let m = 0, _ = 0, b;
    const v = Math.floor((d + 1) * r) + 1 + t, x = Math.min(Math.floor((d + 2) * r) + 1, e) + t, y = x - v;
    for (b = v; b < x; b++)
      m += i[b].x, _ += i[b].y;
    m /= y, _ /= y;
    const w = Math.floor(d * r) + 1 + t, M = Math.min(Math.floor((d + 1) * r) + 1, e) + t, { x: k, y: S } = i[h];
    for (f = g = -1, b = w; b < M; b++)
      g = 0.5 * Math.abs((k - m) * (i[b].y - S) - (k - i[b].x) * (_ - S)), g > f && (f = g, u = i[b], p = b);
    a[l++] = u, h = p;
  }
  return a[l++] = i[c], a;
}
function Dh(i, t, e, n) {
  let s = 0, o = 0, a, r, l, c, h, d, u, f, g, p;
  const m = [], _ = t + e - 1, b = i[t].x, x = i[_].x - b;
  for (a = t; a < t + e; ++a) {
    r = i[a], l = (r.x - b) / x * n, c = r.y;
    const y = l | 0;
    if (y === h)
      c < g ? (g = c, d = a) : c > p && (p = c, u = a), s = (o * s + r.x) / ++o;
    else {
      const w = a - 1;
      if (!L(d) && !L(u)) {
        const M = Math.min(d, u), k = Math.max(d, u);
        M !== f && M !== w && m.push({
          ...i[M],
          x: s
        }), k !== f && k !== w && m.push({
          ...i[k],
          x: s
        });
      }
      a > 0 && w !== f && m.push(i[w]), m.push(r), h = y, o = 0, g = p = c, d = u = f = a;
    }
  }
  return m;
}
function zo(i) {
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
function ss(i) {
  i.data.datasets.forEach((t) => {
    zo(t);
  });
}
function Ah(i, t) {
  const e = t.length;
  let n = 0, s;
  const { iScale: o } = i, { min: a, max: r, minDefined: l, maxDefined: c } = o.getUserBounds();
  return l && (n = X(Mt(t, o.axis, a).lo, 0, e - 1)), c ? s = X(Mt(t, o.axis, r).hi + 1, n, e) - n : s = e - n, {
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
      ss(i);
      return;
    }
    const n = i.width;
    i.data.datasets.forEach((s, o) => {
      const { _data: a, indexAxis: r } = s, l = i.getDatasetMeta(o), c = a || s.data;
      if (!Object.isExtensible(s) || de([
        r,
        i.options.indexAxis
      ]) === "y" || !l.controller.supportsDecimation)
        return;
      const h = i.scales[l.xAxisID];
      if (h.type !== "linear" && h.type !== "time" || i.options.parsing)
        return;
      let { start: d, count: u } = Ah(l, c);
      const f = e.threshold || 4 * n;
      if (u <= f) {
        zo(s);
        return;
      }
      L(a) && (s._data = c, delete s.data, Object.defineProperty(s, "data", {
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
          g = Dh(c, d, u, n);
          break;
        default:
          throw new Error(`Unsupported decimation algorithm '${e.algorithm}'`);
      }
      s._decimated = g;
    });
  },
  stop(i) {
    ss(i);
  }
};
function Oh(i, t, e) {
  const n = i.segments, s = i.points, o = t.points, a = [];
  for (const r of n) {
    let { start: l, end: c } = r;
    c = si(l, c, s);
    const h = Ri(e, s[l], s[c], r.loop);
    if (!t.segments) {
      a.push({
        source: r,
        target: h,
        start: s[l],
        end: s[c]
      });
      continue;
    }
    const d = mo(t, h);
    for (const u of d) {
      const f = Ri(e, o[u.start], o[u.end], u.loop), g = po(r, s, f);
      for (const p of g)
        a.push({
          source: p,
          target: u,
          start: {
            [e]: os(h, f, "start", Math.max)
          },
          end: {
            [e]: os(h, f, "end", Math.min)
          }
        });
    }
  }
  return a;
}
function Ri(i, t, e, n) {
  if (n)
    return;
  let s = t[i], o = e[i];
  return i === "angle" && (s = Z(s), o = Z(o)), {
    property: i,
    start: s,
    end: o
  };
}
function Th(i, t) {
  const { x: e = null, y: n = null } = i || {}, s = t.points, o = [];
  return t.segments.forEach(({ start: a, end: r }) => {
    r = si(a, r, s);
    const l = s[a], c = s[r];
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
function si(i, t, e) {
  for (; t > i; t--) {
    const n = e[t];
    if (!isNaN(n.x) && !isNaN(n.y))
      break;
  }
  return t;
}
function os(i, t, e, n) {
  return i && t ? n(i[e], t[e]) : i ? i[e] : t ? t[e] : 0;
}
function Bo(i, t) {
  let e = [], n = !1;
  return E(i) ? (n = !0, e = i) : e = Th(i, t), e.length ? new ni({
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
  let a;
  if (!e)
    return s;
  for (; s !== !1 && o.indexOf(s) === -1; ) {
    if (!z(s))
      return s;
    if (a = i[s], !a)
      return !1;
    if (a.visible)
      return s;
    o.push(s), s = a.fill;
  }
  return !1;
}
function Eh(i, t, e) {
  const n = zh(i);
  if (O(n))
    return isNaN(n.value) ? !1 : n;
  let s = parseFloat(n);
  return z(s) && Math.floor(s) === s ? Rh(n[0], t, s, e) : [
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
  const { scale: t, index: e, line: n } = i, s = [], o = n.segments, a = n.points, r = Vh(t, e);
  r.push(Bo({
    x: null,
    y: t.bottom
  }, n));
  for (let l = 0; l < o.length; l++) {
    const c = o[l];
    for (let h = c.start; h <= c.end; h++)
      Nh(s, a[h], r);
  }
  return new ni({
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
    const o = e[s], { first: a, last: r, point: l } = Wh(o, t, "x");
    if (!(!l || a && r)) {
      if (a)
        n.unshift(l);
      else if (i.push(l), !r)
        break;
    }
  }
  i.push(...n);
}
function Wh(i, t, e) {
  const n = i.interpolate(t, e);
  if (!n)
    return {};
  const s = n[e], o = i.segments, a = i.points;
  let r = !1, l = !1;
  for (let c = 0; c < o.length; c++) {
    const h = o[c], d = a[h.start][e], u = a[h.end][e];
    if (Et(s, d, u)) {
      r = s === d, l = s === u;
      break;
    }
  }
  return {
    first: r,
    last: l,
    point: n
  };
}
class Vo {
  constructor(t) {
    this.x = t.x, this.y = t.y, this.radius = t.radius;
  }
  pathSegment(t, e, n) {
    const { x: s, y: o, radius: a } = this;
    return e = e || {
      start: 0,
      end: I
    }, t.arc(s, o, a, e.end, e.start, !0), !n.bounds;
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
  if (z(e))
    return jh(t, e);
  if (e === "stack")
    return Bh(i);
  if (e === "shape")
    return !0;
  const s = $h(i);
  return s instanceof Vo ? s : Bo(s, n);
}
function jh(i, t) {
  const e = i.getDatasetMeta(t);
  return e && i.isDatasetVisible(t) ? e.dataset : null;
}
function $h(i) {
  const t = i.scale || {};
  return Je(t) ? Yh(i) : Uh(i);
}
function Uh(i) {
  const { scale: t = {}, fill: e } = i, n = Ih(e, t);
  if (z(n)) {
    const s = t.isHorizontal();
    return {
      x: s ? n : null,
      y: s ? null : n
    };
  }
  return null;
}
function Yh(i) {
  const { scale: t, fill: e } = i, n = t.options, s = t.getLabels().length, o = n.reverse ? t.max : t.min, a = Fh(e, t, o), r = [];
  if (n.grid.circular) {
    const l = t.getPointPositionForValue(0, o);
    return new Vo({
      x: l.x,
      y: l.y,
      radius: t.getDistanceFromCenterForValue(a)
    });
  }
  for (let l = 0; l < s; ++l)
    r.push(t.getPointPositionForValue(l, a));
  return r;
}
function vi(i, t, e) {
  const n = Hh(t), { chart: s, index: o, line: a, scale: r, axis: l } = t, c = a.options, h = c.fill, d = c.backgroundColor, { above: u = d, below: f = d } = h || {}, g = s.getDatasetMeta(o), p = bo(s, g);
  n && a.points.length && (Qe(i, Gh(e, g.iScale)), Xh(i, {
    line: a,
    target: n,
    above: u,
    below: f,
    area: e,
    scale: r,
    axis: l,
    clip: p
  }), Ze(i));
}
function Gh(i, t) {
  if (!t || Je(t))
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
function Xh(i, t) {
  const { line: e, target: n, above: s, below: o, area: a, scale: r, clip: l } = t, c = e._loop ? "angle" : t.axis;
  i.save();
  let h = o;
  o !== s && (c === "x" ? (rs(i, n, a.top), Mi(i, {
    line: e,
    target: n,
    color: s,
    scale: r,
    property: c,
    clip: l
  }), i.restore(), i.save(), rs(i, n, a.bottom)) : c === "y" && (ls(i, n, a.left), Mi(i, {
    line: e,
    target: n,
    color: o,
    scale: r,
    property: c,
    clip: l
  }), i.restore(), i.save(), ls(i, n, a.right), h = s)), Mi(i, {
    line: e,
    target: n,
    color: h,
    scale: r,
    property: c,
    clip: l
  }), i.restore();
}
function rs(i, t, e) {
  const { segments: n, points: s } = t;
  let o = !0, a = !1;
  i.beginPath();
  for (const r of n) {
    const { start: l, end: c } = r, h = s[l], d = s[si(l, c, s)];
    o ? (i.moveTo(h.x, h.y), o = !1) : (i.lineTo(h.x, e), i.lineTo(h.x, h.y)), a = !!t.pathSegment(i, r, {
      move: a
    }), a ? i.closePath() : i.lineTo(d.x, e);
  }
  i.lineTo(t.first().x, e), i.closePath(), i.clip();
}
function ls(i, t, e) {
  const { segments: n, points: s } = t;
  let o = !0, a = !1;
  i.beginPath();
  for (const r of n) {
    const { start: l, end: c } = r, h = s[l], d = s[si(l, c, s)];
    o ? (i.moveTo(h.x, h.y), o = !1) : (i.lineTo(e, h.y), i.lineTo(h.x, h.y)), a = !!t.pathSegment(i, r, {
      move: a
    }), a ? i.closePath() : i.lineTo(e, d.y);
  }
  i.lineTo(e, t.first().y), i.closePath(), i.clip();
}
function Mi(i, t) {
  const { line: e, target: n, property: s, color: o, scale: a, clip: r } = t, l = Oh(e, n, s);
  for (const { source: c, target: h, start: d, end: u } of l) {
    const { style: { backgroundColor: f = o } = {} } = c, g = n !== !0;
    i.save(), i.fillStyle = f, qh(i, a, r, g && Ri(s, d, u)), i.beginPath();
    const p = !!e.pathSegment(i, c);
    let m;
    if (g) {
      p ? i.closePath() : cs(i, n, u, s);
      const _ = !!n.pathSegment(i, h, {
        move: p,
        reverse: !0
      });
      m = p && _, m || cs(i, n, d, s);
    }
    i.closePath(), i.fill(m ? "evenodd" : "nonzero"), i.restore();
  }
}
function qh(i, t, e, n) {
  const s = t.chart.chartArea, { property: o, start: a, end: r } = n || {};
  if (o === "x" || o === "y") {
    let l, c, h, d;
    o === "x" ? (l = a, c = s.top, h = r, d = s.bottom) : (l = s.left, c = a, h = s.right, d = r), i.beginPath(), e && (l = Math.max(l, e.left), h = Math.min(h, e.right), c = Math.max(c, e.top), d = Math.min(d, e.bottom)), i.rect(l, c, h - l, d - c), i.clip();
  }
}
function cs(i, t, e, n) {
  const s = t.interpolate(e, n);
  s && i.lineTo(s.x, s.y);
}
var Kh = {
  id: "filler",
  afterDatasetsUpdate(i, t, e) {
    const n = (i.data.datasets || []).length, s = [];
    let o, a, r, l;
    for (a = 0; a < n; ++a)
      o = i.getDatasetMeta(a), r = o.dataset, l = null, r && r.options && r instanceof ni && (l = {
        visible: i.isDatasetVisible(a),
        index: a,
        fill: Eh(r, a, n),
        chart: i,
        axis: o.controller.options.indexAxis,
        scale: o.vScale,
        line: r
      }), o.$filler = l, s.push(l);
    for (a = 0; a < n; ++a)
      l = s[a], !(!l || l.fill === !1) && (l.fill = Lh(s, a, e.propagate));
  },
  beforeDraw(i, t, e) {
    const n = e.drawTime === "beforeDraw", s = i.getSortedVisibleDatasetMetas(), o = i.chartArea;
    for (let a = s.length - 1; a >= 0; --a) {
      const r = s[a].$filler;
      r && (r.line.updateControlPoints(o, r.axis), n && r.fill && vi(i.ctx, r, o));
    }
  },
  beforeDatasetsDraw(i, t, e) {
    if (e.drawTime !== "beforeDatasetsDraw")
      return;
    const n = i.getSortedVisibleDatasetMetas();
    for (let s = n.length - 1; s >= 0; --s) {
      const o = n[s].$filler;
      as(o) && vi(i.ctx, o, i.chartArea);
    }
  },
  beforeDatasetDraw(i, t, e) {
    const n = t.meta.$filler;
    !as(n) || e.drawTime !== "beforeDatasetDraw" || vi(i.ctx, n, i.chartArea);
  },
  defaults: {
    propagate: !0,
    drawTime: "beforeDatasetDraw"
  }
};
const Jh = (i, t) => {
  let { boxHeight: e = t, boxWidth: n = t } = i;
  return i.usePointStyle && (e = Math.min(e, t), n = i.pointStyleWidth || Math.min(n, t)), {
    boxWidth: n,
    boxHeight: e,
    itemHeight: Math.max(t, e)
  };
}, Qh = (i, t) => i !== null && t !== null && i.datasetIndex === t.datasetIndex && i.index === t.index;
function Zh(i, t, e, n, s, o) {
  const r = oo(s, i + e + n / 2, o, !1) - (s === "center" ? t / 2 : s === "right" ? t : 0), l = Math.min(i, r);
  return {
    left: l,
    width: Math.max(i + e, r + t) - l
  };
}
function hs(i, t) {
  return i ? i.textAlign || (i.textAlign = t) : t;
}
function ds({ layout: { font: i, boxWidth: t, boxHeight: e, itemHeight: n, usePointStyle: s }, rtlHelper: o, rtl: a }, r, l, c, h) {
  const d = i.size / 2, u = r.top, f = o.x(c), g = r._symbol, p = r._text;
  s ? (g.x = o.xPlus(f, t / 2), g.y = u + d) : (g.x = o.leftForLtr(f, t), g.y = u + Math.max((i.size - e) / 2, 0)), p.align = o.textAlign(l), p.x = o.x(oo(p.align, c + t + d, h, a)), p.y = u + n / 2;
}
function td({ layout: { font: i, boxWidth: t }, rtlHelper: e }, n, s, o, a) {
  const r = Zh(o, n._text.width, t, i.size, s, a);
  n.width = r.width, n.left = e.leftForLtr(e.x(r.left), n.width);
}
class us extends It {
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
    let e = B(t.generateLabels, [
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
    const n = t.labels, s = Y(n.font), o = this._computeTitleHeight(), a = this._labelLayout = {
      font: s,
      ...Jh(n, s.size),
      usePointStyle: n.usePointStyle,
      pointStyleWidth: n.pointStyleWidth
    };
    if (e.font = s.string, this.isHorizontal()) {
      const r = Math.min(this.maxWidth, t.maxWidth || 1 / 0);
      this.width = r, this.height = Math.min(this._fitRows(o, a, r) + 10, t.maxHeight || this.maxHeight);
    } else {
      const r = Math.min(this.maxHeight, t.maxHeight || 1 / 0);
      this.height = r;
      const l = Math.max(this._fitCols(o, a, r), this._computeTitleWidth()) + 10;
      this.width = Math.min(l, t.maxWidth || this.maxWidth);
    }
  }
  _fitRows(t, e, n) {
    const { ctx: s, legendItems: o, options: { labels: { padding: a } } } = this, { font: r, boxWidth: l, itemHeight: c } = e, h = r.size, d = this.legendHitBoxes = [], u = this.lineWidths = [
      0
    ];
    s.textAlign = "left", s.textBaseline = "middle";
    let f = 0, g = 0, p = 0;
    for (let m = 0; m < o.length; m++) {
      const _ = o[m], b = E(_.text), v = b ? fs(_, s) : s.measureText(_.text).width, x = l + h / 2 + v, y = b ? gs(c, _, r.lineHeight) : c;
      m > 0 && u[u.length - 1] + x + 2 * a > n && (u.push(0), g += p + a, p = 0, f++), p = Math.max(p, y), d[m] = {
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
      }, u[u.length - 1] += x + a;
    }
    return t + (o.length ? g + p + a : 0);
  }
  _fitCols(t, e, n) {
    const { font: s, boxWidth: o, itemHeight: a } = e, { ctx: r, options: { labels: { padding: l } } } = this, c = this.legendHitBoxes = [], h = this.columnSizes = [], d = n - t;
    let u = l, f = 0, g = 0, p = 0, m = 0;
    return this.legendItems.forEach((_, b) => {
      const v = fs(_, r), x = o + s.size / 2 + v, y = gs(a, _, s.lineHeight);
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
    const t = this._computeTitleHeight(), { legendHitBoxes: e, legendItems: n, options: { align: s, rtl: o, labels: { padding: a, textAlign: r } } } = this, l = te(o, this.left, this.width), c = {
      layout: this._labelLayout,
      rtlHelper: l,
      rtl: o
    };
    if (this.isHorizontal()) {
      let h = 0, d = ut(s, this.left + a, this.right - this.lineWidths[h]);
      for (let u = 0; u < e.length; u++) {
        const f = e[u];
        h !== f.row && (h = f.row, d = ut(s, this.left + a, this.right - this.lineWidths[h])), f.top += this.top + t + a, ds(c, f, hs(n[u], r), d, d + f.width), f.left = l.leftForLtr(l.x(d), f.width), d += f.width + a;
      }
    } else {
      let h = 0, d = ut(s, this.top + t + a, this.bottom - this.columnSizes[h].height);
      for (let u = 0; u < e.length; u++) {
        const f = e[u];
        f.col !== h && (h = f.col, d = ut(s, this.top + t + a, this.bottom - this.columnSizes[h].height)), f.top = d;
        const g = f.left + this.left + a, p = this._columnRight(g, h), m = hs(n[u], r);
        ds(c, f, m, g, p), td(c, f, m, g, p), d += f.height + a;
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
      Qe(t, this), this._draw(), Ze(t);
    }
  }
  _draw() {
    const { options: t, ctx: e, legendHitBoxes: n } = this, { font: s, boxWidth: o, boxHeight: a, usePointStyle: r, pointStyleWidth: l } = this._labelLayout, c = N.color, h = te(t.rtl, this.left, this.width);
    this.drawTitle(), e.textAlign = h.textAlign("left"), e.textBaseline = "middle", e.lineWidth = 0.5, e.font = s.string;
    const d = function(u, f, g) {
      if (isNaN(o) || o <= 0 || isNaN(a) || a < 0)
        return;
      e.save();
      const p = P(g.lineWidth, 1);
      if (e.fillStyle = P(g.fillStyle, c), e.lineCap = P(g.lineCap, "butt"), e.lineDashOffset = P(g.lineDashOffset, 0), e.lineJoin = P(g.lineJoin, "miter"), e.lineWidth = p, e.strokeStyle = P(g.strokeStyle, c), e.setLineDash(P(g.lineDash, [])), r) {
        const m = {
          radius: a * Math.SQRT2 / 2,
          pointStyle: g.pointStyle,
          rotation: g.rotation,
          borderWidth: p
        };
        Gs(e, m, u, f, l && o);
      } else {
        const m = Gt(g.borderRadius);
        e.beginPath(), Object.values(m).some((_) => _ !== 0) ? ye(e, {
          x: u,
          y: f,
          w: o,
          h: a,
          radius: m
        }) : e.rect(u, f, o, a), e.fill(), p !== 0 && e.stroke();
      }
      e.restore();
    };
    uo(this.ctx, t.textDirection), this.legendItems.forEach((u, f) => {
      const g = n[f];
      if (!g)
        return;
      const { _symbol: p, _text: m } = g;
      e.strokeStyle = u.fontColor, e.fillStyle = u.fontColor, d(p.x, p.y, u), Xt(e, u.text, m.x, m.y, s, {
        strikethrough: u.hidden,
        textAlign: m.align
      });
    }), fo(this.ctx);
  }
  drawTitle() {
    const t = this.options, e = t.title, n = Y(e.font), s = K(e.padding);
    if (!e.display)
      return;
    const o = te(t.rtl, this.left, this.width), a = this.ctx, r = e.position, l = n.size / 2, c = s.top + l;
    let h, d = this.left, u = this.width;
    if (this.isHorizontal())
      u = Math.max(...this.lineWidths), h = this.top + c, d = ut(t.align, d, this.right - u);
    else {
      const g = this.columnSizes.reduce((p, m) => Math.max(p, m.height), 0);
      h = c + ut(t.align, this.top, this.bottom - g - t.labels.padding - this._computeTitleHeight());
    }
    const f = ut(r, d + s.left, d + u - s.right);
    a.textAlign = o.textAlign(Xi(r)), a.textBaseline = "middle", a.strokeStyle = e.color, a.fillStyle = e.color, a.font = n.string, Xt(a, e.text, f, h, n);
  }
  _computeTitleHeight() {
    const t = this.options.title, e = Y(t.font), n = K(t.padding);
    return t.display ? e.lineHeight + n.height : 0;
  }
  _computeTitleWidth() {
    const { ctx: t, options: { title: e } } = this;
    if (!e.display)
      return 0;
    t.save(), t.font = Y(e.font).string;
    const n = E(e.text) ? e.text : [
      e.text
    ];
    let s = 0;
    for (const o of n)
      s = Math.max(s, t.measureText(o).width);
    return t.restore(), s + K(e.padding).width;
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
      const s = this._hoveredItem, o = Qh(s, n);
      s && !o && B(e.onLeave, [
        t,
        s,
        this
      ], this), this._hoveredItem = n, n && !o && B(e.onHover, [
        t,
        n,
        this
      ], this);
    } else n && B(e.onClick, [
      t,
      n,
      this
    ], this);
  }
}
function fs(i, t) {
  const e = i.text;
  if (!E(e))
    return t.measureText(e).width;
  let n = 0;
  for (const s of e)
    n = Math.max(n, t.measureText(s).width);
  return n;
}
function gs(i, t, e) {
  const n = t.text;
  return E(n) ? Math.max(i, e * n.length) : i;
}
function ed(i, t, e) {
  const n = i.type;
  if ((n === "mousemove" || n === "mouseout") && (t.onHover || t.onLeave))
    return !0;
  const s = t.events || e.options.events;
  return !!t.onClick && n !== "contextmenu" && js(i, s);
}
var id = {
  id: "legend",
  _element: us,
  start(i, t, e) {
    const n = i.legend = new us({
      ctx: i.ctx,
      options: e,
      chart: i
    });
    tt.configure(i, n, e), tt.addBox(i, n);
  },
  stop(i) {
    tt.removeBox(i, i.legend), delete i.legend;
  },
  beforeUpdate(i, t, e) {
    const n = i.legend;
    tt.configure(i, n, e), n.options = e;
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
        const t = i.data.datasets, { labels: { usePointStyle: e, pointStyle: n, textAlign: s, color: o, useBorderRadius: a, borderRadius: r } } = i.legend.options;
        return i._getSortedDatasetMetas().map((l) => {
          const c = l.controller.getStyle(e ? 0 : void 0), h = K(c.borderWidth), d = n || c.pointStyle, u = e && d === "line" ? l.controller.getStyle(void 0) : c;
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
            borderRadius: a && (r || c.borderRadius),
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
class en extends It {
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
    const s = E(n.text) ? n.text.length : 1;
    this._padding = K(n.padding);
    const o = s * Y(n.font).lineHeight + this._padding.height;
    this.isHorizontal() ? this.height = o : this.width = o;
  }
  isHorizontal() {
    const t = this.options.position;
    return t === "top" || t === "bottom";
  }
  _drawArgs(t) {
    const { top: e, left: n, bottom: s, right: o, options: a } = this, r = a.align;
    let l = 0, c, h, d;
    return this.isHorizontal() ? (h = ut(r, n, o), d = e + t, c = o - n) : (a.position === "left" ? (h = n + t, d = ut(r, s, e), l = R * -0.5) : (h = o - t, d = ut(r, e, s), l = R * 0.5), c = s - e), {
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
    const n = Y(e.font), o = n.lineHeight / 2 + this._padding.top, { titleX: a, titleY: r, maxWidth: l, rotation: c } = this._drawArgs(o);
    Xt(t, e.text, 0, 0, n, {
      color: e.color,
      maxWidth: l,
      rotation: c,
      textAlign: Xi(e.align),
      textBaseline: "middle",
      translation: [
        a,
        r
      ]
    });
  }
}
function nd(i, t) {
  const e = new en({
    ctx: i.ctx,
    options: t,
    chart: i
  });
  tt.configure(i, e, t), tt.addBox(i, e), i.titleBlock = e;
}
var sd = {
  id: "title",
  _element: en,
  start(i, t, e) {
    nd(i, e);
  },
  stop(i) {
    const t = i.titleBlock;
    tt.removeBox(i, t), delete i.titleBlock;
  },
  beforeUpdate(i, t, e) {
    const n = i.titleBlock;
    tt.configure(i, n, e), n.options = e;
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
const Re = /* @__PURE__ */ new WeakMap();
var od = {
  id: "subtitle",
  start(i, t, e) {
    const n = new en({
      ctx: i.ctx,
      options: e,
      chart: i
    });
    tt.configure(i, n, e), tt.addBox(i, n), Re.set(i, n);
  },
  stop(i) {
    tt.removeBox(i, Re.get(i)), Re.delete(i);
  },
  beforeUpdate(i, t, e) {
    const n = Re.get(i);
    tt.configure(i, n, e), n.options = e;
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
function ps(i) {
  return i && i.chart ? i.chart.chartArea : void 0;
}
function ad(i, t) {
  return t && i._getAreaCenter && i._getAreaCenter(t) || i.getCenterPoint();
}
function ms(i, t) {
  const e = i.tooltipPosition(), n = t && i._getAreaCenter && i._getAreaCenter(t);
  if (!n)
    return e;
  const s = i.getCenterPoint(), o = {
    x: 2 * s.x - e.x,
    y: 2 * s.y - e.y
  };
  return _t(e, t) && _t(o, t) ? e : n;
}
const Qt = {
  average(i) {
    if (!i.length)
      return !1;
    const t = ps(this);
    let e, n, s = /* @__PURE__ */ new Set(), o = 0, a = 0;
    for (e = 0, n = i.length; e < n; ++e) {
      const l = i[e].element;
      if (l && l.hasValue()) {
        const c = ms(l, t);
        s.add(c.x), o += c.y, ++a;
      }
    }
    return a === 0 || s.size === 0 ? !1 : {
      x: [
        ...s
      ].reduce((l, c) => l + c) / s.size,
      y: o / a
    };
  },
  nearest(i, t) {
    if (!i.length)
      return !1;
    const e = ps(this);
    let n = t.x, s = t.y, o = Number.POSITIVE_INFINITY, a, r, l;
    for (a = 0, r = i.length; a < r; ++a) {
      const c = i[a].element;
      if (c && c.hasValue()) {
        const h = ad(c, e), d = Ci(t, h);
        d < o && (o = d, l = c);
      }
    }
    if (l) {
      const c = ms(l, e);
      n = c.x, s = c.y;
    }
    return {
      x: n,
      y: s
    };
  }
};
function yt(i, t) {
  return t && (E(t) ? Array.prototype.push.apply(i, t) : i.push(t)), i;
}
function Pt(i) {
  return (typeof i == "string" || i instanceof String) && i.indexOf(`
`) > -1 ? i.split(`
`) : i;
}
function rd(i, t) {
  const { element: e, datasetIndex: n, index: s } = t, o = i.getDatasetMeta(n).controller, { label: a, value: r } = o.getLabelAndValue(s);
  return {
    chart: i,
    label: a,
    parsed: o.getParsed(s),
    raw: i.data.datasets[n].data[s],
    formattedValue: r,
    dataset: o.getDataset(),
    dataIndex: s,
    datasetIndex: n,
    element: e
  };
}
function bs(i, t) {
  const e = i.chart.ctx, { body: n, footer: s, title: o } = i, { boxWidth: a, boxHeight: r } = t, l = Y(t.bodyFont), c = Y(t.titleFont), h = Y(t.footerFont), d = o.length, u = s.length, f = n.length, g = K(t.padding);
  let p = g.height, m = 0, _ = n.reduce((x, y) => x + y.before.length + y.lines.length + y.after.length, 0);
  if (_ += i.beforeBody.length + i.afterBody.length, d && (p += d * c.lineHeight + (d - 1) * t.titleSpacing + t.titleMarginBottom), _) {
    const x = t.displayColors ? Math.max(r, l.lineHeight) : l.lineHeight;
    p += f * x + (_ - f) * l.lineHeight + (_ - 1) * t.bodySpacing;
  }
  u && (p += t.footerMarginTop + u * h.lineHeight + (u - 1) * t.footerSpacing);
  let b = 0;
  const v = function(x) {
    m = Math.max(m, e.measureText(x).width + b);
  };
  return e.save(), e.font = c.string, F(i.title, v), e.font = l.string, F(i.beforeBody.concat(i.afterBody), v), b = t.displayColors ? a + 2 + t.boxPadding : 0, F(n, (x) => {
    F(x.before, v), F(x.lines, v), F(x.after, v);
  }), b = 0, e.font = h.string, F(i.footer, v), e.restore(), m += g.width, {
    width: m,
    height: p
  };
}
function ld(i, t) {
  const { y: e, height: n } = t;
  return e < n / 2 ? "top" : e > i.height - n / 2 ? "bottom" : "center";
}
function cd(i, t, e, n) {
  const { x: s, width: o } = n, a = e.caretSize + e.caretPadding;
  if (i === "left" && s + o + a > t.width || i === "right" && s - o - a < 0)
    return !0;
}
function hd(i, t, e, n) {
  const { x: s, width: o } = e, { width: a, chartArea: { left: r, right: l } } = i;
  let c = "center";
  return n === "center" ? c = s <= (r + l) / 2 ? "left" : "right" : s <= o / 2 ? c = "left" : s >= a - o / 2 && (c = "right"), cd(c, i, t, e) && (c = "center"), c;
}
function _s(i, t, e) {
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
function xs(i, t, e, n) {
  const { caretSize: s, caretPadding: o, cornerRadius: a } = i, { xAlign: r, yAlign: l } = e, c = s + o, { topLeft: h, topRight: d, bottomLeft: u, bottomRight: f } = Gt(a);
  let g = dd(t, r);
  const p = ud(t, l, c);
  return l === "center" ? r === "left" ? g += c : r === "right" && (g -= c) : r === "left" ? g -= Math.max(h, u) + s : r === "right" && (g += Math.max(d, f) + s), {
    x: X(g, 0, n.width - t.width),
    y: X(p, 0, n.height - t.height)
  };
}
function Ie(i, t, e) {
  const n = K(e.padding);
  return t === "center" ? i.x + i.width / 2 : t === "right" ? i.x + i.width - n.right : i.x + n.left;
}
function ys(i) {
  return yt([], Pt(i));
}
function fd(i, t, e) {
  return Vt(i, {
    tooltip: t,
    tooltipItems: e,
    type: "tooltip"
  });
}
function vs(i, t) {
  const e = t && t.dataset && t.dataset.tooltip && t.dataset.tooltip.callbacks;
  return e ? i.override(e) : i;
}
const No = {
  beforeTitle: Dt,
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
  afterTitle: Dt,
  beforeBody: Dt,
  beforeLabel: Dt,
  label(i) {
    if (this && this.options && this.options.mode === "dataset")
      return i.label + ": " + i.formattedValue || i.formattedValue;
    let t = i.dataset.label || "";
    t && (t += ": ");
    const e = i.formattedValue;
    return L(e) || (t += e), t;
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
  afterLabel: Dt,
  afterBody: Dt,
  beforeFooter: Dt,
  footer: Dt,
  afterFooter: Dt
};
function at(i, t, e, n) {
  const s = i[t].call(e, n);
  return typeof s > "u" ? No[t].call(e, n) : s;
}
class Ms extends It {
  static positioners = Qt;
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
    const e = this.chart, n = this.options.setContext(this.getContext()), s = n.enabled && e.options.animation && n.animations, o = new _o(this.chart, s);
    return s._cacheable && (this._cachedAnimations = Object.freeze(o)), o;
  }
  getContext() {
    return this.$context || (this.$context = fd(this.chart.getContext(), this, this._tooltipItems));
  }
  getTitle(t, e) {
    const { callbacks: n } = e, s = at(n, "beforeTitle", this, t), o = at(n, "title", this, t), a = at(n, "afterTitle", this, t);
    let r = [];
    return r = yt(r, Pt(s)), r = yt(r, Pt(o)), r = yt(r, Pt(a)), r;
  }
  getBeforeBody(t, e) {
    return ys(at(e.callbacks, "beforeBody", this, t));
  }
  getBody(t, e) {
    const { callbacks: n } = e, s = [];
    return F(t, (o) => {
      const a = {
        before: [],
        lines: [],
        after: []
      }, r = vs(n, o);
      yt(a.before, Pt(at(r, "beforeLabel", this, o))), yt(a.lines, at(r, "label", this, o)), yt(a.after, Pt(at(r, "afterLabel", this, o))), s.push(a);
    }), s;
  }
  getAfterBody(t, e) {
    return ys(at(e.callbacks, "afterBody", this, t));
  }
  getFooter(t, e) {
    const { callbacks: n } = e, s = at(n, "beforeFooter", this, t), o = at(n, "footer", this, t), a = at(n, "afterFooter", this, t);
    let r = [];
    return r = yt(r, Pt(s)), r = yt(r, Pt(o)), r = yt(r, Pt(a)), r;
  }
  _createItems(t) {
    const e = this._active, n = this.chart.data, s = [], o = [], a = [];
    let r = [], l, c;
    for (l = 0, c = e.length; l < c; ++l)
      r.push(rd(this.chart, e[l]));
    return t.filter && (r = r.filter((h, d, u) => t.filter(h, d, u, n))), t.itemSort && (r = r.sort((h, d) => t.itemSort(h, d, n))), F(r, (h) => {
      const d = vs(t.callbacks, h);
      s.push(at(d, "labelColor", this, h)), o.push(at(d, "labelPointStyle", this, h)), a.push(at(d, "labelTextColor", this, h));
    }), this.labelColors = s, this.labelPointStyles = o, this.labelTextColors = a, this.dataPoints = r, r;
  }
  update(t, e) {
    const n = this.options.setContext(this.getContext()), s = this._active;
    let o, a = [];
    if (s.length && (a = this._createItems(n)), a.length) {
      const r = Qt[n.position].call(this, s, this._eventPosition);
      this.title = this.getTitle(a, n), this.beforeBody = this.getBeforeBody(a, n), this.body = this.getBody(a, n), this.afterBody = this.getAfterBody(a, n), this.footer = this.getFooter(a, n);
      const l = this._size = bs(this, n), c = Object.assign({}, r, l), h = _s(this.chart, n, c), d = xs(n, c, h, this.chart);
      this.xAlign = h.xAlign, this.yAlign = h.yAlign, o = {
        opacity: 1,
        x: d.x,
        y: d.y,
        width: l.width,
        height: l.height,
        caretX: r.x,
        caretY: r.y
      };
    } else {
      if (s.length) {
        this.title = [], this.beforeBody = [], this.body = [], this.afterBody = [], this.footer = [];
        const r = Qt[n.position].call(this, s, this._eventPosition);
        r !== !1 && (this.caretX = r.x, this.caretY = r.y);
      }
      this.opacity !== 0 && (o = {
        opacity: 0
      });
    }
    this._tooltipItems = a, this.$context = void 0, o && this._resolveAnimations().update(this, o), t && n.external && n.external.call(this, {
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
    const { xAlign: s, yAlign: o } = this, { caretSize: a, cornerRadius: r } = n, { topLeft: l, topRight: c, bottomLeft: h, bottomRight: d } = Gt(r), { x: u, y: f } = t, { width: g, height: p } = e;
    let m, _, b, v, x, y;
    return o === "center" ? (x = f + p / 2, s === "left" ? (m = u, _ = m - a, v = x + a, y = x - a) : (m = u + g, _ = m + a, v = x - a, y = x + a), b = m) : (s === "left" ? _ = u + Math.max(l, h) + a : s === "right" ? _ = u + g - Math.max(c, d) - a : _ = this.caretX, o === "top" ? (v = f, x = v - a, m = _ - a, b = _ + a) : (v = f + p, x = v + a, m = _ + a, b = _ - a), y = v), {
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
    let a, r, l;
    if (o) {
      const c = te(n.rtl, this.x, this.width);
      for (t.x = Ie(this, n.titleAlign, n), e.textAlign = c.textAlign(n.titleAlign), e.textBaseline = "middle", a = Y(n.titleFont), r = n.titleSpacing, e.fillStyle = n.titleColor, e.font = a.string, l = 0; l < o; ++l)
        e.fillText(s[l], c.x(t.x), t.y + a.lineHeight / 2), t.y += a.lineHeight + r, l + 1 === o && (t.y += n.titleMarginBottom - r);
    }
  }
  _drawColorBox(t, e, n, s, o) {
    const a = this.labelColors[n], r = this.labelPointStyles[n], { boxHeight: l, boxWidth: c } = o, h = Y(o.bodyFont), d = Ie(this, "left", o), u = s.x(d), f = l < h.lineHeight ? (h.lineHeight - l) / 2 : 0, g = e.y + f;
    if (o.usePointStyle) {
      const p = {
        radius: Math.min(c, l) / 2,
        pointStyle: r.pointStyle,
        rotation: r.rotation,
        borderWidth: 1
      }, m = s.leftForLtr(u, c) + c / 2, _ = g + l / 2;
      t.strokeStyle = o.multiKeyBackground, t.fillStyle = o.multiKeyBackground, Di(t, p, m, _), t.strokeStyle = a.borderColor, t.fillStyle = a.backgroundColor, Di(t, p, m, _);
    } else {
      t.lineWidth = O(a.borderWidth) ? Math.max(...Object.values(a.borderWidth)) : a.borderWidth || 1, t.strokeStyle = a.borderColor, t.setLineDash(a.borderDash || []), t.lineDashOffset = a.borderDashOffset || 0;
      const p = s.leftForLtr(u, c), m = s.leftForLtr(s.xPlus(u, 1), c - 2), _ = Gt(a.borderRadius);
      Object.values(_).some((b) => b !== 0) ? (t.beginPath(), t.fillStyle = o.multiKeyBackground, ye(t, {
        x: p,
        y: g,
        w: c,
        h: l,
        radius: _
      }), t.fill(), t.stroke(), t.fillStyle = a.backgroundColor, t.beginPath(), ye(t, {
        x: m,
        y: g + 1,
        w: c - 2,
        h: l - 2,
        radius: _
      }), t.fill()) : (t.fillStyle = o.multiKeyBackground, t.fillRect(p, g, c, l), t.strokeRect(p, g, c, l), t.fillStyle = a.backgroundColor, t.fillRect(m, g + 1, c - 2, l - 2));
    }
    t.fillStyle = this.labelTextColors[n];
  }
  drawBody(t, e, n) {
    const { body: s } = this, { bodySpacing: o, bodyAlign: a, displayColors: r, boxHeight: l, boxWidth: c, boxPadding: h } = n, d = Y(n.bodyFont);
    let u = d.lineHeight, f = 0;
    const g = te(n.rtl, this.x, this.width), p = function(k) {
      e.fillText(k, g.x(t.x + f), t.y + u / 2), t.y += u + o;
    }, m = g.textAlign(a);
    let _, b, v, x, y, w, M;
    for (e.textAlign = a, e.textBaseline = "middle", e.font = d.string, t.x = Ie(this, m, n), e.fillStyle = n.bodyColor, F(this.beforeBody, p), f = r && m !== "right" ? a === "center" ? c / 2 + h : c + 2 + h : 0, x = 0, w = s.length; x < w; ++x) {
      for (_ = s[x], b = this.labelTextColors[x], e.fillStyle = b, F(_.before, p), v = _.lines, r && v.length && (this._drawColorBox(e, t, x, g, n), u = Math.max(d.lineHeight, l)), y = 0, M = v.length; y < M; ++y)
        p(v[y]), u = d.lineHeight;
      F(_.after, p);
    }
    f = 0, u = d.lineHeight, F(this.afterBody, p), t.y -= o;
  }
  drawFooter(t, e, n) {
    const s = this.footer, o = s.length;
    let a, r;
    if (o) {
      const l = te(n.rtl, this.x, this.width);
      for (t.x = Ie(this, n.footerAlign, n), t.y += n.footerMarginTop, e.textAlign = l.textAlign(n.footerAlign), e.textBaseline = "middle", a = Y(n.footerFont), e.fillStyle = n.footerColor, e.font = a.string, r = 0; r < o; ++r)
        e.fillText(s[r], l.x(t.x), t.y + a.lineHeight / 2), t.y += a.lineHeight + n.footerSpacing;
    }
  }
  drawBackground(t, e, n, s) {
    const { xAlign: o, yAlign: a } = this, { x: r, y: l } = t, { width: c, height: h } = n, { topLeft: d, topRight: u, bottomLeft: f, bottomRight: g } = Gt(s.cornerRadius);
    e.fillStyle = s.backgroundColor, e.strokeStyle = s.borderColor, e.lineWidth = s.borderWidth, e.beginPath(), e.moveTo(r + d, l), a === "top" && this.drawCaret(t, e, n, s), e.lineTo(r + c - u, l), e.quadraticCurveTo(r + c, l, r + c, l + u), a === "center" && o === "right" && this.drawCaret(t, e, n, s), e.lineTo(r + c, l + h - g), e.quadraticCurveTo(r + c, l + h, r + c - g, l + h), a === "bottom" && this.drawCaret(t, e, n, s), e.lineTo(r + f, l + h), e.quadraticCurveTo(r, l + h, r, l + h - f), a === "center" && o === "left" && this.drawCaret(t, e, n, s), e.lineTo(r, l + d), e.quadraticCurveTo(r, l, r + d, l), e.closePath(), e.fill(), s.borderWidth > 0 && e.stroke();
  }
  _updateAnimationTarget(t) {
    const e = this.chart, n = this.$animations, s = n && n.x, o = n && n.y;
    if (s || o) {
      const a = Qt[t.position].call(this, this._active, this._eventPosition);
      if (!a)
        return;
      const r = this._size = bs(this, t), l = Object.assign({}, a, this._size), c = _s(e, t, l), h = xs(t, l, c, e);
      (s._to !== h.x || o._to !== h.y) && (this.xAlign = c.xAlign, this.yAlign = c.yAlign, this.width = r.width, this.height = r.height, this.caretX = a.x, this.caretY = a.y, this._resolveAnimations().update(this, h));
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
    const a = K(e.padding), r = this.title.length || this.beforeBody.length || this.body.length || this.afterBody.length || this.footer.length;
    e.enabled && r && (t.save(), t.globalAlpha = n, this.drawBackground(o, t, s, e), uo(t, e.textDirection), o.y += a.top, this.drawTitle(o, t, e), this.drawBody(o, t, e), this.drawFooter(o, t, e), fo(t), t.restore());
  }
  _dropHiddenActive() {
    const t = this._active, e = this.chart._filterActive(t);
    e.length !== t.length && (this._active = e, (this.options.enabled || this.options.external) && this.update(!0));
  }
  getActiveElements() {
    return this._active || [];
  }
  setActiveElements(t, e) {
    const n = this._active, s = t.map(({ datasetIndex: r, index: l }) => {
      const c = this.chart.getDatasetMeta(r);
      if (!c)
        throw new Error("Cannot find a dataset at index " + r);
      return {
        datasetIndex: r,
        element: c.data[l],
        index: l
      };
    }).filter(({ element: r }) => r);
    this._activeSetByCode = !0;
    const o = !We(n, s), a = this._positionChanged(s, e);
    (o || a) && (this._active = s, this._eventPosition = e, this._ignoreReplayEvents = !0, this.update(!0));
  }
  handleEvent(t, e, n = !0) {
    if (e && this._ignoreReplayEvents)
      return !1;
    this._ignoreReplayEvents = !1;
    const s = this.options, o = this._active || [], a = this._getActiveElements(t, o, e, n), r = this._positionChanged(a, t), l = !We(a, o), c = e || l || r;
    return $s(n, e, l) && (this._activeSetByCode = !1), c && (this._active = a, (s.enabled || s.external) && (this._eventPosition = {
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
    const a = this.chart.getElementsAtEventForMode(t, o.mode, o, n);
    return o.reverse && a.reverse(), a;
  }
  _positionChanged(t, e) {
    const { caretX: n, caretY: s, options: o } = this, a = Qt[o.position].call(this, t, e);
    return a !== !1 && (n !== a.x || s !== a.y);
  }
}
var gd = {
  id: "tooltip",
  _element: Ms,
  positioners: Qt,
  afterInit(i, t, e) {
    e && (i.tooltip = new Ms({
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
    callbacks: No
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
  Filler: Kh,
  Legend: id,
  SubTitle: od,
  Title: sd,
  Tooltip: gd
});
const Ii = (i, t) => i === t || E(i) && E(t) && i.length === t.length && i.every((e, n) => e === t[n]);
function ws(i, t, e) {
  if (!E(t))
    return e ? i.lastIndexOf(t) : i.indexOf(t);
  if (!e)
    return i.findIndex((s) => Ii(s, t));
  let n = i.length - 1;
  for (; n >= 0 && !Ii(i[n], t); )
    n--;
  return n;
}
const md = (i, t, e) => (typeof t == "string" || E(t) ? e = i.push(t) - 1 : isNaN(t) && (e = null), e);
function bd(i, t, e) {
  const n = ws(i, t);
  if (n === -1)
    return md(i, t, e);
  const s = ws(i, t, !0);
  return n !== s ? e : n;
}
const _d = (i, t) => i === null ? null : X(Math.round(i), 0, t);
function ks(i) {
  const t = this.getLabels();
  return i >= 0 && i < t.length ? t[i] : i;
}
class xd extends Kt {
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
    if (L(t))
      return null;
    const n = this.getLabels();
    return e = isFinite(e) && Ii(n[e], t) ? e : bd(n, t, P(e, t)), _d(e, n.length - 1);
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
    for (let a = t; a <= e; a++)
      s.push({
        value: a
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
function Ss(i, t, e) {
  const n = Math.max((Math.abs(t) + Math.abs(i)) / e * 2 * Number.EPSILON, 1e-14);
  return Ea((t - i) / e, n);
}
function yd(i, t) {
  const e = [], { bounds: s, step: o, min: a, max: r, precision: l, count: c, maxTicks: h, maxDigits: d, includeBounds: u } = i, f = o || 1, g = h - 1, { min: p, max: m } = t, _ = !L(a), b = !L(r), v = !L(c), x = (m - p) / (d + 1);
  let y = hn((m - p) / g / f) * f, w, M, k, S;
  if (y < 1e-14 && !_ && !b)
    return [
      {
        value: p
      },
      {
        value: m
      }
    ];
  if (S = Math.ceil(m / y) - Math.floor(p / y), S > g && (y = hn(S * y / g / f) * f), L(l) || (w = Math.pow(10, l), y = Math.ceil(y * w) / w), s === "ticks") {
    const A = Math.pow(10, li(y));
    M = it(Math.round(Math.floor(p / y) * y * A) / A, p), k = it(Math.round(Math.ceil(m / y) * y * A) / A, m);
  } else
    M = p, k = m;
  if (_ && b && o && Ss(a, r, o) ? (S = Math.round(Math.min((r - a) / y, h)), y = (r - a) / S, M = a, k = r) : v ? (M = _ ? a : M, k = b ? r : k, S = c - 1, y = (k - M) / S) : (S = (k - M) / y, Ss(M, k, y) ? S = Math.round(S) : S = Math.ceil(S)), !z(S) || !z(y))
    return [
      {
        value: M
      },
      {
        value: k
      }
    ];
  const C = Math.max(li(y), li(M));
  if (w = Math.pow(10, L(l) ? C : l), !z(Math.max(Math.abs(M), Math.abs(k)) * w))
    return [
      {
        value: M
      },
      {
        value: k
      }
    ];
  M = Math.round(M * w) / w, k = Math.round(k * w) / w;
  let D = 0;
  for (_ && (u && M !== a ? (e.push({
    value: a
  }), M < a && D++, $e(Math.round((M + D * y) * w) / w, a, Cs(a, x, i)) && D++) : M < a && D++); D < S; ++D) {
    const A = Math.round((M + D * y) * w) / w;
    if (b && A > r)
      break;
    e.push({
      value: A
    });
  }
  return b && u && k !== r ? e.length && $e(e[e.length - 1].value, r, Cs(r, x, i)) ? e[e.length - 1].value = r : e.push({
    value: r
  }) : (!b || k === r) && (!e.length || e[e.length - 1].value !== k) && e.push({
    value: k
  }), e;
}
function Cs(i, t, { horizontal: e, minRotation: n }) {
  const s = bt(n), o = (e ? Math.sin(s) : Math.cos(s)) || 1e-3, a = 0.75 * t * ("" + i).length;
  return Math.min(t / o, a);
}
class qe extends Kt {
  constructor(t) {
    super(t), this.start = void 0, this.end = void 0, this._startValue = void 0, this._endValue = void 0, this._valueRange = 0;
  }
  parse(t, e) {
    return L(t) || (typeof t == "number" || t instanceof Number) && !z(+t) ? null : +t;
  }
  handleTickRangeOptions() {
    const { beginAtZero: t } = this.options, { minDefined: e, maxDefined: n } = this.getUserBounds();
    let { min: s, max: o } = this;
    const a = (l) => s = e ? s : l, r = (l) => o = n ? o : l;
    if (t) {
      const l = kt(s), c = kt(o);
      l < 0 && c < 0 ? r(0) : l > 0 && c > 0 && a(0);
    }
    if (s === o) {
      let l = o === 0 ? 1 : Math.abs(o * 0.05);
      r(o + l), t || a(s - l);
    }
    this.min = s, this.max = o;
  }
  getTickLimit() {
    const t = this.options.ticks;
    let { maxTicksLimit: e, stepSize: n } = t, s;
    if (n) {
      const { min: o, max: a } = this._range || this;
      s = Math.ceil(a / n) - Math.floor(o / n) + 1, s > 1e3 && (console.warn(`scales.${this.id}.ticks.stepSize: ${n} would result generating up to ${s} ticks. Limiting to 1000.`), s = 1e3);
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
    }, o = this._range || this, a = yd(s, o);
    return t.bounds === "ticks" && Us(a, this, "value"), t.reverse ? (a.reverse(), this.start = this.max, this.end = this.min) : (this.start = this.min, this.end = this.max), a;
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
    return se(t, this.chart.options.locale, this.options.ticks.format);
  }
}
class vd extends qe {
  static id = "linear";
  static defaults = {
    ticks: {
      callback: ei.formatters.numeric
    }
  };
  determineDataLimits() {
    const { min: t, max: e } = this.getMinMax(!0);
    this.min = z(t) ? t : 0, this.max = z(e) ? e : 1, this.handleTickRangeOptions();
  }
  computeTickLimit() {
    const t = this.isHorizontal(), e = t ? this.width : this.height, n = bt(this.options.ticks.minRotation), s = (t ? Math.sin(n) : Math.cos(n)) || 1e-3, o = this._resolveTickFontOptions(0);
    return Math.ceil(e / Math.min(40, o.lineHeight / s));
  }
  getPixelForValue(t) {
    return t === null ? NaN : this.getPixelForDecimal((t - this._startValue) / this._valueRange);
  }
  getValueForPixel(t) {
    return this._startValue + this.getDecimalForPixel(t) * this._valueRange;
  }
}
const Me = (i) => Math.floor(Tt(i)), $t = (i, t) => Math.pow(10, Me(i) + t);
function Ds(i) {
  return i / Math.pow(10, Me(i)) === 1;
}
function As(i, t, e) {
  const n = Math.pow(10, e), s = Math.floor(i / n);
  return Math.ceil(t / n) - s;
}
function Md(i, t) {
  const e = t - i;
  let n = Me(e);
  for (; As(i, t, n) > 10; )
    n++;
  for (; As(i, t, n) < 10; )
    n--;
  return Math.min(n, Me(i));
}
function wd(i, { min: t, max: e }) {
  t = it(i.min, t);
  const n = [], s = Me(t);
  let o = Md(t, e), a = o < 0 ? Math.pow(10, Math.abs(o)) : 1;
  const r = Math.pow(10, o), l = s > o ? Math.pow(10, s) : 0, c = Math.round((t - l) * a), h = Math.floor((t - l) / r / 10) * r * 10;
  let d = Math.floor((c - Math.round(h * a)) / Math.round(r * a)), u = it(i.min, Math.round((l + h + d * Math.pow(10, o)) * a) / a);
  for (; u < e; )
    n.push({
      value: u,
      major: Ds(u),
      significand: d
    }), d >= 10 ? d = d < 15 ? 15 : 20 : d++, d >= 20 && (o++, d = 2, a = o >= 0 ? 1 : a), u = Math.round((l + h + d * Math.pow(10, o)) * a) / a;
  const f = it(i.max, u);
  return n.push({
    value: f,
    major: Ds(f),
    significand: d
  }), n;
}
class kd extends Kt {
  static id = "logarithmic";
  static defaults = {
    ticks: {
      callback: ei.formatters.logarithmic,
      major: {
        enabled: !0
      }
    }
  };
  constructor(t) {
    super(t), this.start = void 0, this.end = void 0, this._startValue = void 0, this._valueRange = 0;
  }
  parse(t, e) {
    const n = qe.prototype.parse.apply(this, [
      t,
      e
    ]);
    if (n === 0) {
      this._zero = !0;
      return;
    }
    return z(n) && n > 0 ? n : null;
  }
  determineDataLimits() {
    const { min: t, max: e } = this.getMinMax(!0);
    this.min = z(t) ? Math.max(0, t) : null, this.max = z(e) ? Math.max(0, e) : null, this.options.beginAtZero && (this._zero = !0), this._zero && this.min !== this._suggestedMin && !z(this._userMin) && (this.min = t === $t(this.min, 0) ? $t(this.min, -1) : $t(this.min, 0)), this.handleTickRangeOptions();
  }
  handleTickRangeOptions() {
    const { minDefined: t, maxDefined: e } = this.getUserBounds();
    let n = this.min, s = this.max;
    const o = (r) => n = t ? n : r, a = (r) => s = e ? s : r;
    n === s && (n <= 0 ? (o(1), a(10)) : (o($t(n, -1)), a($t(s, 1)))), n <= 0 && o($t(s, -1)), s <= 0 && a($t(n, 1)), this.min = n, this.max = s;
  }
  buildTicks() {
    const t = this.options, e = {
      min: this._userMin,
      max: this._userMax
    }, n = wd(e, this);
    return t.bounds === "ticks" && Us(n, this, "value"), t.reverse ? (n.reverse(), this.start = this.max, this.end = this.min) : (this.start = this.min, this.end = this.max), n;
  }
  getLabelForValue(t) {
    return t === void 0 ? "0" : se(t, this.chart.options.locale, this.options.ticks.format);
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
function Fi(i) {
  const t = i.ticks;
  if (t.display && i.display) {
    const e = K(t.backdropPadding);
    return P(t.font && t.font.size, N.font.size) + e.height;
  }
  return 0;
}
function Sd(i, t, e) {
  return e = E(e) ? e : [
    e
  ], {
    w: za(i, t.string, e),
    h: e.length * t.lineHeight
  };
}
function Ps(i, t, e, n, s) {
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
  }, e = Object.assign({}, t), n = [], s = [], o = i._pointLabels.length, a = i.options.pointLabels, r = a.centerPointLabels ? R / o : 0;
  for (let l = 0; l < o; l++) {
    const c = a.setContext(i.getPointLabelContext(l));
    s[l] = c.padding;
    const h = i.getPointPosition(l, i.drawingArea + s[l], r), d = Y(c.font), u = Sd(i.ctx, d, i._pointLabels[l]);
    n[l] = u;
    const f = Z(i.getIndexAngle(l) + r), g = Math.round(ji(f)), p = Ps(g, h.x, u.w, 0, 180), m = Ps(g, h.y, u.h, 90, 270);
    Dd(e, t, f, p, m);
  }
  i.setCenterPoint(t.l - e.l, e.r - t.r, t.t - e.t, e.b - t.b), i._pointLabelItems = Od(i, n, s);
}
function Dd(i, t, e, n, s) {
  const o = Math.abs(Math.sin(e)), a = Math.abs(Math.cos(e));
  let r = 0, l = 0;
  n.start < t.l ? (r = (t.l - n.start) / o, i.l = Math.min(i.l, t.l - r)) : n.end > t.r && (r = (n.end - t.r) / o, i.r = Math.max(i.r, t.r + r)), s.start < t.t ? (l = (t.t - s.start) / a, i.t = Math.min(i.t, t.t - l)) : s.end > t.b && (l = (s.end - t.b) / a, i.b = Math.max(i.b, t.b + l));
}
function Ad(i, t, e) {
  const n = i.drawingArea, { extra: s, additionalAngle: o, padding: a, size: r } = e, l = i.getPointPosition(t, n + s + a, o), c = Math.round(ji(Z(l.angle + $))), h = Ed(l.y, r.h, c), d = Td(c), u = Ld(l.x, r.w, d);
  return {
    visible: !0,
    x: l.x,
    y: h,
    textAlign: d,
    left: u,
    top: h,
    right: u + r.w,
    bottom: h + r.h
  };
}
function Pd(i, t) {
  if (!t)
    return !0;
  const { left: e, top: n, right: s, bottom: o } = i;
  return !(_t({
    x: e,
    y: n
  }, t) || _t({
    x: e,
    y: o
  }, t) || _t({
    x: s,
    y: n
  }, t) || _t({
    x: s,
    y: o
  }, t));
}
function Od(i, t, e) {
  const n = [], s = i._pointLabels.length, o = i.options, { centerPointLabels: a, display: r } = o.pointLabels, l = {
    extra: Fi(o) / 2,
    additionalAngle: a ? R / s : 0
  };
  let c;
  for (let h = 0; h < s; h++) {
    l.padding = e[h], l.size = t[h];
    const d = Ad(i, h, l);
    n.push(d), r === "auto" && (d.visible = Pd(d, c), d.visible && (c = d));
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
  const { left: n, top: s, right: o, bottom: a } = e, { backdropColor: r } = t;
  if (!L(r)) {
    const l = Gt(t.borderRadius), c = K(t.backdropPadding);
    i.fillStyle = r;
    const h = n - c.left, d = s - c.top, u = o - n + c.width, f = a - s + c.height;
    Object.values(l).some((g) => g !== 0) ? (i.beginPath(), ye(i, {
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
    const a = n.setContext(i.getPointLabelContext(s));
    Rd(e, a, o);
    const r = Y(a.font), { x: l, y: c, textAlign: h } = o;
    Xt(e, i._pointLabels[s], l, c + r.lineHeight / 2, r, {
      color: a.color,
      textAlign: h,
      textBaseline: "middle"
    });
  }
}
function Wo(i, t, e, n) {
  const { ctx: s } = i;
  if (e)
    s.arc(i.xCenter, i.yCenter, t, 0, I);
  else {
    let o = i.getPointPosition(0, t);
    s.moveTo(o.x, o.y);
    for (let a = 1; a < n; a++)
      o = i.getPointPosition(a, t), s.lineTo(o.x, o.y);
  }
}
function Fd(i, t, e, n, s) {
  const o = i.ctx, a = t.circular, { color: r, lineWidth: l } = t;
  !a && !n || !r || !l || e < 0 || (o.save(), o.strokeStyle = r, o.lineWidth = l, o.setLineDash(s.dash || []), o.lineDashOffset = s.dashOffset, o.beginPath(), Wo(i, e, a, n), o.closePath(), o.stroke(), o.restore());
}
function zd(i, t, e) {
  return Vt(i, {
    label: e,
    index: t,
    type: "pointLabel"
  });
}
class Bd extends qe {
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
      callback: ei.formatters.numeric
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
    const t = this._padding = K(Fi(this.options) / 2), e = this.width = this.maxWidth - t.width, n = this.height = this.maxHeight - t.height;
    this.xCenter = Math.floor(this.left + e / 2 + t.left), this.yCenter = Math.floor(this.top + n / 2 + t.top), this.drawingArea = Math.floor(Math.min(e, n) / 2);
  }
  determineDataLimits() {
    const { min: t, max: e } = this.getMinMax(!1);
    this.min = z(t) && !isNaN(t) ? t : 0, this.max = z(e) && !isNaN(e) ? e : 0, this.handleTickRangeOptions();
  }
  computeTickLimit() {
    return Math.ceil(this.drawingArea / Fi(this.options));
  }
  generateTickLabels(t) {
    qe.prototype.generateTickLabels.call(this, t), this._pointLabels = this.getLabels().map((e, n) => {
      const s = B(this.options.pointLabels.callback, [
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
    const e = I / (this._pointLabels.length || 1), n = this.options.startAngle || 0;
    return Z(t * e + bt(n));
  }
  getDistanceFromCenterForValue(t) {
    if (L(t))
      return NaN;
    const e = this.drawingArea / (this.max - this.min);
    return this.options.reverse ? (this.max - t) * e : (t - this.min) * e;
  }
  getValueForDistanceFromCenter(t) {
    if (L(t))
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
    const s = this.getIndexAngle(t) - $ + n;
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
      n.save(), n.beginPath(), Wo(this, this.getDistanceFromCenterForValue(this._endValue), e, this._pointLabels.length), n.closePath(), n.fillStyle = t, n.fill(), n.restore();
    }
  }
  drawGrid() {
    const t = this.ctx, e = this.options, { angleLines: n, grid: s, border: o } = e, a = this._pointLabels.length;
    let r, l, c;
    if (e.pointLabels.display && Id(this, a), s.display && this.ticks.forEach((h, d) => {
      if (d !== 0 || d === 0 && this.min < 0) {
        l = this.getDistanceFromCenterForValue(h.value);
        const u = this.getContext(d), f = s.setContext(u), g = o.setContext(u);
        Fd(this, f, l, a, g);
      }
    }), n.display) {
      for (t.save(), r = a - 1; r >= 0; r--) {
        const h = n.setContext(this.getPointLabelContext(r)), { color: d, lineWidth: u } = h;
        !u || !d || (t.lineWidth = u, t.strokeStyle = d, t.setLineDash(h.borderDash), t.lineDashOffset = h.borderDashOffset, l = this.getDistanceFromCenterForValue(e.reverse ? this.min : this.max), c = this.getPointPosition(r, l), t.beginPath(), t.moveTo(this.xCenter, this.yCenter), t.lineTo(c.x, c.y), t.stroke());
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
    let o, a;
    t.save(), t.translate(this.xCenter, this.yCenter), t.rotate(s), t.textAlign = "center", t.textBaseline = "middle", this.ticks.forEach((r, l) => {
      if (l === 0 && this.min >= 0 && !e.reverse)
        return;
      const c = n.setContext(this.getContext(l)), h = Y(c.font);
      if (o = this.getDistanceFromCenterForValue(this.ticks[l].value), c.showLabelBackdrop) {
        t.font = h.string, a = t.measureText(r.label).width, t.fillStyle = c.backdropColor;
        const d = K(c.backdropPadding);
        t.fillRect(-a / 2 - d.left, -o - h.size / 2 - d.top, a + d.width, h.size + d.height);
      }
      Xt(t, r.label, 0, -o, h, {
        color: c.color,
        strokeColor: c.textStrokeColor,
        strokeWidth: c.textStrokeWidth
      });
    }), t.restore();
  }
  drawTitle() {
  }
}
const oi = {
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
}, rt = /* @__PURE__ */ Object.keys(oi);
function Vd(i, t) {
  return i - t;
}
function Os(i, t) {
  if (L(t))
    return null;
  const e = i._adapter, { parser: n, round: s, isoWeekday: o } = i._parseOpts;
  let a = t;
  return typeof n == "function" && (a = n(a)), z(a) || (a = typeof n == "string" ? e.parse(a, n) : e.parse(a)), a === null ? null : (s && (a = s === "week" && (ee(o) || o === !0) ? e.startOf(a, "isoWeek", o) : e.startOf(a, s)), +a);
}
function Ts(i, t, e, n) {
  const s = rt.length;
  for (let o = rt.indexOf(i); o < s - 1; ++o) {
    const a = oi[rt[o]], r = a.steps ? a.steps : Number.MAX_SAFE_INTEGER;
    if (a.common && Math.ceil((e - t) / (r * a.size)) <= n)
      return rt[o];
  }
  return rt[s - 1];
}
function Nd(i, t, e, n, s) {
  for (let o = rt.length - 1; o >= rt.indexOf(e); o--) {
    const a = rt[o];
    if (oi[a].common && i._adapter.diff(s, n, a) >= t - 1)
      return a;
  }
  return rt[e ? rt.indexOf(e) : 0];
}
function Wd(i) {
  for (let t = rt.indexOf(i) + 1, e = rt.length; t < e; ++t)
    if (oi[rt[t]].common)
      return rt[t];
}
function Ls(i, t, e) {
  let n = t;
  if (e) {
    if (!e.length)
      return;
    const { lo: s, hi: o } = ja(e, t);
    n = e[s] >= t ? e[s] : e[o];
  }
  i[i.length - 1] !== n && i.push(n);
}
function Hd(i, t, e, n) {
  const s = i._adapter, o = +s.startOf(t[0].value, n), a = t[t.length - 1].value;
  let r, l;
  for (r = o; r <= a; r = +s.add(r, 1, n))
    l = e.get(r), l >= 0 && (t[l].major = !0);
  return t;
}
function Es(i, t, e) {
  const n = t.length, s = new Array(n);
  let o;
  for (o = 0; o < n; ++o)
    s[o] = {
      value: t[o],
      major: !1
    };
  if (n === 0 || !e)
    return s;
  const a = /* @__PURE__ */ new Map();
  for (o = 0; o < n; ++o)
    a.set(t[o], o);
  return Hd(i, s, a, e);
}
class zi extends Kt {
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
    return t === void 0 ? null : Os(this, t);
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
    let { min: s, max: o, minDefined: a, maxDefined: r } = this.getUserBounds();
    function l(c) {
      !a && !isNaN(c.min) && (s = Math.min(s, c.min)), !r && !isNaN(c.max) && (o = Math.max(o, c.max));
    }
    (!a || !r) && (l(this._getLabelBounds()), (t.bounds !== "ticks" || t.ticks.source !== "labels") && l(this.getMinMax(!1))), s = z(s) && !isNaN(s) ? s : +e.startOf(Date.now(), n), o = z(o) && !isNaN(o) ? o : +e.endOf(Date.now(), n) + 1, this.min = Math.min(s, o - 1), this.max = Math.max(s + 1, o);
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
    const o = this.min, a = this.max, r = Ua(s, o, a);
    this._unit = e.unit || (n.autoSkip ? Ts(e.minUnit, this.min, this.max, this._getLabelCapacity(o)) : Nd(this, r.length, e.minUnit, this.min, this.max)), this._majorUnit = !n.major.enabled || this._unit === "year" ? void 0 : Wd(this._unit), this.initOffsets(s);
    const l = Es(this, r, this._majorUnit);
    return t.reverse ? l.reverse() : l;
  }
  afterAutoSkip() {
    this.options.offsetAfterAutoskip && this.initOffsets(this.ticks.map((t) => +t.value));
  }
  initOffsets(t = []) {
    let e = 0, n = 0, s, o;
    this.options.offset && t.length && (s = this.getDecimalForValue(t[0]), t.length === 1 ? e = 1 - s : e = (this.getDecimalForValue(t[1]) - s) / 2, o = this.getDecimalForValue(t[t.length - 1]), t.length === 1 ? n = o : n = (o - this.getDecimalForValue(t[t.length - 2])) / 2);
    const a = t.length < 3 ? 0.5 : 0.25;
    e = X(e, 0, a), n = X(n, 0, a), this._offsets = {
      start: e,
      end: n,
      factor: 1 / (e + 1 + n)
    };
  }
  _generate() {
    const t = this._adapter, e = this.min, n = this.max, s = this.options, o = s.time, a = o.unit || Ts(o.minUnit, e, n, this._getLabelCapacity(e)), r = P(s.ticks.stepSize, 1), l = a === "week" ? o.isoWeekday : !1, c = ee(l) || l === !0, h = [];
    let d = e, u, f;
    if (c && (d = +t.startOf(d, "isoWeek", l)), d = +t.startOf(d, c ? "day" : a), t.diff(n, e, a) > 1e5 * r)
      throw new Error(e + " and " + n + " are too far apart with stepSize of " + r + " " + a);
    const g = s.ticks.source === "data" && this.getDataTimestamps();
    for (u = d, f = 0; u < n; u = +t.add(u, r, a), f++)
      Ls(h, u, g);
    return (u === n || s.bounds === "ticks" || f === 1) && Ls(h, u, g), h;
  }
  getLabelForValue(t) {
    const e = this._adapter, n = this.options.time;
    return n.tooltipFormat ? e.format(t, n.tooltipFormat) : e.format(t, n.displayFormats.datetime);
  }
  format(t, e) {
    const s = this.options.time.displayFormats, o = this._unit, a = e || s[o];
    return this._adapter.format(t, a);
  }
  _tickFormatFunction(t, e, n, s) {
    const o = this.options, a = o.ticks.callback;
    if (a)
      return B(a, [
        t,
        e,
        n
      ], this);
    const r = o.time.displayFormats, l = this._unit, c = this._majorUnit, h = l && r[l], d = c && r[c], u = n[e], f = c && d && u && u.major;
    return this._adapter.format(t, s || (f ? d : h));
  }
  generateTickLabels(t) {
    const e = this.options.ticks.callback;
    let n, s, o;
    for (n = 0, s = t.length; n < s; ++n)
      o = t[n], o.label = e ? B(e, [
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
    const e = this.options.ticks, n = this.ctx.measureText(t).width, s = bt(this.isHorizontal() ? e.maxRotation : e.minRotation), o = Math.cos(s), a = Math.sin(s), r = this._resolveTickFontOptions(0).size;
    return {
      w: n * o + r * a,
      h: n * a + r * o
    };
  }
  _getLabelCapacity(t) {
    const e = this.options.time, n = e.displayFormats, s = n[e.unit] || n.millisecond, o = this._tickFormatFunction(t, 0, Es(this, [
      t
    ], this._majorUnit), s), a = this._getLabelSize(o), r = Math.floor(this.isHorizontal() ? this.width / a.w : this.height / a.h) - 1;
    return r > 0 ? r : 1;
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
      t.push(Os(this, s[e]));
    return this._cache.labels = this._normalized ? t : this.normalize(t);
  }
  normalize(t) {
    return qs(t.sort(Vd));
  }
}
function Fe(i, t, e) {
  let n = 0, s = i.length - 1, o, a, r, l;
  e ? (t >= i[n].pos && t <= i[s].pos && ({ lo: n, hi: s } = Mt(i, "pos", t)), { pos: o, time: r } = i[n], { pos: a, time: l } = i[s]) : (t >= i[n].time && t <= i[s].time && ({ lo: n, hi: s } = Mt(i, "time", t)), { time: o, pos: r } = i[n], { time: a, pos: l } = i[s]);
  const c = a - o;
  return c ? r + (l - r) * (t - o) / c : r;
}
class jd extends zi {
  static id = "timeseries";
  static defaults = zi.defaults;
  constructor(t) {
    super(t), this._table = [], this._minPos = void 0, this._tableRange = void 0;
  }
  initOffsets() {
    const t = this._getTimestampsForTable(), e = this._table = this.buildLookupTable(t);
    this._minPos = Fe(e, this.min), this._tableRange = Fe(e, this.max) - this._minPos, super.initOffsets(t);
  }
  buildLookupTable(t) {
    const { min: e, max: n } = this, s = [], o = [];
    let a, r, l, c, h;
    for (a = 0, r = t.length; a < r; ++a)
      c = t[a], c >= e && c <= n && s.push(c);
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
    for (a = 0, r = s.length; a < r; ++a)
      h = s[a + 1], l = s[a - 1], c = s[a], Math.round((h + l) / 2) !== c && o.push({
        time: c,
        pos: a / (r - 1)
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
    return (Fe(this._table, t) - this._minPos) / this._tableRange;
  }
  getValueForPixel(t) {
    const e = this._offsets, n = this.getDecimalForPixel(t) / e.factor - e.start;
    return Fe(this._table, n * this._tableRange + this._minPos, !0);
  }
}
var $d = /* @__PURE__ */ Object.freeze({
  __proto__: null,
  CategoryScale: xd,
  LinearScale: vd,
  LogarithmicScale: kd,
  RadialLinearScale: Bd,
  TimeScale: zi,
  TimeSeriesScale: jd
});
const Ud = [
  El,
  _h,
  pd,
  $d
];
Qi.register(...Ud);
class Ho {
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
    this.destroy(), this._canvas = e, this._currentConfig = t, this._chart = new Qi(e, this.applyTheme(t, e)), this.observeThemeChanges(e), this.bindKeyboardAccessibility(e);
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
    }), t.plugins !== void 0 && (e.config.plugins = t.plugins ? [...t.plugins] : []), e.update(), this.keepKeyboardSelectionInRange();
  }
  /**
   * Resolve Bluent Fluent 2 CSS tokens at the canvas. Explicit Chart.js
   * options and dataset colors override these per-instance theme defaults.
   */
  applyTheme(t, e) {
    const n = getComputedStyle(e), s = (S, C) => n.getPropertyValue(S).trim() || C, o = window.matchMedia("(forced-colors: active)").matches, a = window.matchMedia("(prefers-reduced-motion: reduce)").matches, r = o ? "CanvasText" : s("--colorNeutralForeground1", n.color || "#242424"), l = o ? "CanvasText" : s("--colorNeutralForeground2", r), c = o ? "CanvasText" : s("--colorNeutralStroke1", "#d1d1d1"), h = o ? "CanvasText" : s("--colorNeutralStroke2", c), d = o ? "Canvas" : s("--colorNeutralBackground1", "#ffffff"), u = o ? "Highlight" : s("--colorBrandForeground1", "#1267B4"), f = o ? ["CanvasText", "Highlight", "LinkText", "MarkText", "ButtonText", "GrayText"] : [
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
    }, b = t.options ?? {}, v = b.plugins ?? {}, x = v.colors?.enabled === !0, y = {
      ...t.data,
      datasets: (t.data.datasets ?? []).map((S, C) => {
        const D = S, A = { ...D }, W = String(D.type ?? t.type ?? "bar"), U = f[C % f.length];
        return x || (D.borderColor === void 0 && (A.borderColor = U), D.backgroundColor === void 0 && (A.backgroundColor = ["pie", "doughnut", "polarArea"].includes(W) ? f : U)), A;
      })
    }, w = {
      ...b,
      color: b.color ?? r,
      font: { ..._, ...b.font ?? {} },
      responsive: b.responsive ?? !0,
      animation: a ? !1 : b.animation
    }, M = { ...v };
    if (v.legend !== !1) {
      const S = v.legend ?? {}, C = S.labels ?? {};
      M.legend = {
        rtl: S.rtl ?? g,
        textDirection: S.textDirection ?? p,
        ...S,
        labels: { color: l, ...C }
      };
    }
    for (const S of ["title", "subtitle"]) {
      const C = v[S];
      C !== !1 && (M[S] = {
        color: r,
        ...C ?? {}
      });
    }
    if (v.tooltip !== !1) {
      const S = v.tooltip ?? {};
      M.tooltip = {
        rtl: S.rtl ?? g,
        textDirection: S.textDirection ?? p,
        titleColor: r,
        bodyColor: l,
        backgroundColor: d,
        borderColor: c,
        borderWidth: 1,
        ...S
      };
    }
    if (w.plugins = M, t.data.datasets.some((S) => {
      const C = String(S.type ?? t.type ?? "bar");
      return !["pie", "doughnut", "polarArea"].includes(C);
    })) {
      const C = { ...b.scales ?? {} };
      for (const D of ["x", "y"]) {
        const A = C[D];
        if (A === !1)
          continue;
        const W = A ?? {};
        C[D] = {
          ...W,
          grid: { color: h, ...W.grid ?? {} },
          ticks: { color: l, ...W.ticks ?? {} },
          border: { color: c, ...W.border ?? {} },
          ...W.title === void 0 ? {} : { title: { color: r, ...W.title } }
        };
      }
      w.scales = C;
    }
    return { ...t, data: y, options: w };
  }
  observeThemeChanges(t) {
    if (typeof MutationObserver < "u") {
      this._themeObserver = new MutationObserver(() => this.refreshTheme());
      let e = t;
      for (; e; )
        this._themeObserver.observe(e, {
          attributes: !0,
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
  refreshTheme = () => {
    !this._chart || !this._canvas || !this._currentConfig || this.applyConfiguration(this.applyTheme(this._currentConfig, this._canvas));
  };
  bindKeyboardAccessibility(t) {
    const e = t.parentElement;
    if (!e || !this._chart) return;
    const n = document.createElement("span"), s = document.createElement("span"), o = this._id + "-chart-keyboard-help", a = this._id + "-chart-keyboard-status", r = "position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0";
    n.id = o, n.textContent = getComputedStyle(t).direction === "rtl" ? "از چپ و راست برای حرکت بین داده‌ها و از بالا و پایین برای تغییر سری استفاده کنید. Home و End به ابتدا و انتها می‌روند؛ Escape انتخاب را پاک می‌کند." : "Use Left and Right to move between data points. Up and Down change the series. Home and End move to the first and last points. Escape clears the selection.", n.style.cssText = r, s.id = a, s.setAttribute("role", "status"), s.setAttribute("aria-live", "polite"), s.setAttribute("aria-atomic", "true"), s.style.cssText = r, e.append(n, s);
    const l = t.getAttribute("tabindex"), c = t.getAttribute("aria-keyshortcuts"), h = t.getAttribute("aria-describedby");
    t.hasAttribute("tabindex") || (t.tabIndex = 0), t.hasAttribute("aria-keyshortcuts") || t.setAttribute("aria-keyshortcuts", "ArrowLeft ArrowRight ArrowUp ArrowDown Home End Escape");
    const d = (h || "").split(" ").filter(Boolean);
    d.includes(o) || d.push(o), d.includes(a) || d.push(a), t.setAttribute("aria-describedby", d.join(" "));
    const u = (m, _) => {
      const b = this._chart?.data.datasets[m];
      if (!b) return;
      const x = (Array.isArray(b.data) ? b.data : [])[_], y = this._chart?.data.labels?.[_], w = typeof b.label == "string" && b.label.length > 0 ? b.label : "Series " + (m + 1);
      let M = String(x ?? "");
      if (x && typeof x == "object") {
        const S = x;
        "x" in S || "y" in S ? M = "x " + String(S.x ?? "") + ", y " + String(S.y ?? "") : "r" in S && (M = String(S.r));
      }
      const k = y == null ? "Data point " + (_ + 1) : String(y);
      s.textContent = w + ", " + k + ": " + M + ".";
    }, f = (m, _) => {
      const b = this._chart;
      if (!b) return;
      const v = b.data.datasets[m], x = Array.isArray(v?.data) ? v.data : [];
      if (!v || _ < 0 || _ >= x.length) return;
      this._selectedDatasetIndex = m, this._selectedDataIndex = _;
      const y = [{ datasetIndex: m, index: _ }];
      b.setActiveElements(y);
      const M = b.getDatasetMeta(m).data[_]?.getCenterPoint?.();
      M && b.tooltip?.setActiveElements(y, M), b.update("none"), u(m, _);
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
          const x = m.key === "ArrowDown" ? 1 : -1, y = this._chart.data.datasets.map((k, S) => ({ index: S, length: Array.isArray(k.data) ? k.data.length : 0 })).filter((k) => k.length > b), w = y.findIndex((k) => k.index === _), M = Math.max(0, Math.min(y.length - 1, w + x));
          if (y.length === 0) return;
          m.preventDefault(), f(y[M].index, b);
        }
      }
    };
    t.addEventListener("focusin", g), t.addEventListener("keydown", p), document.activeElement === t && g(), this._keyboardCleanup = () => {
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
    const a = t.getDatasetMeta(this._selectedDatasetIndex).data[this._selectedDataIndex]?.getCenterPoint?.();
    a && t.tooltip?.setActiveElements(s, a), t.update("none");
  }
  syncDatasets(t, e) {
    const n = t.data.datasets, s = e ?? [], o = /* @__PURE__ */ new Set(), a = /* @__PURE__ */ new Map(), r = (h) => {
      if (!(typeof h.label != "string" || h.label.length === 0))
        return String(h.type ?? "") + "\0" + h.label;
    };
    for (const h of n) {
      const d = r(h);
      if (d === void 0)
        continue;
      const u = a.get(d) ?? [];
      u.push(h), a.set(d, u);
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
      const u = r(h);
      let g = (u === void 0 ? void 0 : a.get(u))?.find((p) => !o.has(p));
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
    this._mediaQueries.length = 0, this._chart?.destroy(), this._chart = void 0, this._canvas = void 0, this._currentConfig = void 0;
  }
  static create(t, e) {
    return new Ho(t, e);
  }
}
function Yd(i) {
  return i && i.__esModule && Object.prototype.hasOwnProperty.call(i, "default") ? i.default : i;
}
var Ne = { exports: {} }, Gd = Ne.exports, Rs;
function Xd() {
  return Rs || (Rs = 1, (function(i) {
    (function(t, e) {
      var n = e(t);
      i.exports ? i.exports = n : t.Gauge = n;
    })(typeof window > "u" ? Gd : window, function(t, e) {
      var n = t.document, s = Array.prototype.slice, o = t.requestAnimationFrame || t.mozRequestAnimationFrame || t.webkitRequestAnimationFrame || t.msRequestAnimationFrame || function(l) {
        return setTimeout(l, 1e3 / 60);
      };
      function a(l) {
        var c = l.duration, h = 1, d = 60 * c, u = l.start || 0, f = l.end, g = f - u, p = l.step, m = l.easing || function(v) {
          return (v /= 0.5) < 1 ? 0.5 * Math.pow(v, 3) : 0.5 * (Math.pow(v - 2, 3) + 2);
        };
        function _() {
          var b = h / d, v = g * m(b) + u;
          p(v, h), h += 1, b < 1 && o(_);
        }
        o(_);
      }
      var r = /* @__PURE__ */ (function() {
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
          for (var w in v)
            y.setAttribute(w, v[w]);
          return x && x.forEach(function(M) {
            y.appendChild(M);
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
          var y = x - v, w = b - v;
          return 100 * w / y;
        }
        function m(b, v, x, y) {
          var w = y * Math.PI / 180;
          return {
            x: Math.round((b + x * Math.cos(w)) * 1e3) / 1e3,
            y: Math.round((v + x * Math.sin(w)) * 1e3) / 1e3
          };
        }
        function _(b, v, x) {
          var y = c.centerX, w = c.centerY;
          return {
            end: m(y, w, b, x),
            start: m(y, w, b, v)
          };
        }
        return function(v, x) {
          x = d({}, h, x);
          var y = v, w = x.max, M = x.min, k = g(x.value, M, w), S = x.dialRadius, C = x.showValue, D = x.dialStartAngle, A = x.dialEndAngle, W = x.valueDialClass, U = x.valueClass;
          x.valueLabelClass;
          var lt = x.dialClass, G = x.gaugeClass, T = x.color, J, et, ct = x.label, ht = x.viewBox, j;
          if (D < A) {
            console.log("WARN! startAngle < endAngle, Swapping");
            var nt = D;
            D = A, A = nt;
          }
          function V(H, gt, dt, pt) {
            var Ct = _(H, gt, dt), nn = Ct.start, sn = Ct.end, $o = typeof pt > "u" ? 1 : pt;
            return [
              "M",
              nn.x,
              nn.y,
              "A",
              H,
              H,
              0,
              $o,
              1,
              sn.x,
              sn.y
            ].join(" ");
          }
          function st(H) {
            J = u("text", {
              x: 50,
              y: 50,
              fill: "#999",
              class: U,
              "font-size": "100%",
              "font-family": "sans-serif",
              "font-weight": "normal",
              "text-anchor": "middle",
              "alignment-baseline": "middle",
              "dominant-baseline": "central"
            }), et = u("path", {
              class: W,
              fill: "none",
              stroke: "#666",
              "stroke-width": 2.5,
              d: V(S, D, D)
              // value of 0
            });
            var gt = f(100, 360 - Math.abs(D - A)), dt = gt <= 180 ? 0 : 1, pt = u("svg", { viewBox: ht || "0 0 100 100", class: G }, [
              u("path", {
                class: lt,
                fill: "none",
                stroke: "#eee",
                "stroke-width": 2,
                d: V(S, D, A, dt)
              }),
              u("g", { class: "text-container" }, [J]),
              et
            ]);
            H.appendChild(pt);
          }
          function ot(H, gt) {
            var dt = p(H, M, w), pt = f(dt, 360 - Math.abs(D - A)), Ct = pt <= 180 ? 0 : 1;
            C && (J.textContent = ct.call(x, H)), et.setAttribute("d", V(S, D, pt + D, Ct));
          }
          function xt(H, gt) {
            var dt = T.call(x, H), pt = gt * 1e3, Ct = "stroke " + pt + "ms ease";
            et.style.stroke = dt, et.style["-webkit-transition"] = Ct, et.style["-moz-transition"] = Ct, et.style.transition = Ct;
          }
          return j = {
            setMaxValue: function(H) {
              w = H, ot(k);
            },
            setValue: function(H) {
              k = g(H, M, w), T && xt(k, 0), ot(k);
            },
            setValueAnimated: function(H, gt) {
              var dt = k;
              k = g(H, M, w), dt !== k && (T && xt(k, gt), a({
                start: dt || 0,
                end: k,
                duration: gt || 1,
                step: function(pt, Ct) {
                  ot(pt);
                }
              }));
            },
            getValue: function() {
              return k;
            }
          }, st(y), j.setValue(k), j;
        };
      })();
      return r;
    });
  })(Ne)), Ne.exports;
}
var wi, Is;
function qd() {
  return Is || (Is = 1, wi = Xd()), wi;
}
var Kd = qd();
const Jd = /* @__PURE__ */ Yd(Kd);
class jo {
  constructor(t, e) {
    this._dotNetRef = t, this._id = e;
  }
  _dotNetRef;
  _id;
  _gauge;
  _valueClass = "value-text";
  _labelText;
  _labelRequest = 0;
  _disposed = !1;
  init(t) {
    const e = document.getElementById(this._id);
    if (!e)
      throw new Error("Gauge host element '" + this._id + "' was not found.");
    const n = {
      20: "#5ee432",
      40: "#fffa50",
      60: "#f7aa38",
      100: "#ef4655"
    }, s = Object.entries(t.colors ?? n).map(([a, r]) => [Number(a), r]).filter(([a, r]) => Number.isFinite(a) && typeof r == "string"), o = (s.length > 0 ? s : Object.entries(n).map(([a, r]) => [Number(a), r])).sort(([a], [r]) => a - r);
    this._valueClass = t.valueClass ?? "value-text", this._gauge = Jd(e, {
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
      label: (a) => this._labelText ?? Math.round(a).toString() + "/" + (t.max ?? 100).toString(),
      color: (a) => {
        for (const [r, l] of o)
          if (a < r)
            return l;
        return o[o.length - 1][1];
      }
    });
  }
  setValue(t) {
    this.ensureInitialized(), this._gauge.setValue(t), this.updateLabelAsync(t);
  }
  setValueAnimated(t, e = 1) {
    this.ensureInitialized(), this._gauge.setValueAnimated(t, e), this.updateLabelAsync(t);
  }
  destroy() {
    this._disposed = !0, this._labelRequest++, this._gauge = void 0, document.getElementById(this._id)?.replaceChildren();
  }
  ensureInitialized() {
    if (!this._gauge)
      throw new Error("Gauge not initialized. Call init() first.");
  }
  async updateLabelAsync(t) {
    const e = ++this._labelRequest;
    try {
      const n = await this._dotNetRef.invokeMethodAsync("GetLabelAsync", t);
      if (this._disposed || e !== this._labelRequest || typeof n != "string")
        return;
      this._labelText = n;
      const s = document.getElementById(this._id), o = this._valueClass.split(/\s+/).filter(Boolean)[0], a = o ? s?.getElementsByClassName(o).item(0) : null;
      a ? a.textContent = n : this._gauge?.setValue(t);
    } catch {
    }
  }
  static create(t, e) {
    return new jo(t, e);
  }
}
export {
  Ho as ChartJs,
  jo as Gauge
};
