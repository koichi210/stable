// scripts/build-tutorial-data.js が rich-menu-config.js から自動生成したファイル。直接は編集しない。
window.CUB_MENUS = {
 "main": {
  "name": "s8-cub メインメニュー",
  "rowHeight": 720,
  "layout": [
   [
    {
     "label": "組編成",
     "color": "#FFF9C4",
     "kind": "liff",
     "view": "units"
    },
    {
     "label": "SNS",
     "color": "#BBDEFB",
     "kind": "url"
    },
    {
     "label": "DLのお仕事",
     "color": "#FFE0B2",
     "kind": "url"
    }
   ],
   [
    {
     "label": "活動予定",
     "color": "#C8E6C9",
     "kind": "switch",
     "target": "schedule"
    },
    {
     "label": "その他",
     "color": "#EDE7F6",
     "kind": "switch",
     "target": "other-main"
    }
   ]
  ]
 },
 "schedule": {
  "name": "s8-cub 活動予定サブメニュー(一般用)",
  "rowHeight": null,
  "layout": [
   [
    {
     "label": "予定一覧",
     "color": "#C8E6C9",
     "kind": "message",
     "text": "予定一覧"
    },
    {
     "label": "予定表",
     "color": "#A5D6A7",
     "kind": "liff",
     "view": "events-table"
    },
    {
     "label": "◀ 戻る",
     "color": "#CFD8DC",
     "kind": "switch",
     "target": "main"
    }
   ]
  ]
 },
 "other-main": {
  "name": "s8-cub その他サブメニュー(一般用)",
  "rowHeight": null,
  "layout": [
   [
    {
     "label": "🆔 マイID",
     "color": "#EDE7F6",
     "kind": "message",
     "text": "マイID"
    },
    {
     "label": "📖 仕組み",
     "color": "#E1BEE7",
     "kind": "url"
    }
   ],
   [
    {
     "label": "ヘルプ",
     "color": "#D1C4E9",
     "kind": "message",
     "text": "ヘルプ"
    },
    {
     "label": "◀ 戻る",
     "color": "#CFD8DC",
     "kind": "switch",
     "target": "main"
    }
   ]
  ]
 },
 "main-admin": {
  "name": "s8-cub メインメニュー(管理者用)",
  "rowHeight": null,
  "layout": [
   [
    {
     "label": "🔧 管理者用",
     "color": "#B0BEC5",
     "kind": "switch",
     "target": "admin"
    }
   ],
   [
    {
     "label": "組編成",
     "color": "#FFF9C4",
     "kind": "liff",
     "view": "units"
    },
    {
     "label": "SNS",
     "color": "#BBDEFB",
     "kind": "url"
    },
    {
     "label": "DLのお仕事",
     "color": "#FFE0B2",
     "kind": "url"
    }
   ],
   [
    {
     "label": "活動予定",
     "color": "#C8E6C9",
     "kind": "switch",
     "target": "schedule-admin"
    },
    {
     "label": "その他",
     "color": "#EDE7F6",
     "kind": "switch",
     "target": "other"
    }
   ]
  ]
 },
 "schedule-admin": {
  "name": "s8-cub 活動予定サブメニュー(管理者用)",
  "rowHeight": null,
  "layout": [
   [
    {
     "label": "予定一覧",
     "color": "#C8E6C9",
     "kind": "message",
     "text": "予定一覧"
    },
    {
     "label": "予定表",
     "color": "#A5D6A7",
     "kind": "liff",
     "view": "events-table"
    },
    {
     "label": "◀ 戻る",
     "color": "#CFD8DC",
     "kind": "switch",
     "target": "main-admin"
    }
   ]
  ]
 },
 "parents": {
  "name": "s8-cub 保護者連絡サブメニュー",
  "rowHeight": null,
  "layout": [
   [
    {
     "label": "アナウンス一覧",
     "color": "#FCE4EC",
     "kind": "message",
     "text": "アナウンス一覧"
    },
    {
     "label": "アナウンス追加",
     "color": "#F48FB1",
     "kind": "liff",
     "view": ""
    },
    {
     "label": "アナウンス削除",
     "color": "#F06292",
     "kind": "liff",
     "view": "delete"
    }
   ],
   [
    {
     "label": "案内文プレビュー",
     "color": "#DCEDC8",
     "kind": "liff",
     "view": "preview"
    },
    {
     "label": "✏️ 案内文設定",
     "color": "#FFF9C4",
     "kind": "switch",
     "target": "notice"
    },
    {
     "label": "◀ 戻る",
     "color": "#CFD8DC",
     "kind": "switch",
     "target": "admin"
    }
   ]
  ]
 },
 "other": {
  "name": "s8-cub その他サブメニュー",
  "rowHeight": null,
  "layout": [
   [
    {
     "label": "🆔 マイID",
     "color": "#EDE7F6",
     "kind": "message",
     "text": "マイID"
    },
    {
     "label": "📖 仕組み",
     "color": "#E1BEE7",
     "kind": "url"
    }
   ],
   [
    {
     "label": "ヘルプ",
     "color": "#D1C4E9",
     "kind": "message",
     "text": "ヘルプ"
    },
    {
     "label": "◀ 戻る",
     "color": "#CFD8DC",
     "kind": "switch",
     "target": "main-admin"
    }
   ]
  ]
 },
 "admin": {
  "name": "s8-cub 管理者サブメニュー",
  "rowHeight": null,
  "layout": [
   [
    {
     "label": "✅ 出欠",
     "color": "#FFF59D",
     "kind": "liff",
     "view": "attendance"
    },
    {
     "label": "✏️ 編集",
     "color": "#FFE0B2",
     "kind": "switch",
     "target": "edit"
    }
   ],
   [
    {
     "label": "📣 保護者連絡",
     "color": "#F8BBD0",
     "kind": "switch",
     "target": "parents"
    },
    {
     "label": "📄 活動内容",
     "color": "#DCEDC8",
     "kind": "switch",
     "target": "events"
    },
    {
     "label": "◀ 戻る",
     "color": "#CFD8DC",
     "kind": "switch",
     "target": "main-admin"
    }
   ]
  ]
 },
 "edit": {
  "name": "s8-cub 編集サブメニュー",
  "rowHeight": null,
  "layout": [
   [
    {
     "label": "👤 メンバ編集",
     "color": "#FFE0B2",
     "kind": "switch",
     "target": "admins"
    },
    {
     "label": "👥 グループ編集",
     "color": "#B3E5FC",
     "kind": "switch",
     "target": "groups"
    }
   ],
   [
    {
     "label": "🏕️ 組編集",
     "color": "#FFE082",
     "kind": "liff",
     "view": "units-add"
    },
    {
     "label": "◀ 戻る",
     "color": "#CFD8DC",
     "kind": "switch",
     "target": "admin"
    }
   ]
  ]
 },
 "events": {
  "name": "s8-cub 活動内容サブメニュー",
  "rowHeight": null,
  "layout": [
   [
    {
     "label": "活動編集",
     "color": "#DCEDC8",
     "kind": "switch",
     "target": "events-edit"
    },
    {
     "label": "予定一覧",
     "color": "#C8E6C9",
     "kind": "message",
     "text": "予定一覧"
    }
   ],
   [
    {
     "label": "予定表",
     "color": "#A5D6A7",
     "kind": "liff",
     "view": "events-table"
    },
    {
     "label": "◀ 戻る",
     "color": "#CFD8DC",
     "kind": "switch",
     "target": "admin"
    }
   ]
  ]
 },
 "events-edit": {
  "name": "s8-cub 活動編集サブメニュー",
  "rowHeight": null,
  "layout": [
   [
    {
     "label": "カブ8取り込み",
     "color": "#DCEDC8",
     "kind": "message",
     "text": "カブ8取り込み"
    },
    {
     "label": "年プロ取り込み",
     "color": "#C5E1A5",
     "kind": "message",
     "text": "年プロ取り込み"
    }
   ],
   [
    {
     "label": "予定削除",
     "color": "#AED581",
     "kind": "liff",
     "view": "events-delete"
    },
    {
     "label": "◀ 戻る",
     "color": "#CFD8DC",
     "kind": "switch",
     "target": "events"
    }
   ]
  ]
 },
 "notice": {
  "name": "s8-cub 案内文設定サブメニュー",
  "rowHeight": null,
  "layout": [
   [
    {
     "label": "プレフィックス",
     "color": "#FFFDE7",
     "kind": "liff",
     "view": "prefix"
    },
    {
     "label": "ヘッダ",
     "color": "#FFF9C4",
     "kind": "liff",
     "view": "header"
    },
    {
     "label": "フッター",
     "color": "#FFF59D",
     "kind": "liff",
     "view": "footer"
    }
   ],
   [
    {
     "label": "テンプレ設定",
     "color": "#FFE082",
     "kind": "liff",
     "view": "template"
    },
    {
     "label": "◀ 戻る",
     "color": "#CFD8DC",
     "kind": "switch",
     "target": "parents"
    }
   ]
  ]
 },
 "admins": {
  "name": "s8-cub メンバ管理サブメニュー",
  "rowHeight": null,
  "layout": [
   [
    {
     "label": "メンバ追加",
     "color": "#FFCC80",
     "kind": "liff",
     "view": "member-add"
    },
    {
     "label": "メンバ削除",
     "color": "#FFB74D",
     "kind": "liff",
     "view": "member-delete"
    }
   ],
   [
    {
     "label": "メンバ一覧",
     "color": "#FFE0B2",
     "kind": "message",
     "text": "メンバ一覧"
    },
    {
     "label": "◀ 戻る",
     "color": "#CFD8DC",
     "kind": "switch",
     "target": "edit"
    }
   ]
  ]
 },
 "groups": {
  "name": "s8-cub グループ編集サブメニュー",
  "rowHeight": null,
  "layout": [
   [
    {
     "label": "グループ追加",
     "color": "#81D4FA",
     "kind": "message",
     "text": "グループ追加"
    },
    {
     "label": "グループ削除",
     "color": "#4FC3F7",
     "kind": "liff",
     "view": "group-delete"
    }
   ],
   [
    {
     "label": "グループ一覧",
     "color": "#B3E5FC",
     "kind": "message",
     "text": "グループ一覧"
    },
    {
     "label": "◀ 戻る",
     "color": "#CFD8DC",
     "kind": "switch",
     "target": "edit"
    }
   ]
  ]
 }
};
