import type { Track } from "./types.js";

const METER_HTML =
  '<svg class="meter" width="160" height="160" viewBox="0 0 160 160" role="img" aria-label="達成率 72%">' +
  '<circle class="rail" cx="80" cy="80" r="64" />' +
  '<circle class="bar" cx="80" cy="80" r="64" pathLength="100" transform="rotate(-90 80 80)" />' +
  '<text data-id="value" class="value" x="80" y="80">72%</text>' +
  "</svg>";

const METER_CSS = (extra: string): string =>
  `.rail,\n.bar {\n  fill: none;\n  stroke-width: 18px;\n}\n.rail {\n  stroke: #dbe4fb;\n}\n.bar {\n  stroke: #2f5fd0;\n  stroke-dasharray: 72 100;\n}\n.value {\n  font-size: 32px;\n  font-weight: 700;\n  fill: #18203a;\n${extra}}\n`;

const FAN_HTML =
  '<svg class="scene" width="260" height="170" viewBox="0 0 260 170" role="img" aria-label="扇風機">' +
  '<path class="stand" d="M70 70V150M44 150H96" />' +
  '<circle data-id="frame" class="frame" cx="70" cy="60" r="48" />' +
  '<g data-id="blades" class="blades"><ellipse cx="70" cy="60" rx="38" ry="10" /><ellipse cx="70" cy="60" rx="10" ry="38" /></g>' +
  "</svg>";

const FAN_CSS = (extra: string): string =>
  `.scene {\n  background: #eef1f8;\n}\n.stand,\n.frame {\n  fill: none;\n  stroke: #66708c;\n  stroke-width: 6px;\n}\n/* 羽根。45 度まわした位置に置きたい */\n.blades {\n  fill: #2f5fd0;\n  rotate: 45deg;\n  transform-origin: center;\n${extra}}\n`;

const STAR = (n: number, on: boolean): string =>
  `<svg class="icon" width="40" height="40" viewBox="0 0 24 24" aria-hidden="true"><path data-id="s${n}" class="star${on ? " on" : ""}" fill="#dbe4fb" stroke="#8a93ad" d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5L2.5 9.4l6.6-.9z" /></svg>`;

const STARS_HTML = `<div class="rating" role="img" aria-label="5 点満点で 4 点">${[1, 2, 3, 4, 5].map((n) => STAR(n, n <= 4)).join("")}</div>`;

const STARS_CSS = (extra: string): string => `.rating {\n  display: flex;\n  gap: 4px;\n}\n${extra}`;

