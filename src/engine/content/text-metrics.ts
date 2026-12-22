import type { Track } from "./types.js";

// How far a letter reaches depends on the font, and the preview uses the
// learner's own system font, so these lessons never compare pixel sizes. They
// read the computed keywords, or the CSS text where the unit is the lesson (a
// computed height is always px).

const LABEL_HTML = '<div class="row"><span data-id="label" class="label">SALE</span></div>';

const LABEL_CSS = (extra: string): string =>
  `.label {\n  display: inline-block;\n  padding: 16px 20px;\n  font-size: 40px;\n  font-weight: 700;\n  line-height: 1.5;\n  color: #fff;\n  background: #d93636;\n${extra}}\n`;

const ICON_HTML =
  '<p class="line"><span data-id="icon" class="icon"></span>NEW</p><p class="line small"><span class="icon"></span>NEW</p>';

const ICON_CSS = (size: string): string =>
  `.line {\n  margin: 0 0 12px;\n  font-size: 48px;\n  font-weight: 700;\n}\n.small {\n  font-size: 20px;\n}\n.icon {\n  display: inline-block;\n  height: ${size};\n  margin-right: 0.25em;\n  aspect-ratio: 1;\n  border-radius: 20%;\n  background: #2f5fd0;\n}\n`;

const CODE_HTML =
  '<p data-id="text" class="text">The <code data-id="code">max-width</code> property sets the maximum width. <span data-id="serif" class="serif">See also min-width.</span></p>';

const CODE_CSS = (extra: string): string =>
  `.text {\n  margin: 0;\n  font-family: Arial, sans-serif;\n  font-size: 20px;\n  line-height: 1.7;\n${extra}}\ncode {\n  font-family: "Courier New", monospace;\n  font-size: 1em;\n  background: #eef1f8;\n}\n.serif {\n  font-family: "Times New Roman", serif;\n}\n`;

