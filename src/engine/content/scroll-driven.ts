import type { Track } from "./types.js";

// The sandbox has no script to scroll the preview, so these lessons read what
// does not depend on the scroll position: the computed timeline and range of
// the animation. The fade-in lesson also reads the opacity of the first card,
// which has entered at any position: it is 1 only when the range ends early
// enough. Computed values accept every spelling (`entry`, `entry 0% entry
// 100%`, longhands), and they show `auto` again when the `animation` shorthand
// is written after `animation-timeline`.

/** scroll() for the nearest scroller on the block axis: `root` and `self` never scroll here. */
const NEAREST_SCROLL = "^scroll\\((?:nearest)?\\s*(?:block|y)?\\)$";

const SCROLL_SUPPORT =
  "<p>Baseline 2026（2026 年 10 月から主要ブラウザの最新版で利用可: Chrome 115 / Firefox 159 / Safari 26 以降）。";

const PARAGRAPHS = Array.from(
  { length: 6 },
  (_, i) => `<p>${i + 1} 段落目の本文です。この箱の中を下へスクロールして、動きを確かめてください。スクロールを戻すと、動きも逆に戻ります。</p>`,
).join("");

const PROGRESS_HTML = `<article class="box"><div data-id="bar" class="bar"></div><div class="text">${PARAGRAPHS}</div></article>`;

const PROGRESS_CSS = (extra: string): string =>
  `@keyframes grow {\n  from {\n    scale: 0 1;\n  }\n  to {\n    scale: 1 1;\n  }\n}\n.box {\n  height: 220px;\n  overflow-y: auto;\n  background: #fff;\n}\n.text {\n  padding: 0 12px;\n}\n/* 読んだ量を示すバー */\n.bar {\n  position: sticky;\n  top: 0;\n  height: 8px;\n  background: #2f5fd0;\n  transform-origin: left;\n${extra}}\n`;

const CARDS = ["春の講座", "夏の講座", "秋の講座", "冬の講座", "通年の講座", "短期の講座"];

const CARDS_HTML =
  '<div class="box">' + CARDS.map((t, i) => `<div data-id="c${i + 1}" class="card">${t}</div>`).join("") + "</div>";

const CARDS_CSS = (extra: string): string =>
  `@keyframes appear {\n  from {\n    opacity: 0;\n    translate: 0 24px;\n  }\n}\n.box {\n  height: 220px;\n  overflow-y: auto;\n  background: #fff;\n}\n.card {\n  height: 80px;\n  margin: 0 12px 16px;\n  padding: 12px;\n  border-radius: 8px;\n  background: #dbe4fb;\n  animation: appear linear both;\n  animation-timeline: view();\n${extra}}\n`;

const HEADER_HTML = `<div class="box"><header data-id="head" class="head">お知らせ</header><div class="text">${PARAGRAPHS}</div></div>`;

const HEADER_CSS = (extra: string): string =>
  `@keyframes fill {\n  to {\n    color: #fff;\n    background: #18203a;\n  }\n}\n.box {\n  height: 220px;\n  overflow-y: auto;\n  background: #fff;\n}\n.text {\n  padding: 0 12px;\n}\n.head {\n  position: sticky;\n  top: 0;\n  padding: 10px 12px;\n  font-weight: 700;\n  background: #fff;\n  animation: fill linear both;\n  animation-timeline: scroll();\n${extra}}\n`;

