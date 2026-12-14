/*
 * EpubImageConverter ガイド用の小さな補助（スクショを3D空間のパネルとして置く）。
 * 画像は shots-data.js(window.EP_IMGS) のデータURLから作る。file:// でもテクスチャにできるようにするため。
 */
(function () {
  var T = window.THREE;
  var SIZE = { start: [1026, 673], done: [1026, 673], running: [1026, 673], pages: [1026, 673], toepub: [1026, 673], ctx: [1026, 673], dialog: [412, 172] };   // スクショの元のピクセル数

  window.EP = {
    W: 9.6,                          // メイン画面パネルの幅(ワールド単位)
    BOTTOM: 0.5,                     // パネル下端の高さ
    H: 9.6 * 673 / 1026,             // メイン画面パネルの高さ(タイトルバーを含む)
    TB: 31,                          // タイトルバーの高さ(px)。pt・hl・cam に渡す y は「タイトルバーを除いた画面内」の画素

    // スクショを1枚のパネルとして置く。cx = パネル中心のx、w = 幅(省略時はメイン画面の幅)、y0 = 下端の高さ
    panel: function (g, id, key, cx, w, y0, z) {
      var px = SIZE[key];
      w = w || EP.W;
      var h = w * px[1] / px[0];
      y0 = y0 == null ? EP.BOTTOM : y0;
      z = z || 0;
      var img = new Image();
      var tex = new T.Texture(img);
      tex.anisotropy = 8;
      tex.minFilter = T.LinearFilter;
      img.onload = function () { tex.needsUpdate = true; };
      img.src = window.EP_IMGS[key];
      var m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: tex }));
      m.position.set(cx, y0 + h / 2, z);
      g.add(id, m);
      g.box({ id: id + '-frame', size: [w + 0.3, h + 0.3, 0.1], pos: [cx, y0 + h / 2, z - 0.08], color: '#2d2944', edges: false });
      return m;
    },

    // メイン画面のスクショ上のピクセル座標 → ワールド座標
    pt: function (cx, x, y, z, yb) {
      yb = yb == null ? EP.BOTTOM : yb;
      return [cx - EP.W / 2 + x / 1026 * EP.W, yb + EP.H - (y + EP.TB) / 673 * EP.H, z == null ? 0.06 : z];
    },

    // スクショ上の長方形(ピクセル)を、パネルの手前に光る枠で示す
    hl: function (g, id, cx, x0, y0, x1, y1, color, yb) {
      var a = EP.pt(cx, x0, y0, null, yb), b = EP.pt(cx, x1, y1, null, yb);
      return g.box({
        id: id, size: [b[0] - a[0], a[1] - b[1], 0.05], pos: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0.08],
        color: color || '#ffd166', emissive: color || '#ffd166', emissiveIntensity: 0.5, opacity: 0.13, edges: true, edgeColor: color || '#ffd166',
      });
    },

    // 注目点にカメラを寄せる設定。(x, y) はスクショ上のピクセル、dist はカメラの距離
    cam: function (cx, x, y, dist, yb) {
      var p = EP.pt(cx, x, y, 0, yb);
      return { pos: [p[0], p[1] + 0.05, dist], target: [p[0], p[1], 0] };
    },
  };
})();
