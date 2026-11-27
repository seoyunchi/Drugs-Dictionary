/* ============================================================
   mol3d.js  分子式解析 · 坐标构建 · Canvas 立体渲染
   无外部依赖，可离线以 file:// 直接打开。
   ============================================================ */
(function (global) {
  'use strict';

  /* ---------- 元素数据 ---------- */
  // r: 显示半径(相对)  vdw: 范德华半径(Å)  cov: 共价半径(Å)  val: 常见价态  color: CPK 色
  var EL = {
    H:  { cn: '氢', color: '#eef1f5', r: .30, vdw: 1.20, cov: .31, val: 1 },
    C:  { cn: '碳', color: '#6b7480', r: .46, vdw: 1.70, cov: .76, val: 4 },
    N:  { cn: '氮', color: '#3f5fc4', r: .44, vdw: 1.55, cov: .71, val: 3 },
    O:  { cn: '氧', color: '#c9382e', r: .44, vdw: 1.52, cov: .66, val: 2 },
    S:  { cn: '硫', color: '#c9a227', r: .56, vdw: 1.80, cov: 1.05, val: 2 },
    P:  { cn: '磷', color: '#d9822b', r: .56, vdw: 1.80, cov: 1.07, val: 3 },
    Cl: { cn: '氯', color: '#54b25a', r: .52, vdw: 1.75, cov: 1.02, val: 1 },
    Na: { cn: '钠', color: '#8c56c9', r: .66, vdw: 2.27, cov: 1.66, val: 1 },
    K:  { cn: '钾', color: '#6b4fb5', r: .74, vdw: 2.75, cov: 2.03, val: 1 },
    Ca: { cn: '钙', color: '#4fae7f', r: .72, vdw: 2.31, cov: 1.76, val: 2 },
    Mg: { cn: '镁', color: '#63b06a', r: .66, vdw: 1.73, cov: 1.41, val: 2 },
    Fe: { cn: '铁', color: '#a3562c', r: .66, vdw: 2.04, cov: 1.32, val: 3 },
    Hg: { cn: '汞', color: '#9aa4ae', r: .78, vdw: 1.55, cov: 1.32, val: 2 },
    As: { cn: '砷', color: '#8d7fae', r: .62, vdw: 1.85, cov: 1.19, val: 3 },
    Pb: { cn: '铅', color: '#5d6470', r: .74, vdw: 2.02, cov: 1.46, val: 2 },
    Cu: { cn: '铜', color: '#b87333', r: .64, vdw: 1.96, cov: 1.32, val: 2 },
    Zn: { cn: '锌', color: '#7a89a0', r: .62, vdw: 2.01, cov: 1.22, val: 2 },
    Al: { cn: '铝', color: '#9fa8b5', r: .62, vdw: 1.89, cov: 1.21, val: 3 },
    Ti: { cn: '钛', color: '#6f7d92', r: .68, vdw: 1.95, cov: 1.47, val: 4 },
    Mn: { cn: '锰', color: '#9c6fa8', r: .66, vdw: 1.97, cov: 1.39, val: 2 },
    Br: { cn: '溴', color: '#a0522c', r: .58, vdw: 1.85, cov: 1.20, val: 1 }
  };
  function el(k) { return EL[k] || { cn: k, color: '#9c8f7a', r: .6, vdw: 2.0, cov: 1.4, val: 0 }; }

  var AW = {
    H: 1.008, C: 12.011, N: 14.007, O: 15.999, S: 32.06, P: 30.974, Cl: 35.45,
    Na: 22.99, K: 39.098, Ca: 40.079, Mg: 24.305, Fe: 55.845, Hg: 200.59, As: 74.922,
    Pb: 207.2, Cu: 63.546, Zn: 65.38, Al: 26.982, Ti: 47.867, Mn: 54.938, Br: 79.904
  };

  /* ---------- 分子式解析（支持 C10H12N2O、Fe3O4、CaSO4·2H2O、(C6H10O5)n） ---------- */
  function parseUnit(str) {
    var out = {}, re = /([A-Z][a-z]?)(\d*)/g, m, ok = true;
    while ((m = re.exec(str))) {
      if (!m[1]) { continue; }
      var n = m[2] === '' ? 1 : parseInt(m[2], 10);
      if (!AW[m[1]]) ok = false;
      out[m[1]] = (out[m[1]] || 0) + n;
    }
    return { map: out, ok: ok };
  }
  function parseFormula(f) {
    if (!f) return { map: {}, mass: NaN, ok: false, poly: false };
    var parts = String(f).split(/[·•]/), map = {}, mass = 0, ok = true, poly = false;
    for (var i = 0; i < parts.length; i++) {
      var p = parts[i].trim(), mult = 1;
      var lead = p.match(/^(\d+)/);
      if (lead) { mult = parseInt(lead[1], 10); p = p.slice(lead[1].length); }
      p = p.replace(/[nN]$/, ''); if (/\d*\)?$/.test(p) && /[nN]$/.test(parts[i])) poly = true;
      if (/\(?[nN]\)?$/.test(parts[i])) poly = true;
      var u = parseUnit(p);
      for (var k in u.map) { map[k] = (map[k] || 0) + u.map[k] * mult; }
      if (!u.ok) ok = false;
    }
    for (var e in map) { mass += (AW[e] || 0) * map[e]; }
    return { map: map, mass: ok ? mass : NaN, ok: ok, poly: poly };
  }
  function composition(f) {
    var p = parseFormula(f), tot = 0, arr = [];
    for (var e in p.map) tot += (AW[e] || 0) * p.map[e];
    for (var k in p.map) arr.push({ el: k, n: p.map[k], mass: (AW[k] || 0) * p.map[k], pct: tot ? (AW[k] || 0) * p.map[k] / tot * 100 : 0 });
    arr.sort(function (a, b) { return b.pct - a.pct; });
    return { list: arr, total: tot, ok: p.ok, poly: p.poly };
  }
  /* 下标排版的分子式 */
  function formulaHTML(f) {
    if (!f) return '';
    return String(f).replace(/([A-Z][a-z]?)(\d+)/g, function (_, a, b) { return a + '<sub>' + b + '</sub>'; })
                    .replace(/\(([^()]*)\)(\d+)/g, function (_, a, b) { return '(' + formulaHTML(a) + ')<sub>' + b + '</sub>'; });
  }

  /* ---------- 向量小工具 ---------- */
  function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  function add(a, b) { return [a[0] + b[0], a[1] + b[1], a[2] + b[2]]; }
  function mul(a, s) { return [a[0] * s, a[1] * s, a[2] * s]; }
  function len(a) { return Math.hypot(a[0], a[1], a[2]); }
  function norm(a) { var l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
  function cross(a, b) {
    return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  }
  function perp(a) {
    var t = Math.abs(a[0]) < .8 ? [1, 0, 0] : [0, 1, 0];
    return norm(cross(a, t));
  }

  /* ---------- 分子构建器 ---------- */
  function Mol() { this.atoms = []; this.bonds = []; }
  Mol.prototype.atom = function (elName, p) {
    this.atoms.push({ el: elName, p: [p[0], p[1], p[2] || 0] });
    return this.atoms.length - 1;
  };
  Mol.prototype.bond = function (i, j, order) {
    if (i == null || j == null || i < 0 || j < 0) return;
    this.bonds.push({ i: i, j: j, o: order || 1 });
  };
  /* 正多边形环（默认在 xy 平面，相位角制） */
  Mol.prototype.ring = function (n, center, r, startAngle, z) {
    center = center || [0, 0, 0]; r = r || 1.395;
    startAngle = startAngle == null ? 0 : startAngle * Math.PI / 180;
    z = z || 0;
    var ids = [];
    for (var i = 0; i < n; i++) {
      var a = startAngle + i * 2 * Math.PI / n;
      ids.push(this.atoms.length);
      this.atoms.push({ el: 'C', p: [center[0] + r * Math.cos(a), center[1] + r * Math.sin(a), center[2] + z] });
    }
    this._ids = ids;
    return ids;
  };
  Mol.prototype.ringBonds = function (ids, alternating, start) {
    for (var i = 0; i < ids.length; i++) {
      var j = (i + 1) % ids.length;
      var o = alternating ? (1 + ((i + (start || 0)) % 2)) : 1;
      this.bond(ids[i], ids[j], o);
    }
  };
  /* 自某原子沿远离参考点的方向外推 */
  Mol.prototype.extend = function (fromIdx, awayFrom, dist) {
    var a = this.atoms[fromIdx].p;
    var ref = typeof awayFrom === 'number' ? this.atoms[awayFrom].p : awayFrom;
    var d = norm(sub(a, ref));
    return add(a, mul(d, dist == null ? 1.4 : dist));
  };
  Mol.prototype.place = function (elName, fromIdx, awayFrom, dist, order) {
    var p = this.extend(fromIdx, awayFrom, dist);
    var id = this.atom(elName, p);
    this.bond(fromIdx, id, order || 1);
    return id;
  };
  /* 按价态补齐氢（示意构象） */
  Mol.prototype.finish = function (opt) {
    opt = opt || {};
    if (opt.noH) return this;
    var heavy = this.atoms.length, adj = [];
    for (var i = 0; i < heavy; i++) adj.push([]);
    for (var b = 0; b < this.bonds.length; b++) {
      var bd = this.bonds[b];
      adj[bd.i].push(bd); adj[bd.j].push(bd);
    }
    for (var a = 0; a < heavy; a++) {
      var info = el(this.atoms[a].el), target = info.val;
      if (!target) continue;
      var used = 0, dirs = [];
      for (var k = 0; k < adj[a].length; k++) {
        var e = adj[a][k], o = adj[a][k].o;
        if (this.atoms[e.i].el === 'H' || this.atoms[e.j].el === 'H') continue;
        used += o;
        var other = e.i === a ? e.j : e.i;
        dirs.push(norm(sub(this.atoms[other].p, this.atoms[a].p)));
      }
      var free = Math.max(0, target - used);
      if (!free) continue;
      var sumv = [0, 0, 0];
      for (var d = 0; d < dirs.length; d++) { sumv[0] += dirs[d][0]; sumv[1] += dirs[d][1]; sumv[2] += dirs[d][2]; }
      var h;
      if (len(sumv) < 1e-3) h = dirs.length === 2 ? perp(dirs[0]) : [0, 0, 1];
      else h = norm(mul(sumv, -1));
      var bondH = this.atoms[a].el === 'N' ? 1.01 : this.atoms[a].el === 'O' ? .97 : 1.09;
      var out = [];
      if (free === 1) out = [h];
      else {
        var planeN = dirs.length >= 2 ? cross(dirs[0], dirs[1]) : cross(h, [0, 1, 0]);
        var inPlane = len(planeN) > 1e-3;
        var side = norm(cross(h, inPlane ? planeN : perp(h)));
        var cone = free === 2 ? (inPlane ? 0.955 : 1.15) : 1.23; // 弧度 ≈ 55° / 70°
        for (var f = 0; f < free; f++) {
          var az = free === 2 ? (f === 0 ? 0 : Math.PI) : f * 2 * Math.PI / free + .3;
          var u = add(add(mul(h, Math.cos(cone)), mul(side, Math.sin(cone) * Math.cos(az))),
                      mul(inPlane ? norm(planeN) : perp(h), Math.sin(cone) * Math.sin(az) * (free === 3 ? 1 : 0)));
          out.push(norm(u));
        }
      }
      for (var q = 0; q < out.length; q++) {
        var p = add(this.atoms[a].p, mul(out[q], bondH));
        var id = this.atom('H', p);
        this.bond(a, id, 1);
      }
    }
    return this;
  };
  Mol.prototype.center = function () {
    var c = [0, 0, 0];
    for (var i = 0; i < this.atoms.length; i++) { c[0] += this.atoms[i].p[0]; c[1] += this.atoms[i].p[1]; c[2] += this.atoms[i].p[2]; }
    var n = this.atoms.length || 1;
    c = mul(c, 1 / n);
    for (var j = 0; j < this.atoms.length; j++) this.atoms[j].p = sub(this.atoms[j].p, c);
    return this;
  };

  /* ---------- 晶格构建（矿物药） ---------- */
  function Lattice(kind, spec) {
    var m = new Mol(), pts = [], i, j, k;
    if (kind === 'HgS') {
      // 辰砂型示意：近似立方密堆的 Hg/S 交替格点，略作菱面畸变
      var n = spec || 2, s = 2.5, skew = .18;
      for (i = 0; i < n; i++) for (j = 0; j < n; j++) for (k = 0; k < n; k++) {
        pts.push(['Hg', [i * s + (k % 2 ? skew : -skew), j * s, k * s + skew * (i % 2 ? 1 : -1)]]);
        pts.push(['S', [(i + .5) * s, j * s + skew, (k + .5) * s]]);
      }
      pts.forEach(function (pt) { m.atom(pt[0], pt[1]); });
    } else if (kind === 'Fe3O4') {
      // 尖晶石示意：O 立方面心，Fe 占四面体与八面体空隙
      var a = 4.2;
      var cell = [0, .5, 1];
      var O = [], A = [], B = [];
      for (i = 0; i <= 1; i++) for (j = 0; j <= 1; j++) for (k = 0; k <= 1; k++) O.push([i * a, j * a, k * a]);
      for (i = 0; i < 2; i++) for (j = 0; j < 2; j++) for (k = 0; k < 2; k++) O.push([(i + .5) * a, (j + .5) * a, k * a]);
      for (i = 0; i <= 1; i++) for (j = 0; j <= 1; j++) { A.push([i * a, (j + .5) * a, .5 * a]); }
      B.push([.5 * a, .5 * a, .5 * a]);
      for (i = 0; i < 2; i++) for (j = 0; j < 2; j++) for (k = 0; k < 2; k++) A.push([(i + .25) * a, (j + .25) * a, (k + .25) * a]);
      var seen = {};
      function uniq(p) { var key = p.map(function (v) { return v.toFixed(2); }).join(','); if (seen[key]) return false; seen[key] = 1; return true; }
      O.forEach(function (p) { if (uniq(p)) m.atom('O', p); });
      A.forEach(function (p) { if (uniq(p)) m.atom('Fe', p); });
      B.forEach(function (p) { if (uniq(p)) m.atom('Fe', p); });
    }
    // 近邻成键
    var cut = kind === 'HgS' ? 2.3 : 2.2;
    for (i = 0; i < m.atoms.length; i++) for (j = i + 1; j < m.atoms.length; j++) {
      if (len(sub(m.atoms[i].p, m.atoms[j].p)) < cut) m.bond(i, j, 1);
    }
    return m.center();
  }

  /* ---------- 分子库（坐标为示意构象，键长按常规取值） ---------- */
  var BUILDERS = {
    /* 硫化汞 HgS —— 朱砂 */
    'HgS': function () { return Lattice('HgS', 2); },
    /* 四氧化三铁 Fe3O4 —— 磁石 */
    'Fe3O4': function () { return Lattice('Fe3O4'); },
    /* 琥珀酸 HOOC-CH2-CH2-COOH */
    'succinate': function () {
      var m = new Mol();
      var d = 1.5;
      var c1 = m.atom('C', [-2.55, .35, 0]);
      var c2 = m.atom('C', [-1.05, -.5, 0]);
      var c3 = m.atom('C', [1.05, .5, 0]);
      var c4 = m.atom('C', [2.55, -.35, 0]);
      m.bond(c1, c2, 1); m.bond(c2, c3, 1); m.bond(c3, c4, 1);
      var o1 = m.atom('O', [-3.2, 1.45, 0]); m.bond(c1, o1, 2);
      var o2 = m.atom('O', [-3.15, -.75, .1]); m.bond(c1, o2, 1);
      var o3 = m.atom('O', [3.2, -1.45, 0]); m.bond(c4, o3, 2);
      var o4 = m.atom('O', [3.15, .75, -.1]); m.bond(c4, o4, 1);
      return m.finish().center();
    },
    /* 油酸 CH3(CH2)7CH=CH(CH2)7COOH —— 柏子仁/酸枣仁脂肪油主成分 */
    'oleate': function () { return fattyAcid(18, [8]); },
    /* 亚油酸 C18:2 (9Z,12Z) */
    'linoleate': function () { return fattyAcid(18, [8, 11]); },
    /* 阿魏酸 4-羟基-3-甲氧基肉桂酸 */
    'ferulate': function () {
      var m = new Mol();
      // 苯环：C1 在顶（90°），C3 甲氧基（210°），C4 羟基（270°）
      var r = m.ring(6, [0, 0, 0], 1.395, 90);
      m.ringBonds(r, true);
      // 反式丙烯酸侧链 C1—C7=C8—C9OOH（近似平面，折线）
      var c7 = m.atom('C', [0.735, 2.668, .05]); m.bond(r[0], c7, 1);
      var c8 = m.atom('C', [2.029, 2.321, -.06]); m.bond(c7, c8, 2);
      var c9 = m.atom('C', [3.293, 3.051, .05]); m.bond(c8, c9, 1);
      var o1 = m.atom('O', [3.898, 4.099, 0]); m.bond(c9, o1, 2);
      var o2 = m.atom('O', [4.588, 2.704, 0]); m.bond(c9, o2, 1);
      // 3-甲氧基
      var oMe = m.atom('O', [-2.386, -1.3775, 0]); m.bond(r[2], oMe, 1);
      var cMe = m.atom('C', [-3.767, -1.748, 0]); m.bond(oMe, cMe, 1);
      // 4-羟基
      var oH = m.atom('O', [0, -2.755, 0]); m.bond(r[3], oH, 1);
      return m.finish().center();
    },
    /* 5-羟色胺（血清素）C10H12N2O —— 吲哚环 + 乙胺侧链 + 5-羟基 */
    'serotonin': function () {
      var m = new Mol();
      // 苯环（左）与吡咯环（右）并合，共享 A—B 边
      var A = m.atom('C', [0.2, 0.72, 0]);
      var v90 = m.atom('C', [-1.1, 1.42, 0]);
      var v150 = m.atom('C', [-2.35, 0.72, 0]);
      var v210 = m.atom('C', [-2.35, -0.72, 0]);
      var v270 = m.atom('C', [-1.1, -1.42, 0]);
      var B = m.atom('C', [0.2, -0.72, 0]);
      m.bond(A, v90, 2); m.bond(v90, v150, 1); m.bond(v150, v210, 2);
      m.bond(v210, v270, 1); m.bond(v270, B, 2); m.bond(B, A, 1);
      // 吡咯环：A—C3—C2—N1—B
      var c3 = m.atom('C', [1.62, 0.86, 0]);
      var c2 = m.atom('C', [2.5, -0.32, 0]);
      var n1 = m.atom('N', [1.66, -1.38, 0]);
      m.bond(A, c3, 1); m.bond(c3, c2, 2); m.bond(c2, n1, 1); m.bond(n1, B, 1);
      // 侧链 -CH2-CH2-NH2 自 C3 延伸
      var s1 = m.atom('C', [3.78, -0.36, 0.2]); m.bond(c2, s1, 1);
      var s2 = m.atom('C', [4.9, 0.24, -0.12]); m.bond(s1, s2, 1);
      var sN = m.atom('N', [6.08, -0.2, 0.12]); m.bond(s2, sN, 1);
      // 5-位羟基
      var o5 = m.atom('O', [-3.62, -1.14, 0]); m.bond(v210, o5, 1);
      return m.finish().center();
    }
  };

  /* 直链脂肪酸生成：cis 双键位置由 cisis 给出（自羧基端编号） */
  function fattyAcid(nC, cisis) {
    var m = new Mol(), pts = [], i;
    var b = 1.46, ang = 110 * Math.PI / 180, dir = 0, x = 0, y = 0, up = 1;
    pts.push([x, y, 0]);
    for (i = 1; i < nC; i++) {
      var step = cisis && cisis.indexOf(i) >= 0 ? -1 : 1; // cis 使折点同侧
      if (step > 0) {
        x += b * Math.sin(ang) * 1; y += up * b * Math.cos(ang) * .95; up = -up;
      } else {
        x += b * Math.sin(ang) * 1; y += b * Math.cos(ang) * .35;
      }
      pts.push([x, y, (i % 2 ? .05 : -.05)]);
    }
    var ids = pts.map(function (p) { return m.atom('C', p); });
    for (i = 0; i < ids.length - 1; i++) m.bond(ids[i], ids[i + 1], (cisis && cisis.indexOf(i) >= 0) ? 2 : 1);
    // 羧基
    var c0 = ids[0];
    var o1 = m.atom('O', [pts[0][0] - 1.1, pts[0][1] + .6, 0]); m.bond(c0, o1, 2);
    var o2 = m.atom('O', [pts[0][0] - 1.1, pts[0][1] - .9, .1]); m.bond(c0, o2, 1);
    return m.finish().center();
  }

  /* ---------- 渲染器 ---------- */
  function shade(hex, k) {
    var c = hex.replace('#', '');
    var r = parseInt(c.substr(0, 2), 16), g = parseInt(c.substr(2, 2), 16), b = parseInt(c.substr(4, 2), 16);
    r = Math.max(0, Math.min(255, Math.round(r * k))); g = Math.max(0, Math.min(255, Math.round(g * k)));
    b = Math.max(0, Math.min(255, Math.round(b * k)));
    return 'rgb(' + r + ',' + g + ',' + b + ')';
  }

  function Viewer(canvas, mol, opts) {
    opts = opts || {};
    var self = this;
    this.canvas = canvas; this.mol = mol;
    this.rotX = -.38; this.rotY = .55; this.zoom = 1; this.spin = opts.spin !== false;
    this.mode = opts.mode || 'ball';
    this.drag = null; this.raf = 0;
    var ctx = canvas.getContext('2d');

    function fit() {
      var dpr = Math.min(2, global.devicePixelRatio || 1);
      var w = canvas.clientWidth || 420, h = canvas.clientHeight || 260;
      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
        canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      return [w, h];
    }
    function radiusOf(a) {
      var e = el(a.el);
      if (self.mode === 'space') return e.vdw * .98;
      return e.r * .56;
    }
    function frame() {
      var wh = fit(), w = wh[0], h = wh[1];
      ctx.clearRect(0, 0, w, h);
      // 背景微光
      var bg = ctx.createRadialGradient(w * .42, h * .3, 8, w * .5, h * .5, Math.max(w, h) * .72);
      bg.addColorStop(0, 'rgba(90,116,158,.20)'); bg.addColorStop(1, 'rgba(8,11,18,0)');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);

      var cx = Math.cos(self.rotX), sx = Math.sin(self.rotX), cy = Math.cos(self.rotY), sy = Math.sin(self.rotY);
      var P = self.mol.atoms.map(function (a) {
        var x = a.p[0], y = a.p[1], z = a.p[2];
        var y1 = y * cx - z * sx, z1 = y * sx + z * cx;
        var x2 = x * cy + z1 * sy, z2 = -x * sy + z1 * cy;
        return { el: a.el, x: x2, y: y1, z: z2 };
      });
      // 尺度：以最长半径定标
      var maxr = 1;
      for (var i = 0; i < P.length; i++) maxr = Math.max(maxr, Math.hypot(P[i].x, P[i].y, P[i].z));
      var unit = (Math.min(w, h) * .46) / maxr;
      var persp = 11 * maxr * unit;
      var items = P.map(function (p, idx) {
        var s = persp / (persp - p.z * unit) * self.zoom;
        return { p: p, idx: idx, sx: w / 2 + p.x * unit * s, sy: h / 2 - p.y * unit * s, s: s, z: p.z };
      });
      var zmin = Infinity, zmax = -Infinity;
      items.forEach(function (it) { zmin = Math.min(zmin, it.z); zmax = Math.max(zmax, it.z); });
      var zr = (zmax - zmin) || 1;

      // 键
      if (self.mode !== 'space') {
        var bonds = self.mol.bonds.slice();
        bonds.sort(function (a, b) {
          return (items[a.i].z + items[a.j].z) - (items[b.i].z + items[b.j].z);
        });
        bonds.forEach(function (bd) {
          var A = items[bd.i], B = items[bd.j];
          if (self.mol.atoms[bd.i].el === 'H' && self.mol.atoms[bd.j].el === 'H') return;
          var t = ((A.z + B.z) / 2 - zmin) / zr;
          var alpha = self.mode === 'stick' ? .55 + t * .45 : .35 + t * .5;
          var lw = (self.mode === 'stick' ? 2.3 : 3.1) * (.62 + t * .7) * Math.max(.7, A.s);
          ctx.lineCap = 'round';
          drawBondPair(A, B, bd.o, lw, 'rgba(226,232,242,' + alpha.toFixed(3) + ')');
        });
      }
      function drawBondPair(A, B, order, lw, col) {
        var dx = B.sx - A.sx, dy = B.sy - A.sy, L = Math.hypot(dx, dy) || 1;
        var nx = -dy / L, ny = dx / L, off = order === 2 ? lw * 1.15 : lw * 1.3;
        var lines = order === 3 ? [-off, 0, off] : order === 2 ? [-off * .55, off * .55] : [0];
        ctx.strokeStyle = col; ctx.lineWidth = lw;
        lines.forEach(function (o) {
          ctx.beginPath();
          ctx.moveTo(A.sx + nx * o, A.sy + ny * o);
          ctx.lineTo(B.sx + nx * o, B.sy + ny * o);
          ctx.stroke();
        });
      }
      // 原子
      items.sort(function (a, b) { return a.z - b.z; });
      items.forEach(function (it) {
        var e = el(it.p.el);
        var rr = radiusOf(self.mol.atoms[it.idx]) * unit * it.s * self.zoom;
        rr = Math.max(1.1, rr);
        if (!isFinite(rr) || !isFinite(it.sx) || !isFinite(it.sy)) return;
        var t = (it.z - zmin) / zr;
        var g = ctx.createRadialGradient(it.sx - rr * .34, it.sy - rr * .4, rr * .12, it.sx, it.sy, rr);
        var base = e.color;
        g.addColorStop(0, shade(base, 1.55));
        g.addColorStop(.45, shade(base, .92 + t * .18));
        g.addColorStop(1, shade(base, .38 + t * .3));
        ctx.globalAlpha = self.mode === 'space' ? .93 : 1;
        ctx.beginPath(); ctx.arc(it.sx, it.sy, rr, 0, 6.2832);
        ctx.fillStyle = g; ctx.fill();
        if (rr > 7) {
          ctx.globalAlpha = .30; ctx.beginPath();
          ctx.arc(it.sx - rr * .3, it.sy - rr * .34, rr * .22, 0, 6.2832);
          ctx.fillStyle = '#fff'; ctx.fill();
        }
        ctx.globalAlpha = 1;
      });
      // 角标：元素图例不入画布，此处仅画视角提示
    }

    function loop() {
      if (self.spin && !self.drag) self.rotY += .0052;
      frame();
      self.raf = requestAnimationFrame(loop);
    }
    this.redraw = frame;
    this.setMode = function (m) { self.mode = m; frame(); };
    this.setSpin = function (s) { self.spin = s; };
    this.reset = function () { self.rotX = -.38; self.rotY = .55; self.zoom = 1; frame(); };
    this.destroy = function () { cancelAnimationFrame(self.raf); offs(); };

    /* 交互 */
    function down(ev) {
      var p = pt(ev); self.drag = { x: p.x, y: p.y, rx: self.rotX, ry: self.rotY };
      canvas.setPointerCapture && ev.pointerId != null && canvas.setPointerCapture(ev.pointerId);
      ev.preventDefault();
    }
    function move(ev) {
      if (!self.drag) return;
      var p = pt(ev);
      self.rotY = self.drag.ry + (p.x - self.drag.x) * .010;
      self.rotX = Math.max(-1.45, Math.min(1.45, self.drag.rx + (p.y - self.drag.y) * .009));
      if (!self.raf) frame();
    }
    function up() { self.drag = null; }
    function pt(ev) {
      var r = canvas.getBoundingClientRect();
      return { x: (ev.touches ? ev.touches[0].clientX : ev.clientX) - r.left, y: (ev.touches ? ev.touches[0].clientY : ev.clientY) - r.top };
    }
    function wheel(ev) {
      self.zoom = Math.max(.45, Math.min(3.2, self.zoom * (ev.deltaY > 0 ? .93 : 1.07)));
      frame(); ev.preventDefault();
    }
    function tstart(ev) { self._t = pinch(ev); }
    function tmove(ev) {
      if (ev.touches && ev.touches.length === 2) {
        var d = pinch(ev);
        if (self._t) { self.zoom = Math.max(.45, Math.min(3.2, self.zoom * (d / self._t))); frame(); }
        self._t = d; ev.preventDefault();
      } else if (ev.touches && ev.touches.length === 1) { move({ clientX: ev.touches[0].clientX, clientY: ev.touches[0].clientY }); }
    }
    function pinch(ev) {
      if (!ev.touches || ev.touches.length < 2) return 0;
      return Math.hypot(ev.touches[0].clientX - ev.touches[1].clientX, ev.touches[0].clientY - ev.touches[1].clientY);
    }
    canvas.addEventListener('pointerdown', down);
    global.addEventListener('pointermove', move);
    global.addEventListener('pointerup', up);
    canvas.addEventListener('wheel', wheel, { passive: false });
    canvas.addEventListener('touchstart', tstart, { passive: true });
    canvas.addEventListener('touchmove', tmove, { passive: false });
    canvas.addEventListener('dblclick', function () { self.reset(); });
    function offs() {
      canvas.removeEventListener('pointerdown', down);
      global.removeEventListener('pointermove', move);
      global.removeEventListener('pointerup', up);
      canvas.removeEventListener('wheel', wheel);
      canvas.removeEventListener('touchstart', tstart);
      canvas.removeEventListener('touchmove', tmove);
    }
    loop();
  }

  var cache = {};
  function build(key) {
    if (cache[key]) return cache[key];
    var fn = BUILDERS[key];
    if (!fn) return null;
    var m = fn();
    cache[key] = m;
    return m;
  }
  function bounds(m) {
    var n = { heavy: 0, H: 0, bonds: 0 };
    m.atoms.forEach(function (a) { if (a.el === 'H') n.H++; else n.heavy++; });
    n.bonds = m.bonds.length;
    return n;
  }

  global.Mol3D = {
    EL: EL, parseFormula: parseFormula, composition: composition, formulaHTML: formulaHTML,
    Mol: Mol, Viewer: Viewer, build: build, bounds: bounds, shade: shade
  };
})(window);
