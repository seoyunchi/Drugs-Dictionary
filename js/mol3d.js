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
    },
    /* spinosin */
    'spinosin': function () {
      var m = new Mol();
      var o1 = m.atom('O', [2.88, .48, -.91]);
      var o2 = m.atom('O', [2.35, -2.93, .35]);
      var o3 = m.atom('O', [1.67, 2.19, .1]);
      var o4 = m.atom('O', [5.1, .07, .98]);
      var o5 = m.atom('O', [5.95, -2.68, .99]);
      var o6 = m.atom('O', [4.95, 2.32, -1.5]);
      var o7 = m.atom('O', [3.93, 5.07, -1.76]);
      var o8 = m.atom('O', [2.31, 5.77, .53]);
      var o9 = m.atom('O', [2.92, -5.6, .61]);
      var o10 = m.atom('O', [.66, -1.91, -2.9]);
      var o11 = m.atom('O', [-.16, 2.71, 2.09]);
      var o12 = m.atom('O', [.68, -1.06, 1.79]);
      var o13 = m.atom('O', [-3.4, -.7, -.78]);
      var o14 = m.atom('O', [-1.6, -.39, 2.86]);
      var o15 = m.atom('O', [-9.58, .63, -.58]);
      var c1 = m.atom('C', [2.97, -.58, .04]);
      var c2 = m.atom('C', [4.44, -.96, .24]);
      var c3 = m.atom('C', [2.16, -1.78, -.49]);
      var c4 = m.atom('C', [4.58, -2.26, 1.01]);
      var c5 = m.atom('C', [3.71, -3.36, .4]);
      var c6 = m.atom('C', [2.97, 1.75, -.27]);
      var c7 = m.atom('C', [3.6, 2.73, -1.26]);
      var c8 = m.atom('C', [3.6, 4.16, -.71]);
      var c9 = m.atom('C', [2.22, 4.54, -.17]);
      var c10 = m.atom('C', [1.69, 3.46, .77]);
      var c11 = m.atom('C', [.68, -1.49, -.54]);
      var c12 = m.atom('C', [3.75, -4.64, 1.23]);
      var c13 = m.atom('C', [.27, 3.76, 1.23]);
      var c14 = m.atom('C', [-.01, -1.13, .62]);
      var c15 = m.atom('C', [0, -1.57, -1.76]);
      var c16 = m.atom('C', [-1.38, -.87, .55]);
      var c17 = m.atom('C', [-1.37, -1.3, -1.82]);
      var c18 = m.atom('C', [-2.06, -.95, -.66]);
      var c19 = m.atom('C', [-2.13, -.49, 1.76]);
      var c20 = m.atom('C', [-3.57, -.23, 1.58]);
      var c21 = m.atom('C', [-4.11, -.35, .36]);
      var c22 = m.atom('C', [.72, -3.3, -3.22]);
      var c23 = m.atom('C', [-5.54, -.09, .11]);
      var c24 = m.atom('C', [-6.24, .83, .9]);
      var c25 = m.atom('C', [-6.22, -.77, -.91]);
      var c26 = m.atom('C', [-7.59, 1.07, .67]);
      var c27 = m.atom('C', [-7.57, -.53, -1.14]);
      var c28 = m.atom('C', [-8.26, .39, -.35]);
      m.bond(o1, c1, 1); m.bond(o1, c6, 1); m.bond(o2, c3, 1); m.bond(o2, c5, 1);
      m.bond(o3, c6, 1); m.bond(o3, c10, 1); m.bond(o4, c2, 1); m.bond(o5, c4, 1);
      m.bond(o6, c7, 1); m.bond(o7, c8, 1); m.bond(o8, c9, 1); m.bond(o9, c12, 1);
      m.bond(o10, c15, 1); m.bond(o10, c22, 1); m.bond(o11, c13, 1); m.bond(o12, c14, 1);
      m.bond(o13, c18, 1); m.bond(o13, c21, 1); m.bond(o14, c19, 2); m.bond(o15, c28, 1);
      m.bond(c1, c2, 1); m.bond(c1, c3, 1); m.bond(c2, c4, 1); m.bond(c3, c11, 1);
      m.bond(c4, c5, 1); m.bond(c5, c12, 1); m.bond(c6, c7, 1); m.bond(c7, c8, 1);
      m.bond(c8, c9, 1); m.bond(c9, c10, 1); m.bond(c10, c13, 1); m.bond(c11, c14, 1);
      m.bond(c11, c15, 2); m.bond(c14, c16, 2); m.bond(c15, c17, 1); m.bond(c16, c18, 1);
      m.bond(c16, c19, 1); m.bond(c17, c18, 2); m.bond(c19, c20, 1); m.bond(c20, c21, 2);
      m.bond(c21, c23, 1); m.bond(c23, c24, 2); m.bond(c23, c25, 1); m.bond(c24, c26, 1);
      m.bond(c25, c27, 2); m.bond(c26, c28, 2); m.bond(c27, c28, 1);
      return m.finish().center();
    },

