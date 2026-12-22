import type { ValidatorSpec } from "../validate/primitives.js";
import type { Track } from "./types.js";

// attr() with a type and progress() are judged by the sizes they produce, so
// any other way to the same sizes passes. A random() value differs on every
// load: its lesson checks that each angle lies in the range, and reads the CSS
// text for the function itself.

const RESULTS: ReadonlyArray<readonly [string, number | null]> = [
  ["国語", 72],
  ["数学", 45],
  ["英語", 90],
  ["理科", null],
];

const CHART_HTML =
  '<div class="chart">' +
  RESULTS.map(
    ([name, score], i) =>
      `<div class="line"><span class="name">${name}</span><div data-id="t${i + 1}" class="track"><div data-id="b${i + 1}" class="bar"${score === null ? "" : ` data-score="${score}"`}></div></div></div>`,
  ).join("") +
  "</div>";

const CHART_CSS = (width: string): string =>
  `.line {\n  display: flex;\n  align-items: center;\n  gap: 8px;\n  margin-bottom: 8px;\n}\n.name {\n  width: 48px;\n}\n.track {\n  width: 300px;\n  background: #eef1f8;\n}\n/* 点数は、HTML の data-score="72" のような属性に入っている */\n.bar {\n  height: 20px;\n  background: #2f5fd0;\n  width: ${width};\n}\n`;

const barRatio = (n: number, percent: number, message: string): ValidatorSpec => ({
  kind: "relativeSize",
  a: `b${n}`,
  b: `t${n}`,
  ratio: percent / 100,
  dim: "w",
  message,
});

const HEADING_HTML = '<h1 data-id="title" class="title">春の講座</h1><p class="lead">幅を変えると、見出しの大きさがなめらかに変わります。</p>';

const HEADING_CSS = (size: string): string =>
  `.title {\n  margin: 0 0 8px;\n  font-size: ${size};\n}\n.lead {\n  margin: 0;\n}\n`;

const NOTES = ["牛乳を買う", "本を返す", "花に水をやる", "手紙を出す"];

const NOTES_HTML = '<div class="board">' + NOTES.map((t, i) => `<p data-id="n${i + 1}" class="note">${t}</p>`).join("") + "</div>";

const NOTES_CSS = (extra: string): string =>
  `.board {\n  display: flex;\n  gap: 20px;\n  padding: 24px;\n  background: #eef1f8;\n}\n.note {\n  width: 100px;\n  height: 100px;\n  margin: 0;\n  padding: 12px;\n  background: #ffe9a8;\n  box-shadow: 0 2px 4px rgb(24 32 58 / 0.25);\n${extra}}\n`;