export const scrollDrivenTrack: Track = {
  id: "scroll-driven",
  title: "スクロールに合わせて動かす（scroll()・view()・animation-range）",
  summary: "アニメーションを時間ではなくスクロールで進め、読んだ量を示すバー、見えてきたら現れるカード、最初の 100px だけで変わるヘッダーを、スクリプトなしで作る。",
  emoji: "🎢",
  lessons: [
    {
      id: "scroll-progress-bar",
      title: "読んだ量を示すバー: animation-timeline: scroll()",
      explanation:
        "<p>アニメーションは、ふつうは<b>時間</b>で進みます。<code>animation-timeline: scroll()</code> を指定すると、代わりに<b>スクロールの位置</b>で進むようになります。いちばん上で 0%、いちばん下で 100% です。<code>scroll()</code> は、いちばん近い祖先のスクロールする箱を見ます。</p><p>時間は使わないので、<code>animation: grow linear both</code> のように秒数を書かなくて構いません。<code>linear</code> にすると、スクロールした量と動く量がそろいます。</p><p>つまずきやすいのは<b>書く順番</b>です。<code>animation</code> の一括指定は <code>animation-timeline</code> を <code>auto</code>（時間）に戻すので、<code>animation-timeline</code> は必ず<b>後ろ</b>に書きます。</p>" +
        SCROLL_SUPPORT +
        "</p>",
      mdnPath: "/ja/docs/Web/CSS/Reference/Properties/animation-timeline",
      viz: { concept: "none" },
      challenge: {
        starterHTML: PROGRESS_HTML,
        starterCSS: PROGRESS_CSS(""),
        task: "青いバー（.bar）に animation: grow linear both と、その後ろに animation-timeline: scroll() を書いて、読み進めたぶんだけ伸びるバーにしよう。書けたら、プレビューをスクロールして確かめます。",
        snapshot: { props: ["animation-name", "animation-timeline"] },
        validators: [
          {
            kind: "allOf",
            of: [
              { kind: "computedEquals", id: "bar", prop: "animation-name", value: "grow", message: ".bar に animation: grow linear both を指定しましょう" },
              {
                kind: "computedMatches",
                id: "bar",
                prop: "animation-timeline",
                pattern: NEAREST_SCROLL,
                message: "バーがスクロールで進んでいません（animation-timeline: scroll() を、animation より後ろに書きます）",
              },
            ],
          },
        ],
        hints: [
          "animation の一括指定は animation-timeline を auto に戻すので、animation-timeline を後ろに書きます",
          "animation: grow linear both;\nanimation-timeline: scroll();",
        ],
        solution: PROGRESS_CSS("  animation: grow linear both;\n  animation-timeline: scroll();\n"),
      },
    },
    {
      id: "view-fade-in",
      title: "見えてきたら現れる: view() と animation-range",
      explanation:
        "<p><code>animation-timeline: view()</code> は、<b>その要素が見えている範囲を通り過ぎるあいだ</b>をアニメーションの 0〜100% にします。何も指定しないと、下の端から見え始めたときが 0%、上の端から出ていったときが 100% なので、カードは<b>画面の真ん中でもまだ半分透けた</b>ままです。</p><p>使う範囲は <code>animation-range</code> で決めます。<code>entry</code> は「見え始めてから、全体が見えるまで」（<code>entry 0% entry 100%</code> と同じ）です。ほかに、通り過ぎる全体の <code>cover</code>、出ていくあいだの <code>exit</code> などがあります。</p>" +
        SCROLL_SUPPORT +
        "古いブラウザは <code>animation-timeline</code> と <code>animation-range</code> を無視し、秒数のないアニメーションはすぐ終わるので、カードは初めから見えています。</p>",
      mdnPath: "/ja/docs/Web/CSS/Reference/Properties/animation-range",
      viz: { concept: "none" },
      challenge: {
        starterHTML: CARDS_HTML,
        starterCSS: CARDS_CSS(""),
        task: "カードが、全体が見えても透けたままです。.card に animation-range: entry を足して、下から入りきったところで完全に見えるようにしよう。",
        snapshot: { props: ["animation-timeline", "animation-range-end", "opacity"] },
        validators: [
          { kind: "computedMatches", id: "c1", prop: "animation-timeline", pattern: "^view\\(", message: "animation-timeline: view() は残しておきましょう" },
          {
            kind: "allOf",
            of: [
              // At any scroll position the first card has entered; `normal` would pass once it has left the box.
              { kind: "computedMatches", id: "c1", prop: "animation-range-end", pattern: "^(?!normal)", message: "カードが透けたままです（.card に animation-range: entry を足します）" },
              { kind: "computedEquals", id: "c1", prop: "opacity", value: "1", message: "カード全体が見えても、まだ透けています（animation-range: entry なら、入りきったところで終わります）" },
            ],
          },
        ],
        hints: ["範囲の名前は、入ってくるあいだが entry、出ていくあいだが exit、通り過ぎる全体が cover です", "animation-range: entry;"],
        solution: CARDS_CSS("  animation-range: entry;\n"),
      },
    },
    {
      id: "scroll-range-header",
      title: "最初の 100px だけで変わる: animation-range に長さ",
      explanation:
        "<p>ページを少しスクロールしたら、ヘッダーに色を付けたいことがあります。<code>animation-timeline: scroll()</code> だけだと、ページの<b>いちばん下</b>に着いてやっと色が付き終わるので、長いページほど変化がゆっくりになります。</p><p><code>animation-range: 0 100px</code> のように<b>長さ</b>を 2 つ書くと、スクロールが 0 から 100px のあいだだけでアニメーションが進みます。その先は、<code>animation-fill-mode: both</code>（<code>animation</code> の中の <code>both</code>）が終わりの状態を保ちます。1 つ目が始まり、2 つ目が終わりです。</p>" +
        SCROLL_SUPPORT +
        "</p>",
      mdnPath: "/ja/docs/Web/CSS/Reference/Properties/animation-range",
      viz: { concept: "none" },
      challenge: {
        starterHTML: HEADER_HTML,
        starterCSS: HEADER_CSS(""),
        task: "ヘッダー（.head）が、いちばん下までスクロールしないと濃い色になりません。animation-range で、最初の 100px のあいだに色が変わり終わるようにしよう。",
        snapshot: { props: ["animation-timeline", "animation-range-start", "animation-range-end"] },
        validators: [
          { kind: "computedMatches", id: "head", prop: "animation-timeline", pattern: NEAREST_SCROLL, message: "animation-timeline: scroll() は残しておきましょう" },
          {
            kind: "allOf",
            of: [
              { kind: "computedEquals", id: "head", prop: "animation-range-end", value: "100px", message: "色の変わり終わりが 100px になっていません（.head に animation-range: 0 100px。2 つ目が終わりです）" },
              { kind: "computedMatches", id: "head", prop: "animation-range-start", pattern: "^(?:normal|0(?:px|%)?)$", message: "始まりは 0 にしましょう（animation-range: 0 100px）" },
            ],
          },
        ],
        hints: ["値を 2 つ書くと、1 つ目が始まり、2 つ目が終わりです", "animation-range: 0 100px;"],
        solution: HEADER_CSS("  animation-range: 0 100px;\n"),
      },
    },
  ],
};