export const svgInCssTrack: Track = {
  id: "svg-in-css",
  title: "SVG の文字と部品（text-anchor・transform-box・fill）",
  summary: "輪の真ん中に数字を置く、部品をその場で回す、属性で付いた色を変える。HTML の要素とは勝手が違うところを押さえる。",
  emoji: "⚙️",
  lessons: [
    {
      id: "svg-text-center",
      title: "輪の真ん中に数字を置く: text-anchor と dominant-baseline",
      explanation:
        "<p>SVG の文字に <code>text-align</code> や <code>flex</code> は効きません。<code>x</code> と <code>y</code> で決めた 1 点から、<b>右へ、線の上に</b>書き始めるので、真ん中の座標を指定しても右上にずれます。</p><p><code>text-anchor: middle</code> は、その点を<b>文字の並びの左右の真ん中</b>にします。<code>dominant-baseline: central</code> は、その点を<b>文字の高さの真ん中</b>にします。文字数が変わっても、いつも中央にそろいます。</p><p>主要ブラウザすべてで使えます（Baseline: 広く利用可能）。</p>",
      mdnPath: "/ja/docs/Web/CSS/Reference/Properties/text-anchor",
      viz: { concept: "none" },
      challenge: {
        starterHTML: METER_HTML,
        starterCSS: METER_CSS(""),
        task: "「72%」は輪の中心の座標に置いてあるのに、右上にずれています。左右も上下も、輪の真ん中にそろえよう。",
        snapshot: { props: ["text-anchor", "dominant-baseline"] },
        validators: [
          {
            kind: "allOf",
            of: [
              { kind: "computedEquals", id: "value", prop: "text-anchor", value: "middle", message: "数字が、中心から右へ書き始められています（.value に text-anchor: middle）" },
              { kind: "computedMatches", id: "value", prop: "dominant-baseline", pattern: "^(?:central|middle)$", message: "数字が、中心の高さより上に乗っています（.value に dominant-baseline: central）" },
            ],
          },
        ],
        hints: ["左右は text-anchor、上下は dominant-baseline でそろえます", "text-anchor: middle;\ndominant-baseline: central;"],
        solution: METER_CSS("  text-anchor: middle;\n  dominant-baseline: central;\n"),
      },
    },
    {
      id: "svg-transform-box",
      title: "部品をその場で回す: transform-box: fill-box",
      explanation:
        "<p>HTML の要素なら、<code>transform-origin: center</code> は<b>その要素の真ん中</b>です。ところが SVG の中の部品では、<b>SVG 全体の真ん中</b>になります。扇風機の羽根だけを回すつもりが、絵の中央を軸に、離れた場所まで飛んでいきます。</p><p><code>transform-box: fill-box</code> は、基準を<b>その部品を囲む四角</b>に変えます。これで <code>center</code> が羽根の真ん中になり、アニメーションで回しても、その場で回ります。</p><p>主要ブラウザすべてで使えます（Baseline: 広く利用可能）。</p>",
      mdnPath: "/ja/docs/Web/CSS/Reference/Properties/transform-box",
      viz: { concept: "none" },
      challenge: {
        starterHTML: FAN_HTML,
        starterCSS: FAN_CSS(""),
        task: "45 度まわした羽根が、扇風機の枠から離れた場所に飛んでいます。transform-box を使って、枠の真ん中で回るようにしよう。",
        snapshot: { props: ["rotate", "transform-box"] },
        validators: [
          {
            kind: "allOf",
            of: [
              { kind: "computedEquals", id: "blades", prop: "rotate", value: "45deg", message: "羽根は 45 度まわしたままにしましょう（rotate: 45deg）" },
              { kind: "centeredIn", id: "blades", containerId: "frame", axis: "x", message: "羽根の軸が、枠の真ん中にありません（transform-box: fill-box で、基準を羽根を囲む四角に変えます）" },
              { kind: "centeredIn", id: "blades", containerId: "frame", axis: "y", message: "羽根の軸が、枠の真ん中にありません（transform-box: fill-box で、基準を羽根を囲む四角に変えます）" },
            ],
          },
        ],
        hints: ["transform-origin: center の「中央」が、どの四角の中央かを変えます", "transform-box: fill-box;"],
        solution: FAN_CSS("  transform-box: fill-box;\n"),
      },
    },
    {
      id: "svg-fill-override",
      title: "属性で付いた色を CSS で変える: fill",
      explanation:
        "<p>デザインツールから書き出した SVG には、<code>fill=\"#dbe4fb\"</code> のように<b>属性で</b>色が付いています。<code>style</code> 属性と似ていますが、強さは反対です。</p><p>この属性は、CSS では<b>いちばん弱い指定</b>として扱われます。どんなセレクタの <code>fill</code> でも勝つので、<code>!important</code> は要りません。一方で <code>style=\"fill: …\"</code> と書かれていると、ふつうのセレクタでは勝てません。CSS から色を変えたい SVG では、色を <code>style</code> ではなく属性で書き出しておきます。</p><p>縁の色は <code>stroke</code> で、別に変えられます。</p>",
      mdnPath: "/ja/docs/Web/CSS/Reference/Properties/fill",
      viz: { concept: "none" },
      challenge: {
        starterHTML: STARS_HTML,
        starterCSS: STARS_CSS(""),
        task: "星の色は、SVG の fill 属性で付いています。点いている星（.on）の中だけを #f5c400 に変えよう。5 つ目の星と、灰色の縁はそのままにします。",
        snapshot: { props: ["fill", "stroke"] },
        validators: [
          {
            kind: "allOf",
            of: [
              { kind: "computedEquals", id: "s1", prop: "fill", value: "rgb(245, 196, 0)", message: "点いている星の中が #f5c400 になっていません（SVG の塗りは color や background ではなく fill です）" },
              { kind: "computedEquals", id: "s4", prop: "fill", value: "rgb(245, 196, 0)", message: "4 つ目の星まで #f5c400 にしましょう（.on は 4 つあります）" },
              { kind: "computedEquals", id: "s5", prop: "fill", value: "rgb(219, 228, 251)", message: "5 つ目の星まで色が変わっています（.star ではなく .on に指定します）" },
              { kind: "computedEquals", id: "s1", prop: "stroke", value: "rgb(138, 147, 173)", message: "縁の色（stroke）は変えずにおきましょう" },
            ],
          },
        ],
        hints: ["属性の色より CSS の指定が勝つので、ふつうに書くだけで変わります", ".on { fill: #f5c400; }"],
        solution: STARS_CSS(".on {\n  fill: #f5c400;\n}\n"),
      },
    },
  ],
};
