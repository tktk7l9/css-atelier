import type { Track } from "./types.js";

// Colours and the area a background is painted in are not visible in a
// snapshot's boxes, so these lessons read the computed values. alpha() keeps
// the colour space of the colour it starts from; a browser may write the
// result as color(srgb …) or as rgba(…), and the patterns accept both.

const CARD_HTML = '<div class="stage"><div data-id="card" class="card">プレミアムプラン</div></div>';

const CARD_CSS = (extra: string): string =>
  `.stage {\n  padding: 20px;\n  background: repeating-linear-gradient(45deg, #f3f5fb 0 10px, #fff 10px 20px);\n}\n.card {\n  width: 240px;\n  padding: 28px 20px;\n  border: 6px solid transparent;\n  border-radius: 16px;\n  color: #18203a;\n  font-weight: 700;\n  text-align: center;\n  background: linear-gradient(90deg, #18203a, #d93636);\n${extra}}\n`;

const BADGE_HTML =
  '<p class="row"><span data-id="new" class="badge">新着</span> <span data-id="sale" class="badge is-sale">セール</span></p>';

const BADGE_CSS = (background: string): string =>
  `.badge {\n  --brand: #2f5fd0;\n  padding: 4px 12px;\n  border-radius: 999px;\n  color: var(--brand);\n  font-weight: 700;\n  background: ${background};\n}\n.is-sale {\n  --brand: #d93636;\n}\n`;

const NOTE_HTML =
  '<div class="panel"><p>ご注文を受け付けました。</p><p data-id="light" class="meta">注文番号 1024</p></div>' +
  '<div class="panel is-dark"><p>ご注文を受け付けました。</p><p data-id="dark" class="meta">注文番号 1024</p></div>';

const NOTE_CSS = (line: string): string =>
  `.panel {\n  padding: 16px;\n  background: #fff;\n  color: #18203a;\n}\n.is-dark {\n  background: #18203a;\n  color: #fff;\n}\n.panel p {\n  margin: 0;\n}\n.panel .meta {\n  margin-top: 12px;\n  padding-top: 12px;\n  border-top: 2px solid ${line};\n}\n`;

