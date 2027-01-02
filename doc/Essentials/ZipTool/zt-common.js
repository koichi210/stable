/*
 * ZipTool ガイド用の小さな補助（スクショを3D空間のパネルとして置く）。
 * 画像は shots-data.js(window.ZT_IMGS) のデータURLから作る。file:// でもテクスチャにできるようにするため。
 */
(function () {
  var T = window.THREE;
  // スクショの元のピクセル数。start / done = 設定画面、quick = 右クリックですぐ始める小さな画面、viewer / preview = 中身を見る画面
  var SIZE = { start: [546, 608], done: [546, 608], quick: [546, 225], viewer: [1066, 553], preview: [1066, 553] };
  var WIDTH = { start: 5.6, done: 5.6, quick: 5.6, viewer: 9.6, preview: 9.6 };    // パネルの幅(ワールド単位)

  function hOf(key) { return WIDTH[key] * SIZE[key][1] / SIZE[key][0]; }

  window.ZT = {
    SIZE: SIZE,
    // スクショを1枚のパネルとして置く。cx = パネル中心のx、y0 = 下端の高さ
    panel: function (g, id, key, cx, y0) {
      var w = WIDTH[key], h = hOf(key);
      var img = new Image();
      var tex = new T.Texture(img);
      tex.anisotropy = 8;
      tex.minFilter = T.LinearFilter;
      img.onload = function () { tex.needsUpdate = true; };
      img.src = window.ZT_IMGS[key];
      var m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: tex }));
      m.position.set(cx, y0 + h / 2, 0);
      g.add(id, m);
      g.box({ id: id + '-frame', size: [w + 0.3, h + 0.3, 0.1], pos: [cx, y0 + h / 2, -0.08], color: '#2d2944', edges: false });
      return m;
    },

    // スクショ上のピクセル座標 → ワールド座標
    pt: function (key, cx, y0, x, y, z) {
      var w = WIDTH[key], h = hOf(key);
      return [cx - w / 2 + x / SIZE[key][0] * w, y0 + h - y / SIZE[key][1] * h, z == null ? 0.06 : z];
    },

    // スクショ上の長方形(ピクセル)を、パネルの手前に光る枠で示す
    hl: function (g, id, key, cx, y0, x0, py0, x1, py1, color) {
      var a = ZT.pt(key, cx, y0, x0, py0), b = ZT.pt(key, cx, y0, x1, py1);
      return g.box({
        id: id, size: [b[0] - a[0], a[1] - b[1], 0.05], pos: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0.08],
        color: color || '#ffd166', emissive: color || '#ffd166', emissiveIntensity: 0.5, opacity: 0.13, edges: true, edgeColor: color || '#ffd166',
      });
    },

    // 注目点にカメラを寄せる設定。(x, y) はスクショ上のピクセル、dist はカメラの距離
    cam: function (key, cx, y0, x, y, dist) {
      var p = ZT.pt(key, cx, y0, x, y, 0);
      return { pos: [p[0], p[1] + 0.05, dist], target: [p[0], p[1], 0] };
    },
  };
})();
