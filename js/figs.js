/* ============================================================
   figs.js  药图：以白描 + 淡彩生成的矢量图（无外部图片依赖）
   统一 viewBox 0 0 300 330；墨线用 currentColor，淡彩用门类色变量
   ============================================================ */
(function (global) {
  'use strict';
  var INK = 'stroke="currentColor" fill="none" stroke-linecap="round" stroke-linejoin="round"';
  function w(op, v) { return 'style="fill:' + (v || 'var(--c-accent)') + ';opacity:' + op + '"'; }
  function line(x1, y1, x2, y2, sw) {
    return '<line x1="' + r(x1) + '" y1="' + r(y1) + '" x2="' + r(x2) + '" y2="' + r(y2) + '" ' + INK + ' stroke-width="' + (sw || 1.1) + '"/>';
  }
  function r(n) { return Math.round(n * 100) / 100; }
  function rot(x, y, deg) {
    var a = deg * Math.PI / 180;
    return [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];
  }
  /* 一片叶：以 (x,y) 为基点，长 L 宽 W，朝向 deg */
  function leaf(x, y, L, W, deg, sw) {
    return '<g transform="translate(' + r(x) + ',' + r(y) + ') rotate(' + deg + ')">' +
      '<path d="M0 0 C ' + r(W) + ' ' + r(-L * .28) + ' ' + r(W * .9) + ' ' + r(-L * .74) + ' 0 ' + r(-L) +
      ' C ' + r(-W * .9) + ' ' + r(-L * .74) + ' ' + r(-W) + ' ' + r(-L * .28) + ' 0 0 Z" ' + w(.10) + ' ' +
      INK + ' stroke-width="' + (sw || 1.2) + '"/>' +
      '<path d="M0 ' + r(-L * .06) + ' L 0 ' + r(-L * .9) + '" ' + INK + ' stroke-width=".8" opacity=".7"/>' +
      '<path d="M0 ' + r(-L * .38) + ' l ' + r(W * .55) + ' ' + r(-L * .2) + ' M0 ' + r(-L * .6) + ' l ' + r(W * .45) + ' ' + r(-L * .17) +
      ' M0 ' + r(-L * .38) + ' l ' + r(-W * .55) + ' ' + r(-L * .2) + ' M0 ' + r(-L * .6) + ' l ' + r(-W * .45) + ' ' + r(-L * .17) +
      '" ' + INK + ' stroke-width=".6" opacity=".5"/>' +
      '<circle cx="0" cy="' + r(-L) + '" r="1.1" fill="currentColor" opacity=".5"/></g>';
  }
  /* 一颗种子/仁：扁圆，中沟 */
  function kernel(x, y, rx, ry, deg, wash) {
    return '<g transform="translate(' + r(x) + ',' + r(y) + ') rotate(' + deg + ')">' +
      '<ellipse rx="' + rx + '" ry="' + ry + '" ' + w(wash || .14) + ' ' + INK + ' stroke-width="1.2"/>' +
      '<path d="M' + r(-rx * .8) + ' 0 Q 0 ' + r(-ry * .34) + ' ' + r(rx * .8) + ' 0" ' + INK + ' stroke-width=".9" opacity=".65"/>' +
      '<ellipse cx="' + r(-rx * .45) + '" cy="' + r(-ry * .4) + '" rx="' + r(rx * .2) + '" ry="' + r(ry * .12) + '" fill="#fff" opacity=".5"/>' +
      '</g>';
  }
  function poly(pts, fillOp, sw) {
    var d = pts.map(function (p) { return r(p[0]) + ',' + r(p[1]); }).join(' ');
    return '<polygon points="' + d + '" ' + (fillOp ? w(fillOp) : 'fill="none"') + ' ' + INK + ' stroke-width="' + (sw || 1.2) + '"/>';
  }
  function frame(inner, label) {
    return '<svg viewBox="0 0 300 330" role="img" aria-label="' + (label || '药物图') + '">' +
      '<rect x="10" y="10" width="280" height="310" fill="none" stroke="currentColor" stroke-width=".7" opacity=".22"/>' +
      '<g class="fig">' + inner + '</g></svg>';
  }

  var F = {};

  /* 酸枣仁 —— 棘枝、叶、果、仁 */
  F.suanzaoren = function () {
    var s = '<path d="M40 292 C 96 262 118 208 132 150 C 140 112 158 84 190 66" ' + INK + ' stroke-width="2.4"/>';
    s += '<path d="M96 252 C 82 236 74 220 70 202" ' + INK + ' stroke-width="1.6"/>';
    s += line(120, 224, 104, 214, 1.5) + line(104, 214, 96, 200, 1.2);   /* 棘刺 */
    s += line(150, 130, 172, 122, 1.5) + line(172, 122, 182, 108, 1.2);
    s += leaf(70, 202, 52, 17, -34) + leaf(76, 198, 46, 15, 22);
    s += leaf(132, 150, 44, 14, -18) + leaf(150, 130, 40, 13, 30);
    s += leaf(190, 66, 36, 12, 12);
    s += '<ellipse cx="112" cy="176" rx="21" ry="24" ' + w(.2, 'var(--c-seal)') + ' ' + INK + ' stroke-width="1.4"/>';
    s += '<path d="M112 152 q 6 -8 12 -10" ' + INK + ' stroke-width="1.1"/>';
    s += '<ellipse cx="158" cy="96" rx="17" ry="20" ' + w(.16, 'var(--c-seal)') + ' ' + INK + ' stroke-width="1.3"/>';
    s += '<ellipse cx="106" cy="186" rx="5" ry="7" fill="#fff" opacity=".38"/>';
    s += '<g opacity=".95">' + kernel(224, 236, 26, 17, -14) + kernel(232, 274, 24, 16, 8) + kernel(196, 292, 21, 14, -6) + '</g>';
    s += '<path d="M212 216 q 12 -10 26 -6" ' + INK + ' stroke-width=".9" opacity=".5"/>';
    return frame(s, '酸枣仁：棘枝、叶、果与仁');
  };

  /* 远志 —— 细根、线形叶、总状花序 */
  F.yuanzhi = function () {
    var s = '<path d="M150 300 C 148 262 144 232 138 206 C 133 182 130 160 132 138" ' + INK + ' stroke-width="2.8"/>';
    for (var i = 0; i < 9; i++) {
      var y = 296 - i * 17, dir = i % 2 ? 1 : -1;
      s += '<path d="M' + r(150 - i * .5) + ' ' + r(y) + ' q ' + r(dir * 16) + ' 6 ' + r(dir * 26) + ' ' + r(14 + i) + '" ' + INK + ' stroke-width="' + r(1.3 - i * .06) + '" opacity=".8"/>';
    }
    s += '<path d="M132 138 C 130 110 136 84 148 58" ' + INK + ' stroke-width="1.6"/>';
    for (i = 0; i < 11; i++) {
      var t = i / 10, yy = 138 - t * 92, xx = 132 - t * 10, L = 34 - i * 1.6;
      s += leaf(xx, yy, L, 4.6, i % 2 ? 118 : -82, .9);
    }
    s += '<path d="M186 92 C 196 74 202 56 204 36" ' + INK + ' stroke-width="1.2"/>';
    for (i = 0; i < 6; i++) {
      var fy = 90 - i * 11, fx = 187 + i * 3.2;
      s += '<circle cx="' + r(fx) + '" cy="' + r(fy) + '" r="' + r(4.4 - i * .2) + '" ' + w(.3) + ' ' + INK + ' stroke-width=".9"/>';
      s += '<circle cx="' + r(fx) + '" cy="' + r(fy) + '" r="1.2" fill="currentColor" opacity=".6"/>';
    }
    s += '<path d="M246 268 q 14 -8 22 -2 q -8 12 -22 8 Z" ' + w(.12) + ' ' + INK + ' stroke-width="1"/>';
    return frame(s, '远志：根、叶与花序');
  };

  /* 朱砂 —— 晶体簇附母岩，兼滑石末痕 */
  F.zhusha = function () {
    var s = '<path d="M56 258 C 78 226 118 214 158 222 C 196 230 226 246 240 268 C 214 288 96 290 56 258 Z" ' + w(.13, 'var(--ink-soft)') + ' ' + INK + ' stroke-width="1.3"/>';
    for (var i = 0; i < 7; i++) {
      s += '<path d="M' + r(74 + i * 22) + ' ' + r(262 - (i % 3) * 5) + ' q 8 ' + r(-14 - i * 2) + ' 20 ' + r(-6 - i) + '" ' + INK + ' stroke-width=".8" opacity=".45"/>';
    }
    /* 六方柱状晶簇 */
    function prism(cx, cy, wd, ht, rotdeg, op) {
      var top = [
        [cx - wd / 2, cy - ht], [cx - wd / 4, cy - ht - 8], [cx + wd / 3, cy - ht - 6],
        [cx + wd / 2, cy - ht + 4], [cx + wd / 4, cy - ht + 10], [cx - wd / 3, cy - ht + 8]
      ];
      var g = '<g transform="rotate(' + rotdeg + ' ' + r(cx) + ' ' + r(cy) + ')">';
      g += '<path d="M' + r(cx - wd / 2) + ' ' + r(cy - ht) + ' L ' + r(cx - wd / 2) + ' ' + r(cy) +
        ' Q ' + r(cx) + ' ' + r(cy + 9) + ' ' + r(cx + wd / 2) + ' ' + r(cy) + ' L ' + r(cx + wd / 2) + ' ' + r(cy - ht) + '" ' +
        w(op) + ' ' + INK + ' stroke-width="1.2"/>';
      g += '<polygon points="' + top.map(function (p) { return r(p[0]) + ',' + r(p[1]); }).join(' ') + '" ' + w(Math.min(.55, op + .18)) + ' ' + INK + ' stroke-width="1.1"/>';
      g += '<path d="M' + r(cx - wd / 4) + ' ' + r(cy - ht + 6) + ' L ' + r(cx - wd / 4) + ' ' + r(cy - 2) +
        '" stroke="#fff" stroke-width="1.6" opacity=".45" fill="none"/>';
      return g + '</g>';
    }
    s += prism(120, 236, 30, 76, -12, .5) + prism(158, 228, 24, 96, 4, .62) + prism(190, 240, 28, 62, 16, .46) +
      prism(142, 250, 18, 44, -26, .4) + prism(176, 252, 16, 34, 28, .38);
    /* 粉末与条痕 */
    s += '<path d="M62 296 C 108 288 168 300 226 292" stroke="var(--c-seal)" stroke-width="7" opacity=".38" fill="none" stroke-linecap="round"/>';
    for (var k = 0; k < 26; k++) {
      var px = 66 + k * 6.2 + (k % 3) * 2, py = 300 + ((k * 7) % 9) - 4;
      s += '<circle cx="' + r(px) + '" cy="' + r(py) + '" r="' + r(1 + (k % 3) * .6) + '" fill="var(--c-seal)" opacity="' + (.22 + (k % 4) * .08) + '"/>';
    }
    return frame(s, '朱砂：晶体簇附母岩与条痕');
  };

  /* 琥珀 —— 树脂化石，内含物与气泡 */
  F.hupo = function () {
    var s = '<path d="M86 214 C 70 176 96 132 142 122 C 196 110 236 142 234 186 C 232 230 200 264 156 264 C 118 264 98 244 86 214 Z" ' +
      w(.3, 'var(--zc2, var(--c-accent))') + ' ' + INK + ' stroke-width="1.6"/>';
    s += '<path d="M104 178 C 112 148 142 132 176 138" ' + INK + ' stroke-width="1.2" opacity=".5"/>';
    s += '<path d="M120 240 C 150 252 190 240 214 214" ' + INK + ' stroke-width="1.1" opacity=".4"/>';
    /* 内部包裹叶 */
    s += '<g transform="translate(160,190) rotate(-24)" opacity=".8">' +
      '<path d="M0 0 C 14 -8 30 -6 40 4 C 28 16 10 14 0 0 Z" fill="currentColor" opacity=".26"/>' +
      '<path d="M2 2 L 38 5" ' + INK + ' stroke-width=".9"/>' +
      '<path d="M10 3 l 5 -6 M20 4 l 5 -6 M29 5 l 4 -5" ' + INK + ' stroke-width=".6" opacity=".7"/></g>';
    /* 气泡 */
    var bub = [[124, 166, 5], [146, 152, 3], [188, 168, 4.2], [176, 220, 3.4], [132, 214, 4.6], [204, 196, 2.6]];
    for (var i = 0; i < bub.length; i++) {
      s += '<circle cx="' + bub[i][0] + '" cy="' + bub[i][1] + '" r="' + bub[i][2] + '" fill="#fff" opacity=".42" stroke="currentColor" stroke-width=".7"/>';
    }
    /* 流淌纹 */
    s += '<path d="M234 186 C 258 196 268 220 262 246 C 254 240 248 226 240 218" ' + w(.22) + ' ' + INK + ' stroke-width="1.1"/>';
    s += '<path d="M86 214 C 66 220 54 238 56 258 C 70 250 80 240 92 234" ' + w(.18) + ' ' + INK + ' stroke-width="1"/>';
    s += '<path d="M112 148 q 18 -22 44 -24" stroke="#fff" stroke-width="3" opacity=".4" fill="none" stroke-linecap="round"/>';
    s += '<ellipse cx="150" cy="288" rx="60" ry="7" fill="currentColor" opacity=".07"/>';
    return frame(s, '琥珀：树脂化石与包裹体');
  };

  /* 合欢皮 —— 皮条、羽叶、绒花 */
  F.hehuanpi = function () {
    var s = '<path d="M46 208 C 92 176 150 172 214 190 C 236 196 250 208 254 222 C 200 244 120 244 62 230 C 50 224 44 216 46 208 Z" ' +
      w(.18, 'var(--ink-soft)') + ' ' + INK + ' stroke-width="1.5"/>';
    s += '<path d="M62 230 C 120 244 200 244 254 222" ' + INK + ' stroke-width="1.1" opacity=".6"/>';
    for (var i = 0; i < 12; i++) {
      var x = 62 + i * 16;
      s += '<path d="M' + x + ' ' + r(212 - Math.sin(i / 2) * 6) + ' q 4 ' + r(8 + (i % 3) * 4) + ' 1 ' + r(18 - (i % 4) * 2) + '" ' + INK + ' stroke-width=".85" opacity=".55"/>';
    }
    /* 二回羽状叶 */
    function pinna(x, y, len, deg, n) {
      var g = '<g transform="translate(' + r(x) + ',' + r(y) + ') rotate(' + deg + ')">';
      g += '<path d="M0 0 L ' + len + ' 0" ' + INK + ' stroke-width="1"/>';
      for (var i = 0; i < n; i++) {
        var px = 4 + i * (len - 8) / (n - 1), sz = 3.4 - i * .12;
        g += '<ellipse cx="' + r(px) + '" cy="-' + r(sz + 1.4) + '" rx="' + r(sz * 1.9) + '" ry="' + r(sz * .82) + '" ' + w(.32) + ' ' + INK + ' stroke-width=".5"/>';
        g += '<ellipse cx="' + r(px) + '" cy="' + r(sz + 1.4) + '" rx="' + r(sz * 1.9) + '" ry="' + r(sz * .82) + '" ' + w(.32) + ' ' + INK + ' stroke-width=".5"/>';
      }
      return g + '</g>';
    }
    s += '<path d="M196 150 C 214 122 232 96 248 62" ' + INK + ' stroke-width="1.4"/>';
    s += pinna(206, 134, 62, -66, 9) + pinna(216, 112, 48, -14, 8) + pinna(230, 92, 42, -70, 7);
    /* 绒花：放射雄蕊 */
    function pomp(cx, cy, R, n, col) {
      var g = '';
      for (var i = 0; i < n; i++) {
        var a = i / n * 2 * Math.PI, x2 = cx + Math.cos(a) * R, y2 = cy + Math.sin(a) * R * .92;
        g += '<path d="M' + r(cx) + ' ' + r(cy) + ' Q ' + r((cx + x2) / 2 + Math.cos(a) * 4) + ' ' + r((cy + y2) / 2 - 6) + ' ' + r(x2) + ' ' + r(y2) + '" ' + INK + ' stroke-width=".75" opacity=".8"/>';
        g += '<circle cx="' + r(x2) + '" cy="' + r(y2) + '" r="1.7" fill="var(--c-seal)" opacity="' + col + '"/>';
      }
      g += '<circle cx="' + r(cx) + '" cy="' + r(cy) + '" r="3" fill="currentColor" opacity=".5"/>';
      return g;
    }
    s += '<g transform="translate(0,-4)">' + pomp(150, 104, 42, 34, .8) + pomp(118, 128, 26, 22, .6) + '</g>';
    s += '<path d="M92 148 C 104 132 122 124 138 126" ' + INK + ' stroke-width="1"/>';
    return frame(s, '合欢皮：皮条、羽叶与绒花');
  };

  /* 灵芝 —— 菌盖年轮、菌柄、孢子 */
  F.lingzhi = function () {
    var s = '';
    s += '<path d="M256 258 C 268 232 268 200 256 176" ' + INK + ' stroke-width="1.2" opacity=".6"/>';
    /* 菌盖（肾形） */
    var cap = 'M62 176 C 54 132 96 96 154 92 C 216 88 262 116 264 158 C 266 198 224 224 166 224 C 116 224 70 210 62 176 Z';
    s += '<path d="' + cap + '" ' + w(.26, 'var(--c-seal)') + ' ' + INK + ' stroke-width="1.7"/>';
    var rings = [.86, .72, .58, .44, .3];
    for (var i = 0; i < rings.length; i++) {
      var k = rings[i], cx = 163, cy = 158;
      s += '<path d="M' + r(cx - 101 * k) + ' ' + r(cy - 18 * k) +
        ' C ' + r(cx - 108 * k) + ' ' + r(cy - 62 * k) + ' ' + r(cx - 40 * k) + ' ' + r(cy - 88 * k) + ' ' + r(cx + 52 * k) + ' ' + r(cy - 86 * k) +
        ' C ' + r(cx + 128 * k) + ' ' + r(cy - 82 * k) + ' ' + r(cx + 146 * k) + ' ' + r(cy - 18 * k) + ' ' + r(cx + 108 * k) + ' ' + r(cy + 52 * k) +
        ' C ' + r(cx + 44 * k) + ' ' + r(cy + 78 * k) + ' ' + r(cx - 92 * k) + ' ' + r(cy + 44 * k) + ' ' + r(cx - 101 * k) + ' ' + r(cy - 18 * k) + ' Z" ' +
        INK + ' stroke-width=".9" opacity="' + (.5 - i * .06) + '"/>';
    }
    /* 菌柄 */
    s += '<path d="M118 222 C 104 244 96 266 96 288 C 112 286 122 272 130 254 C 138 238 142 228 146 222 Z" ' + w(.2, 'var(--ink-soft)') + ' ' + INK + ' stroke-width="1.3"/>';
    s += '<path d="M104 250 q 10 6 22 2" ' + INK + ' stroke-width=".7" opacity=".5"/>';
    /* 孢子粉点 */
    for (var k2 = 0; k2 < 44; k2++) {
      var t = k2 / 43, px = 130 + t * 150 + Math.sin(k2 * 1.7) * 9, py = 252 + Math.cos(k2 * .9) * 12 + t * 12;
      s += '<circle cx="' + r(px) + '" cy="' + r(py) + '" r="' + r(.9 + (k2 % 4) * .5) + '" fill="var(--c-seal)" opacity="' + (.18 + (k2 % 5) * .07) + '"/>';
    }
    s += '<ellipse cx="150" cy="300" rx="72" ry="6" fill="currentColor" opacity=".07"/>';
    return frame(s, '灵芝：菌盖年轮、菌柄与孢子');
  };

  /* 磁石 —— 顽石、吸铁屑、气晕 */
  F.cishi = function () {
    var s = poly([[96, 250], [66, 196], [92, 140], [150, 116], [214, 138], [238, 196], [212, 252], [150, 268]], .16, 1.7);
    s += poly([[92, 140], [150, 116], [162, 168], [108, 190]], .1, 1) ;
    s += '<path d="M66 196 L 108 190 M238 196 L 162 168 M212 252 L 162 168 M96 250 L 108 190 M150 268 L 108 190" ' + INK + ' stroke-width=".9" opacity=".45"/>';
    s += '<path d="M104 150 q 14 -10 28 -6" stroke="#fff" stroke-width="2.6" opacity=".28" fill="none"/>';
    /* 磁场晕 */
    for (var i = 1; i <= 4; i++) {
      s += '<path d="M' + r(150 - 20 * i) + ' 100 C ' + r(150 - 14 * i) + ' ' + r(66 - i * 4) + ' ' + r(150 + 14 * i) + ' ' + r(66 - i * 4) + ' ' + r(150 + 20 * i) + ' 100" ' +
        INK + ' stroke-width=".85" stroke-dasharray="4 5" opacity="' + r(.5 - i * .08) + '"/>';
    }
    /* 被吸的铁屑 */
    for (var k = 0; k < 30; k++) {
      var side = k % 2 ? 1 : -1, base = 268 + (k >> 1) * 2.4;
      var sx = 150 + side * (10 + (k % 6) * 15), sy = Math.min(300, base + 14);
      s += '<path d="M' + r(sx) + ' ' + r(sy) + ' l ' + r(side * 7) + ' ' + r(9) + ' l ' + r(-side * 5) + ' ' + r(6) + '" ' + INK + ' stroke-width=".9" opacity=".6"/>';
    }
    s += '<path d="M40 176 q 16 8 26 20 M260 176 q -16 8 -26 20" ' + INK + ' stroke-width="1" opacity=".35" stroke-dasharray="3 4"/>';
    return frame(s, '磁石：顽石与吸铁之性');
  };

  /* 柏子仁 —— 鳞叶枝、小球果、仁 */
  F.baiziren = function () {
    var s = '<path d="M150 300 C 150 262 150 220 150 176 M150 236 C 130 222 116 202 110 178 M150 214 C 172 200 186 180 192 156" ' + INK + ' stroke-width="1.8"/>';
    function sprig(x, y, deg, L) {
      var g = '<g transform="translate(' + r(x) + ',' + r(y) + ') rotate(' + deg + ')">';
      g += '<path d="M0 0 L 0 ' + r(-L) + '" ' + INK + ' stroke-width="1.2"/>';
      for (var i = 0; i < 8; i++) {
        var py = -4 - i * (L - 8) / 8, sz = 4.6 - i * .3;
        g += '<path d="M0 ' + r(py) + ' q ' + r(-sz * 1.4) + ' ' + r(-sz * .6) + ' ' + r(-sz * 1.9) + ' ' + r(-sz * .2) + '" ' + INK + ' stroke-width=".9"/>';
        g += '<path d="M0 ' + r(py) + ' q ' + r(sz * 1.4) + ' ' + r(-sz * .6) + ' ' + r(sz * 1.9) + ' ' + r(-sz * .2) + '" ' + INK + ' stroke-width=".9"/>';
        g += '<path d="M0 ' + r(py) + ' l 0 ' + r(-sz * 1.5) + '" ' + INK + ' stroke-width=".8" opacity=".7"/>';
      }
      return g + '</g>';
    }
    s += sprig(150, 176, 0, 82) + sprig(110, 178, -34, 58) + sprig(192, 156, 30, 60);
    /* 球果：鳞片叠覆 */
    function cone(cx, cy, rx, ry, n) {
      var g = '';
      for (var row = 0; row < n; row++) {
        var t = row / (n - 1), yy = cy - ry + t * ry * 2, wdt = rx * Math.sin(Math.PI * (1 - Math.abs(t - .5) * 1.7));
        for (var c = 0; c <= 2; c++) {
          var xx = cx + (c - 1) * wdt * .78;
          g += '<path d="M' + r(xx - wdt * .42) + ' ' + r(yy) + ' q ' + r(wdt * .42) + ' ' + r(-ry * .32) + ' ' + r(wdt * .84) + ' 0 q ' +
            r(-wdt * .42) + ' ' + r(ry * .2) + ' ' + r(-wdt * .84) + ' 0 Z" ' + w(.18) + ' ' + INK + ' stroke-width=".8"/>';
        }
      }
      g += '<ellipse cx="' + cx + '" cy="' + r(cy + ry + 6) + '" rx="' + r(rx * .8) + '" ry="3" fill="currentColor" opacity=".08"/>';
      return g;
    }
    s += cone(78, 244, 30, 22, 4) + cone(236, 232, 24, 18, 4);
    s += '<g>' + kernel(132, 262, 15, 10, 18, .18) + kernel(160, 276, 14, 9.4, -12, .18) + kernel(186, 262, 13, 9, 24, .18) + '</g>';
    return frame(s, '柏子仁：鳞叶枝、球果与仁');
  };

  global.FIGS = F;
})(window);
