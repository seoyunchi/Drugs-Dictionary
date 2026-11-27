/* ============================================================
   app.js  开卷 · 路由 · 翻页 · 渲染
   路由：#/  ·  #/c/<门>  ·  #/c/<门>/d/<药>  ·  #/c/<门>/d/<药>/m/<成分>
   ============================================================ */
(function () {
  'use strict';

  var P = window.PHAR, C = window.PHAR_COMPS, FIGS = window.FIGS, M = window.Mol3D;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  var CN = ['〇', '一', '二', '三', '四', '五', '六', '七', '八', '九', '十'];
  function cn(n) { if (n <= 10) return CN[n]; if (n < 20) return '十' + CN[n - 10]; return CN[Math.floor(n / 10)] + '十' + (n % 10 ? CN[n % 10] : ''); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]; }); }
  function tkey(s) { return String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(); }
  function mw(n) { return (n == null || isNaN(n)) ? '—' : n.toFixed(2); }

  var HOME_C = { ink: '#3b4566', accent: '#9a7c47', wash: '#ece7d9', seal: '#a8443c', tint: '#fbf6ea' };

  /* 图赞（每味一联，配合药图观其性情） */
  var ZAN = {
    suanzaoren: '仁含脂润，味酸性收；养肝以宁，敛阳以寐。',
    yuanzhi: '根细而韧，气辛能开；通肾达心，益智不忘。',
    zhusha: '色赤入心，体重镇怯；然汞为厉，慎之慎之。',
    hupo: '松脂入地，千载成珀；定魄安魂，兼能通淋。',
    hehuanpi: '昼开夜合，其名曰欢；皮以解郁，花以忘忧。',
    lingzhi: '生于朽木，得气而华；味淡性平，久服可养。',
    cishi: '体重性降，吸铁如慈；潜阳纳气，聪耳明目。',
    baiziren: '柏历寒暑，其仁多脂；润以滑肠，甘以养心。'
  };

  var els = {
    pageL: $('#pageL'), pageR: $('#pageR'), turnF: $('#turnF'), turnB: $('#turnB'),
    turner: $('#turner'), book: $('#book'), stage: $('#stage'), veil: $('#veil'),
    trail: $('#trail'), toast: $('#toast'), leafnav: $('#nav-leaf'),
    searchPanel: $('#search-panel'), searchInput: $('#search-input'), searchResults: $('#search-results')
  };

  var isOpen = false, viewer = null, current = null, nextDir = null, animating = false;
  var timers = [];
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- 尺寸 ---------- */
  function fitScale() {
    var w = els.stage.clientWidth, h = els.stage.clientHeight;
    var s = Math.min((w - 30) / 936, (h - 24) / 700, 1.32);
    document.documentElement.style.setProperty('--scale', Math.max(.3, s).toFixed(3));
  }

  /* ---------- 调色 ---------- */
  function setPalette(c) {
    var st = document.documentElement.style;
    st.setProperty('--c-ink', c.ink);
    st.setProperty('--c-accent', c.accent);
    st.setProperty('--c-wash', c.wash);
    st.setProperty('--c-seal', c.seal);
    st.setProperty('--c-tint', c.tint);
  }

  /* ---------- 路由 ---------- */
  function parse(hash) {
    var seg = String(hash || '').replace(/^#\/?/, '').split('/').filter(Boolean);
    var r = { level: 0, cat: null, drug: null, comp: null };
    for (var i = 0; i < seg.length; i += 2) {
      var k = seg[i], v = seg[i + 1];
      if (k === 'c' && v) { r.cat = v; r.level = 1; }
      else if (k === 'd' && v) { r.drug = v; r.level = 2; }
      else if (k === 'm' && v) { r.comp = v; r.level = 3; }
    }
    var cat = r.cat ? P.cats.filter(function (c) { return c.id === r.cat; })[0] : null;
    if (r.cat && !cat) { return { level: 0, cat: null, drug: null, comp: null }; }
    if (r.drug && !(P.drugs[r.drug] && cat.list.some(function (x) { return x.id === r.drug; }))) {
      return { level: 1, cat: r.cat, drug: null, comp: null };
    }
    if (r.comp && !(C[r.comp] && P.drugs[r.drug].comps.indexOf(r.comp) >= 0)) {
      return { level: 2, cat: r.cat, drug: r.drug, comp: null };
    }
    return r;
  }
  function hashOf(r) {
    if (!r || !r.cat) return '#/';
    var h = '#/c/' + r.cat;
    if (r.drug) h += '/d/' + r.drug;
    if (r.comp) h += '/m/' + r.comp;
    return h;
  }
  function catById(id) { return P.cats.filter(function (c) { return c.id === id; })[0]; }
  function sortedList(cat) {
    return cat.list.slice().sort(function (a, b) {
      var ka = tkey(a.py), kb = tkey(b.py);
      return ka < kb ? -1 : ka > kb ? 1 : 0;
    });
  }
  function reverseComps(id) {
    var out = [];
    P.cats.forEach(function (cat) {
      cat.list.forEach(function (it) {
        var d = it.id && P.drugs[it.id];
        if (d && d.comps.indexOf(id) >= 0) out.push({ cat: cat, drug: d, did: it.id });
      });
    });
    return out;
  }

  /* ---------- 页面骨架 ---------- */
  function gutter(title, label) {
    return '<div class="gutter"><span class="fish">▲</span>' +
      '<span class="gtitle">' + esc(title) + '</span>' +
      '<span class="gleaf">' + esc(label) + '</span>' +
      '<span class="fish">▼</span></div>';
  }
  function surface(inner, title, label) { return gutter(title, label) + inner; }

  function homeLeft() {
    var q = P.preface;
    var readyN = P.cats.reduce(function (a, c) { return a + c.list.filter(function (x) { return x.id; }).length; }, 0);
    return '<div class="body rise">' +
      '<p class="kicker">' + q.kicker + '</p>' +
      '<h2 class="head">' + q.title + '</h2>' +
      '<p class="head-en">A PHARMACOPOEIA ARRANGED BY ACTION</p>' +
      '<div class="rule"></div>' +
      '<p class="lead">' + q.lead + '</p>' +
      q.paras.map(function (t) { return '<p class="small" style="margin-bottom:7px">' + t + '</p>'; }).join('') +
      '<div class="hairline"></div>' +
      '<div class="quot">「药之所治，即药之门户；门不辨，则药不中。」<cite>纂者按</cite></div>' +
      '<p class="small dim">' + q.tail + '</p>' +
      '<div class="page-foot"><span>门 ' + cn(P.cats.length) + '</span><span>已 纂 ' + cn(readyN) + ' 味</span><span>成 分 ' + cn(Object.keys(C).length) + '</span></div>' +
      '</div>';
  }

  function homeRight() {
    var cards = P.cats.map(function (c) {
      var ready = c.ready;
      return '<button class="zcard' + (ready ? '' : ' pending') + '" style="--zc:' + c.c.ink + '" ' +
        (ready ? 'data-go="#/c/' + c.id + '"' : 'data-wait="' + esc(c.name) + '"') + '>' +
        '<span class="z-no">' + cn(c.no) + '</span>' +
        '<span class="z-name">' + c.name + '</span>' +
        '<span class="z-syn">' + c.syn + '</span>' +
        '<span class="z-meta">' + (ready ? '<i class="dot-ready"></i>已纂 ' : '<i class="dot-wait"></i>待纂 ') + c.list.length + ' 味</span>' +
        '<i class="z-bar"></i></button>';
    }).join('');
    return '<div class="body rise">' +
      '<div class="zone-head"><div>' +
      '<p class="kicker">功 能 区 · 药 之 所 治</p>' +
      '<h2 class="head">十 二 门</h2>' +
      '<p class="head-en">TWELVE GATES OF ACTION</p>' +
      '</div><div class="small dim" style="text-align:right;line-height:1.6">按病之所向选门<br>点击入目 →</div></div>' +
      '<div class="rule"></div>' +
      '<div class="zone-grid">' + cards + '</div>' +
      '<p class="small dim" style="margin-top:7px">实色者已纂；虚纹者目次已列而详条未备，标曰「待纂」。</p>' +
      '<div class="page-foot"><span>卷 一</span><span>门 类 总 目</span></div>' +
      '</div>';
  }

  function catLeft(cat) {
    var list = sortedList(cat);
    var rows = list.map(function (it, i) {
      var d = it.id && P.drugs[it.id];
      return '<li class="' + (d ? '' : 'wait') + '">' +
        '<span class="idx">' + cn(i + 1) + '</span>' +
        (d ? '<a data-go="#/c/' + cat.id + '/d/' + it.id + '">' + it.n + '</a>'
           : '<a data-wait="' + esc(it.n) + '">' + it.n + '</a>') +
        '<span class="py">' + esc(it.py) + '</span>' +
        '<span class="leader"></span>' +
        (d ? '<span class="leafno">' + cn(i + 1) + '</span>' : '<span class="badge">待纂</span>') +
        '</li>';
    }).join('');
    var nReady = list.filter(function (x) { return x.id; }).length;
    return '<div class="body rise">' +
      '<p class="kicker">门 · ' + cn(cat.no) + ' · 目 次</p>' +
      '<h2 class="head">' + cat.name + '</h2>' +
      '<p class="head-en">' + esc(cat.syn) + '</p>' +
      '<div class="rule"></div>' +
      '<p class="small">' + cat.blurb + '</p>' +
      '<p class="sect-label">药 目 · 依 拼 音 为 序</p>' +
      '<ul class="mulu">' + rows + '</ul>' +
      '<div class="hairline"></div>' +
      '<p class="small dim">已纂 ' + nReady + ' 味，全门 ' + list.length + ' 味。' +
      (nReady ? '点击药名，即开其条。' : '本门详条尚未纂，所示者惟目次耳。') + '</p>' +
      '<div class="page-foot"><span>卷 · ' + cn(cat.no) + '</span><span>目 次</span></div>' +
      '</div>';
  }

  function catRight(cat) {
    var nReady = cat.list.filter(function (x) { return x.id; }).length;
    return '<div class="body rise">' +
      '<p class="kicker">门 义</p>' +
      '<h2 class="head">' + cat.name + '</h2>' +
      '<p class="head-en">GATE ' + (cat.no < 10 ? '0' + cat.no : cat.no) + ' · ' + esc(cat.syn) + '</p>' +
      '<div class="rule"></div>' +
      '<p>' + cat.blurb + '</p>' +
      '<p class="sect-label">所 主</p>' +
      '<p>' + cat.apply + '</p>' +
      '<p class="sect-label">门 内 之 目</p>' +
      '<p class="small">全门 ' + cat.list.length + ' 味，' + (nReady ? '已纂 ' + nReady + ' 味。左页药名可点，入其详条。' : '详条待纂，姑存目次。') + '</p>' +
      '<div class="hairline"></div>' +
      '<div class="quot">「一味有一味之性，一门有一门之向；性相近者归一门，向相异者别为卷。」<cite>纂者按</cite></div>' +
      '<p class="small dim">本门之色，随其气味归向而定，门目、边框与钤印皆同此色。</p>' +
      '<div class="page-foot"><span>卷 · ' + cn(cat.no) + '</span><span>门 义</span></div>' +
      '</div>';
  }

  function compItem(cat, drugId, key) {
    var c = C[key];
    if (!c) return '';
    return '<li><div class="comp-top">' +
      '<a class="comp-link" data-go="#/c/' + cat.id + '/d/' + drugId + '/m/' + key + '">' + c.name + '</a>' +
      '<span class="comp-en">' + esc(c.en) + '</span>' +
      '<span class="comp-kind">' + esc(c.kind) + '</span></div>' +
      '<div class="mol-inline">分子式 ' + (c.formula ? M.formulaHTML(c.formula) : '— 未定 —') + '</div>' +
      '<div class="comp-note">' + c.role + '</div></li>';
  }

  function drugLeft(cat, d, idx) {
    var f = function (k, v) { return '<dt>' + k + '</dt><dd>' + v + '</dd>'; };
    return '<div class="body rise">' +
      '<p class="kicker">' + cat.name + ' 门 · 第 ' + cn(idx + 1) + ' 目</p>' +
      '<div class="drug-h"><h2>' + d.name + '</h2><span class="drug-py">' + esc(d.py) + '</span></div>' +
      '<p class="head-en">' + d.latin + '</p>' +
      '<div class="rule"></div>' +
      '<dl class="field">' +
      f('别名', d.alias) +
      f('基原', '<span class="small">' + d.origin + '</span>') +
      f('产地', d.place) +
      f('性味', d.nature) +
      f('归经', d.meridian) +
      f('功效', '<b>' + d.effect + '</b>') +
      f('主治', d.treat.join('；')) +
      f('用法', d.dose) +
      '</dl>' +
      '<div class="warnbox"><b>注 意</b>　' + d.caution + '</div>' +
      (d.danger ? '<div class="warnbox" style="margin-top:6px"><b>有 毒</b>　本药含汞，属重金属类，非经师授不可轻用；禁火煅，忌久服。</div>' : '') +
      '<p class="sect-label">附 方</p>' +
      '<p class="small">' + d.formula + '</p>' +
      '<div class="hairline"></div>' +
      '<p class="sect-label">纂 者 按</p>' +
      '<p class="small">' + d.note + '</p>' +
      '<div class="page-foot"><span>' + d.name + '</span><span>性 味 功 能</span></div>' +
      '</div>';
  }

  function drugRight(cat, d, did) {
    var fig = FIGS[d.fig] ? FIGS[d.fig]() : '';
    var comps = d.comps.map(function (k) { return compItem(cat, did, k); }).join('');
    return '<div class="body rise">' +
      '<p class="kicker">药 图 · 性 状</p>' +
      '<div class="fig-frame">' + fig + '<div class="fig-seal">' + cat.name.slice(0, 2) + '</div></div>' +
      '<p class="fig-zan">' + (ZAN[d.name] || ZAN[d.fig] || '') + '</p>' +
      '<p class="fig-src">' + d.canon.text + '　<span class="dim">——' + d.canon.src + '</span></p>' +
      '<div class="rule" style="margin:12px 0 8px"></div>' +
      '<p class="sect-label">成 分 · 点 击 入 微</p>' +
      '<ul class="comp-list">' + comps + '</ul>' +
      '<p class="small dim" style="margin-top:8px">每条成分可另开一叶，观其分子式、元素组成与立体之构。</p>' +
      '<div class="page-foot"><span>' + esc(d.latin.split(' ')[0] || '') + '</span><span>药 图 与 成 分</span></div>' +
      '</div>';
  }

  function compLeft(cat, d, key) {
    var c = C[key];
    var info = M.parseFormula(c.formula);
    var comp = M.composition(c.formula);
    var natoms = 0;
    for (var e in info.map) natoms += info.map[e];
    var used = reverseComps(key);
    var tags = used.map(function (u) {
      return '<a class="tag" data-go="#/c/' + u.cat.id + '/d/' + u.did + '/m/' + key + '">' + u.drug.name + ' · ' + u.cat.name + '</a>';
    }).join('');
    var massTxt = !c.formula ? '—' : (c.poly ? '单元 ' + mw(comp.total) : mw(comp.total));
    var atomTxt = !c.formula ? '—' : (c.poly ? 'n × ' + natoms : natoms);
    return '<div class="body rise">' +
      '<p class="kicker">成 分 · ' + esc(c.kind) + '</p>' +
      '<h2 class="head">' + c.name + '</h2>' +
      '<p class="head-en">' + esc(c.en) + '</p>' +
      '<div class="rule"></div>' +
      '<p class="kicker">分 子 式</p>' +
      '<div class="formula-big">' + (c.formula ? M.formulaHTML(c.formula) : '未 定') + '</div>' +
      '<div class="mw-strip">' +
      '<span class="chip">分子量 <b>' + massTxt + '</b></span>' +
      '<span class="chip">原子数 <b>' + atomTxt + '</b></span>' +
      '<span class="chip">' + (c.poly ? '高分子' : esc(c.kind)) + '</span>' +
      '</div>' +
      '<p class="small" style="margin-top:10px">' + c.role + '</p>' +
      '<p class="sect-label">本 草 关 联</p>' +
      '<p class="small">' + c.note + '</p>' +
      (c.warn ? '<div class="warnbox"><b>毒 性</b>　' + c.warn + '</div>' : '') +
      '<p class="sect-label">见 诸</p>' +
      '<div>' + (tags || '<span class="small dim">本典已纂诸药中未见此成分。</span>') + '</div>' +
      '<div class="page-foot"><span>' + d.name + '</span><span>成 分 析 微</span></div>' +
      '</div>';
  }

  function compRight(cat, key) {
    var c = C[key], comp = M.composition(c.formula);
    var legend = comp.list.map(function (e) {
      var el = M.EL[e.el] || { color: '#888', cn: e.el };
      return '<span><i style="background:' + el.color + '"></i>' + esc(e.el) + ' · ' + esc(el.cn) + '</span>';
    }).join('');
    var rows = comp.list.length ? comp.list.map(function (e) {
      var el = M.EL[e.el] || { color: '#888', cn: e.el };
      return '<tr><td>' + esc(e.el) + '　<span class="dim">' + esc(el.cn) + '</span></td>' +
        '<td>' + e.n + '</td><td>' + e.mass.toFixed(2) + '</td>' +
        '<td class="bar-cell"><div style="display:flex;align-items:center;gap:6px">' +
        '<div class="bar" style="width:' + Math.max(2, e.pct) + '%;background:' + el.color + '"></div>' +
        '<span style="font-size:11px">' + e.pct.toFixed(1) + '%</span></div></td></tr>';
    }).join('') : '<tr><td colspan="4" class="dim">式未定，组成不可推算。</td></tr>';
    var viz = c.mol
      ? '<div class="viz"><canvas data-mol="' + c.mol + '"></canvas>' +
        '<div class="viz-bar"><button class="vbtn on" data-vmode="ball">球棍</button>' +
        '<button class="vbtn" data-vmode="space">空间填充</button>' +
        '<button class="vbtn" data-vmode="stick">键线</button>' +
        '<button class="vbtn on" data-spin>自转</button>' +
        '<span class="viz-hint">拖动旋转 · 滚轮缩放</span></div></div>'
      : '<div class="viz"><div class="viz-empty">结 构 坐 标 待 纂<small>' +
        '此成分暂未附立体模型；其分子式与元素组成仍依式推算于下。</small></div></div>';
    return '<div class="body rise">' +
      '<p class="kicker">立 体 之 构</p>' +
      '<h2 class="head" style="font-size:20px">' + (c.mol ? '球 棍 模 型' : '模 型 待 补') + '</h2>' +
      '<p class="head-en">' + esc(c.en) + ' · ' + (c.formula ? esc(c.formula) : 'formula pending') + '</p>' +
      viz +
      (c.mol ? '<div class="legend">' + legend + '</div>' : '') +
      '<p class="sect-label">元 素 组 成' + (comp.poly ? '（重 复 单 元）' : '') + '</p>' +
      '<table class="el-table"><thead><tr><th>元素</th><th>原子数</th><th>质量</th><th>占比</th></tr></thead>' +
      '<tbody>' + rows + '</tbody></table>' +
      '<p class="small dim">' + (c.mol
        ? '坐标为示意构象：键长、键角取常值，用以观其大概，非晶体学实测。'
        : '高分子与混合物无单一分子式，故不列立体坐标。') + '</p>' +
      '<div class="page-foot"><span>' + esc(c.en) + '</span><span>结 构</span></div>' +
      '</div>';
  }

  /* ---------- 构建整叶 ---------- */
  function buildPages(r) {
    var out = {};
    if (!r.cat) {
      out.left = surface(homeLeft(), '本草药典', '凡例');
      out.right = surface(homeRight(), '本草药典', '门类');
      out.palette = HOME_C;
      out.title = '本草药典 · 可互动药典';
      out.leaf = '开 卷';
      out.needsViewer = false;
      return out;
    }
    var cat = catById(r.cat);
    out.palette = cat.c;
    if (!r.drug) {
      out.left = surface(catLeft(cat), cat.name, '目次');
      out.right = surface(catRight(cat), cat.name, '门义');
      out.title = cat.name + ' · 本草药典';
      out.leaf = '门 · ' + cn(cat.no);
      out.needsViewer = false;
      return out;
    }
    var d = P.drugs[r.drug];
    var list = sortedList(cat).filter(function (x) { return x.id; });
    var idx = 0;
    list.forEach(function (x, i) { if (x.id === r.drug) idx = i; });
    if (!r.comp) {
      out.left = surface(drugLeft(cat, d, idx), d.name, '性味功能');
      out.right = surface(drugRight(cat, d, r.drug), d.name, '药图');
      out.title = d.name + ' · ' + cat.name + ' · 本草药典';
      out.leaf = '药 · ' + d.name;
      out.needsViewer = false;
      return out;
    }
    var c = C[r.comp];
    out.left = surface(compLeft(cat, d, r.comp), c.name, '成分');
    var rightHTML = compRight(cat, r.comp);
    out.right = surface(rightHTML, c.name, '结构');
    out.title = c.name + ' · ' + d.name + ' · 本草药典';
    out.leaf = '成分 · ' + c.name;
    out.needsViewer = !!(c && c.mol);
    return out;
  }

  /* ---------- 绘制与翻页 ---------- */
  function scrollTop0(el) {
    var b = el.querySelector('.body');
    if (b) b.scrollTop = 0;
  }
  function paintL(h) { els.pageL.innerHTML = h; scrollTop0(els.pageL); }
  function paintR(h) { els.pageR.innerHTML = h; scrollTop0(els.pageR); }

  function clearTimers() { timers.forEach(clearTimeout); timers = []; }
  function later(fn, ms) { timers.push(setTimeout(fn, ms)); }

  function resetTurner() {
    els.turner.classList.remove('active', 'turning-right', 'turning-left');
    els.book.classList.remove('turn-left');
  }

  var TURN = 660;

  function animateTurn(forward, newL, newR, done) {
    if (animating) { clearTimers(); resetTurner(); animating = false; }
    if (reduce) { paintL(newL); paintR(newR); done && done(); return; }
    animating = true;
    var t = els.turner;
    if (!forward) els.book.classList.add('turn-left');
    if (forward) {
      els.turnF.innerHTML = els.pageR.innerHTML;
      els.turnB.innerHTML = newL;
      paintR(newR);
    } else {
      els.turnF.innerHTML = els.pageL.innerHTML;
      els.turnB.innerHTML = newR;
      paintL(newL);
    }
    t.classList.add('active');
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        t.classList.add(forward ? 'turning-right' : 'turning-left');
      });
    });
    later(function () {
      if (forward) paintL(newL); else paintR(newR);
    }, TURN * .52);
    later(function () {
      resetTurner();
      animating = false;
      done && done();
    }, TURN + 40);
  }

  /* ---------- 3D ---------- */
  function destroyViewer() { if (viewer) { try { viewer.destroy(); } catch (e) {} viewer = null; } }
  function mountViewer() {
    destroyViewer();
    var canvas = $('#pageR canvas[data-mol]');
    if (!canvas) return;
    var key = canvas.getAttribute('data-mol');
    var mol = M.build(key);
    if (!mol) return;
    viewer = new M.Viewer(canvas, mol, { spin: true, mode: 'ball' });
    var bar = canvas.parentNode;
    $$('[data-vmode]', bar).forEach(function (b) {
      b.addEventListener('click', function () {
        $$('[data-vmode]', bar).forEach(function (x) { x.classList.remove('on'); });
        b.classList.add('on');
        viewer && viewer.setMode(b.getAttribute('data-vmode'));
      });
    });
    var spinBtn = $('[data-spin]', bar);
    if (spinBtn) spinBtn.addEventListener('click', function () {
      var on = spinBtn.classList.toggle('on');
      viewer && viewer.setSpin(on);
    });
  }

  /* ---------- 顶部与页脚导航 ---------- */
  function updateChrome(r) {
    var items = [{ t: '开 卷', go: '#/' }];
    if (r.cat) {
      var cat = catById(r.cat);
      items.push({ t: cat.name, go: '#/c/' + cat.id });
      if (r.drug) {
        items.push({ t: P.drugs[r.drug].name, go: '#/c/' + cat.id + '/d/' + r.drug });
        if (r.comp) items.push({ t: C[r.comp].name, go: hashOf(r) });
      }
    }
    els.trail.innerHTML = items.map(function (it, i) {
      var cur = i === items.length - 1;
      return '<span class="' + (cur ? 'cur' : '') + '" ' + (cur ? '' : 'data-go="' + it.go + '"') + '>' + it.t + '</span>' +
        (cur ? '' : '<em>/</em>');
    }).join('');
    els.leafnav.textContent = items[items.length - 1].t;
  }

  function navTarget(dir) {
    var r = current;
    if (!r) return null;
    if (!r.cat) return null;
    var cat = catById(r.cat);
    if (!r.drug) {
      var i = P.cats.indexOf(cat) + dir;
      if (i >= 0 && i < P.cats.length) return '#/c/' + P.cats[i].id;
      return dir < 0 ? '#/' : null;
    }
    if (!r.comp) {
      var list = sortedList(cat).filter(function (x) { return x.id; });
      var j = 0;
      list.forEach(function (x, k) { if (x.id === r.drug) j = k; });
      var t = list[j + dir];
      if (t) return '#/c/' + cat.id + '/d/' + t.id;
      return '#/c/' + cat.id;
    }
    var d = P.drugs[r.drug], k2 = d.comps.indexOf(r.comp) + dir;
    if (k2 >= 0 && k2 < d.comps.length) return '#/c/' + cat.id + '/d/' + r.drug + '/m/' + d.comps[k2];
    return '#/c/' + cat.id + '/d/' + r.drug;
  }

  function go(hash, dir) {
    if (!hash) return;
    nextDir = dir || null;
    if (location.hash === hash) { render(hash, dir || 'forward'); return; }
    location.hash = hash;
  }

  /* ---------- 主渲染 ---------- */
  function render(hash, forcedDir) {
    var r = parse(hash);
    var pgs = buildPages(r);
    destroyViewer();
    var dir = forcedDir || (current ? (r.level > current.level ? 'forward' : r.level < current.level ? 'back' : 'forward') : 'forward');
    var instant = !isOpen || reduce;

    /* 若是回家且当前就是家，则不翻 */
    if (current && hashOf(current) === hashOf(r) && forcedDir !== 'back' && forcedDir !== 'forward') {
      // 同址：只重绘，不翻页
      paintL(pgs.left); paintR(pgs.right);
      if (pgs.needsViewer) mountViewer();
      return;
    }

    current = r;
    setPalette(pgs.palette);
    document.title = pgs.title;

    if (instant) {
      paintL(pgs.left); paintR(pgs.right);
      if (pgs.needsViewer) mountViewer();
    } else {
      animateTurn(dir !== 'back', pgs.left, pgs.right, function () {
        if (pgs.needsViewer) mountViewer();
      });
    }
    updateChrome(r);
  }

  /* ---------- 开卷 ---------- */
  function openBook() {
    if (isOpen) return;
    isOpen = true;
    document.body.classList.add('state-open');
    document.body.classList.remove('state-closed');
    fitScale();
    setTimeout(fitScale, 260);
  }
