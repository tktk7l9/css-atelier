import type { Track } from "./types.js";

// The preview runs with the default settings, so what a contrast theme or a
// notched phone shows is read from the CSS text; the computed values prove that
// nothing changes for everyone else.

const APPLY_HTML = '<p class="lead">説明会は 1 月 20 日です。</p><a href="#" data-id="apply" class="btn">申し込む</a>';

const APPLY_CSS = (border: string): string =>
  `.lead {\n  margin: 0 0 12px;\n  color: #18203a;\n}\n.btn {\n  display: inline-block;\n  padding: 10px 20px;\n${border}  border-radius: 8px;\n  background: #2f5fd0;\n  color: #fff;\n  text-decoration: none;\n}\n`;

const PRICE_HTML =
  '<p data-id="price" class="price">1,980 円</p><p data-id="note" class="note">税込み。送料は別にかかります。</p>';

const PRICE_CSS =
  ".price {\n  margin: 0 0 4px;\n  font-size: 24px;\n  color: #18203a;\n}\n.note {\n  margin: 0;\n  color: #66708c;\n}\n";

const NAV_HTML =
  '<div class="phone"><p class="page">今日の予定はありません。</p><nav data-id="nav" class="nav"><a href="#">予定</a><a href="#">記録</a><a href="#">設定</a></nav></div>';

const NAV_CSS = (padding: string): string =>
  `.phone {\n  position: relative;\n  width: 260px;\n  height: 220px;\n  border: 2px solid #18203a;\n  border-radius: 24px;\n  overflow: hidden;\n}\n.page {\n  margin: 0;\n  padding: 20px;\n}\n.nav {\n  position: absolute;\n  inset: auto 0 0;\n  display: flex;\n  justify-content: space-around;\n  padding-top: 10px;\n  padding-bottom: ${padding};\n  background: #dbe4fb;\n}\n.nav a {\n  color: #18203a;\n  text-decoration: none;\n}\n`;

