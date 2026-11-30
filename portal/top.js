/*
 * トップページの魔法陣（index.html から読む）。
 * 魔法陣は3つ。上の真ん中＝Windows ツール、左下＝常駐・Web ／ LINE ボット、右下＝FeasibilityStudy（試作ゲーム）。
 * それぞれ 中心の結晶 → グループの分岐点 → 円 を回路っぽい折れ線でつなぎ、光の粒を流す。
 * 横長の画面では三角に、縦長の画面（スマホ縦）では上から縦に並べる。
 * 真正面から見た2D表示で、角度は変えない（ドラッグは移動）。魔法陣の空いた所をクリックするとその魔法陣をアップに、アップ中にその外側をクリックすると全体表示に戻る。
 * PC だけ、マウスがウィンドウの外に出ると魔法陣が反時計回りに回り（中心から離れたり近づいたり、大きさも変わる）、戻るといつもの並びに戻って止まる。右上の「固定する」で止めたままにできる。スマホはずっと止まったまま。
 * 小さな円をクリックするとその説明ページへ移る。右下の中心（FeasibilityStudy）もクリックで一覧ページへ。データは portal/catalog.js。
 */
(function () {
  'use strict';
  var T = window.THREE, M = window.Magic, CAT = window.STABLE_CATALOG;

  var root = document.getElementById('mg-stage');
  var info = document.getElementById('mg-info');
  var listPanel = document.getElementById('mg-list');
  buildList();

  var st = window.THREE && M.stage(root, { fov: 38, bloomStrength: 1.05, bloomRadius: 0.6, bloomThreshold: 0.1 });
  if (!st) { document.body.classList.add('no-webgl'); listPanel.classList.add('open'); return; }
  var scene = st.scene, camera = st.camera;
  var isTouch = matchMedia('(hover: none)').matches;

  var controls = new T.OrbitControls(camera, st.renderer.domElement);
  controls.enableDamping = true; controls.dampingFactor = 0.08;
  // トップは真正面から見た2D表示に固定（角度は変えない）。ドラッグ＝移動、ホイール・2本指＝ズーム
  controls.screenSpacePanning = true;
  controls.enableRotate = false;
  controls.mouseButtons = { LEFT: T.MOUSE.PAN, MIDDLE: T.MOUSE.DOLLY, RIGHT: T.MOUSE.PAN };
  controls.touches = { ONE: T.TOUCH.PAN, TWO: T.TOUCH.DOLLY_PAN };

  // ---------------------------------------------------------------- 背景
  var smoke = M.smoke(90, 90, '#2c0f40'); smoke.position.z = -6; smoke.renderOrder = -2; scene.add(smoke);
  var smoke2 = M.smoke(70, 70, '#0c1a3a'); smoke2.position.set(8, -4, -7); smoke2.renderOrder = -3; smoke2.rotation.z = 1.3; scene.add(smoke2);
  var smoke3 = M.smoke(60, 60, '#3a2408'); smoke3.position.set(15, 2, -7.5); smoke3.renderOrder = -4; smoke3.rotation.z = -0.7; scene.add(smoke3);
  // 背景の星は MagicLauncher と同じ見え方（遠近で縮まない 1.7px、少し明るめ）。回るときに引いても端が切れないよう広めに撒く
  var starField = M.stars(2000, 180, 'stable-top'); starField.position.z = -30; scene.add(starField);
  starField.material.size = 1.7; starField.material.sizeAttenuation = false; starField.material.opacity = 0.7;

  var board = new T.Group(); scene.add(board);

  // ---------------------------------------------------------------- 3つの魔法陣の中身
  var fsGroup = CAT.group('fs');
  function toolGroups(ids) {
    return ids.map(function (id) {
      var g = CAT.group(id);
      return { id: g.id, filter: g.id, name: g.name, color: g.color,
        items: CAT.items.filter(function (it) { return it.group === g.id && !it.center; }) };
    });
  }
  function countOf(groups) { return groups.reduce(function (s, g) { return s + g.items.length; }, 0); }
  var deskGroups = toolGroups(['desk']), sideGroups = toolGroups(['side', 'line']);
  // 並び順＝ [上の真ん中, 左下, 右下]（縦に並べるときは上から）。alt: 最初の円を内側(0)・外側(1)のどちらに置くか（あとは交互）
  // hubSpin: 中心の魔法陣の部品をそろえて回す向き（1＝反時計回り、-1＝時計回り、無し＝部品ごとにばらばら）
  var CIRCLES = [
    { seed: 'stable', title: 'Windows ツール', sub: 'デスクトップで使うツール ' + countOf(deskGroups) + '本',
      hubR: 2.2, juncR: 4.7, nodeR: [6.8, 9.2], frameR: 11.6, delay: 0, alt: 1, hubSpin: 1,
      hubColor: '#ff86e0', glyphColor: '#ffc4f0', frameColor: '#c9539f', coreColor: '#ffe2f8',
      groups: deskGroups },
    { seed: 'stable-side', title: '常駐・Web・LINE', sub: '常駐ツール・Web・LINE ボット ' + countOf(sideGroups) + '本',
      hubR: 2.2, juncR: 4.7, nodeR: [6.8, 9.2], frameR: 11.6, delay: 0.2, alt: 1,
      hubColor: '#6ff5d8', glyphColor: '#b6fff0', frameColor: '#3aa88f', coreColor: '#7ff3ff',
      groups: sideGroups },
    { seed: 'fs', title: 'FeasibilityStudy', sub: '試作ゲーム ' + CAT.games.length + '本', center: CAT.item('FeasibilityStudy'),
      hubR: 2.2, juncR: 4.7, nodeR: [6.8, 9.2], frameR: 11.6, delay: 0.4, alt: 0,
      hubColor: '#ffc94d', glyphColor: '#ffe3a0', frameColor: '#c98a2e', coreColor: '#fff1c2',
      groups: CAT.genres.map(function (gen) {
        return { id: 'fs-' + gen.id, filter: 'fs', name: fsGroup.name + '・' + gen.name, color: fsGroup.color,
          items: CAT.games.filter(function (x) { return x.genre === gen.id; }) };
      }) },
  ];
  CIRCLES.forEach(function (c) {
    c.groups = c.groups.filter(function (g) { return g.items.length; });
    c.filters = {}; c.groups.forEach(function (g) { c.filters[g.filter] = true; }); // 凡例で絞ったとき、中心を暗くするかの判定用
  });

  var nodes = [], hubs = [], hitList = [], traces = [], junctions = [];
  // occluder() / hitCircle() が共有する材質。buildCircle より前に作っておくこと（後ろだと undefined のまま使われて白い円になる）
  var occMat = new T.MeshBasicMaterial({ color: '#07040f', transparent: true, opacity: 1, depthWrite: false });
  var hitMat = new T.MeshBasicMaterial({ visible: false });
  var labels = new M.Labels(root);
  // 名前ラベルの見積もり用（relax() が使う）。buildCircle より前に決めておくこと
  // LABEL_DY: 円の下端からラベルの上端までのすきま。ラベルは CSS(.mg-node-label.below) で上端をここに合わせるので、ズームしても円に食い込まない
  // PX_PER_UNIT はアップ表示（魔法陣1つを画面いっぱい）での縮尺の目安。全体表示は縮尺が小さいので、狭い画面では多少近づく
  var PX_PER_UNIT = 30, LABEL_DY = 0.08, LABEL_H = 0.85;
  var MAX_BRANCH = 4; // 中心・分岐点から直接つながる小さな円の数の上限（オグさん指定）
  // 回路の線で使う8方向（routeAll() が使う。これも buildCircle より前に）
  var OCT = [[1, 0], [-1, 0], [0, 1], [0, -1]].concat([[1, 1], [1, -1], [-1, 1], [-1, -1]].map(function (d) { return [d[0] / Math.SQRT2, d[1] / Math.SQRT2]; }));
  CIRCLES.forEach(buildCircle);

  function buildCircle(c) {
    var cg = new T.Group(); board.add(cg); c.obj = cg;
    var flow = c.flow = new M.Flow(cg);

    // 外枠：記号の輪＋二重円＋目盛り
    var frame = new T.Group(); cg.add(frame);
    c.frameGlyph = new T.Mesh(new T.PlaneGeometry(c.frameR * 2, c.frameR * 2), new T.MeshBasicMaterial({
      map: M.glyphRingTexture(c.seed + '-frame', { count: c.frameR > 12 ? 72 : 60, inner: 0.455 }), color: c.frameColor, transparent: true, opacity: 0.32,
      depthWrite: false, blending: T.AdditiveBlending,
    }));
    frame.add(c.frameGlyph);
    frame.add(M.ring(c.frameR + 0.45, 0.05, c.frameColor, 0.45));
    c.frameRing2 = M.ring(c.frameR * 0.9, 0.03, c.frameColor, 0.22); frame.add(c.frameRing2);
    frame.position.z = -0.4;

    // 中心の魔法陣＋結晶＋記号の輪
    var hub = c.hub = M.sigil(c.seed + '-hub', { radius: c.hubR, color: c.hubColor, detail: true });
    cg.add(hub);
    var hubOcc = occluder(c.hubR * 1.02); cg.add(hubOcc);
    c.hubGlyph = new T.Mesh(new T.PlaneGeometry(c.hubR * 3.1, c.hubR * 3.1), new T.MeshBasicMaterial({
      map: M.glyphRingTexture(c.seed + '-hub-glyph', { count: 30, inner: 0.4 }), color: c.glyphColor, transparent: true, opacity: 0.55,
      depthWrite: false, blending: T.AdditiveBlending,
    }));
    c.hubGlyph.position.z = 0.01; cg.add(c.hubGlyph);
    c.core = M.crystal(c.coreColor, c.hubR * 0.32); c.core.position.z = 0.6; cg.add(c.core);
    hub.position.z = 0.02; order(hub, 3);
    if (c.hubSpin) hub.userData.spin.forEach(function (sp) { sp.speed = Math.abs(sp.speed) * c.hubSpin; }); // rotation.z が増える＝画面では反時計回り

    var hubLabel = document.createElement(c.center ? 'a' : 'div');
    hubLabel.className = 'mg-hub-label' + (c.center ? ' link' : '');
    hubLabel.style.setProperty('--c', c.hubColor);
    hubLabel.innerHTML = '<b>' + M.esc(c.title) + '</b><span>' + M.esc(c.sub) + '</span>';
    labels.add(hubLabel, anchor(cg, [0, -c.hubR - 0.75]));
    c.hubLabel = hubLabel;

    // 中心に説明ページがある魔法陣（FeasibilityStudy）は、中心もクリックで開ける
    if (c.center) {
      hubLabel.href = c.center.href;
      var hubHalo = M.glow(c.hubColor, c.hubR * 4.2, 0.0); hubHalo.position.z = -0.05; cg.add(hubHalo);
      var hubHit = hitCircle(c.hubR * 1.15);
      hubHit.position.z = 0.05; cg.add(hubHit);
      var hn = { it: c.center, g: { name: fsGroup.name, color: c.hubColor, filter: fsGroup.id }, circle: c, pos: [0, 0],
        label: hubLabel, halo: hubHalo, hover: 0, isHub: true, hay: hay(c.center, fsGroup.name) };
      hubHit.userData.node = hn;
      bindLabel(hubLabel, hn);
      c.hubNode = hn; hubs.push(hn); hitList.push(hubHit);
    }

    // ---- 配置
    // 中心や分岐点から直接つながる小さな円は MAX_BRANCH 個まで。グループの円が多いときは、MAX_BRANCH 個以下ずつのまとまりに
    // 均等に分け（12→4・4・4、7→4・3、5→3・2）、まとまりごとに分岐点を置く。色・検索・凡例はグループ単位のまま
    var branches = [];
    c.groups.forEach(function (g) {
      var n = g.items.length, k = Math.ceil(n / MAX_BRANCH), size = Math.floor(n / k), extra = n % k, off = 0;
      for (var b = 0; b < k; b++) {
        var m = size + (b < extra ? 1 : 0);
        branches.push({ g: g, items: g.items.slice(off, off + m) });
        off += m;
      }
    });
    // まとまりが1つだけの魔法陣は、分岐点を置かずに中心から1本ずつ線を伸ばし、円は内側・外側を交互に置く
    var single = branches.length === 1;
    // すき間：違うグループの間は GAP、同じグループを分けたまとまりの間は少し狭く
    var gapAfter = branches.map(function (br, k) { return single ? 0 : branches[(k + 1) % branches.length].g === br.g ? 0.6 : 1.1; });
    var total = 0;
    branches.forEach(function (br, k) { total += br.items.length + gapAfter[k]; });
    var unit = (Math.PI * 2) / total;
    var used = 0, n0 = branches[0].items.length, idx = 0;
    // 左右・上下で対称に見えないよう、魔法陣ごとに全体を少し回し、円ごとに角度と距離を少しずらす（乱数は名前から決まるので毎回同じ形）
    var turn = (M.rng(c.seed + '-turn')() - 0.5) * 0.7;
    // 分岐点が中心の下の名前（タイトル＋説明）にかぶる向きなら、かぶらない向きまで全体を少しずつ回す。
    // 名前は文字の大きさが決まっているので、魔法陣が小さく映る全体表示の縮尺（NAME_PPU）で広さを見積もる
    var NAME_PPU = 20;
    var nameBox = { x: 0, y: -c.hubR - 0.75, w: Math.max(textPx(c.title, 12, 18), textPx(c.sub, 6.5, 11)) / NAME_PPU / 2 + 0.6, h: 42 / NAME_PPU / 2 + 0.5 };
    function junctionsHitName(tn) {
      var u = 0;
      return branches.some(function (br, bk) {
        var md = Math.PI / 2 + tn - (u + br.items.length / 2 - n0 / 2) * unit;
        u += br.items.length + gapAfter[bk];
        if (single || br.items.length < 2) return false;
        var jx = Math.cos(md) * c.juncR, jy = Math.sin(md) * c.juncR;
        return Math.abs(jx - nameBox.x) < nameBox.w && Math.abs(jy - nameBox.y) < nameBox.h;
      });
    }
    for (var tk = 1; tk <= 126 && junctionsHitName(turn); tk++) {
      var tryTurn = turn + (tk % 2 ? 1 : -1) * Math.ceil(tk / 2) * 0.05;
      if (!junctionsHitName(tryTurn)) { turn = tryTurn; break; }
    }

    var slots = []; // 小さな円の置き場（角度 a・中心からの距離 dist）。先に全部決めてから、名前どうしがぶつからないよう押し離す

    branches.forEach(function (br, bk) {
      var g = br.g;
      // 最初のまとまりの真ん中を（ほぼ）真上に置き、そこから時計回りに並べる
      var mid = Math.PI / 2 + turn - (used + br.items.length / 2 - n0 / 2) * unit;
      used += br.items.length + gapAfter[bk];
      var start = mid + (br.items.length / 2) * unit; // まとまりの中は時計回り
      var col = new T.Color(g.color);
      var J = [Math.cos(mid) * c.juncR, Math.sin(mid) * c.juncR];
      var hubEdge = [Math.cos(mid) * c.hubR, Math.sin(mid) * c.hubR];
      var useJunction = !single && br.items.length > 1;
      var trunkPts = null;
      if (useJunction) {
        trunkPts = [v(hubEdge), v(J)];
        addTrace(cg, trunkPts, col, 0.55, 0.075, g, null);
        var junction = new T.Group();
        junction.add(M.ring(0.36, 0.06, col, 0.95), M.ring(0.2, 0.04, col, 0.7), M.disc(0.09, '#ffffff', 0.9));
        junction.position.set(J[0], J[1], 0.02); order(junction, 3);
        cg.add(junction);
        junctions.push({ group: g.id, k: 1, mats: junction.children.map(function (m) { return { m: m.material, base: m.material.opacity }; }) });
        var jOcc = occluder(0.4); jOcc.position.set(J[0], J[1], 0.01); cg.add(jOcc);
      }

      br.items.forEach(function (it, i) {
        // まとまりが1つだけのときは真上から時計回りに等間隔。真上・真下に外側の円が来るよう alt: 1 にしておくと、
        // 内側と外側の円が同じ高さに並ばず、名前のラベルどうしが横にぶつかりにくい
        var a = single ? Math.PI / 2 + turn - i * unit : start - (i + 0.5) * unit;
        var dist = useJunction || single ? c.nodeR[(c.alt + idx++) % 2] : c.nodeR[0];
        var jr = M.rng(it.id + '-pos');
        a += (jr() - 0.5) * 0.5 * unit;
        dist += (jr() - 0.5) * 1.2;
        slots.push({ it: it, g: g, i: i, a: a, dist: dist, col: col, J: J, trunkPts: trunkPts, useJunction: useJunction,
          R: 0.88 + M.rng(it.id + '-size')() * 0.34, // 大小を少しばらつかせる
          lw: labelWidth(it.name) });
      });
    });

    relax(c, slots);
    slots.forEach(function (sl) { sl.P = [Math.cos(sl.a) * sl.dist, Math.sin(sl.a) * sl.dist]; });
    routeAll(c, slots);

    slots.forEach(function (sl) {
      var it = sl.it, g = sl.g, col = sl.col, R = sl.R, dist = sl.dist, i = sl.i, P = sl.P;

      var s = M.sigil(it.id, { radius: R, color: col, detail: false });
      s.position.set(P[0], P[1], 0.02); order(s, 3);
      var occ = occluder(R * 1.02); occ.position.set(P[0], P[1], 0.01);
      cg.add(occ, s);
      var halo = M.glow(col, R * 4.2, 0.0); halo.position.set(P[0], P[1], -0.05); cg.add(halo);

      // 分岐点（または中心）→ 円の回路線。形は routeAll() がほかの線と重ならないものを選んである
      var route = sl.route.map(v);
      var branch = addTrace(cg, route, col, 0.5, 0.06, g, it.id);
      var full = (sl.trunkPts ? sl.trunkPts.slice(0, 1) : []).concat(route);
      var path = new M.Path(full);
      var stream = flow.add(path, col, { count: 2, speed: 2.4 + Math.random(), size: 0.42 });
      var hot = flow.add(path, '#ffffff', { count: 4, speed: 5.5, size: 0.5, on: false });

      // 当たり判定（見えない円）
      var hit = hitCircle(R * 1.15);
      hit.position.set(P[0], P[1], 0.05); cg.add(hit);

      var el = document.createElement('a');
      el.className = 'mg-node-label below';
      el.href = it.href;
      el.style.setProperty('--c', g.color);
      el.innerHTML = '<span class="e">' + it.emoji + '</span><span class="n">' + M.esc(it.name) + '</span>';
      labels.add(el, anchor(cg, [P[0], P[1] - R - LABEL_DY]));
      (c.nodeLabels = c.nodeLabels || []).push(el);

      var node = { it: it, g: g, circle: c, sigil: s, halo: halo, pos: P, R: R, branch: branch, stream: stream, hot: hot,
        label: el, hover: 0, appear: 0, delay: c.delay + 0.35 + dist * 0.06 + i * 0.04, hay: hay(it, g.name) };
      hit.userData.node = node;
      bindLabel(el, node);
      nodes.push(node); hitList.push(hit);
    });
  }

  // ---- 回路の線どうしが重ならないよう、1本ずつ形を選ぶ
  // 候補は 直線・1回曲がる（斜め→まっすぐ / まっすぐ→斜め）・2回曲がる（最後に円の外から中心へまっすぐ入る）。曲線は使わない。
  // 「最後の1本は円のふちより外で曲がり、中心へ向かって入る」を必ず守る（曲がり角が円の中だと、線が中心からずれた所に刺さって見える）。
  // そのうえで、ほかの線と並んで走る・交わる・ほかの円の下をくぐる数が少ないものを、好みの順（base）で選ぶ
  function routeAll(c, slots) {
    var placed = []; // 置き終わった線分 { a, b }（円の中に隠れる部分は除く）
    slots.forEach(function (sl) { // 中心 → 分岐点 の幹
      if (sl.trunkPts && !sl.trunkPts.done) { sl.trunkPts.done = true; placed.push({ a: xy(sl.trunkPts[0]), b: xy(sl.trunkPts[1]) }); }
    });
    // 中心に近い円から順に決める（外側の線ほど回り道の余地がある）
    slots.slice().sort(function (p, q) { return p.dist - q.dist; }).forEach(function (sl) {
      var from = sl.useJunction ? sl.J : [Math.cos(sl.a) * c.hubR, Math.sin(sl.a) * c.hubR];
      var P = sl.P, R = sl.R, pref = sl.i % 2 === 1;
      // base: 好みの順（いつもの1回曲がり → 曲がる順を入れ替え → 直線 → 2回曲がり）。重ならない形の中からこの順で選ぶ
      var cands = [{ pts: M.octi(from, P, pref), base: 0 }, { pts: M.octi(from, P, !pref), base: 0.2 }, { pts: [from, P], base: 0.3 }];
      // 2回曲がる形：円の外の点 m（中心から octilinear の向きに R+L）までを1回曲がりで行き、m から中心へまっすぐ入る
      var back = [from[0] - P[0], from[1] - P[1]], bl = Math.hypot(back[0], back[1]) || 1;
      OCT.slice().sort(function (d, e) { return (e[0] * back[0] + e[1] * back[1]) - (d[0] * back[0] + d[1] * back[1]); }).slice(0, 3).forEach(function (d) {
        [0.9, 1.6].forEach(function (L) {
          var m = [P[0] + d[0] * (R + L), P[1] + d[1] * (R + L)];
          [pref, !pref].forEach(function (f) { cands.push({ pts: M.octi(from, m, f).concat([P]), base: 0.6 + L * 0.1 }); });
        });
      });
      var best = null, bestScore = Infinity;
      cands.forEach(function (cd) {
        var pts = simplify(cd.pts), bends = pts.length - 2;
        var last = Math.hypot(P[0] - pts[pts.length - 2][0], P[1] - pts[pts.length - 2][1]);
        var score = cd.base;
        if (bends > 2) score += 100;
        if (last < R + 0.35) score += 100; // 曲がり角が円の中（中心に向かって入らない）
        var clash = 0;
        for (var k = 0; k < pts.length - 1; k++) {
          var a = pts[k], b = pts[k + 1];
          if (k > 0 && segDist([0, 0], a, b) < c.hubR) clash++;            // 中心の魔法陣の上を横切る
          if (k < pts.length - 2 && segDist(P, a, b) < R + 0.1) clash++;    // 自分の円の上を通ってから戻る
        }
        visibleSegs(pts, R).forEach(function (sg) {
          placed.forEach(function (q) { if (segClash(sg, q)) clash++; });
          slots.forEach(function (o) { if (o !== sl && segDist(o.P, sg.a, sg.b) < o.R + 0.15) clash++; });
        });
        score += clash * 10;
        if (score < bestScore - 1e-9) { best = pts; bestScore = score; }
      });
      sl.route = best;
      visibleSegs(best, R).forEach(function (sg) { placed.push(sg); });
    });
  }
  // 折れ線から、重なった点と、まっすぐ続いている途中の点を取り除く（曲がる回数を正しく数えるため）
  function simplify(pts) {
    var out = [pts[0]];
    for (var k = 1; k < pts.length; k++) {
      var p = pts[k], q = out[out.length - 1];
      if (Math.hypot(p[0] - q[0], p[1] - q[1]) < 1e-3) continue;
      if (out.length >= 2) {
        var o = out[out.length - 2];
        var c1 = (q[0] - o[0]) * (p[1] - q[1]) - (q[1] - o[1]) * (p[0] - q[0]);
        var dot = (q[0] - o[0]) * (p[0] - q[0]) + (q[1] - o[1]) * (p[1] - q[1]);
        if (Math.abs(c1) < 1e-6 && dot > 0) { out[out.length - 1] = p; continue; }
      }
      out.push(p);
    }
    return out;
  }
  function xy(p) { return [p.x, p.y]; }
  // 折れ線を線分に分け、最後の線分は円のふちで切る（円の中は隠れて見えないので重なりに数えない）。長さ0の線分は捨てる
  function visibleSegs(pts, R) {
    var out = [];
    for (var k = 0; k < pts.length - 1; k++) {
      var a = pts[k], b = pts[k + 1], dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy);
      if (k === pts.length - 2) { if (len <= R) continue; b = [b[0] - dx / len * R, b[1] - dy / len * R]; len -= R; }
      if (len > 1e-4) out.push({ a: a, b: b });
    }
    return out;
  }
  function segDist(p, a, b) { // 点 p と線分 ab の距離
    var dx = b[0] - a[0], dy = b[1] - a[1], L = dx * dx + dy * dy;
    var t = L ? Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / L)) : 0;
    return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy);
  }
  function near(p, q) { return Math.hypot(p[0] - q[0], p[1] - q[1]) < 0.05; }
  // 2本の線分が「並んで走る」か「交わる」か。同じ点（分岐点・幹の先）から出ている線どうしは、その点のそばでは数えない
  function segClash(s1, s2) {
    var shared = near(s1.a, s2.a) || near(s1.a, s2.b) || near(s1.b, s2.a) || near(s1.b, s2.b);
    var d1 = [s1.b[0] - s1.a[0], s1.b[1] - s1.a[1]], d2 = [s2.b[0] - s2.a[0], s2.b[1] - s2.a[1]];
    var l1 = Math.hypot(d1[0], d1[1]), l2 = Math.hypot(d2[0], d2[1]);
    var cross = (d1[0] * d2[1] - d1[1] * d2[0]) / (l1 * l2);
    if (Math.abs(cross) < 0.05) { // ほぼ平行：近くを並んで走っていて、走る区間がかぶっていれば重なり
      if (segDist(s2.a, s1.a, s1.b) > 0.4 && segDist(s2.b, s1.a, s1.b) > 0.4 && segDist(s1.a, s2.a, s2.b) > 0.4 && segDist(s1.b, s2.a, s2.b) > 0.4) return false;
      var u = [d1[0] / l1, d1[1] / l1];
      var p0 = 0, p1 = l1, q0 = (s2.a[0] - s1.a[0]) * u[0] + (s2.a[1] - s1.a[1]) * u[1], q1 = (s2.b[0] - s1.a[0]) * u[0] + (s2.b[1] - s1.a[1]) * u[1];
      var lap = Math.min(p1, Math.max(q0, q1)) - Math.max(p0, Math.min(q0, q1));
      return lap > (shared ? 0.45 : 0.15);
    }
    // 交わる：交点がどちらの線分の内側にもあるか（同じ点から出ている線どうしの、その点での接触は除く）
    var den = d1[0] * d2[1] - d1[1] * d2[0];
    var t = ((s2.a[0] - s1.a[0]) * d2[1] - (s2.a[1] - s1.a[1]) * d2[0]) / den;
    var w = ((s2.a[0] - s1.a[0]) * d1[1] - (s2.a[1] - s1.a[1]) * d1[0]) / den;
    var e = shared ? 0.02 : -1e-6;
    return t > e && t < 1 - e && w > e && w < 1 - e;
  }

  // ---- 小さな円と名前のラベルがぶつからないよう、少しずつ押し離す
  // ラベルは画面上で決まった大きさ(px)なので、PC 全体表示のときの縮尺（1 単位 ≒ PX_PER_UNIT px）で大きさを見積もる
  function textPx(str, ascii, wide) { // 文字列の幅(px)の見積もり。ascii: 半角1文字、wide: 全角1文字
    var px = 0;
    for (var k = 0; k < str.length; k++) px += str.charCodeAt(k) > 0xff ? wide : ascii;
    return px;
  }
  function labelWidth(name) { return (40 + textPx(name, 8, 13.5)) / PX_PER_UNIT; } // 40: 絵文字・余白・枠
  function rectsOf(sl) {
    var x = Math.cos(sl.a) * sl.dist, y = Math.sin(sl.a) * sl.dist, R = sl.R;
    return [
      { x: x, y: y, w: R + 0.15, h: R + 0.15 },                                   // 円
      { x: x, y: y - R - LABEL_DY - LABEL_H / 2, w: sl.lw / 2 + 0.15, h: LABEL_H / 2 + 0.05 }, // 名前
    ];
  }
  function overlap(A, B) {
    for (var p = 0; p < A.length; p++) for (var q = 0; q < B.length; q++) {
      if (Math.abs(A[p].x - B[q].x) < A[p].w + B[q].w && Math.abs(A[p].y - B[q].y) < A[p].h + B[q].h) return true;
    }
    return false;
  }
  function relax(c, slots) {
    // 中心の魔法陣と、その下の名前（タイトル）にもかぶらないようにする
    var hubRects = [{ x: 0, y: 0, w: c.hubR + 0.3, h: c.hubR + 0.3 },
      // 名前は2行（タイトル＋小さい説明）で、高さ約 42px。中心は -hubR-0.75
      { x: 0, y: -c.hubR - 0.75, w: Math.max(textPx(c.title, 12, 18), textPx(c.sub, 6.5, 11)) / PX_PER_UNIT / 2 + 0.3, h: 42 / PX_PER_UNIT / 2 + 0.15 }];
    // 分岐点にもかぶらないようにする（円も名前も、分岐点の小さな輪から離す）
    var juncs = [];
    slots.forEach(function (sl) {
      if (sl.useJunction && !juncs.some(function (q) { return q.J === sl.J; })) juncs.push({ J: sl.J, a: Math.atan2(sl.J[1], sl.J[0]), rect: [{ x: sl.J[0], y: sl.J[1], w: 0.6, h: 0.6 }] });
    });
    var minD = c.hubR + 2.2;
    var lim = c.frameR * 0.9 - 0.3; // 外枠の細い円（frameRing2）。円も名前もこの内側に収める
    for (var iter = 0; iter < 240; iter++) {
      var moved = false;
      var rs = slots.map(rectsOf);
      for (var i = 0; i < slots.length; i++) {
        if (overlap(rs[i], hubRects)) { slots[i].dist += 0.05; moved = true; }
        juncs.forEach(function (q) { // 分岐点から外へ・横へ離す
          if (!overlap(rs[i], q.rect)) return;
          var d = Math.atan2(Math.sin(slots[i].a - q.a), Math.cos(slots[i].a - q.a));
          slots[i].a += (d >= 0 ? 1 : -1) * 0.008; slots[i].dist += 0.03; moved = true;
        });
        for (var j = i + 1; j < slots.length; j++) {
          if (!overlap(rs[i], rs[j])) continue;
          moved = true;
          var d = Math.atan2(Math.sin(slots[j].a - slots[i].a), Math.cos(slots[j].a - slots[i].a));
          var sgn = d >= 0 ? 1 : -1;
          slots[i].a -= sgn * 0.008; slots[j].a += sgn * 0.008;
          var inner = slots[i].dist <= slots[j].dist ? slots[i] : slots[j], outer = inner === slots[i] ? slots[j] : slots[i];
          inner.dist -= 0.03; outer.dist += 0.03;
        }
      }
      rs = slots.map(rectsOf);
      slots.forEach(function (sl, k) {
        if (sl.dist + sl.R > lim + 1e-6) { sl.dist = lim - sl.R; moved = true; } // ちょうど境目に置く（> lim のままだと誤差で動き続ける）
        var L = rs[k][1]; // 名前の四隅のうち、いちばん外の角が外枠の細い円の線より外なら内へ寄せる（名前は線の上までは許す）
        var far = Math.hypot(Math.abs(L.x) + L.w, Math.max(Math.abs(L.y - L.h), Math.abs(L.y + L.h)));
        if (far > lim + 0.3) { sl.dist -= 0.05; moved = true; }
        sl.dist = Math.max(minD, sl.dist);
      });
      if (!moved) break;
    }
  }

  // 検索の対象にする文字（名前・ID・技術・説明・グループ名）。全角半角・大文字小文字は区別しない
  function norm(s) { return String(s == null ? '' : s).normalize('NFKC').toLowerCase(); }
  function hay(it, groupName) { return norm([it.name, it.id, it.tech, it.summary, groupName].join('\n')); }
  function v(p) { return new T.Vector3(p[0], p[1], 0); }
  function anchor(parent, p) { var o = new T.Object3D(); o.position.set(p[0], p[1], 0.1); parent.add(o); return o; }
  function order(obj, n) { obj.traverse(function (o) { o.renderOrder = n; }); }
  // 下を隠す円と当たり判定の円は、大きさ 1 の形と材質(上の occMat / hitMat)を共有して scale で合わせる
  function occluder(r) {
    var m = new T.Mesh(M.unitCircle(48), occMat);
    m.scale.set(r, r, 1);
    m.renderOrder = 2;
    return m;
  }
  function hitCircle(r) {
    var m = new T.Mesh(M.unitCircle(24), hitMat);
    m.scale.set(r, r, 1);
    return m;
  }
  function addTrace(parent, pts, col, op, w, g, iid) {
    var m = M.ribbon(pts, w, col, op);
    m.renderOrder = 1; m.position.z = -0.01;
    parent.add(m);
    var tr = { mesh: m, group: g.id, filter: g.filter, item: iid };
    traces.push(tr);
    return tr;
  }
  function bindLabel(el, node) {
    el.addEventListener('mouseenter', function () { setHover(node); });
    el.addEventListener('mouseleave', function () { setHover(null); });
    el.addEventListener('focus', function () { setHover(node); });
    el.addEventListener('click', function (e) { e.preventDefault(); open(node); });
  }

  // ---------------------------------------------------------------- 凡例・情報
  var legend = document.getElementById('mg-legend');
  var groupFilter = null;
  var chips = CAT.groups.map(function (g) {
    var count = g.id === fsGroup.id ? CAT.games.length : CAT.items.filter(function (it) { return it.group === g.id && !it.center; }).length;
    return { id: g.id, name: g.name, color: g.color, count: count };
  }).filter(function (g) { return g.count; });
  chips.forEach(function (g) {
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'mg-chip'; b.style.setProperty('--c', g.color);
    b.innerHTML = '<i></i>' + M.esc(g.name) + ' <small>' + g.count + '</small>';
    b.addEventListener('mouseenter', function () { if (!isTouch) groupFilter = g.id; });
    b.addEventListener('mouseleave', function () { if (!isTouch) groupFilter = null; });
    b.addEventListener('click', function () { groupFilter = groupFilter === g.id ? null : g.id; });
    legend.appendChild(b);
  });

  var hover = null;
  function setHover(n) {
    if (hover === n) return;
    hover = n;
    nodes.concat(hubs).forEach(function (x) { x.label.classList.toggle('on', x === n); });
    root.style.cursor = n ? 'pointer' : '';
    if (!n) { info.classList.remove('show'); return; }
    info.style.setProperty('--c', n.g.color);
    info.innerHTML =
      '<div class="k">' + M.esc(n.g.name) + '</div>' +
      '<div class="t">' + n.it.emoji + ' ' + M.esc(n.it.name) + '</div>' +
      '<div class="tech">' + M.esc(n.it.tech) + '</div>' +
      '<p>' + M.esc(n.it.summary) + '</p>' +
      '<a class="go" href="' + n.it.href + '">' + M.esc(n.it.go || '説明ページを開く →') + '</a>';
    info.querySelector('.go').addEventListener('click', function (e) { e.preventDefault(); open(n); });
    info.classList.add('show');
  }

  // ---------------------------------------------------------------- 検索（入力した文字を含む円だけ明るく）
  // match: null＝検索していない ／ { 項目id: true } ＝当たった項目。空白で区切ると全部を含むもの（AND）
  var match = null, groupHit = {}, circleHit = [];
  var qBox = document.getElementById('mg-search'), qInput = document.getElementById('mg-q');
  var qCount = document.getElementById('mg-count');
  function applySearch() {
    var ws = norm(qInput.value).split(/\s+/).filter(Boolean);
    qBox.classList.toggle('active', qInput.value !== '');
    if (!ws.length) { match = null; qCount.textContent = ''; qBox.classList.remove('none'); return; }
    match = {}; groupHit = {}; circleHit = CIRCLES.map(function () { return false; });
    var all = nodes.concat(hubs), n = 0;
    all.forEach(function (x) {
      if (!ws.every(function (w) { return x.hay.indexOf(w) >= 0; })) return;
      match[x.it.id] = true; n++;
      if (!x.isHub) groupHit[x.g.id] = true;
      circleHit[CIRCLES.indexOf(x.circle)] = true;
    });
    qCount.textContent = n + ' / ' + all.length + ' 件';
    qBox.classList.toggle('none', n === 0);
  }
  function clearSearch() { qInput.value = ''; applySearch(); }
  qInput.addEventListener('input', applySearch);
  qInput.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { e.stopPropagation(); if (qInput.value) clearSearch(); else qInput.blur(); }
  });
  document.getElementById('mg-clear').addEventListener('click', function () { clearSearch(); qInput.focus(); });
  applySearch(); // 戻るボタンで戻ってきたとき、ブラウザが入力欄の文字を残していることがある

  // ---------------------------------------------------------------- 並べ方とカメラ
  // 3つの外枠がちょうど収まる箱（中心は原点）。w,h は箱の半分の幅・高さ。
  // 三角(tri)＝上の真ん中・左下・右下 ／ 縦並び(col)＝上から順に。画面に大きく映る方を選ぶ（スマホ縦は col になる）
  var GAP_BETWEEN = 1.6, FIT = 0.95; // FIT: 外枠の記号の輪が少し欠けるくらいまで寄る
  var box = { w: 1, h: 1 }, layout = null;
  function radii() { return CIRCLES.map(function (c) { return c.frameR + 0.45; }); }
  function centered(p, l, r, t, b) { // 箱の真ん中を原点へ
    var mx = (l + r) / 2, my = (t + b) / 2;
    return { p: p.map(function (q) { return [q[0] - mx, q[1] - my]; }), w: (r - l) / 2, h: (t - b) / 2 };
  }
  function triArrangement(sx) {
    // sx: 下の2つの中心の左右の開き（半分）。開くほど上の魔法陣が下がり、全体が横長になる
    var R = radii(), a = R[0], b = R[1], c = R[2], g = GAP_BETWEEN;
    var reach = a + Math.max(b, c) + g;
    var dy = Math.sqrt(Math.max(0, reach * reach - sx * sx));
    return centered([[0, dy], [-sx, 0], [sx, 0]], -sx - b, sx + c, dy + a, -Math.max(b, c));
  }
  function colArrangement() {
    var R = radii(), y = 0, p = [];
    R.forEach(function (r, i) { if (i) y -= R[i - 1] + GAP_BETWEEN + r; p.push([0, y]); });
    return centered(p, -Math.max.apply(null, R), Math.max.apply(null, R), R[0], y - R[R.length - 1]);
  }
  function arrangements() {
    var R = radii(), g = GAP_BETWEEN;
    var sMin = (R[1] + R[2] + g) / 2;                // 下の2つがくっつく所
    var reach = R[0] + Math.max(R[1], R[2]) + g;
    var sMax = Math.sqrt(Math.max(0, reach * reach - Math.pow(R[0] * 0.95, 2))); // 上の魔法陣が下の2つより半径ぶんは上に残る所
    var list = [];
    for (var k = 0; k <= 12; k++) list.push(triArrangement(sMin + (Math.max(sMin, sMax) - sMin) * k / 12));
    list.forEach(function (ar) { ar.mode = 'tri'; });
    var col = colArrangement(); col.mode = 'col'; list.push(col);
    return list;
  }
  function distanceFor(ar) {
    var t = Math.tan((camera.fov * Math.PI / 180) / 2), aspect = st.w / st.h;
    return Math.max(ar.h * FIT / t, ar.w * FIT / (t * aspect)) * (st.w < 700 ? 1.0 : 1.05);
  }
  function applyLayout() {
    var best = null, bestD = Infinity;
    arrangements().forEach(function (ar) { var d = distanceFor(ar); if (d < bestD - 1e-6) { best = ar; bestD = d; } });
    CIRCLES.forEach(function (c, i) {
      c.base = { x: best.p[i][0], y: best.p[i][1] }; // いつもの並び（回っている間はここから離れ、止まると戻る）
      if (idle.blend <= 0) c.obj.position.set(c.base.x, c.base.y, 0);
    });
    box.w = best.w; box.h = best.h; layout = best.mode;
    document.body.dataset.layout = best.mode;
    return bestD;
  }

  var fly = null; // { from, to, t } クリック時に円へ寄る
  var focused = null; // アップで見ている魔法陣（null＝全体表示）
  // 反時計回り（PC だけ）：マウスがウィンドウの外に出て 1 秒たつと、魔法陣の並びが反時計回りに回り、大きさも変わる。マウスが戻ると、いつもの並びに戻って止まる
  // blend: 0＝いつもの並び 〜 1＝回っている位置（1 秒かけて行き来する）
  var idle = { on: false, blend: 0, t: 0, applied: false, theta: 0, Rview: 0, kmax: 1, view: null };
  function moveCamera(x, y, d, instant, dur) {
    if (instant) { camera.position.set(x, y, d); controls.target.set(x, y, 0); controls.update(); return; }
    fly = { from: camera.position.clone(), fromT: controls.target.clone(), to: new T.Vector3(x, y, d), toT: new T.Vector3(x, y, 0), t: 0, dur: dur };
  }
  function homeView() { // 全体表示のカメラ位置 { x, y, d }
    var d = applyLayout();
    // 三角の配置で上が詰まる画面では、上の真ん中の検索窓に外枠がかぶらないよう少し引いて下げる
    var ox = 0, oy = 0;
    if (layout === 'tri' && st.w > 760) { d *= 1.06; oy = box.h * 0.05; }
    // スマホ縦（縦並び）は、上の見出し・検索窓と下の凡例に隠れないよう、引いて少し下げる
    if (layout === 'col' && st.w <= 760) { d *= 1.24; oy = box.h * 0.03; }
    return { x: ox, y: oy, d: d };
  }
  function home(instant) {
    focused = null;
    var hv = homeView();
    moveCamera(hv.x, hv.y, hv.d, instant, 0.9);
  }
  // 魔法陣を1つ選んで、外枠がちょうど画面に収まるまで寄る
  function focusOn(c, instant) {
    applyLayout();
    focused = c;
    var R = c.frameR + 0.45, t = Math.tan((camera.fov * Math.PI / 180) / 2), aspect = st.w / st.h;
    var d = Math.max(R / t, R / (t * aspect)) * (st.w <= 760 ? 1.18 : 1.06); // スマホは上の検索窓・下の凡例のぶん少し引く
    moveCamera(c.base.x, c.base.y, d, instant, 0.7);
  }
  controls.minDistance = 6; controls.maxDistance = 160;
  // 移動しすぎて魔法陣を見失わないよう、注視点を外枠全体の箱の内側に留める（カメラも同じだけ戻す）
  var panOver = new T.Vector3();
  function clampPan() {
    var t = controls.target;
    var x = Math.max(-box.w, Math.min(box.w, t.x)), y = Math.max(-box.h, Math.min(box.h, t.y));
    if (x === t.x && y === t.y && Math.abs(t.z) < 1e-6) return;
    panOver.set(t.x - x, t.y - y, t.z);
    t.sub(panOver); camera.position.sub(panOver);
  }
  home(true);
  // 「全体表示」ボタンは置かない（魔法陣の外側をクリック／タップ、または Esc で全体表示に戻る）
  // クリックした所がどの魔法陣（外枠の内側）か。外側なら null
  var plane = new T.Plane(new T.Vector3(0, 0, 1), 0), onPlane = new T.Vector3();
  function circleAt() { // 直前の pick() で向けた ray を使う
    if (!ray.ray.intersectPlane(plane, onPlane)) return null;
    for (var i = 0; i < CIRCLES.length; i++) {
      var c = CIRCLES[i], p = c.obj.position;
      if (Math.hypot(onPlane.x - p.x, onPlane.y - p.y) <= (c.frameR + 0.45) * c.obj.scale.x) return c;
    }
    return null;
  }

  function open(n) {
    if (fly && fly.leaving) return;
    var target = new T.Vector3(n.pos[0], n.pos[1], 0);
    n.circle.obj.localToWorld(target);
    fly = { from: camera.position.clone(), fromT: controls.target.clone(), to: target.clone().add(new T.Vector3(0, 0, n.isHub ? 7 : 4.5)), toT: target, t: 0, dur: 0.65, leaving: true };
    setTimeout(function () { M.leaveTo(n.it.href); }, 260);
  }

  // ---------------------------------------------------------------- 入力
  var ray = new T.Raycaster(), mouse = new T.Vector2(), down = null;
  function pick(e) {
    var r = st.renderer.domElement.getBoundingClientRect();
    mouse.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(mouse, camera);
    var hit = ray.intersectObjects(hitList)[0];
    return hit ? hit.object.userData.node : null;
  }
  st.renderer.domElement.addEventListener('pointermove', function (e) {
    if (e.pointerType !== 'mouse' || e.buttons) return;
    setHover(pick(e)); // カーソルは小さな円の上だけ指の形（アップ・全体に戻る所はふつうの矢印のまま）
  });
  // 2本指（つまんで拡大・縮小）の操作は、指を離したときにタップとして数えない。
  // 触れている指は ID で覚え、1本目が触れたとき（isPrimary）に毎回リセットする（指を離した合図を取りこぼしても、次のタップで元に戻る）
  var fingers = {}, multi = false;
  function fingerCount() { return Object.keys(fingers).length; }
  st.renderer.domElement.addEventListener('pointerdown', function (e) {
    down = { x: e.clientX, y: e.clientY };
    if (e.pointerType === 'mouse') return;
    if (e.isPrimary) { fingers = {}; multi = false; }
    fingers[e.pointerId] = true;
    if (fingerCount() > 1) multi = true;
  });
  function endTouch(e) { // 戻り値: この指が2本指操作の一部だったか
    if (e.pointerType === 'mouse') return false;
    delete fingers[e.pointerId];
    var wasMulti = multi;
    if (!fingerCount()) multi = false;
    return wasMulti;
  }
  st.renderer.domElement.addEventListener('pointercancel', function (e) { endTouch(e); down = null; });
  st.renderer.domElement.addEventListener('pointerup', function (e) {
    var wasMulti = endTouch(e);
    var slop = e.pointerType === 'mouse' ? 6 : 10; // 指のタップは少しぶれるので大きめに許す
    if (wasMulti || !down || Math.abs(e.clientX - down.x) + Math.abs(e.clientY - down.y) > slop) { down = null; return; }
    down = null;
    if (e.pointerType === 'mouse' && e.button !== 0) return; // 右ボタンは移動用
    var n = pick(e);
    if (!n) {
      if (e.pointerType !== 'mouse') setHover(null);
      if (fly && fly.leaving) return;
      var c = circleAt();
      if (focused ? c !== focused : !c) home(false); // 魔法陣の外側（アップ中は隣の魔法陣も含む）→ 全体表示に戻る。指で拡大したあとでも同じ
      else if (!focused) focusOn(c, false);           // 魔法陣を選んだ → アップ
      return;
    }
    // タッチは1回目で情報を出し、同じ円をもう一度タップで開く
    if (e.pointerType !== 'mouse' && hover !== n) { setHover(n); return; }
    open(n);
  });
  st.renderer.domElement.addEventListener('pointerleave', function () { if (!isTouch) setHover(null); });

  document.getElementById('mg-list-toggle').addEventListener('click', function () {
    listPanel.classList.toggle('open');
  });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    if (listPanel.classList.contains('open')) listPanel.classList.remove('open');
    else if (!idle.on) home(false); // 回っている間は何もしない。アップ中でも、指やホイールで拡大・移動したあとでも、全体表示に戻る
  });

  // ---------------------------------------------------------------- 反時計回り（PC だけ。MagicLauncher の「反時計回りに回る」と同じ動き）
  var canFloat = matchMedia('(hover: hover) and (pointer: fine)').matches; // マウスのある PC だけ。スマホ・タブレットはずっと止まったまま
  var IDLE_ZOOM = 1.5;   // 回り出すとき、全体表示の何倍まで引くか（MagicLauncher は 2.2。こちらは名前を読める大きさに残すため控えめ）
  var ORBIT_SCALE = 0.5; // 大きさの揺れ幅（×0.5〜×1.5。ぶつかる・はみ出すときはもっと縮む）
  var pinned = false;    // 「固定する」を押すと、いつもの並びで止まったまま
  // 開いた直後はマウスがページの外にいる扱い（最初から外にいると「外に出た」合図が来ないので、こうしないと動き出さない）。
  // ただし開いた時点でマウスがページの上にあれば（:hover で分かる）、マウスのイベントが来る前でも中にいる扱いにする
  var mouseOut = true, mouseOutAt = performance.now(), mouseKnown = false;
  function mouseIn() {
    mouseOut = false; mouseKnown = true;
    // 回っている最中にマウスが戻ったら、その場で止め始める（次のフレームまで待つと、戻ってすぐのクリックでアップした分を全体表示で上書きしてしまう）
    if (idle.on) stopIdle();
  }
  document.addEventListener('mouseout', function (e) { if (!e.relatedTarget) { mouseOut = true; mouseOutAt = performance.now(); mouseKnown = true; } });
  document.addEventListener('mousemove', mouseIn);
  document.addEventListener('mouseover', mouseIn);
  var pinBtn = document.getElementById('mg-pin');
  if (!canFloat) pinBtn.hidden = true;
  pinBtn.addEventListener('click', function () {
    pinned = !pinned;
    pinBtn.setAttribute('aria-pressed', String(pinned));
    pinBtn.textContent = pinned ? '📌 固定を外す' : '📌 固定する';
    pinBtn.title = pinned ? '固定を外す（マウスが外に出ると、また回る）' : 'いつもの並びで止める（マウスが外に出ても回らない）';
  });

  // 回る範囲（原点＝並びの箱の真ん中を中心にした円）と、それが画面に収まるカメラ位置を決める
  function idleLayout() {
    var hv = homeView(), t = Math.tan((camera.fov * Math.PI / 180) / 2), aspect = st.w / st.h;
    var halfH = hv.d * t, halfW = halfH * aspect, Rdisk = 0;
    CIRCLES.forEach(function (c) { Rdisk = Math.max(Rdisk, Math.hypot(c.base.x, c.base.y) + c.frameR + 0.45); });
    idle.Rview = Math.max(Math.min(halfW, halfH) * IDLE_ZOOM / 1.04, Rdisk * 1.06);
    var kmax = Infinity;
    CIRCLES.forEach(function (c) { var d = Math.hypot(c.base.x, c.base.y); if (d > 0.01) kmax = Math.min(kmax, (idle.Rview - c.frameR - 0.45) / d); });
    idle.kmax = Math.max(1, isFinite(kmax) ? kmax : 1);
    var d = Math.max(idle.Rview / t, idle.Rview / (t * aspect));
    // PC 広画面は上の見出し・検索窓のぶん、少し引いて下げる
    idle.view = st.w > 760 ? { x: 0, y: idle.Rview * 0.05, d: d * 1.06 } : { x: 0, y: 0, d: d };
  }
  function startIdle() {
    idle.on = true;
    if (idle.blend <= 0) {
      idle.t = 0;
      // 魔法陣ごとの周期・位相は動き出すたびに本物の乱数で決める（ほかの魔法陣と揃わないように）
      var rnd = function (a, b) { return a + Math.random() * (b - a); };
      CIRCLES.forEach(function (c) {
        var ua = Math.random() * Math.PI * 2;
        c.orb = { want: 1, ux: Math.cos(ua), uy: Math.sin(ua), ix: c.base.x, iy: c.base.y, sc: 1,
          p1: rnd(30, 42), f1: rnd(0, 7), p2: rnd(50, 70), f2: rnd(0, 7), pk: rnd(32, 48), fk: rnd(0, 7) };
        // 周期は MagicLauncher（大きさ 4.5〜15 秒・離れる/近づく 13〜23 秒）より長く。速いとグイーンと大きさが変わって見えるので、じわーっと変える
      });
    }
    setHover(null);
    focused = null;
    idleLayout();
    moveCamera(idle.view.x, idle.view.y, idle.view.d, false, 1.0); // アップや拡大をしていても、回る範囲が全部映る所まで引く
  }
  function stopIdle() {
    idle.on = false;
    home(false); // いつもの並びの全体表示へ戻る
  }
  function updateIdle(dt) {
    if (!mouseKnown && mouseOut && document.documentElement.matches(':hover')) mouseIn();
    var want = canFloat && !pinned && mouseOut && performance.now() - mouseOutAt > 1000 && !(fly && fly.leaving);
    if (want && !idle.on) startIdle();
    else if (!want && idle.on) stopIdle();
    if (idle.on) idle.t += dt;
    idle.blend = Math.max(0, Math.min(1, idle.blend + (idle.on ? dt : -dt)));
    if (idle.blend <= 0) {
      if (idle.applied) { // 止まった：いつもの並び・大きさに戻す
        CIRCLES.forEach(function (c) { c.obj.position.set(c.base.x, c.base.y, 0); c.obj.scale.setScalar(1); });
        idle.applied = false;
      }
      return;
    }
    idle.applied = true;
    if (idle.on) {
      // ① 全体は中心まわりに反時計回り（1 周 55 秒。MagicLauncher の 90 秒だとゆっくり過ぎた）
      // ② 魔法陣ごとに一定の周期（周期・位相は魔法陣ごとに別）で、中心からまっすぐ離れたり近づいたりする。大きさも魔法陣ごとのリズムで大きく・小さく（×0.5〜×1.5）なる
      // ③ ほかの魔法陣とぶつかりそう・回る範囲からはみ出しそうなときは、大きさを縮めてよける（押し合って位置をずらすと動きがぎくしゃくする）
      var TAU = Math.PI * 2, tt = idle.t;
      idle.theta = (tt * TAU / 55) % TAU;
      var kHi = Math.max(1.15, Math.min(idle.kmax, 2.2)); // 引いて広くなった所まで離れる（離れすぎない）
      CIRCLES.forEach(function (c) {
        var o = c.orb;
        var wave = Math.sin(tt * TAU / o.p1 + o.f1) * 0.65 + Math.sin(tt * TAU / o.p2 + o.f2) * 0.35; // -1〜1
        o.want = 1 + ORBIT_SCALE * wave;
        var s = (1 - Math.cos(tt * TAU / o.pk + o.fk)) / 2; // 0〜1
        var k = 0.9 + (kHi - 0.9) * s;
        var d = Math.hypot(c.base.x, c.base.y), ux = o.ux, uy = o.uy;
        if (d > 0.01) { ux = c.base.x / d; uy = c.base.y / d; }
        var off = d > 0.01 ? 0 : (c.frameR + 0.45) * 0.2 * s; // ど真ん中の魔法陣は自分の向きへ少し出たり戻ったり
        o.ix = ux * (d * k + off); o.iy = uy * (d * k + off);
      });
      CIRCLES.forEach(function (c) {
        var o = c.orb, ext = c.frameR + 0.45;
        var sc = Math.min(o.want, (idle.Rview - Math.hypot(o.ix, o.iy)) / ext);
        CIRCLES.forEach(function (c2) {
          if (c2 === c) return; // 近づきすぎたら、2 つとも同じ割合で縮める（足して隙間 0.4 に収まる）
          sc = Math.min(sc, o.want * (Math.hypot(o.ix - c2.orb.ix, o.iy - c2.orb.iy) - 0.4) / (ext * o.want + (c2.frameR + 0.45) * c2.orb.want));
        });
        o.sc = M.damp(o.sc, Math.max(0.2, sc), 1.5, dt); // ぶつかりそうで縮めるときも、急に変えずになめらかに
      });
    }
    // 回るのは魔法陣の位置だけ（中身は回さない。名前のラベルが円の下からずれないように）。止めるときは近い向きへ戻る
    var b = M.ease(idle.blend), th = idle.theta;
    if (th > Math.PI) th -= Math.PI * 2;
    var cs = Math.cos(th * b), sn = Math.sin(th * b);
    CIRCLES.forEach(function (c) {
      var o = c.orb, x = c.base.x + (o.ix - c.base.x) * b, y = c.base.y + (o.iy - c.base.y) * b;
      c.obj.position.set(x * cs - y * sn, x * sn + y * cs, 0);
      c.obj.scale.setScalar(1 + (o.sc - 1) * b);
    });
  }

  // ---------------------------------------------------------------- ループ
  var clock = new T.Clock(), time = 0;
  function frameLoop() {
    var raw = clock.getDelta(), dt = Math.min(raw, 0.05); time = clock.elapsedTime; // 登場アニメは実時間（遅い端末でも長引かない）
    if (st.size()) {
      if (idle.on) { idleLayout(); if (!fly) moveCamera(idle.view.x, idle.view.y, idle.view.d, true); }
      else if (fly) applyLayout(); else if (focused) focusOn(focused, true); else home(true);
    }
    updateIdle(dt);

    smoke.userData.uniforms.uTime.value = time; smoke2.userData.uniforms.uTime.value = time * 0.8;
    smoke3.userData.uniforms.uTime.value = time * 0.7;
    starField.rotation.z += dt * 0.004;
    var traceIn = M.ease((time - 0.25) / 0.9);

    CIRCLES.forEach(function (c, i) {
      var dir = i % 2 ? -1 : 1; // 隣どうしで回る向きを逆にする
      c.frameGlyph.rotation.z -= dt * 0.036 * dir; c.frameRing2.rotation.z += dt * 0.06 * dir; // 外側の紋章（遅いと止まって見えるので 0.012→0.036）
      c.hubGlyph.rotation.z += dt * 0.05 * dir;
      M.tickSpin(c.hub, dt); M.tickSpin(c.core, dt);
      var appearHub = M.ease((time - 0.05 - c.delay) / 0.8);
      var fsDim = !groupFilter || c.filters[groupFilter] ? 1 : 0.35;
      // 検索中は、その魔法陣に当たりが1つも無ければ中心も暗くする
      c.qDim = M.damp(c.qDim == null ? 1 : c.qDim, !match || circleHit[i] ? 1 : 0.2, 8, dt);
      fsDim *= c.qDim;
      c.hubLabel.style.opacity = String(0.25 + 0.75 * c.qDim);
      c.hub.scale.setScalar((0.4 + 0.6 * appearHub) * (1 + 0.06 * (c.hubNode ? c.hubNode.hover : 0)));
      M.setOpacity(c.hub, appearHub * fsDim); c.hubGlyph.material.opacity = 0.55 * appearHub * fsDim;
    });
    hubs.forEach(function (h) {
      h.hover = M.damp(h.hover, hover === h ? 1 : 0, 10, dt);
      var lit = match && match[h.it.id];
      h.halo.material.opacity = Math.max(0.32 * h.hover, lit ? 0.22 : 0);
      M.tickSpin(h.circle.hub, dt * h.hover * 2);
    });

    nodes.forEach(function (n) {
      n.appear = M.ease((time - n.delay) / 0.7);
      var on = hover === n, inGroup = !groupFilter || groupFilter === n.g.filter;
      var hit = !match || !!match[n.it.id], lit = match && hit; // lit: 検索に当たった円（いつもより明るく）
      n.hover = M.damp(n.hover, on ? 1 : 0, 10, dt);
      var dim = !hit ? 0.1 : inGroup ? 1 : 0.22;
      n.dim = M.damp(n.dim == null ? 1 : n.dim, dim, 8, dt);
      n.sigil.scale.setScalar((0.3 + 0.7 * n.appear) * (1 + 0.14 * n.hover));
      M.tickSpin(n.sigil, dt * (1 + n.hover * 2.5));
      M.setOpacity(n.sigil, n.appear * n.dim * (0.85 + 0.15 * n.hover + 0.08 * Math.sin(time * 1.4 + n.delay * 9)));
      n.lit = M.damp(n.lit || 0, lit ? 1 : 0, 8, dt);
      n.halo.material.opacity = (0.08 + 0.4 * Math.max(n.hover, 0.6 * n.lit)) * n.appear * n.dim;
      n.stream.on = n.appear > 0.5 && inGroup && hit; n.hot.on = on || !!lit;
      n.label.style.opacity = String(Math.min(1, n.appear * 1.2) * (0.25 + 0.75 * n.dim));
    });
    traces.forEach(function (tr) {
      // 中心（FeasibilityStudy）に乗ったときは、その魔法陣の線を全部光らせる
      var hot = hover && (hover.isHub ? tr.filter === hover.g.filter
        : (tr.item === hover.it.id || (!tr.item && tr.group === hover.g.id)));
      var inGroup = !groupFilter || groupFilter === tr.filter;
      // 検索中は、当たった円へつながる線だけ光らせる（幹の線はグループ内に1つでも当たりがあれば）
      var qHit = !match || (tr.item ? match[tr.item] : groupHit[tr.group]);
      if (match && qHit) hot = true;
      var target = (hot ? 1 : (hover ? 0.3 : 0.5)) * (inGroup ? 1 : 0.25) * (qHit ? 1 : 0.15);
      tr.k = M.damp(tr.k == null ? 0 : tr.k, target, 8, dt);
      tr.mesh.material.opacity = tr.k * traceIn;
    });
    junctions.forEach(function (j) { // 検索中、当たりの無いグループの分岐点は暗くする
      var k = M.damp(j.k, !match || groupHit[j.group] ? 1 : 0.15, 8, dt);
      if (k !== j.k) { j.k = k; j.mats.forEach(function (x) { x.m.opacity = x.base * k; }); }
    });
    CIRCLES.forEach(function (c) { c.flow.update(dt); });

    if (fly) {
      fly.t += Math.min(raw, 0.3) / fly.dur;
      var e = M.ease(fly.t);
      camera.position.lerpVectors(fly.from, fly.to, e);
      controls.target.lerpVectors(fly.fromT, fly.toT, e);
      if (fly.t >= 1 && !fly.leaving) fly = null;
    }
    controls.update();
    clampPan();
    // 魔法陣が小さく映っているときは名前のラベルも小さくする（PX_PER_UNIT の縮尺でラベルどうしがぶつからないよう並べてあるので、それより小さく映る分だけ縮める）。
    // 魔法陣ごとに、その魔法陣の大きさ（回っている間の拡大・縮小も込み）で決める。最小 0.72 倍、回っている間は 0.6 倍まで
    var ppu = st.h / (2 * camera.position.distanceTo(controls.target) * Math.tan((camera.fov * Math.PI / 180) / 2));
    var labMin = 0.72 - 0.12 * M.ease(idle.blend);
    CIRCLES.forEach(function (c) {
      var lab = Math.max(labMin, Math.min(1, ppu * c.obj.scale.x / PX_PER_UNIT)).toFixed(2);
      if (lab !== c.labScale) { c.labScale = lab; c.nodeLabels.forEach(function (el) { el.style.setProperty('--lab', lab); }); }
    });
    labels.update(camera, st.w, st.h);
    st.render();
    requestAnimationFrame(frameLoop);
  }
  requestAnimationFrame(frameLoop);

  // ---------------------------------------------------------------- 一覧（WebGL が無いとき・☰ ボタン）
  function buildList() {
    var html = '<div class="mg-list-head"><b>一覧</b><button type="button" class="mg-x" aria-label="閉じる">×</button></div>';
    function li(it, sub) {
      return '<li' + (sub ? ' class="sub"' : '') + '><a href="' + it.href + '"><span class="e">' + it.emoji + '</span><span><b>' + M.esc(it.name) + '</b><small>' + M.esc(it.summary) + '</small></span></a></li>';
    }
    CAT.groups.forEach(function (g) {
      var items = CAT.items.filter(function (it) { return it.group === g.id; });
      if (!items.length) return;
      html += '<h3 style="--c:' + g.color + '">' + M.esc(g.name) + '</h3><ul style="--c:' + g.color + '">';
      items.forEach(function (it) {
        html += li(it, false);
        if (it.center) CAT.games.forEach(function (x) { html += li(x, true); }); // FeasibilityStudy の下に各ゲーム
      });
      html += '</ul>';
    });
    listPanel.innerHTML = html;
    listPanel.querySelector('.mg-x').addEventListener('click', function () { listPanel.classList.remove('open'); });
  }
})();