/* ---------- 闭卷 ---------- */
function closeBook() {
  if (!isOpen) return;
  isOpen = false;
  document.body.classList.add('state-closed');
  document.body.classList.remove('state-open');
  fitScale();
  setTimeout(fitScale, 260);
}
  /* ---------- 检索 ---------- */
  var INDEX = null;
  function buildIndex() {
    var items = [];
    P.cats.forEach(function (cat) {
      items.push({ kind: '门', label: cat.name, sub: cat.syn, go: '#/c/' + cat.id });
      cat.list.forEach(function (it) {
        var d = it.id && P.drugs[it.id];
        items.push({
          kind: d ? '药' : '待纂', label: it.n, sub: d ? (it.py + ' · ' + d.effect) : it.py,
          go: d ? '#/c/' + cat.id + '/d/' + it.id : null, wait: d ? null : it.n,
          extra: d ? (d.alias + ' ' + d.latin + ' ' + d.effect) : ''
        });
      });
    });
    Object.keys(C).forEach(function (k) {
      var c = C[k], route = null;
      P.cats.forEach(function (cat) {
        cat.list.forEach(function (it) {
          var d = it.id && P.drugs[it.id];
          if (d && d.comps.indexOf(k) >= 0 && !route) route = '#/c/' + cat.id + '/d/' + it.id + '/m/' + k;
        });
      });
      items.push({ kind: '成分', label: c.name, sub: (c.en || '') + (c.formula ? ' · ' + c.formula : ''), go: route, extra: k + ' ' + c.kind });
    });
    INDEX = items;
  }

  function renderSearch(q) {
    if (!INDEX) buildIndex();
    q = tkey(q).trim();
    var out = [];
    if (!q) {
      out = INDEX.filter(function (x) { return x.kind === '门'; }).slice(0, 8);
    } else {
      out = INDEX.filter(function (x) {
        return tkey(x.label).indexOf(q) >= 0 || tkey(x.sub).indexOf(q) >= 0 || tkey(x.extra).indexOf(q) >= 0;
      }).slice(0, 24);
    }
    if (!out.length) {
      els.searchResults.innerHTML = '<li class="empty">无所得。可试「酸枣」「皂苷」「serotonin」。</li>';
      return;
    }
    els.searchResults.innerHTML = out.map(function (x, i) {
      return '<li data-i="' + i + '" ' + (x.go ? 'data-go="' + x.go + '"' : 'data-wait="' + esc(x.wait || '') + '"') + '>' +
        '<span class="s-kind">' + x.kind + '</span>' +
        '<span>' + x.label + '</span>' +
        '<span class="s-sub">' + esc(x.sub) + '</span></li>';
    }).join('');
    els._results = out;
  }

  function openSearch() {
    els.searchPanel.hidden = false;
    renderSearch('');
    els.searchInput.value = '';
    setTimeout(function () { els.searchInput.focus(); }, 30);
  }
  function closeSearch() { els.searchPanel.hidden = true; }

  /* ---------- 提示 ---------- */
  var toastTimer = 0;
  function toast(msg) {
    els.toast.textContent = msg;
    els.toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { els.toast.classList.remove('show'); }, 2300);
  }

  /* ---------- 事件 ---------- */
  document.addEventListener('click', function (e) {
    var w = e.target.closest('[data-wait]');
    if (w) { e.preventDefault(); toast('「' + w.getAttribute('data-wait') + '」尚未纂入，待后续补录。'); return; }
    var g = e.target.closest('[data-go]');
    if (g) {
      e.preventDefault();
      go(g.getAttribute('data-go'));
      closeSearch();
    }
  });

  els.veil.addEventListener('click', function (e) {
    if (e.target.closest('#btn-open') || e.target === els.veil) openBook();
  });

  window.addEventListener('hashchange', function () {
    var d = nextDir; nextDir = null;
    render(location.hash || '#/', d);
  });

  $('#btn-search').addEventListener('click', openSearch);
  $('#search-close').addEventListener('click', closeSearch);
  els.searchInput.addEventListener('input', function () { renderSearch(els.searchInput.value); });
  els.searchInput.addEventListener('keydown', function (e) {
    if (e.key === 'Enter') {
      var first = els.searchResults.querySelector('li[data-go],li[data-wait]');
      if (first) first.click();
    }
    if (e.key === 'Escape') closeSearch();
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === '/' && !/input|textarea/i.test(document.activeElement.tagName)) { e.preventDefault(); openSearch(); }
    if (e.key === 'Escape' && !els.searchPanel.hidden) { closeSearch(); return; }
    if (e.key === 'Escape' && isOpen) { go('#/', 'back'); return; }
    if (e.key === 'ArrowLeft') { var a = navTarget(-1); if (a) go(a, 'back'); }
    if (e.key === 'ArrowRight') { var b = navTarget(1); if (b) go(b, 'forward'); }
  });

  $('#btn-home').addEventListener('click', function () { go('#/', 'back'); });
  $('#btn-close').addEventListener('click', function () { closeBook(); });
  $('#btn-back').addEventListener('click', function () {
    var r = current;
    if (!r || !r.cat)  { closeBook(); return; }
    if (r.comp) go('#/c/' + r.cat + '/d/' + r.drug, 'back');
    else if (r.drug) go('#/c/' + r.cat, 'back');
    else go('#/', 'back');
  });
  $('#nav-prev').addEventListener('click', function () { var t = navTarget(-1); if (t) go(t, 'back'); });
  $('#nav-next').addEventListener('click', function () { var t = navTarget(1); if (t) go(t, 'forward'); });

  window.addEventListener('resize', fitScale);

  /* ---------- 启动 ---------- */
  function boot() {
    fitScale();
    var r = parse(location.hash || '#/');
    var pgs = buildPages(r);
    paintL(pgs.left); paintR(pgs.right);
    current = r;
    setPalette(pgs.palette);
    document.title = pgs.title;
    updateChrome(r);
    if (pgs.needsViewer) mountViewer();

    /* 装订线：封面与封底各四针 */
    $$('.stitch').forEach(function (s) {
      s.innerHTML = [0, 1, 2, 3].map(function (i) {
        return '<i style="top:' + (i * 25 + 4) + '%"></i>';
      }).join('');
    });

    if (location.hash && location.hash !== '#/' && location.hash !== '#') {
      setTimeout(openBook, 280);
    } else if (/[?&]open/.test(location.search)) {
      /* 便于直接截取开卷后的状态：?open */
      setTimeout(openBook, 80);
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();