export const deviceModesTrack: Track = {
  id: "device-modes",
  title: "端末の設定と形に合わせる（forced-colors・prefers-contrast・safe-area）",
  summary: "色を入れ替えるハイコントラストの表示でもボタンの形を残し、濃い文字を望む人に応え、画面の下の丸みをよける。",
  emoji: "🌗",
  lessons: [
    {
      id: "forced-colors-border",
      title: "色が消えても形を残す: 透明な枠線",
      explanation:
        "<p>Windows の「コントラスト テーマ」を使うと、ブラウザはページの色を<b>利用者が選んだ数色に入れ替え</b>ます。背景の色と影は消えるので、背景だけで描いたボタンは、ただの文字に見えてしまいます。</p><p>枠線は消えません。色だけが、見える色に置き換わります。そこで、ふだんは見えない<b>透明な枠線</b>を付けておきます。<code>border: 2px solid transparent</code> と書けば、ふつうの画面では何も変わらず、コントラスト テーマではボタンの形が現れます。</p><p><code>@media (forced-colors: active)</code> の中にだけ枠線を書く方法もあります。透明な枠線なら、1 行で済みます。</p>",
      mdnPath: "/ja/docs/Web/CSS/Reference/At-rules/@media/forced-colors",
      viz: { concept: "none" },
      challenge: {
        starterHTML: APPLY_HTML,
        starterCSS: APPLY_CSS(""),
        task: "「申し込む」は背景の色だけで描いているので、コントラスト テーマではボタンに見えません。.btn に、太さ 2px の透明な枠線を付けておこう。",
        snapshot: { props: ["border-top-style", "border-top-width", "border-top-color", "outline-style", "outline-color"] },
        validators: [
          {
            kind: "anyOf",
            of: [
              {
                kind: "allOf",
                of: [
                  { kind: "computedEquals", id: "apply", prop: "border-top-style", value: "solid" },
                  { kind: "computedMatches", id: "apply", prop: "border-top-width", pattern: "^[1-4](?:\\.\\d+)?px$" },
                  { kind: "computedEquals", id: "apply", prop: "border-top-color", value: "rgba(0, 0, 0, 0)" },
                ],
              },
              {
                kind: "allOf",
                of: [
                  { kind: "computedEquals", id: "apply", prop: "outline-style", value: "solid" },
                  { kind: "computedEquals", id: "apply", prop: "outline-color", value: "rgba(0, 0, 0, 0)" },
                ],
              },
              {
                kind: "sourceMatches",
                pattern:
                  "\\.btn\\s*\\{[^{}]*border\\s*:[^;}]*solid\\s+transparent|" +
                  "@media[^{]*forced-colors\\s*:\\s*active[^{]*\\{[^{}]*\\.btn\\s*\\{[^{}]*(?:border|outline)(?:-style)?\\s*:[^;}]*solid",
              },
            ],
            message: "コントラスト テーマで、ボタンの形が残りません（.btn に border: 2px solid transparent を指定します）",
          },
        ],
        hints: ["枠線は、色が transparent でも、コントラスト テーマでは見える色になります", "border: 2px solid transparent;"],
        solution: APPLY_CSS("  border: 2px solid transparent;\n"),
      },
    },
    {
      id: "prefers-contrast-more",
      title: "濃い文字を望む人に応える: prefers-contrast: more",
      explanation:
        "<p>iPhone や Mac の「コントラストを上げる」を入れている人は、<b>文字と背景の差がはっきりした画面</b>を望んでいます。CSS からは <code>@media (prefers-contrast: more)</code> で分かります。</p><p>補足の文を薄い灰色にするのは、よくあるデザインです。基準（文字と背景の比 4.5:1）を満たしていても、読みづらい人はいます。この条件の中で、本文と同じ濃い色に変えましょう。</p><p>ふだんの見た目は変わりません。設定した人にだけ届きます。主要ブラウザの最新版で使えます。</p>",
      mdnPath: "/ja/docs/Web/CSS/Reference/At-rules/@media/prefers-contrast",
      viz: { concept: "none" },
      challenge: {
        starterHTML: PRICE_HTML,
        starterCSS: PRICE_CSS,
        task: "「コントラストを上げる」を設定している人には、.note の文字を #18203a にしよう。ふだんの灰色（#66708c）は変えません。",
        snapshot: { props: ["color"] },
        validators: [
          {
            kind: "allOf",
            of: [
              { kind: "sourceMatches", pattern: "@media[^{]*prefers-contrast\\s*:\\s*more\\s*\\)[^{]*\\{[\\s\\S]*\\.note\\s*\\{[^{}]*color\\s*:\\s*#18203a\\b", message: "@media (prefers-contrast: more) の中に、.note { color: #18203a; } を書きましょう" },
              { kind: "computedEquals", id: "note", prop: "color", value: "rgb(102, 112, 140)", message: "設定していない人の見た目まで変わっています（.note のもとの色は残し、@media の中だけで変えます）" },
            ],
          },
        ],
        hints: ["幅で切り替えるときと同じ @media に、別の条件を書きます", "@media (prefers-contrast: more) {\n  .note {\n    color: #18203a;\n  }\n}"],
        solution: PRICE_CSS + "@media (prefers-contrast: more) {\n  .note {\n    color: #18203a;\n  }\n}\n",
      },
    },
    {
      id: "safe-area-inset",
      title: "画面の下の丸みをよける: env(safe-area-inset-bottom)",
      explanation:
        "<p>ホームボタンのない iPhone では、画面の下に<b>操作用の横線</b>があります。下に固定したメニューは、この線と重なって押しにくくなります。</p><p><code>env(safe-area-inset-bottom)</code> は、よけるべき高さをブラウザから受け取る値です。丸みや横線のない端末では 0 になります。<code>calc(10px + env(safe-area-inset-bottom, 0px))</code> と書けば、もとの余白に必要な分だけ足せます。カンマの後ろは、値を知らないブラウザ向けの備えです。</p><p>この値は、HTML の viewport の指定に <code>viewport-fit=cover</code> を足したときに働きます。足さないと、ブラウザが自動で内側に収め、値は 0 のままです。</p>",
      mdnPath: "/ja/docs/Web/CSS/Reference/Values/env",
      viz: { concept: "none" },
      challenge: {
        starterHTML: NAV_HTML,
        starterCSS: NAV_CSS("10px"),
        task: ".nav の下の余白を、10px に、端末がよけてほしい高さ（safe-area-inset-bottom）を足した長さにしよう。",
        snapshot: { props: ["padding-bottom"] },
        validators: [
          {
            kind: "allOf",
            of: [
              { kind: "sourceMatches", pattern: "padding[a-z-]*\\s*:[^;{}]*env\\(\\s*safe-area-inset-bottom\\b", message: "下の余白に、端末から受け取る高さが入っていません（env(safe-area-inset-bottom, 0px) を使います）" },
              { kind: "computedEquals", id: "nav", prop: "padding-bottom", value: "10px", message: "丸みのない端末で、もとの余白 10px が残っていません（calc(10px + env(safe-area-inset-bottom, 0px)) のように足します）" },
            ],
          },
        ],
        hints: ["長さの足し算は calc() の中に書きます。+ の前後には空白が要ります", "padding-bottom: calc(10px + env(safe-area-inset-bottom, 0px));"],
        solution: NAV_CSS("calc(10px + env(safe-area-inset-bottom, 0px))"),
      },
    },
  ],
};
