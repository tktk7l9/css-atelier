import type { Track } from "./types.js";

// Fallbacks change nothing in a browser that supports the feature, so besides
// the computed result these lessons read the CSS text: the old value has to
// stay, before the new one or outside the feature query.

const NEWS_HTML = '<p data-id="news" class="news">送料が変わります</p>';

const NEWS_CSS = (background: string): string =>
  `.news {\n  margin: 0;\n  padding: 12px 16px;\n  border-radius: 8px;\n  color: #18203a;\n${background}}\n`;

const TOAST_HTML = '<div class="screen"><p data-id="toast" class="toast">保存しました</p></div>';

const TOAST_NEW =
  "/* @starting-style に対応したブラウザ向け: トランジションに切り替える */\n.toast {\n  animation: none;\n  transition: opacity 0.4s, translate 0.4s;\n}\n@starting-style {\n  .toast {\n    opacity: 0;\n    translate: 0 16px;\n  }\n}\n";

const TOAST_CSS = (wrap: boolean): string =>
  "@keyframes rise {\n  from {\n    opacity: 0;\n    translate: 0 16px;\n  }\n}\n.toast {\n  width: fit-content;\n  margin: 40px auto;\n  padding: 12px 20px;\n  border-radius: 8px;\n  background: #18203a;\n  color: #fff;\n  /* どのブラウザでも動く書き方 */\n  animation: rise 0.4s;\n}\n" +
  (wrap ? `@supports at-rule(@starting-style) {\n${TOAST_NEW.replace(/^(?=.)/gm, "  ")}}\n` : TOAST_NEW);

const AT_RULE = "@supports\\s+\\(?\\s*at-rule\\(\\s*@starting-style\\s*\\)\\s*\\)?";
/** Skips the complete rules before the one we look for inside a block. */
const INSIDE = "\\s*\\{(?:[^{}]*\\{[^{}]*\\})*?[^{}]*";

const THEME_HTML =
  '<div class="theme is-autumn"><button type="button" data-id="autumn" class="btn">秋の特集を見る</button></div>' +
  '<div class="theme"><button type="button" data-id="plain" class="btn">商品を見る</button></div>';

const THEME_CSS = (value: string): string =>
  `.btn {\n  padding: 10px 20px;\n  border: 0;\n  border-radius: 8px;\n  font: inherit;\n  color: #fff;\n  background-color: #2f5fd0;\n}\n.theme {\n  padding: 12px;\n}\n/* テーマが --btn-bg を決めていれば、その色にする */\n.theme .btn {\n  background-color: ${value};\n}\n.is-autumn {\n  --btn-bg: #8a5a12;\n}\n`;

