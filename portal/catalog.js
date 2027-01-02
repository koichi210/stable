/*
 * stable ポータルのカタログ（トップの魔法陣と、各説明ページの左メニューが読む共通データ）。
 *
 * ツールを足すとき:
 *   1. ITEMS に1件足す（href はリポジトリ直下からの相対パス。説明ページのフォルダ）
 *   2. そのフォルダに index.html（説明ページ）を作る。doc/Essentials/Cheetos/index.html が手本
 * 並び順は、グループごとに魔法陣のどの位置に出るかに効く（グループ内で左回り）。
 *
 * トップの魔法陣は「何をしたいか」で7つ（GROUPS）。大きさは本数に合わせて変わり、並びは画面の形に合わせて top.js が自動で詰める。
 * ゲームの魔法陣は、中心に FeasibilityStudy（center: true）を置き、周りに GAMES（試作ゲーム）をジャンル（GENRES）ごとと、オセロ（othello）を並べる。
 * ゲームを足すときは GAMES に1件（href は説明ページ doc/FeasibilityStudy/<フォルダ>/ = index.html）。
 */
(function () {
  'use strict';

  // 1グループ＝1つの魔法陣。ゲームだけは fs と othello の2グループで1つの魔法陣（over が魔法陣の名前）
  var GROUPS = [
    { id: 'file', name: 'ファイル整理', color: '#ff5fd2' },
    { id: 'media', name: '画像・動画・本', color: '#b08cff' },
    { id: 'launch', name: 'ランチャー', color: '#5fffc4' },
    { id: 'speed', name: '作業の時短', color: '#ff7f7f' },
    { id: 'watch', name: '見守り・デスクトップ', color: '#b6f25a' },
    { id: 'line', name: 'LINE ボット', color: '#55dcff' },
    { id: 'fs', over: 'ゲーム', name: '試作ゲーム', color: '#ffc94d' },
    { id: 'othello', over: 'ゲーム', name: 'オセロ', color: '#ff9a5c' },
  ];

  // 使い方の印。ITEMS の run に書くと、名前の横に印が付き、トップ左上のボタンで光らせられる（書かなければ「使うときに開く」）
  var RUNS = [
    { id: 'stay', mark: '🔔', name: '常駐' },
    { id: 'menu', mark: '🖱️', name: '右クリック' },
  ];

  var ITEMS = [
    // ---- ファイル整理 ----
    { id: 'DuplicateFinder', name: 'DuplicateFinder', emoji: '🗑️', group: 'file', href: 'doc/Essentials/DuplicateFinder/',
      tech: '重複ファイル削除 / WPF',
      summary: 'サイズ → 先頭末尾 → 中身の順に絞り込んで、同じファイルを探して消す。' },
    { id: 'FileArranger', name: 'FileArranger', emoji: '📂', group: 'file', href: 'doc/Essentials/FileArranger/',
      tech: 'ファイル整理 / WPF',
      summary: 'フォルダ・ファイルの移動、リネーム、並べ替え、振り分け。' },
    { id: 'FFEdit', name: 'FFEdit', emoji: '✏️', group: 'file', href: 'doc/Essentials/FFEdit/',
      tech: 'ファイル名の一括変換 / WPF',
      summary: '通し番号などでファイル名をまとめて変え、元にも戻せる。' },
    { id: 'ZipTool', name: 'ZipTool', emoji: '🗜️', group: 'file', run: 'menu', href: 'doc/Essentials/ZipTool/',
      tech: 'zip 圧縮・解凍・中身を見る / WPF',
      summary: 'フォルダを zip に圧縮、zip・rar を解凍。右クリックですぐ実行、中身はサムネ付きでのぞける。' },

    // ---- 画像・動画・本 ----
    { id: 'Cheetos', name: 'Cheetos', emoji: '📸', group: 'media', href: 'doc/Essentials/Cheetos/',
      tech: '連続キャプチャ / WPF',
      summary: '画面を決めた間隔で連続キャプチャして、切り取り・回転・結合で仕上げる。' },
    { id: 'BlurPaint', name: 'BlurPaint', emoji: '🖍️', group: 'media', href: 'doc/Essentials/BlurPaint/',
      tech: '画像注釈エディタ / HTML Canvas',
      summary: '画像にぼかし・モザイク・矢印・文字を入れて書き出す。' },
    { id: 'HeifToPng', name: 'HeifToPng', emoji: '🖼️', group: 'media', href: 'doc/Essentials/HeifToPng/',
      tech: 'HEIF → PNG 一括変換 / WPF',
      summary: 'iPhone の HEIF 写真をフォルダごと PNG にする。GPS などは残さない。' },
    { id: 'ImageWebpConverter', name: 'ImageWebpConverter', emoji: '🏞️', group: 'media', run: 'menu', href: 'doc/Essentials/ImageWebpConverter/',
      tech: 'PNG・JPEG ⇄ WebP 変換 / WPF',
      summary: '画像のフォルダ・zip を WebP にまとめて変換、WebP から PNG に戻すこともできる。zip は元を「名前_org.zip」に残す。' },
    { id: 'EpubImageConverter', name: 'EpubImageConverter', emoji: '📚', group: 'media', run: 'menu', href: 'doc/Essentials/EpubImageConverter/',
      tech: 'EPUB ⇄ 画像 相互変換 / WPF',
      summary: 'EPUB を1ページ1枚の PNG に(縦書きの小説も縦書きのまま組版)、画像のフォルダ・zip を1ファイルの EPUB に。' },
    { id: 'MoviePlayer', name: 'MoviePlayer', emoji: '🎬', group: 'media', href: 'doc/Essentials/MoviePlayer/',
      tech: '動画プレイヤー / WPF',
      summary: '動画を1コマずつ進める・戻す。逆再生・ループ、映っているコマを元の大きさの PNG で保存。' },

    // ---- ランチャー ----
    { id: 'Launcher', name: 'Launcher', emoji: '🚀', group: 'launch', href: 'doc/Essentials/Launcher/',
      tech: 'ランチャー / WPF / .NET 10',
      summary: 'よく使うアプリやフォルダをボタン1つで開く。' },
    { id: 'MagicLauncher', name: 'MagicLauncher', emoji: '🔮', group: 'launch', run: 'stay', href: 'doc/Essentials/MagicLauncher/',
      tech: '魔法陣ランチャー / Node + Three.js',
      summary: 'よく開くフォルダ・URL を魔法陣の上に並べて、クリックで開く。' },
    { id: 'LightLauncher', name: 'LightLauncher', emoji: '🪶', group: 'launch', run: 'stay', href: 'doc/Essentials/LightLauncher/',
      tech: '常駐ランチャー / WinForms / .NET 10',
      summary: '右ボタンで円を描くと、マウスの所に出る軽いランチャー。登録は魔法陣ランチャーと共通。' },

    // ---- 作業の時短 ----
    { id: 'EventRecorder', name: 'EventRecorder', emoji: '🎬', group: 'speed', href: 'doc/Essentials/EventRecorder/',
      tech: 'マクロ記録・再生 / WPF',
      summary: 'キーボード・マウス操作を記録して、そのまま再生する。' },
    { id: 'FiddleAroundString', name: 'FiddleAroundString', emoji: '🧰', group: 'speed', href: 'doc/Essentials/FiddleAroundString/',
      tech: '文字の加工・抜き出し / WPF',
      summary: '文字の削除・全角→半角・重複行の削除と、ファイルや Web ページからの行の抜き出しを4つのタブで。' },
    { id: 'Mailer', name: 'Mailer', emoji: '✉️', group: 'speed', href: 'doc/Essentials/Mailer/',
      tech: 'メール作成 / WPF',
      summary: '宛先・件名・本文を決めて、ブラウザのメール作成画面を開く。' },
    { id: 'StepCounter', name: 'StepCounter', emoji: '🧮', group: 'speed', href: 'doc/Essentials/StepCounter/',
      tech: 'ソースコードのステップ数カウンタ / WPF',
      summary: 'フォルダ内のソースを、全行・コード・コメント・空行に分けて数える。ステップ数に含める行をチェックで選べる。23言語。' },

    // ---- 見守り・デスクトップ ----
    { id: 'SecretaryGadget', name: 'SecretaryGadget', emoji: '🗂️', group: 'watch', run: 'stay', href: 'doc/Essentials/SecretaryGadget/',
      tech: '秘書さんガジェット / WPF 常駐',
      summary: 'Outlook・Teams の新着やタイマーを、秘書さんが吹き出しで知らせる。' },
    { id: 'ClaudeOffice', name: 'ClaudeOffice', emoji: '🏰', group: 'watch', run: 'stay', href: 'doc/Essentials/ClaudeOffice/',
      tech: '箱庭ダッシュボード / Node + Three.js',
      summary: 'Claude Code の会話を、3Dの部屋の住人として見渡すダッシュボード。' },
    { id: 'StockRadar', name: 'StockRadar', emoji: '📡', group: 'watch', run: 'stay', href: 'doc/Essentials/StockRadar/',
      tech: '株レーダー / Node（ローカル専用）',
      summary: '日本株の買い候補と、利確・損切りの目安を決まったルールで一覧にする。' },
    { id: 'VsCodePets', name: 'VsCodePets', emoji: '🐶', group: 'watch', run: 'stay', href: 'doc/Essentials/VsCodePets/',
      tech: 'VS Code 拡張 / TypeScript',
      summary: 'VS Code のパネルを歩き回り、空を飛ぶペット。' },
    { id: 'DigitalClock', name: 'DigitalClock', emoji: '🕒', group: 'watch', href: 'doc/Essentials/DigitalClock/',
      tech: '時計 / WPF',
      summary: '時刻だけを出すシンプルな時計。半透明化と位置の記憶。' },
    { id: 'LoginHistory', name: 'LoginHistory', emoji: '📝', group: 'watch', href: 'doc/Essentials/LoginHistory/',
      tech: '稼働ログ / C++ / MFC',
      summary: 'PC が動いていた時刻をログファイルに書き残す。' },

    // ---- LINE ボット ----
    { id: 'line-bot-mirai', name: 'line-bot-mirai', emoji: '🤖', group: 'line', href: 'doc/line-bot-mirai/',
      tech: 'LINEボット / Node.js + Express / Vercel',
      summary: 'LINEボット「ミライ」。構成と、立ち上げるときに触るサイトを立体図で。' },
    { id: 'line-bot-s8-cub', name: 'line-bot-s8-cub', emoji: '🏕️', group: 'line', href: 'doc/line-bot-s8-cub/',
      tech: 'LINEボット / Node.js / Vercel',
      summary: 'カブ隊用LINEボット「カブナビ8ちゃん」。だれが何を使える？／メニュー階層・アーキテクチャ・役割別の使い方。' },

    // ---- 試作ゲーム ----
    { id: 'FeasibilityStudy', name: 'FeasibilityStudy', emoji: '🔭', group: 'fs', href: 'doc/FeasibilityStudy/', center: true,
      tech: '試作ゲーム13本 / Three.js 遊び方・内部設計',
      summary: '試作ゲームの置き場。ゲームごとの遊び方チュートリアルと内部設計。' },

    // ---- オセロ ----
    { id: 'Othello', name: 'Othello', emoji: '⚫', group: 'othello', href: 'doc/Essentials/Othello/',
      tech: 'オセロ / WPF',
      summary: 'オセロ（C# 版）。裏返す判定・COM の思考・一手戻す。' },
    { id: 'OthelloMfc', name: 'OthelloMfc', emoji: '⚪', group: 'othello', href: 'doc/Essentials/OthelloMfc/',
      tech: 'オセロ / C++ / MFC',
      summary: 'オセロ（C++/MFC 版）。MFC のクラス構成と対局の流れ。' },
  ];

  // 右下の魔法陣（FeasibilityStudy）の周りに並べる試作ゲーム。ジャンルは doc/FeasibilityStudy/index.html の手順と同じ分け方
  var GENRES = [
    { id: 'card', name: 'カードで戦う' },
    { id: 'board', name: '盤の上で戦う' },
    { id: 'hex', name: '六角形の地図' },
    { id: 'action', name: '動かして撃ち合う' },
    { id: 'travel', name: '旅する・育てる' },
  ];
  var FS = 'doc/FeasibilityStudy/';
  var GAMES = [
    { id: 'ArcanaExplosion', name: 'ArcanaExplosion', emoji: '🃏', genre: 'card', href: FS + 'ArcanaExplosion/',
      tech: 'カードバトル / Python + Flask + HTML/JS',
      summary: 'トランプ52枚がキャラクターとアイテムに化けるカードバトル。遊び方と内部設計がある。' },
    { id: 'TrumpTriBattle', name: 'トランプ三戦場バトル', emoji: '♠️', genre: 'card', href: FS + 'トランプ三戦場バトル/',
      tech: '合戦ゲーム / Python・Flask（CPU戦・ネット対戦）',
      summary: '9×9の盤に陣形をならべ、2人の手が同時に動く合戦ゲーム。敵の駒は種類が見えない。' },
    { id: 'SengokuCardBattle', name: '戦国時代カードバトル', emoji: '🎴', genre: 'card', href: FS + '戦国時代カードバトル/tutorial.html',
      tech: 'カードバトル / Python + Flask + HTML/JS',
      summary: 'トランプ1組が武将や兵に化けるカードバトル。時代ごとの見た目を選べる。' },
    { id: 'sekai', name: '世界戦国', emoji: '🌏', genre: 'board', href: FS + '世界戦国/',
      tech: '戦略ゲーム / TypeScript + React + Vite（対戦は Node + ws）',
      summary: '15の帝国・王朝から国をえらび、世界地図の統一をめざす遠征ゲーム。' },
    { id: 'haken', name: '覇権戦国', emoji: '⚔️', genre: 'board', href: FS + '覇権戦国/',
      tech: '駒の戦国バトル / TypeScript + Vite + Node(Express/ws)',
      summary: '兵数を持った駒で戦う「将棋版」の戦国バトル（開発初期）。' },
    { id: 'shubi', name: '戦国守備戦', emoji: '🗾', genre: 'board', href: FS + '戦国守備戦/',
      tech: '戦略ゲーム / TypeScript + Phaser 3 + Vite',
      summary: '県ごとの軍で日本を取り合い、出撃するとじゃんけん合戦で決着する戦略ゲーム。' },
    { id: 'kingdom-game', name: '陣形と城壁', emoji: '🏯', genre: 'board', href: FS + '陣形と城壁/',
      tech: '陣形バトル / 素の HTML/CSS/JavaScript',
      summary: '兵種の三すくみ×地形で戦う陣形バトルに、攻城戦と国盗りが付く。' },
    { id: 'slime-nation', name: 'スライム建国記', emoji: '🟢', genre: 'hex', href: FS + 'スライム建国記/',
      tech: '国造りシミュレーション / HTML + CSS + JavaScript（サーバー不要）',
      summary: '六角形の地図を、交渉と制圧で塗り替える国造りシミュレーション。' },
    { id: 'pacific', name: '太平洋海戦', emoji: '⚓', genre: 'hex', href: FS + '太平洋海戦/',
      tech: 'ターン制ストラテジー / TypeScript + Phaser + Vite',
      summary: '六角形のマスで海軍・空軍・陸軍を動かし、相手の王都を落とすターン制ストラテジー。' },
    { id: 'BrawlArena', name: 'ClashField', emoji: '💥', genre: 'action', href: FS + 'ClashField/',
      tech: 'アリーナバトル / TypeScript + Phaser 3 + Vite',
      summary: '見下ろし視点で撃ち合う、1対1と3対3のアリーナバトル。' },
    { id: 'dokkan', name: 'ドッカン卵島', emoji: '💣', genre: 'action', href: FS + 'ドッカン卵島/',
      tech: '爆弾アクション / JavaScript（CPU戦・ネット対戦）',
      summary: '爆弾で箱をこわし、卵の恐竜を相棒にして、さいごまで生きのこる5人対戦アクション。遊び方と内部設計がある。' },
    { id: 'meisan', name: '名産鉄道', emoji: '🚃', genre: 'travel', href: FS + '名産鉄道/',
      tech: 'すごろく / TypeScript + Phaser 3 + Vite（LAN は Node + ws）',
      summary: '47都道府県をサイコロで旅して名産品を集めるすごろく。目的地・イベントマス・カード・兵隊バトル付き。' },
    { id: 'sodatemon', name: 'そだてもん', emoji: '🌱', genre: 'travel', href: FS + 'そだてもん/',
      tech: '学習ゲーム / HTML 1ファイル + JavaScript',
      summary: '勉強クイズに答えてキャラを育て、日本統一を目指す学習ゲーム。' },
  ];

  // 試作ゲームも説明ページ(ToolPage)の id で引けるように、グループは「試作ゲーム」にする
  GAMES.forEach(function (g) { g.group = 'fs'; });

  var byId = {};
  ITEMS.concat(GAMES).forEach(function (it) { byId[it.id] = it; });
  var groupById = {};
  GROUPS.forEach(function (g) { groupById[g.id] = g; g.full = g.over ? g.over + '・' + g.name : g.name; });

  window.STABLE_CATALOG = {
    groups: GROUPS,
    items: ITEMS,
    genres: GENRES,
    runs: RUNS,
    mark: function (it) { var r = RUNS.filter(function (x) { return x.id === it.run; })[0]; return r ? r.mark : ''; },
    games: GAMES,
    item: function (id) { return byId[id]; },
    group: function (id) { return groupById[id]; },
  };
})();