export const textMetricsTrack: Track = {
  id: "text-metrics",
  title: "文字の高さに合わせる（text-box・cap・font-size-adjust）",
  summary: "行の高さに含まれる上下のすき間を text-box で切り取り、アイコンを大文字の高さ（1cap）にそろえ、書体が混ざっても小文字の高さを font-size-adjust でそろえる。",
  emoji: "🎩",
  lessons: [
    {
      id: "text-box-trim",
      title: "文字の上下のすき間を切り取る: text-box",
      explanation:
        "<p>上下の <code>padding</code> を同じにしても、文字の上下のすき間は<b>見た目では広く、そろわない</b>ことがあります。行の高さ（<code>line-height</code>）と、書体が上下に持っている余白が、文字の箱に含まれているからです。</p><p><code>text-box: trim-both cap alphabetic</code> は、<b>上は大文字の高さ</b>（<code>cap</code>）、<b>下は英字のベースライン</b>（<code>alphabetic</code>）までに箱を切り詰めます。指定した <code>padding</code> が、そのまま見た目のすき間になります。</p><p>基準は英字なので、漢字や <code>g</code>・<code>y</code> の下側は箱から少しはみ出します。英大文字や数字の見出し、ボタンに向いた指定です。</p><p>Baseline 2026（2026 年 8 月から主要ブラウザの最新版で利用可: Chrome 133 / Firefox 154 / Safari 18.2 以降）。古いブラウザでは、これまでどおりのすき間のまま表示されます。</p>",
      mdnPath: "/ja/docs/Web/CSS/Reference/Properties/text-box",
      viz: { concept: "none" },
      challenge: {
        starterHTML: LABEL_HTML,
        starterCSS: LABEL_CSS(""),
        task: "padding は上下 16px なのに、ラベルの上下はもっと空いて見えます。.label に text-box を足して、大文字の上端とベースラインで、上下の両方を切り取ろう。",
        snapshot: { props: ["text-box-trim", "text-box-edge"] },
        validators: [
          {
            kind: "allOf",
            of: [
              { kind: "computedEquals", id: "label", prop: "text-box-trim", value: "trim-both", message: "上下の両方が切り取られていません（.label に text-box: trim-both cap alphabetic）" },
              { kind: "computedEquals", id: "label", prop: "text-box-edge", value: "cap alphabetic", message: "切り取る位置を、上は cap（大文字の高さ）、下は alphabetic（ベースライン）にしましょう" },
            ],
          },
        ],
        hints: ["trim-both が「上下とも」、その後ろの 2 語が「上の基準」「下の基準」です", "text-box: trim-both cap alphabetic;"],
        solution: LABEL_CSS("  text-box: trim-both cap alphabetic;\n"),
      },
    },
    {
      id: "cap-unit-icon",
      title: "大文字の高さにそろえる: cap",
      explanation:
        "<p>文字の横のアイコンを <code>height: 1em</code> にすると、大文字より<b>背が高く</b>なります。<code>1em</code> は文字サイズそのもので、大文字の実際の高さは、書体によりますがその 7 割ほどだからです。</p><p><code>cap</code> は、<b>いまの書体の大文字の高さ</b>を 1 とする単位です。<code>height: 1cap</code> なら、書体や文字サイズが変わっても、アイコンの上端が大文字の上端とそろいます。中身のない <code>inline-block</code> の下端はベースラインに乗るので、下端もそろいます。</p><p>小文字の高さなら <code>ex</code>、漢字の幅なら <code>ic</code> があります。ルート要素の書体を基準にする <code>rcap</code> は、2026 年 1 月に主要ブラウザがそろいました。</p><p><code>cap</code> は主要ブラウザすべてで使えます（Baseline: 広く利用可能。Chrome 118・Firefox 97・Safari 17.2 から）。</p>",
      mdnPath: "/ja/docs/Web/CSS/Reference/Values/length",
      viz: { concept: "none" },
      challenge: {
        starterHTML: ICON_HTML,
        starterCSS: ICON_CSS("1em"),
        task: "アイコン（.icon）が、横の大文字より上にはみ出しています。高さの単位を変えて、どちらの行でも大文字と同じ高さにしよう。",
        snapshot: { props: ["height"] },
        validators: [
          // The character before the property keeps max-height and min-height out.
          {
            kind: "sourceMatches",
            pattern: "\\.icon\\s*\\{(?:[^}]*[;\\s])?(?:height|block-size)\\s*:\\s*1cap\\b",
            message: "アイコンの高さが、大文字の高さになっていません（.icon の height を 1cap にします）",
          },
        ],
        hints: ["1em は文字サイズ、1ex は小文字の x の高さです。大文字（capital）の高さの単位を使います", "height: 1cap;"],
        solution: ICON_CSS("1cap"),
      },
    },
    {
      id: "font-size-adjust-mixed",
      title: "混ざった書体の大きさをそろえる: font-size-adjust",
      explanation:
        "<p>同じ <code>font-size: 20px</code> でも、書体によって小文字の大きさは違います。本文に等幅の <code>code</code> や明朝系の書体が混ざると、そこだけ<b>小さく見える</b>のはこのためです。</p><p><code>font-size-adjust: 0.5</code> は、<b>小文字の x の高さが文字サイズの 0.5 倍</b>になるように、書体ごとに文字を拡大・縮小します。受け継がれるので、段落に 1 回書けば、中の書体すべてに効きます。<code>font-size</code> の計算値は変わりません。</p><p>数値の代わりに <code>from-font</code> と書くと、その要素の最初の書体の比が使われます。Web フォントが読み込まれるまでの代わりの書体と、大きさをそろえるのにも役立ちます。</p><p>Baseline 2024（2024 年 7 月から主要ブラウザの最新版で利用可）。</p>",
      mdnPath: "/ja/docs/Web/CSS/Reference/Properties/font-size-adjust",
      viz: { concept: "none" },
      challenge: {
        starterHTML: CODE_HTML,
        starterCSS: CODE_CSS(""),
        task: "同じ 20px なのに、等幅の max-width と、後ろの明朝系の文が小さく見えます。段落（.text）に font-size-adjust を書いて、どの書体も x の高さが文字サイズの 0.5 倍になるようにしよう。",
        snapshot: { props: ["font-size-adjust"] },
        validators: [
          {
            kind: "allOf",
            of: [
              { kind: "computedMatches", id: "text", prop: "font-size-adjust", pattern: "^(?:ex-height )?0?\\.5$", message: "段落に font-size-adjust: 0.5 を指定しましょう" },
              { kind: "computedMatches", id: "code", prop: "font-size-adjust", pattern: "^(?:ex-height )?0?\\.5$", message: "code にも同じ値が届くように、段落（.text）に書いて受け継がせましょう" },
              { kind: "computedMatches", id: "serif", prop: "font-size-adjust", pattern: "^(?:ex-height )?0?\\.5$", message: "明朝系の文にも同じ値が届くように、段落（.text）に書いて受け継がせましょう" },
            ],
          },
        ],
        hints: ["受け継がれるプロパティなので、段落に 1 回書けば中の書体すべてに効きます", "font-size-adjust: 0.5;"],
        solution: CODE_CSS("  font-size-adjust: 0.5;\n"),
      },
    },
  ],
};
