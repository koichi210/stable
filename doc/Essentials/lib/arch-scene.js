/*
 * ArchScene — 「内部設計」ページ共通の舞台。床に並べた大きなブロックと、その間を流れる光で構成を見せる。
 * 読み込み順: three.min.js → OrbitControls.js → ../lib/guide.js → ../lib/arch-scene.js
 *
 * ArchScene.start({
 *   title, subtitle, back,
 *   zones: [{ id, label, x, z, w, d, color }],            // 床の囲み（「ツールの中」など）。x, z は中心
 *   nodes: [[id, x, z, 'ラベル\n(実際の名前)', 色, 幅, 奥行]],  // 幅・奥行は省略可（4.6 × 2.2）
 *   links: [[id, from, to, 'ラベル', 色, 弧の高さ]],          // 色・高さは省略可
 *   steps: [{
 *     title,
 *     nodes: ['a', 'b'],      // 明るく見せるブロック（nodes も links も無ければ全体）
 *     links: ['l1'],          // 明るく見せる矢印。両端のブロックも自動で明るくなり、矢印の文字はここでだけ出る
 *     run: ['l1', 'l2'],      // 荷物がこの順に矢印を渡り、着いたブロックが跳ねる（links に自動で含まれる）
 *     html,                   // 短い説明（先に読む部分）
 *     detail,                 // 詳しい説明。折りたたんで出す（省略可）
 *     camera,                 // 省略可。無ければ明るいブロックがちょうど収まる位置を自動で決める
 *   }],
 * });
 */