/* jujubosideA */
    'jujubosideA': function () {
      var m = new Mol();
      var o1 = m.atom('O', [-.18, -5.64, 5.39]);
      var o2 = m.atom('O', [1.31, -5.62, 7.17]);
      var o3 = m.atom('O', [4.27, -4.98, 5.3]);
      var o4 = m.atom('O', [-.71, -.73, -2.42]);
      var o5 = m.atom('O', [.06, -1.36, -4.52]);
      var o6 = m.atom('O', [-1.98, .46, -5.67]);
      var o7 = m.atom('O', [-.52, 2.49, -3.21]);
      var o8 = m.atom('O', [1.6, .67, -3.04]);
      var o9 = m.atom('O', [-4.27, .42, -5.16]);
      var o10 = m.atom('O', [.85, 3.33, -1.61]);
      var o11 = m.atom('O', [-4.63, 2.21, -7.56]);
      var o12 = m.atom('O', [-.48, 5.02, -4.63]);
      var o13 = m.atom('O', [-4.32, .17, -9.33]);
      var o14 = m.atom('O', [-5.18, -2.05, -7.77]);
      var o15 = m.atom('O', [.11, 7.03, -2.17]);
      var o16 = m.atom('O', [3.02, 5.01, -2.86]);
      var o17 = m.atom('O', [.52, 4, 1.17]);
      var o18 = m.atom('O', [-2.02, 4.39, -6.2]);
      var o19 = m.atom('O', [-2.34, 6.99, -3.49]);
      var o20 = m.atom('O', [-4.21, 7.81, -5.7]);
      var o21 = m.atom('O', [2.8, 4.32, 1.74]);
      var o22 = m.atom('O', [-4.82, 4.32, -5.79]);
      var o23 = m.atom('O', [.13, 2.45, 3.5]);
      var o24 = m.atom('O', [2.51, 1.29, 4.59]);
      var o25 = m.atom('O', [4.81, 2.95, 4.53]);
      var o26 = m.atom('O', [5.63, 3.79, 1.23]);
      var c1 = m.atom('C', [.85, -4.02, 4.01]);
      var c2 = m.atom('C', [.76, -2.83, 2.99]);
      var c3 = m.atom('C', [1.98, -5.02, 3.59]);
      var c4 = m.atom('C', [.46, -3.47, 1.57]);
      var c5 = m.atom('C', [2.09, -5.99, 4.8]);
      var c6 = m.atom('C', [1.15, -5.28, 5.81]);
      var c7 = m.atom('C', [1.23, -3.79, 5.47]);
      var c8 = m.atom('C', [.07, -2.45, .41]);
      var c9 = m.atom('C', [-.46, -4.8, 4.25]);
      var c10 = m.atom('C', [1.71, -5.64, 2.22]);
      var c11 = m.atom('C', [-.37, -1.85, 3.36]);
      var c12 = m.atom('C', [-1.06, -1.51, .94]);
      var c13 = m.atom('C', [1.52, -4.53, 1.17]);
      var c14 = m.atom('C', [3.52, -6.2, 5.34]);
      var c15 = m.atom('C', [-.69, -.82, 2.27]);
      var c16 = m.atom('C', [2.1, -2.03, 3.03]);
      var c17 = m.atom('C', [-1.69, -.52, -.13]);
      var c18 = m.atom('C', [-.48, -3.26, -.81]);
      var c19 = m.atom('C', [1.31, -1.67, -.07]);
      var c20 = m.atom('C', [3.46, -6.65, 6.81]);
      var c21 = m.atom('C', [-1.77, -1.18, -1.56]);
      var c22 = m.atom('C', [-1.75, -2.7, -1.46]);
      var c23 = m.atom('C', [2.65, -5.64, 7.62]);
      var c24 = m.atom('C', [4.27, -7.23, 4.49]);
      var c25 = m.atom('C', [-3.16, -.23, .31]);
      var c26 = m.atom('C', [-.98, .85, -.19]);
      var c27 = m.atom('C', [2.6, -6.06, 9.07]);
      var c28 = m.atom('C', [-1.04, -.8, -3.81]);
      var c29 = m.atom('C', [3.32, -5.56, 10.1]);
      var c30 = m.atom('C', [-1.48, .59, -4.33]);
      var c31 = m.atom('C', [4.37, -4.49, 9.98]);
      var c32 = m.atom('C', [3.11, -6.08, 11.5]);
      var c33 = m.atom('C', [-.31, 1.6, -4.32]);
      var c34 = m.atom('C', [.97, -.43, -5.09]);
      var c35 = m.atom('C', [1.07, .9, -4.34]);
      var c36 = m.atom('C', [-3.23, 1.13, -5.84]);
      var c37 = m.atom('C', [.48, 3.48, -2.98]);
      var c38 = m.atom('C', [-3.53, 1.31, -7.34]);
      var c39 = m.atom('C', [-.15, 4.86, -3.23]);
      var c40 = m.atom('C', [-3.86, -.05, -7.98]);
      var c41 = m.atom('C', [-4.56, -.87, -5.72]);
      var c42 = m.atom('C', [-4.97, -.76, -7.19]);
      var c43 = m.atom('C', [.83, 6, -2.86]);
      var c44 = m.atom('C', [1.56, 4.42, -1.01]);
      var c45 = m.atom('C', [2, 5.52, -1.99]);
      var c46 = m.atom('C', [-5.66, -1.49, -4.88]);
      var c47 = m.atom('C', [.7, 4.98, .14]);
      var c48 = m.atom('C', [-1.88, 4.98, -4.9]);
      var c49 = m.atom('C', [-2.45, 6.42, -4.81]);
      var c50 = m.atom('C', [-3.92, 6.47, -5.26]);
      var c51 = m.atom('C', [-2.92, 5.07, -7.09]);
      var c52 = m.atom('C', [1.49, 4.05, 2.22]);
      var c53 = m.atom('C', [-4.21, 5.47, -6.39]);
      var c54 = m.atom('C', [1.42, 2.69, 2.92]);
      var c55 = m.atom('C', [2.47, 2.61, 4.03]);
      var c56 = m.atom('C', [3.79, 4.33, 2.78]);
      var c57 = m.atom('C', [3.85, 2.95, 3.47]);
      var c58 = m.atom('C', [5.14, 4.74, 2.17]);
      m.bond(c6, o1, 1); m.bond(o1, c9, 1); m.bond(c6, o2, 1); m.bond(o2, c23, 1);
      m.bond(c14, o3, 1); m.bond(c21, o4, 1); m.bond(c28, o4, 1); m.bond(o5, c28, 1);
      m.bond(o5, c34, 1); m.bond(c30, o6, 1); m.bond(c36, o6, 1); m.bond(c33, o7, 1);
      m.bond(c37, o7, 1); m.bond(c35, o8, 1); m.bond(o9, c36, 1); m.bond(o9, c41, 1);
      m.bond(o10, c37, 1); m.bond(o10, c44, 1); m.bond(c38, o11, 1); m.bond(c39, o12, 1);
      m.bond(c48, o12, 1); m.bond(c40, o13, 1); m.bond(c42, o14, 1); m.bond(c43, o15, 1);
      m.bond(c45, o16, 1); m.bond(o17, c47, 1); m.bond(c52, o17, 1); m.bond(o18, c48, 1);
      m.bond(o18, c51, 1); m.bond(c49, o19, 1); m.bond(c50, o20, 1); m.bond(o21, c52, 1);
      m.bond(o21, c56, 1); m.bond(c53, o22, 1); m.bond(c54, o23, 1); m.bond(c55, o24, 1);
      m.bond(c57, o25, 1); m.bond(o26, c58, 1); m.bond(c1, c2, 1); m.bond(c1, c3, 1);
      m.bond(c1, c7, 1); m.bond(c1, c9, 1); m.bond(c2, c4, 1); m.bond(c2, c11, 1);
      m.bond(c2, c16, 1); m.bond(c3, c5, 1); m.bond(c3, c10, 1); m.bond(c4, c8, 1);
      m.bond(c4, c13, 1); m.bond(c5, c6, 1); m.bond(c5, c14, 1); m.bond(c6, c7, 1);
      m.bond(c8, c12, 1); m.bond(c8, c18, 1); m.bond(c8, c19, 1); m.bond(c10, c13, 1);
      m.bond(c11, c15, 1); m.bond(c12, c15, 1); m.bond(c12, c17, 1); m.bond(c14, c20, 1);
      m.bond(c14, c24, 1); m.bond(c17, c21, 1); m.bond(c17, c25, 1); m.bond(c17, c26, 1);
      m.bond(c18, c22, 1); m.bond(c20, c23, 1); m.bond(c21, c22, 1); m.bond(c23, c27, 1);
      m.bond(c27, c29, 2); m.bond(c28, c30, 1); m.bond(c29, c31, 1); m.bond(c29, c32, 1);
      m.bond(c30, c33, 1); m.bond(c33, c35, 1); m.bond(c34, c35, 1); m.bond(c36, c38, 1);
      m.bond(c37, c39, 1); m.bond(c38, c40, 1); m.bond(c39, c43, 1); m.bond(c40, c42, 1);
      m.bond(c41, c42, 1); m.bond(c41, c46, 1); m.bond(c43, c45, 1); m.bond(c44, c45, 1);
      m.bond(c44, c47, 1); m.bond(c48, c49, 1); m.bond(c49, c50, 1); m.bond(c50, c53, 1);
      m.bond(c51, c53, 1); m.bond(c52, c54, 1); m.bond(c54, c55, 1); m.bond(c55, c57, 1);
      m.bond(c56, c57, 1); m.bond(c56, c58, 1);
      return m.finish().center();
    },

    /* trimethoxycinnamate */
    'trimethoxycinnamate': function () {
      var m = new Mol();
      var o1 = m.atom('O', [3.37, -.34, -.16]);
      var o2 = m.atom('O', [2.4, 2.25, -.19]);
      var o3 = m.atom('O', [1.61, -2.47, 0]);
      var o4 = m.atom('O', [-5.29, -1, -.42]);
      var o5 = m.atom('O', [-4.97, 1.16, .26]);
      var c1 = m.atom('C', [-.71, .36, .03]);
      var c2 = m.atom('C', [2.03, -.11, -.09]);
      var c3 = m.atom('C', [1.55, 1.2, -.11]);
      var c4 = m.atom('C', [1.14, -1.18, -.01]);
      var c5 = m.atom('C', [.17, 1.43, -.05]);
      var c6 = m.atom('C', [-.23, -.95, .05]);
      var c7 = m.atom('C', [-2.15, .6, .1]);
      var c8 = m.atom('C', [-3.11, -.3, -.2]);
      var c9 = m.atom('C', [3.95, -.49, -1.45]);
      var c10 = m.atom('C', [2.88, 2.8, 1.04]);
      var c11 = m.atom('C', [1.89, -3.03, 1.28]);
      var c12 = m.atom('C', [-4.53, .07, -.08]);
      m.bond(o1, c2, 1); m.bond(o1, c9, 1); m.bond(o2, c3, 1); m.bond(o2, c10, 1);
      m.bond(o3, c4, 1); m.bond(o3, c11, 1); m.bond(o4, c12, 1); m.bond(o5, c12, 2);
      m.bond(c1, c5, 2); m.bond(c1, c6, 1); m.bond(c1, c7, 1); m.bond(c2, c3, 2);
      m.bond(c2, c4, 1); m.bond(c3, c5, 1); m.bond(c4, c6, 2); m.bond(c7, c8, 2);
      m.bond(c8, c12, 1);
      return m.finish().center();
    },

    /* sucrose */
    'sucrose': function () {
      var m = new Mol();
      var o1 = m.atom('O', [-1.47, .44, -.92]);
      var o2 = m.atom('O', [-.6, -.89, .81]);
      var o3 = m.atom('O', [.93, .48, -.31]);
      var o4 = m.atom('O', [-3.07, -2.01, 1.19]);
      var o5 = m.atom('O', [-4.62, .63, .73]);
      var o6 = m.atom('O', [1.22, .22, 2.57]);
      var o7 = m.atom('O', [3.61, -1.73, .64]);
      var o8 = m.atom('O', [3.15, 1.83, 1.15]);
      var o9 = m.atom('O', [-1.96, -1.85, -2.43]);
      var o10 = m.atom('O', [-1.38, 3.25, -.89]);
      var o11 = m.atom('O', [3.84, .21, -2.5]);
      var c1 = m.atom('C', [-1.49, -.86, -.3]);
      var c2 = m.atom('C', [-2.93, -1.02, .19]);
      var c3 = m.atom('C', [-3.23, .37, .69]);
      var c4 = m.atom('C', [-2.55, 1.22, -.38]);
      var c5 = m.atom('C', [.75, -.75, .4]);
      var c6 = m.atom('C', [1.65, -.79, 1.64]);
      var c7 = m.atom('C', [3.11, -.56, 1.27]);
      var c8 = m.atom('C', [3.29, .66, .35]);
      var c9 = m.atom('C', [2.26, .72, -.79]);
      var c10 = m.atom('C', [-1.09, -1.93, -1.31]);
      var c11 = m.atom('C', [-2, 2.53, .17]);
      var c12 = m.atom('C', [2.59, -.19, -1.97]);
      m.bond(o1, c1, 1); m.bond(o1, c4, 1); m.bond(o2, c1, 1); m.bond(o2, c5, 1);
      m.bond(o3, c5, 1); m.bond(o3, c9, 1); m.bond(o4, c2, 1); m.bond(o5, c3, 1);
      m.bond(o6, c6, 1); m.bond(o7, c7, 1); m.bond(o8, c8, 1); m.bond(o9, c10, 1);
      m.bond(o10, c11, 1); m.bond(o11, c12, 1); m.bond(c1, c2, 1); m.bond(c1, c10, 1);
      m.bond(c2, c3, 1); m.bond(c3, c4, 1); m.bond(c4, c11, 1); m.bond(c5, c6, 1);
      m.bond(c6, c7, 1); m.bond(c7, c8, 1); m.bond(c8, c9, 1); m.bond(c9, c12, 1);
      return m.finish().center();
    },

    /* abietate */
    'abietate': function () {
      var m = new Mol();
      var o1 = m.atom('O', [-5.14, -1.03, -.67]);
      var o2 = m.atom('O', [-3.22, -2.2, -1.05]);
      var c1 = m.atom('C', [-.64, .95, .25]);
      var c2 = m.atom('C', [-1.58, -.3, .05]);
      var c3 = m.atom('C', [.8, .5, -.21]);
      var c4 = m.atom('C', [-3.12, -.04, .06]);
      var c5 = m.atom('C', [-1.14, 2.11, -.65]);
      var c6 = m.atom('C', [-3.47, 1.19, -.81]);
      var c7 = m.atom('C', [-1.13, -1.46, .96]);
      var c8 = m.atom('C', [-2.62, 2.41, -.49]);
      var c9 = m.atom('C', [1.24, -.83, .39]);
      var c10 = m.atom('C', [-.6, 1.45, 1.72]);
      var c11 = m.atom('C', [1.9, 1.56, .02]);
      var c12 = m.atom('C', [.35, -1.7, .93]);
      var c13 = m.atom('C', [-3.77, .08, 1.45]);
      var c14 = m.atom('C', [3.26, 1.1, -.52]);
      var c15 = m.atom('C', [-3.8, -1.22, -.62]);
      var c16 = m.atom('C', [2.65, -1.16, .35]);
      var c17 = m.atom('C', [3.59, -.3, -.09]);
      var c18 = m.atom('C', [5.04, -.69, -.18]);
      var c19 = m.atom('C', [5.52, -.62, -1.62]);
      var c20 = m.atom('C', [5.89, .19, .73]);
      m.bond(o1, c15, 1); m.bond(o2, c15, 2); m.bond(c1, c2, 1); m.bond(c1, c3, 1);
      m.bond(c1, c5, 1); m.bond(c1, c10, 1); m.bond(c2, c4, 1); m.bond(c2, c7, 1);
      m.bond(c3, c9, 1); m.bond(c3, c11, 1); m.bond(c4, c6, 1); m.bond(c4, c13, 1);
      m.bond(c4, c15, 1); m.bond(c5, c8, 1); m.bond(c6, c8, 1); m.bond(c7, c12, 1);
      m.bond(c9, c12, 2); m.bond(c9, c16, 1); m.bond(c11, c14, 1); m.bond(c14, c17, 1);
      m.bond(c16, c17, 2); m.bond(c17, c18, 1); m.bond(c18, c19, 1); m.bond(c18, c20, 1);
      return m.finish().center();
    },

    /* ganoderateA */
    'ganoderateA': function () {
      var m = new Mol();
      var o1 = m.atom('O', [.32, -3.15, -.74]);
      var o2 = m.atom('O', [-1.91, -2.64, 1.37]);
      var o3 = m.atom('O', [-2.01, 2.97, -.04]);
      var o4 = m.atom('O', [-7.74, .62, -1.45]);
      var o5 = m.atom('O', [5.64, 1.36, 1.6]);
      var o6 = m.atom('O', [7.26, -2.08, .14]);
      var o7 = m.atom('O', [8.67, -.56, 1.05]);
      var c1 = m.atom('C', [-.32, -.77, -.44]);
      var c2 = m.atom('C', [.52, .41, .15]);
      var c3 = m.atom('C', [1.94, .06, -.34]);
      var c4 = m.atom('C', [.57, -1.96, 0]);
      var c5 = m.atom('C', [-1.78, -.63, .03]);
      var c6 = m.atom('C', [-3.92, .75, .34]);
      var c7 = m.atom('C', [2.02, -1.48, -.21]);
      var c8 = m.atom('C', [-2.39, .59, .08]);
      var c9 = m.atom('C', [-.04, 1.72, -.38]);
      var c10 = m.atom('C', [-4.64, -.6, -.06]);
      var c11 = m.atom('C', [-2.53, -1.92, .31]);
      var c12 = m.atom('C', [3.1, .77, .35]);
      var c13 = m.atom('C', [-4, -1.76, .7]);
      var c14 = m.atom('C', [-.42, -.79, -2]);
      var c15 = m.atom('C', [.5, .47, 1.71]);
      var c16 = m.atom('C', [-1.53, 1.84, -.11]);
      var c17 = m.atom('C', [-6.21, -.63, -.03]);
      var c18 = m.atom('C', [-4.58, 1.86, -.53]);
      var c19 = m.atom('C', [-4.03, 1.13, 1.84]);
      var c20 = m.atom('C', [-6.09, 1.94, -.39]);
      var c21 = m.atom('C', [-6.75, .63, -.72]);
      var c22 = m.atom('C', [4.46, .34, -.24]);
      var c23 = m.atom('C', [2.94, 2.29, .23]);
      var c24 = m.atom('C', [-6.85, -.72, 1.36]);
      var c25 = m.atom('C', [-6.71, -1.85, -.85]);
      var c26 = m.atom('C', [5.64, 1.03, .42]);
      var c27 = m.atom('C', [6.85, 1.31, -.46]);
      var c28 = m.atom('C', [7.46, .01, -.99]);
      var c29 = m.atom('C', [8.66, .3, -1.9]);
      var c30 = m.atom('C', [7.88, -.87, .18]);
      m.bond(o1, c4, 1); m.bond(o2, c11, 1); m.bond(o3, c16, 2); m.bond(o4, c21, 2);
      m.bond(o5, c26, 2); m.bond(o6, c30, 1); m.bond(o7, c30, 2); m.bond(c1, c2, 1);
      m.bond(c1, c4, 1); m.bond(c1, c5, 1); m.bond(c1, c14, 1); m.bond(c2, c3, 1);
      m.bond(c2, c9, 1); m.bond(c2, c15, 1); m.bond(c3, c7, 1); m.bond(c3, c12, 1);
      m.bond(c4, c7, 1); m.bond(c5, c8, 2); m.bond(c5, c11, 1); m.bond(c6, c8, 1);
      m.bond(c6, c10, 1); m.bond(c6, c18, 1); m.bond(c6, c19, 1); m.bond(c8, c16, 1);
      m.bond(c9, c16, 1); m.bond(c10, c13, 1); m.bond(c10, c17, 1); m.bond(c11, c13, 1);
      m.bond(c12, c22, 1); m.bond(c12, c23, 1); m.bond(c17, c21, 1); m.bond(c17, c24, 1);
      m.bond(c17, c25, 1); m.bond(c18, c20, 1); m.bond(c20, c21, 1); m.bond(c22, c26, 1);
      m.bond(c26, c27, 1); m.bond(c27, c28, 1); m.bond(c28, c29, 1); m.bond(c28, c30, 1);
      return m.finish().center();
    },

    /* ergosterol */
    'ergosterol': function () {
      var m = new Mol();
      var o1 = m.atom('O', [8.29, -.1, .26]);
      var c1 = m.atom('C', [-.41, .33, -.1]);
      var c2 = m.atom('C', [.35, -.86, .5]);
      var c3 = m.atom('C', [-1.83, .04, .45]);
      var c4 = m.atom('C', [2.56, .45, .43]);
      var c5 = m.atom('C', [.23, 1.62, .46]);
      var c6 = m.atom('C', [1.82, -.87, .15]);
      var c7 = m.atom('C', [-.55, -2.06, .18]);
      var c8 = m.atom('C', [4.03, .51, -.17]);
      var c9 = m.atom('C', [-1.98, -1.49, .28]);
      var c10 = m.atom('C', [1.71, 1.71, .09]);
      var c11 = m.atom('C', [-.39, .36, -1.65]);
      var c12 = m.atom('C', [-2.97, .82, -.19]);
      var c13 = m.atom('C', [4.67, -.88, -.29]);
      var c14 = m.atom('C', [4.89, 1.41, .78]);
      var c15 = m.atom('C', [2.48, -1.97, -.23]);
      var c16 = m.atom('C', [4.05, 1.11, -1.6]);
      var c17 = m.atom('C', [3.92, -2, -.32]);
      var c18 = m.atom('C', [6.17, -.97, -.43]);
      var c19 = m.atom('C', [6.39, 1.36, .51]);
      var c20 = m.atom('C', [6.9, -.08, .57]);
      var c21 = m.atom('C', [-2.77, 2.33, 0]);
      var c22 = m.atom('C', [-4.29, .4, .41]);
      var c23 = m.atom('C', [-5.29, -.14, -.3]);
      var c24 = m.atom('C', [-6.61, -.58, .3]);
      var c25 = m.atom('C', [-7.8, .2, -.33]);
      var c26 = m.atom('C', [-6.74, -2.1, .12]);
      var c27 = m.atom('C', [-7.68, 1.71, -.13]);
      var c28 = m.atom('C', [-9.15, -.26, .25]);
      m.bond(o1, c20, 1); m.bond(c1, c2, 1); m.bond(c1, c3, 1); m.bond(c1, c5, 1);
      m.bond(c1, c11, 1); m.bond(c2, c6, 1); m.bond(c2, c7, 1); m.bond(c3, c9, 1);
      m.bond(c3, c12, 1); m.bond(c4, c6, 1); m.bond(c4, c8, 1); m.bond(c4, c10, 1);
      m.bond(c5, c10, 1); m.bond(c6, c15, 2); m.bond(c7, c9, 1); m.bond(c8, c13, 1);
      m.bond(c8, c14, 1); m.bond(c8, c16, 1); m.bond(c12, c21, 1); m.bond(c12, c22, 1);
      m.bond(c13, c17, 2); m.bond(c13, c18, 1); m.bond(c14, c19, 1); m.bond(c15, c17, 1);
      m.bond(c18, c20, 1); m.bond(c19, c20, 1); m.bond(c22, c23, 2); m.bond(c23, c24, 1);
      m.bond(c24, c25, 1); m.bond(c24, c26, 1); m.bond(c25, c27, 1); m.bond(c25, c28, 1);
      return m.finish().center();
    },

    /* adenosine */
    'adenosine': function () {
      var m = new Mol();
      var o1 = m.atom('O', [2, -.52, -.95]);
      var o2 = m.atom('O', [1.21, 2.27, 1.18]);
      var o3 = m.atom('O', [3.4, 2.14, -.42]);
      var o4 = m.atom('O', [3.79, -2.6, -.38]);
      var n1 = m.atom('N', [-.21, -.26, -.14]);
      var n2 = m.atom('N', [-1.64, -1.89, .39]);
      var n3 = m.atom('N', [-1.79, 1.55, -.55]);
      var n4 = m.atom('N', [-4.09, .81, -.22]);
      var n5 = m.atom('N', [-4.64, -1.42, .43]);
      var c1 = m.atom('C', [1.72, .99, .85]);
      var c2 = m.atom('C', [1.06, .41, -.39]);
      var c3 = m.atom('C', [3.17, 1.02, .43]);
      var c4 = m.atom('C', [3.3, -.26, -.38]);
      var c5 = m.atom('C', [3.71, -1.47, .46]);
      var c6 = m.atom('C', [-1.46, .29, -.22]);
      var c7 = m.atom('C', [-.37, -1.57, .23]);
      var c8 = m.atom('C', [-2.33, -.74, .11]);
      var c9 = m.atom('C', [-3.69, -.44, .1]);
      var c10 = m.atom('C', [-3.13, 1.71, -.52]);
      m.bond(o1, c2, 1); m.bond(o1, c4, 1); m.bond(o2, c1, 1); m.bond(o3, c3, 1);
      m.bond(o4, c5, 1); m.bond(n1, c2, 1); m.bond(n1, c6, 1); m.bond(n1, c7, 1);
      m.bond(n2, c7, 2); m.bond(n2, c8, 1); m.bond(n3, c6, 2); m.bond(n3, c10, 1);
      m.bond(n4, c9, 1); m.bond(n4, c10, 2); m.bond(n5, c9, 1); m.bond(c1, c2, 1);
      m.bond(c1, c3, 1); m.bond(c3, c4, 1); m.bond(c4, c5, 1); m.bond(c6, c8, 1);
      m.bond(c8, c9, 2);
      return m.finish().center();
    },

    /* tocopherol */
    'tocopherol': function () {
      var m = new Mol();
      var o1 = m.atom('O', [.74, -1.4, -.12]);
      var o2 = m.atom('O', [5.32, 1.43, -1.39]);
      var c1 = m.atom('C', [.77, -2.4, .91]);
      var c2 = m.atom('C', [-.69, -2.57, 1.37]);
      var c3 = m.atom('C', [1.62, -1.95, 2.12]);
      var c4 = m.atom('C', [-1.65, -2.56, .18]);
      var c5 = m.atom('C', [-4.14, -2.69, -.49]);
      var c6 = m.atom('C', [-3.1, -2.76, .65]);
      var c7 = m.atom('C', [3.04, -1.62, 1.7]);
      var c8 = m.atom('C', [-4.13, -1.32, -1.19]);
      var c9 = m.atom('C', [1.25, -3.73, .31]);
      var c10 = m.atom('C', [3.04, -.78, .46]);
      var c11 = m.atom('C', [-4.42, -.14, -.25]);
      var c12 = m.atom('C', [1.91, -.72, -.37]);
      var c13 = m.atom('C', [-4.43, 1.22, -.95]);
      var c14 = m.atom('C', [-4.64, 2.46, -.05]);
      var c15 = m.atom('C', [-3.87, -3.83, -1.48]);
      var c16 = m.atom('C', [-3.63, 2.51, 1.11]);
      var c17 = m.atom('C', [4.18, -.06, .1]);
      var c18 = m.atom('C', [1.92, .07, -1.52]);
      var c19 = m.atom('C', [-2.15, 2.57, .7]);
      var c20 = m.atom('C', [3.07, .79, -1.86]);
      var c21 = m.atom('C', [-4.57, 3.72, -.92]);
      var c22 = m.atom('C', [4.2, .73, -1.05]);
      var c23 = m.atom('C', [-1.14, 2.56, 1.86]);
      var c24 = m.atom('C', [.35, 2.54, 1.45]);
      var c25 = m.atom('C', [5.42, -.11, .95]);
      var c26 = m.atom('C', [.71, .15, -2.39]);
      var c27 = m.atom('C', [3.08, 1.64, -3.09]);
      var c28 = m.atom('C', [1.28, 2.47, 2.65]);
      var c29 = m.atom('C', [.67, 3.78, .61]);
      m.bond(o1, c1, 1); m.bond(o1, c12, 1); m.bond(o2, c22, 1); m.bond(c1, c2, 1);
      m.bond(c1, c3, 1); m.bond(c1, c9, 1); m.bond(c2, c4, 1); m.bond(c3, c7, 1);
      m.bond(c4, c6, 1); m.bond(c5, c6, 1); m.bond(c5, c8, 1); m.bond(c5, c15, 1);
      m.bond(c7, c10, 1); m.bond(c8, c11, 1); m.bond(c10, c12, 1); m.bond(c10, c17, 2);
      m.bond(c11, c13, 1); m.bond(c12, c18, 2); m.bond(c13, c14, 1); m.bond(c14, c16, 1);
      m.bond(c14, c21, 1); m.bond(c16, c19, 1); m.bond(c17, c22, 1); m.bond(c17, c25, 1);
      m.bond(c18, c20, 1); m.bond(c18, c26, 1); m.bond(c19, c23, 1); m.bond(c20, c22, 2);
      m.bond(c20, c27, 1); m.bond(c23, c24, 1); m.bond(c24, c28, 1); m.bond(c24, c29, 1);
      return m.finish().center();
    },

    /* sitosterol */
    'sitosterol': function () {
      var m = new Mol();
      var o1 = m.atom('O', [8.43, .64, -.14]);
      var c1 = m.atom('C', [-.29, .01, .13]);
      var c2 = m.atom('C', [.67, -1.11, .58]);
      var c3 = m.atom('C', [2.06, -1.02, -.05]);
      var c4 = m.atom('C', [2.69, .36, .29]);
      var c5 = m.atom('C', [-1.56, -.42, .89]);
      var c6 = m.atom('C', [.32, 1.35, .58]);
      var c7 = m.atom('C', [4.12, .52, -.38]);
      var c8 = m.atom('C', [-.15, -2.38, .39]);
      var c9 = m.atom('C', [1.73, 1.55, .02]);
      var c10 = m.atom('C', [-1.59, -1.96, .71]);
      var c11 = m.atom('C', [2.96, -2.16, .45]);
      var c12 = m.atom('C', [-2.86, .25, .48]);
      var c13 = m.atom('C', [-.54, .04, -1.4]);
      var c14 = m.atom('C', [4.95, -.76, -.21]);
      var c15 = m.atom('C', [4.86, 1.7, .32]);
      var c16 = m.atom('C', [4.41, -1.93, .18]);
      var c17 = m.atom('C', [4, .81, -1.9]);
      var c18 = m.atom('C', [6.43, -.67, -.48]);
      var c19 = m.atom('C', [-4.04, -.31, 1.3]);
      var c20 = m.atom('C', [6.34, 1.81, -.03]);
      var c21 = m.atom('C', [7.07, .5, .27]);
      var c22 = m.atom('C', [-2.74, 1.77, .62]);
      var c23 = m.atom('C', [-5.41, .33, 1.07]);
      var c24 = m.atom('C', [-6.01, .17, -.35]);
      var c25 = m.atom('C', [-7.35, .96, -.53]);
      var c26 = m.atom('C', [-6.14, -1.33, -.72]);
      var c27 = m.atom('C', [-7.19, 2.45, -.24]);
      var c28 = m.atom('C', [-8.51, .4, .3]);
      var c29 = m.atom('C', [-6.65, -1.59, -2.13]);
      m.bond(o1, c21, 1); m.bond(c1, c2, 1); m.bond(c1, c5, 1); m.bond(c1, c6, 1);
      m.bond(c1, c13, 1); m.bond(c2, c3, 1); m.bond(c2, c8, 1); m.bond(c3, c4, 1);
      m.bond(c3, c11, 1); m.bond(c4, c7, 1); m.bond(c4, c9, 1); m.bond(c5, c10, 1);
      m.bond(c5, c12, 1); m.bond(c6, c9, 1); m.bond(c7, c14, 1); m.bond(c7, c15, 1);
      m.bond(c7, c17, 1); m.bond(c8, c10, 1); m.bond(c11, c16, 1); m.bond(c12, c19, 1);
      m.bond(c12, c22, 1); m.bond(c14, c16, 2); m.bond(c14, c18, 1); m.bond(c15, c20, 1);
      m.bond(c18, c21, 1); m.bond(c19, c23, 1); m.bond(c20, c21, 1); m.bond(c23, c24, 1);
      m.bond(c24, c25, 1); m.bond(c24, c26, 1); m.bond(c25, c27, 1); m.bond(c25, c28, 1);
      m.bond(c26, c29, 1);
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