export const safeFallbacksTrack: Track = {
  id: "safe-fallbacks",
  title: "新しい書き方の備え（2 行書き・at-rule()・revert-rule）",
  summary: "古い値を先に書いて新しい値で上書きし、@supports at-rule() で @ 付きの機能の有無を調べ、revert-rule で「この行はなかったこと」にする。",
  emoji: "🪂",
  lessons: [
    {
      id: "fallback-declaration",
      title: "古い値を先に書いておく: 同じプロパティを 2 行",
      explanation:
        "<p>ブラウザは、読めない値の書かれた行を<b>その行だけ無視</b>します。そこで、どのブラウザでも読める値を<b>先に</b>、新しい値を<b>あとに</b>書きます。新しい値を読めるブラウザではあとの行が勝ち、読めないブラウザでは先の行が残ります。順番を逆にすると、いつも古い値になります。</p><p>落とし穴が 1 つあります。<b>値に <code>var()</code> が入っていると、この方法は使えません</b>。変数の中身が決まるまで正しい値かどうか分からないので、ブラウザは行を残したまま、あとで無効と分かったときに初期値などに戻します。先に書いた行には戻りません。<code>var()</code> を使うときは <code>@supports</code> の中に書きます。</p><p>この読み飛ばし方は CSS の基本の決まりで、どのブラウザでも同じです。</p>",
      mdnPath: "/ja/docs/Web/CSS/Guides/Syntax/Error_handling",
      viz: { concept: "none" },
      challenge: {
        starterHTML: NEWS_HTML,
        starterCSS: NEWS_CSS("  background-color: alpha(from #2f5fd0 / 0.15);\n"),
        task: "2026 年に使えるようになった alpha() だけで背景を付けているので、それより古いブラウザでは背景がありません。alpha() の行は残したまま、その前の行に background-color: #e0e7f8 を足しておこう。",
        snapshot: { props: ["background-color"] },
        validators: [
          {
            kind: "allOf",
            of: [
              { kind: "sourceMatches", pattern: "background(?:-color)?\\s*:\\s*#e0e7f8\\b", message: "古いブラウザ向けの背景がありません（background-color: #e0e7f8 を、alpha() の行の前に書きます）" },
              { kind: "sourceMatches", pattern: "background(?:-color)?\\s*:\\s*alpha\\(", message: "alpha() の行は残しておきましょう" },
              { kind: "sourceMatches", pattern: "#e0e7f8\\b[\\s\\S]*alpha\\(", message: "順番が逆です。あとに書いた行が勝つので、新しいブラウザでも #e0e7f8 になります（alpha() の行をあとに書きます）" },
              { kind: "computedMatches", id: "news", prop: "background-color", pattern: "0\\.15\\)$", message: "alpha() の背景が使われていません（alpha() の行がいちばんあとに来るようにします）" },
            ],
          },
        ],
        hints: ["先に書いた行は、あとの行が読めなかったときの備えになります", "background-color: #e0e7f8;\nbackground-color: alpha(from #2f5fd0 / 0.15);"],
        solution: NEWS_CSS("  background-color: #e0e7f8;\n  background-color: alpha(from #2f5fd0 / 0.15);\n"),
      },
    },
    {
      id: "supports-at-rule",
      title: "@ 付きの機能があるか調べる: at-rule()",
      explanation:
        "<p><code>@supports (display: grid)</code> で調べられるのは、プロパティと値です。<code>@starting-style</code> や <code>@scope</code> のような<b>@ 付きの機能</b>は、<code>@supports at-rule(@starting-style)</code> で調べます。</p><p>読めない @ 付きのブロックは、中身ごと読み飛ばされます。困るのは、その<b>外側に書いた行だけが効いてしまう</b>ことです。プレビューの例では、<code>@starting-style</code> を知らないブラウザでも <code>animation: none</code> は効くので、通知は動きなしでいきなり出ます。まとめて <code>@supports</code> に入れれば、対応したブラウザだけが切り替わります。</p><p><code>at-rule()</code> を知らないブラウザは、条件を<b>「対応していない」と同じ</b>に扱います。だから、いつもの書き方を外に、新しい書き方を中に書いておけば安全です。Baseline 2026（2026 年 12 月から主要ブラウザの最新版で利用可: Chrome 148 / Firefox 157 / Safari 27.3 以降）。</p>",
      mdnPath: "/ja/docs/Web/CSS/Reference/At-rules/@supports",
      viz: { concept: "none" },
      challenge: {
        starterHTML: TOAST_HTML,
        starterCSS: TOAST_CSS(false),
        task: "@starting-style を知らないブラウザでは、animation: none だけが効いて、通知の動きが消えます。「対応したブラウザ向け」の 2 つのルールを、まとめて @supports at-rule(@starting-style) で囲もう。",
        snapshot: { props: ["animation-name"] },
        validators: [
          {
            kind: "allOf",
            of: [
              { kind: "sourceMatches", pattern: `${AT_RULE}\\s*\\{`, message: "2 つのルールを @supports at-rule(@starting-style) { … } で囲みましょう" },
              { kind: "sourceMatches", pattern: `${AT_RULE}${INSIDE}\\{[^{}]*animation(?:-name)?\\s*:\\s*none`, message: "animation: none のルールも、@supports の中に入れましょう（外にあると、古いブラウザで動きが消えます）" },
              { kind: "sourceMatches", pattern: `${AT_RULE}${INSIDE}@starting-style\\s*\\{`, message: "@starting-style のブロックも、@supports の中に入れましょう" },
              { kind: "sourceMatches", pattern: "animation(?:-name)?\\s*:[^;]*\\brise\\b", message: "どのブラウザでも動く animation: rise は、@supports の外に残しておきましょう" },
              { kind: "computedEquals", id: "toast", prop: "animation-name", value: "none", message: "新しい書き方に切り替わっていません（お使いのブラウザが at-rule() に対応していないと、ここで止まります）" },
            ],
          },
        ],
        hints: ["at-rule() のかっこの中に、@ を付けたまま名前を書きます", "@supports at-rule(@starting-style) {\n  .toast { animation: none; … }\n  @starting-style { … }\n}"],
        solution: TOAST_CSS(true),
      },
    },
    {
      id: "revert-rule-hook",
      title: "変数がなければ、この行はなかったことに: revert-rule",
      explanation:
        "<p>部品の色を外から変えられるように <code>background-color: var(--btn-bg)</code> と書くと、変数が<b>決まっていない場所</b>では背景が消えます。無効になった行は、先にある <code>.btn</code> の色ではなく、初期値の <code>transparent</code> に戻るからです。</p><p><code>revert-rule</code> は、<b>いまのルールに書かれていなかったこと</b>にして、その次に強いルールの値を使います。<code>var(--btn-bg, revert-rule)</code> なら、変数があればその色、なければ <code>.btn</code> の色です。元の色をもう一度書かずに済みます。</p><p>似た値に、同じレイヤーの指定をまとめて取り消す <code>revert-layer</code> と、サイトの CSS をすべて取り消してブラウザの初期の見た目に戻す <code>revert</code> があります。Baseline 2026（2026 年 9 月から主要ブラウザの最新版で利用可: Chrome 148 / Firefox 150 / Safari 27 以降）。</p>",
      mdnPath: "/ja/docs/Web/CSS/Reference/Values/revert-rule",
      viz: { concept: "none" },
      challenge: {
        starterHTML: THEME_HTML,
        starterCSS: THEME_CSS("var(--btn-bg)"),
        task: "--btn-bg を決めていない下のボタンは、背景が消えて文字が読めません。var() の代わりの値に revert-rule を書いて、変数がないときは .btn の青に戻るようにしよう。",
        snapshot: { props: ["background-color"] },
        validators: [
          {
            kind: "allOf",
            of: [
              { kind: "computedEquals", id: "plain", prop: "background-color", value: "rgb(47, 95, 208)", message: "下のボタンの背景が消えたままです（background-color: var(--btn-bg, revert-rule)）" },
              { kind: "computedEquals", id: "autumn", prop: "background-color", value: "rgb(138, 90, 18)", message: "上のボタンが、テーマの色（--btn-bg）になっていません" },
              { kind: "sourceMatches", pattern: "var\\(\\s*--btn-bg\\s*,\\s*revert-rule\\s*\\)", message: "色を書き直す代わりに、var() の代わりの値を revert-rule にしましょう（.btn の色を変えたときに、1 か所で済みます）" },
            ],
          },
        ],
        hints: ["var() のカンマの後ろは、変数がないときに使う値です", "background-color: var(--btn-bg, revert-rule);"],
        solution: THEME_CSS("var(--btn-bg, revert-rule)"),
      },
    },
  ],
};