(function () {
  'use strict';
  var H = 0.8;               // ブロックの高さ
  var RUN_SEC = 1.5;         // 荷物が矢印1本を渡る秒数
  var REST_SEC = 0.35;       // 着いてから次へ出るまで
  var DIR = [0, 0.8, 0.6];   // 注目点から見たカメラの向き（斜め上から）

  // カメラが遠いときは文字を大きくする（近いときの大きさの最大 1.55 倍）
  function zoomText(d) { return Math.min(1.55, Math.max(1, d / 24)); }
  function uniq(a) { return a.filter(function (x, i) { return a.indexOf(x) === i; }); }

  function start(cfg) {
    var C = GameGuide.colors;
    var N = {}, L = {};
    cfg.nodes.forEach(function (n) {
      N[n[0]] = { id: n[0], x: n[1], z: n[2], label: n[3], color: n[4] || C.third, w: n[5] || 4.6, d: n[6] || 2.2 };
    });
    cfg.links.forEach(function (l) {
      if (!N[l[1]] || !N[l[2]]) throw new Error('[ArchScene] 矢印 ' + l[0] + ' の端のブロックが無い: ' + l[1] + ' → ' + l[2]);
      L[l[0]] = { id: l[0], from: l[1], to: l[2], label: l[3], color: l[4] || N[l[1]].color, lift: l[5] == null ? 1.0 : l[5] };
    });
    var zones = cfg.zones || [];

    // 箱の縁の位置（箱に潜り込まないように、相手の方向の縁を求める）
    function edge(n, to) {
      var dx = to.x - n.x, dz = to.z - n.z;
      var t = Math.min(dx ? n.w / 2 / Math.abs(dx) : 1e9, dz ? n.d / 2 / Math.abs(dz) : 1e9) + 0.03;
      return [n.x + dx * t, H / 2, n.z + dz * t];
    }

    var steps = cfg.steps.map(function (s) {
      var links = uniq((s.links || []).concat(s.run || []));
      links.forEach(function (id) { if (!L[id]) throw new Error('[ArchScene] 「' + s.title + '」の矢印が無い: ' + id); });
      var nodes = (s.nodes || []).slice();
      nodes.forEach(function (id) { if (!N[id]) throw new Error('[ArchScene] 「' + s.title + '」のブロックが無い: ' + id); });
      links.forEach(function (id) { nodes.push(L[id].from, L[id].to); });
      nodes = uniq(nodes);
      var all = !nodes.length;
      var st = {
        title: s.title,
        html: (s.html || '') + (s.detail ? '<details class="as-detail"><summary>くわしく（クラス名・関数名・決まりごと）</summary>' + s.detail + '</details>' : ''),
        show: links.map(function (id) { return 't-' + id; }),
        fit: all ? Object.keys(N) : nodes,
        userCamera: s.camera,
        enter: function (g) { sizeText(g, st); },
      };
      if (!all) {
        st.focus = zones.map(function (z) { return 'z-' + z.id; }).concat(nodes);
        links.forEach(function (id) { st.focus.push('a-' + id, 'f-' + id, 't-' + id); });
      }
      if (s.run && s.run.length) {
        st.show.push('parcel');
        if (st.focus) st.focus.push('parcel');
        st.minSec = 1.2 + (RUN_SEC + REST_SEC) * s.run.length;
        st.update = function (g, t) { carry(g, s.run, t); };
      }
      return st;
    });

    // 文字の大きさを、このステップのカメラの距離に合わせる
    function sizeText(g, st) {
      var T = g.THREE, k = zoomText(new T.Vector3().fromArray(st.camera.pos).distanceTo(new T.Vector3().fromArray(st.camera.target)));
      Object.keys(N).forEach(function (id) {
        var sp = g.get(id).userData.label, b = sp.userData.base = sp.userData.base || sp.scale.clone();
        sp.scale.set(b.x * k, b.y * k, 1);
        sp.position.y = 1.5 + (k - 1) * b.y * 0.5;
      });
      Object.keys(L).forEach(function (id) {
        var sp = g.get('t-' + id), b = sp.userData.base = sp.userData.base || sp.scale.clone();
        sp.scale.set(b.x * k, b.y * k, 1);
      });
    }

    // 荷物を運ぶ。着いたブロックは一度跳ねる
    function carry(g, run, t) {
      var one = RUN_SEC + REST_SEC, u = t % (one * run.length + 0.8);
      var i = Math.min(run.length - 1, Math.floor(u / one)), k = Math.min(1, (u - i * one) / RUN_SEC);
      var p = g.get('parcel');
      p.position.copy(g.get('a-' + run[i]).userData.curve.getPoint(g.phase(k, 0, 1)));
      p.position.y += 0.35;
      p.rotation.y = t * 2;
      uniq(run.map(function (id) { return L[id].to; })).forEach(function (id) { g.get(id).position.y = H / 2; });
      var since = u - i * one - RUN_SEC;
      if (since > 0 && since < 0.45) g.get(L[run[i]].to).position.y = H / 2 + Math.sin(Math.PI * since / 0.45) * 0.55;
    }

    // ids のブロックとラベルが全部画面に入る、いちばん近いカメラ位置
    function fit(g, ids) {
      var T = g.THREE;
      function corners(k) {
        var pts = [];
        ids.forEach(function (id) {
          var n = N[id], sp = g.get(id).userData.label, half = Math.max(n.w, (sp.userData.base || sp.scale).x * k) / 2;
          [-half, half].forEach(function (dx) {
            pts.push(new T.Vector3(n.x + dx, 1.8 + 1.6 * k, n.z), new T.Vector3(n.x + dx, 0, n.z + n.d / 2));
          });
        });
        return pts;
      }
      var box = new T.Box3().setFromPoints(corners(1)), c = box.getCenter(new T.Vector3());
      c.y = 0;
      var dir = new T.Vector3(DIR[0], DIR[1], DIR[2]).normalize();
      var cam = new T.PerspectiveCamera(g.camera.fov, g.camera.aspect, 0.1, 400);
      for (var d = 15; d < 130; d += 1) {
        cam.position.copy(c).addScaledVector(dir, d);
        cam.lookAt(c);
        cam.updateMatrixWorld();
        var ok = corners(zoomText(d)).every(function (p) {
          var q = p.clone().project(cam);
          return Math.abs(q.x) < 0.94 && Math.abs(q.y) < 0.9;
        });
        if (ok) break;
      }
      return { pos: cam.position.toArray(), target: c.toArray() };
    }

    function build(g) {
      g.controls.maxDistance = 140;
      g.scene.fog.near = 120; g.scene.fog.far = 260;
      zones.forEach(function (z) {
        g.plate({ id: 'z-' + z.id, size: [z.w, z.d], pos: [z.x, 0.03, z.z], color: z.color || '#241f38', opacity: 0.95, radius: 0.5,
          label: z.label, labelSize: 0.6, labelOffset: [0, 0.5, z.d / 2 + 0.8] });
      });
      Object.keys(N).forEach(function (id) {
        var n = N[id];
        g.box({ id: id, size: [n.w, H, n.d], pos: [n.x, H / 2, n.z], color: n.color, radius: 0.2, edges: false,
          label: n.label, labelSize: 0.55, labelOffset: [0, 1.5, 0], labelBg: '#1b1830ee', labelBorder: n.color });
      });
      Object.keys(L).forEach(function (id) {
        var l = L[id], a = N[l.from], b = N[l.to];
        var A = g.arrow(edge(a, b), edge(b, a), { id: 'a-' + id, color: l.color, lift: l.lift });
        g.flow(A.userData.curve, { id: 'f-' + id, color: l.color, count: 4, size: 0.12 });
        var mid = A.userData.curve.getPoint(0.5);
        g.label(l.label || '', [mid.x, mid.y + 0.45, mid.z], { id: 't-' + id, size: 0.44, color: l.color, bg: '#0d0c13e6' });
      });
      g.box({ id: 'parcel', size: [0.6, 0.6, 0.6], color: '#ffffff', emissive: C.gold, emissiveIntensity: 0.7, edgeColor: C.gold });

      function aim() { steps.forEach(function (s) { s.camera = s.userCamera || fit(g, s.fit); }); }
      aim();
      g.camera.position.fromArray(steps[0].camera.pos);
      g.controls.target.fromArray(steps[0].camera.target);
      // 画面の幅が変わったら、次に開くステップから新しい幅に合わせる
      window.addEventListener('resize', aim);
    }

    // どのステップの run にも使わない舞台では、荷物を出さない
    if (!steps.some(function (s) { return s.show.indexOf('parcel') >= 0; })) {
      var make = build;
      build = function (g) { make(g); g.get('parcel').visible = false; };
    }

    GameGuide.start({ title: cfg.title, subtitle: cfg.subtitle, back: cfg.back || 'index.html', floor: false, build: build, steps: steps });
  }

  window.ArchScene = { start: start };
})();