export const borderAlphaTrack: Track = {
  id: "border-alpha",
  title: "グラデーションの縁と半透明（border-area・alpha()）",
  summary: "background-clip: border-area で背景を枠線の形だけに残し、alpha() で変数や文字の色から半透明の色を作る。2026 年に主要ブラウザがそろった書き方。",
  emoji: "💠",
  lessons: [
    {
      id: "background-border-area",
      title: "グラデーションを縁だけに: border-area",
      explanation:
        "<p><code>background-clip: border-area</code> は、背景を<b>枠線が描かれるところだけ</b>に残します。枠線を <code>transparent</code> にしておけば、グラデーションの縁になります。<code>border-radius</code> の丸みにも沿い、<code>dashed</code> なら破線の形になります。中は透けたままなので、後ろの模様も見えます。</p><p>背景の位置は、ふつう枠線の<b>内側</b>から数えます。そのままだと、縁の部分でグラデーションがくり返されて、左端に右端の色が出ます。<code>background-origin: border-box</code> も指定して、枠線の外側から数えます。</p><p>対応していないブラウザでは、この行が無視されて<b>全体が塗られます</b>。文字が読めなくならないよう、<code>@supports (background-clip: border-area)</code> の中に背景ごと書くと安全です。Baseline 2026（2026 年 12 月から主要ブラウザの最新版で利用可: Chrome 150 / Firefox 162 / Safari 18.2 以降）。</p>",
      mdnPath: "/ja/docs/Web/CSS/Reference/Properties/background-clip",
      viz: { concept: "none" },
      challenge: {
        starterHTML: CARD_HTML,
        starterCSS: CARD_CSS(""),
        task: "グラデーションがカード全体を塗りつぶして、文字が読めません。背景を 6px の枠線の形だけに残し、左端から右端まで 1 回で色が変わるようにしよう。",
        snapshot: { props: ["background-clip", "background-origin", "border-top-color"] },
        validators: [
          {
            kind: "allOf",
            of: [
              { kind: "computedEquals", id: "card", prop: "background-clip", value: "border-area", message: "背景がカード全体に広がっています（.card に background-clip: border-area を、background より後ろに書きます）" },
              { kind: "computedEquals", id: "card", prop: "background-origin", value: "border-box", message: "縁の左端に右端の色が出ています（background-origin: border-box で、枠線の外側から数えます）" },
              { kind: "computedEquals", id: "card", prop: "border-top-color", value: "rgba(0, 0, 0, 0)", message: "枠線の色は transparent のままにしましょう（色を付けると、背景の上に塗られて隠れます）" },
            ],
          },
        ],
        hints: ["背景をどこまで描くか（clip）と、どこから数えるか（origin）の 2 つを指定します", "background-origin: border-box;\nbackground-clip: border-area;"],
        solution: CARD_CSS("  background-origin: border-box;\n  background-clip: border-area;\n"),
      },
    },
    {
      id: "alpha-tint",
      title: "変数の色を薄くする: alpha()",
      explanation:
        "<p>変数に入れた色を半透明にしたいとき、これまでは <code>rgb(from var(--brand) r g b / 0.15)</code> や <code>color-mix(in srgb, var(--brand) 15%, transparent)</code> と書いていました。<code>alpha(from var(--brand) / 0.15)</code> は、<b>不透明度だけ</b>を変える短い書き方です。元の色の形式を気にせず、色はそのまま残ります。</p><p>元の不透明度を使って計算することもできます。<code>alpha(from var(--brand) / calc(alpha * 0.5))</code> なら、いまの半分の濃さです。</p><p>半透明の背景は、<b>後ろの色によって見え方が変わります</b>。文字とのコントラストは、実際に置く背景の上で確かめます。Baseline 2026（2026 年 9 月から主要ブラウザの最新版で利用可: Chrome 152 / Firefox 155 / Safari 27 以降）。</p>",
      mdnPath: "/ja/docs/Web/CSS/Reference/Values/color_value/alpha",
      viz: { concept: "none" },
      challenge: {
        starterHTML: BADGE_HTML,
        starterCSS: BADGE_CSS("#dbe4fb"),
        task: "赤い「セール」の背景まで、薄い青になっています。.badge の背景を、それぞれの --brand を alpha() で 0.15 の濃さにした色に変えよう。",
        snapshot: { props: ["background-color"] },
        validators: [
          {
            kind: "allOf",
            of: [
              { kind: "sourceMatches", pattern: "alpha\\(\\s*from\\s+var\\(\\s*--brand\\s*\\)\\s*/", message: "背景を alpha(from var(--brand) / 0.15) にしましょう" },
              { kind: "computedMatches", id: "new", prop: "background-color", pattern: "^(?:rgba\\(47, 95, 208, 0\\.15\\)|color\\(srgb 0\\.18\\d* 0\\.37\\d* 0\\.81\\d* / 0\\.15\\))$", message: "「新着」の背景が、青を 0.15 の濃さにした色になっていません" },
              { kind: "computedMatches", id: "sale", prop: "background-color", pattern: "^(?:rgba\\(217, 54, 54, 0\\.15\\)|color\\(srgb 0\\.85\\d* 0\\.21\\d* 0\\.21\\d* / 0\\.15\\))$", message: "「セール」の背景が、赤を 0.15 の濃さにした色になっていません（.is-sale の --brand はそのまま使います）" },
            ],
          },
        ],
        hints: ["from の後ろに元の色、/ の後ろに濃さを書きます", "background: alpha(from var(--brand) / 0.15);"],
        solution: BADGE_CSS("alpha(from var(--brand) / 0.15)"),
      },
    },
    {
      id: "alpha-current-color",
      title: "背景が変わっても合う区切り線: alpha() と currentColor",
      explanation:
        "<p>明るい背景に合わせた灰色の線は、暗い背景では強すぎたり、見えなくなったりします。背景ごとに線の色を決める代わりに、<b>その場所の文字の色を薄くした色</b>にすれば、どこに置いてもなじみます。</p><p><code>currentColor</code> は、その要素の <code>color</code> の値です。<code>alpha(from currentColor / 0.3)</code> と書くと、明るい背景では薄い紺、暗い背景では薄い白になります。補足の文字やアイコンの色にも同じ手が使えます。</p><p>入力欄の枠のように、形を伝える線は薄くしすぎないようにします（WCAG は 3:1 以上のコントラストを求めています）。飾りの区切り線には、この決まりはありません。Baseline 2026（2026 年 9 月から主要ブラウザの最新版で利用可: Chrome 152 / Firefox 155 / Safari 27 以降）。</p>",
      mdnPath: "/ja/docs/Web/CSS/Reference/Values/color_value/alpha",
      viz: { concept: "none" },
      challenge: {
        starterHTML: NOTE_HTML,
        starterCSS: NOTE_CSS("#dbe4fb"),
        task: "薄い青の区切り線が、暗いパネルでは強く目立ちます。.meta の上の線を、その場所の文字の色（currentColor）を 0.3 の濃さにした色にしよう。",
        snapshot: { props: ["border-top-color", "border-top-width"] },
        validators: [
          {
            kind: "allOf",
            of: [
              { kind: "sourceMatches", pattern: "(?:alpha|rgb|hsl|oklch|color)\\(\\s*from\\s+[cC]urrent[cC]olor\\b|color-mix\\([^;]*[cC]urrent[cC]olor", message: "線の色を alpha(from currentColor / 0.3) にしましょう" },
              { kind: "computedMatches", id: "light", prop: "border-top-color", pattern: "^(?:rgba\\(24, 32, 58, 0\\.3\\)|color\\(srgb 0\\.09\\d* 0\\.12\\d* 0\\.22\\d* / 0\\.3\\))$", message: "明るいパネルの線が、紺を 0.3 の濃さにした色になっていません" },
              { kind: "computedMatches", id: "dark", prop: "border-top-color", pattern: "^(?:rgba\\(255, 255, 255, 0\\.3\\)|color\\(srgb 1 1 1 / 0\\.3\\))$", message: "暗いパネルの線が、白を 0.3 の濃さにした色になっていません" },
              { kind: "computedEquals", id: "light", prop: "border-top-width", value: "2px", message: "線の太さ（2px solid）は残しておきましょう" },
            ],
          },
        ],
        hints: ["currentColor は、その要素の文字の色です", "border-top: 2px solid alpha(from currentColor / 0.3);"],
        solution: NOTE_CSS("alpha(from currentColor / 0.3)"),
      },
    },
  ],
};