export const valueFunctionsTrack: Track = {
  id: "value-functions",
  title: "HTML の値・割合・乱数を使う（attr() の型・progress()・random()）",
  summary: "attr() に単位を付けて HTML の数値を幅に使い、progress() で画面幅を 0〜1 の割合に直し、random() で 1 枚ずつ傾きを変える。2026 年に主要ブラウザがそろった関数。",
  emoji: "🎲",
  lessons: [
    {
      id: "attr-typed-width",
      title: "HTML の数値を幅に使う: attr() と単位",
      explanation:
        "<p><code>attr()</code> は、長いあいだ <code>content</code> の中で文字として使えるだけでした。いまは<b>単位や型</b>を付けて、どのプロパティでも使えます。<code>attr(data-score %)</code> なら、<code>data-score=\"72\"</code> の数値を <code>72%</code> として受け取ります。</p><p>カンマの後ろは<b>代わりの値</b>で、属性がないときや、数値として読めないときに使われます。<code>type(&lt;color&gt;)</code> のように型を書けば、<code>data-color=\"#d93636\"</code> のような色も受け取れます。安全のため、<code>url()</code> の中では使えません。</p><p>Baseline 2026（2026 年 12 月から主要ブラウザの最新版で利用可: Chrome 133 / Firefox 155 / Safari 27.3 以降）。</p>",
      mdnPath: "/ja/docs/Web/CSS/Reference/Values/attr",
      viz: { concept: "none" },
      challenge: {
        starterHTML: CHART_HTML,
        starterCSS: CHART_CSS("100%"),
        task: "4 本のバーが、どれも同じ長さです。.bar の幅を attr() で data-score から受け取り、72 なら 72% にしよう。理科のバーには data-score がないので、代わりの値を 0% にします。",
        snapshot: { props: [] },
        validators: [
          {
            kind: "allOf",
            of: [
              barRatio(1, 72, "国語のバーが 72% になっていません（width: attr(data-score %, 0%)）"),
              barRatio(2, 45, "数学のバーが 45% になっていません（data-score の値を使います）"),
              barRatio(3, 90, "英語のバーが 90% になっていません（data-score の値を使います）"),
              barRatio(4, 0, "data-score のない理科のバーが残っています（attr() のカンマの後ろに、代わりの値 0% を書きます）"),
            ],
          },
        ],
        hints: ["属性の名前の後ろに単位、カンマの後ろに代わりの値を書きます", "width: attr(data-score %, 0%);"],
        solution: CHART_CSS("attr(data-score %, 0%)"),
      },
    },
    {
      id: "progress-font-size",
      title: "画面幅を 0〜1 に直す: progress()",
      explanation:
        "<p>画面が 320px のとき 20px、720px のとき 36px で、その間は<b>なめらかに</b>変わる見出しを作りたいとします。<code>clamp(20px, 7.2px + 4vw, 36px)</code> でも書けますが、真ん中の式は計算しないと求められません。</p><p><code>progress(値, 始まり, 終わり)</code> は、値が始まりから終わりのどこにいるかを <b>0〜1 の数</b>で返します。<code>progress(100vw, 320px, 720px)</code> は、画面幅が 320px 以下で 0、520px で 0.5、720px 以上で 1 です。あとは <code>calc(20px + 16px * progress(…))</code> のように、<b>変えたい量に掛ける</b>だけです。</p><p>返るのは単位のない数なので、文字サイズだけでなく、余白や <code>opacity</code> にも同じ割合を使えます。</p><p>Baseline 2026（2026 年 9 月から主要ブラウザの最新版で利用可: Chrome 138 / Firefox 155 / Safari 26 以降）。</p>",
      mdnPath: "/ja/docs/Web/CSS/Reference/Values/progress",
      viz: { concept: "none" },
      challenge: {
        starterHTML: HEADING_HTML,
        starterCSS: HEADING_CSS("20px"),
        viewport: 520,
        task: "見出し（.title）の文字サイズを、画面幅 320px で 20px、720px で 36px、その間はなめらかに変わるようにしよう。progress(100vw, 320px, 720px) に、増やしたい 16px を掛けて、20px に足します。",
        snapshot: { props: ["font-size"] },
        validators: [
          { kind: "computedMatches", id: "title", prop: "font-size", pattern: "^(?:28(?:\\.0\\d*)?|27\\.99\\d*)px$", message: "幅 520px で 28px になっていません（calc(20px + 16px * progress(100vw, 320px, 720px))）" },
        ],
        states: [
          {
            viewport: 320,
            validators: [
              // The starter already has 20px here, so a fresh lesson shows one message.
              { kind: "computedEquals", id: "title", prop: "font-size", value: "20px", message: "幅 320px で 20px になっていません（progress() の始まりを 320px にします）" },
            ],
          },
          {
            viewport: 900,
            validators: [
              {
                kind: "anyOf",
                of: [
                  { kind: "computedEquals", id: "title", prop: "font-size", value: "36px" },
                  { kind: "computedEquals", id: "title", prop: "font-size", value: "20px" },
                ],
                message: "幅 900px で 36px になっていません（progress() の終わりを 720px にすると、そこで止まります）",
              },
            ],
          },
        ],
        hints: ["progress() が返すのは 0〜1 の数です。増やしたい量（36px − 20px = 16px）に掛けます", "font-size: calc(20px + 16px * progress(100vw, 320px, 720px));"],
        solution: HEADING_CSS("calc(20px + 16px * progress(100vw, 320px, 720px))"),
      },
    },
    {
      id: "random-tilt",
      title: "1 枚ずつ傾きを変える: random()",
      explanation:
        "<p>付箋や写真を、手で貼ったように少しずつ傾けたいとき、これまでは <code>:nth-child()</code> で 1 枚ずつ角度を書くか、スクリプトを使っていました。<code>random(最小, 最大)</code> は、範囲の中から<b>ばらばらの値</b>を選びます。何も指定しなければ、<b>要素ごとに違う値</b>になります。</p><p>3 つ目に値を書くと、その刻みになります（<code>random(0deg, 90deg, 15deg)</code> なら 15 度刻み）。同じ要素の幅と高さをそろえたいときは、<code>random(element-scoped, 40px, 80px)</code> を両方に書きます。</p><p>値はページを開くたびに変わります。位置や大きさが変わると困るところではなく、<b>飾り</b>に使いましょう。</p><p>2026 年に主要ブラウザの最新版がそろいました（Chrome 156 / Firefox 161 / Safari 26.2 以降）。古いブラウザでは宣言ごと無視され、まっすぐのままです。</p>",
      mdnPath: "/ja/docs/Web/CSS/Reference/Values/random",
      viz: { concept: "none" },
      challenge: {
        starterHTML: NOTES_HTML,
        starterCSS: NOTES_CSS(""),
        task: "4 枚の付箋（.note）を、rotate と random() で、-6deg から 6deg の間でばらばらに傾けよう。",
        snapshot: { props: ["rotate"] },
        validators: [
          {
            kind: "allOf",
            of: [
              { kind: "sourceMatches", pattern: "random\\(", message: ".note に rotate: random(-6deg, 6deg) を指定しましょう" },
              ...[1, 2, 3, 4].map((n): ValidatorSpec => ({
                kind: "computedMatches",
                id: `n${n}`,
                prop: "rotate",
                pattern: "^-?(?:[0-5](?:\\.\\d+)?|6(?:\\.0+)?|\\d(?:\\.\\d+)?e-\\d+)deg$",
                message: `${n} 枚目の傾きが、-6deg から 6deg の間になっていません（すべての .note に rotate: random(-6deg, 6deg)）`,
              })),
            ],
          },
        ],
        hints: ["最小の値と最大の値を、カンマで区切って書きます", "rotate: random(-6deg, 6deg);"],
        solution: NOTES_CSS("  rotate: random(-6deg, 6deg);\n"),
      },
    },
  ],
};
