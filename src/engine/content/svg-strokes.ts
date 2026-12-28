import type { Track } from "./types.js";

// A stroke does not change an element's box, so these lessons read the computed values.

const CHART_HTML =
  '<svg class="chart" width="320" height="150" viewBox="0 0 320 150" role="img" aria-label="売上の折れ線グラフ。7 月から先は見込みの数字">' +
  '<path data-id="actual" class="line" d="M10 122 60 98 110 106 160 66" />' +
  '<path data-id="forecast" class="line forecast" d="M160 66 210 54 260 36 310 24" />' +
  '<text class="note" x="222" y="76">見込み</text>' +
  "</svg>";

const CHART_CSS = (extra: string): string =>
  `.chart {\n  background: #fff;\n}\n.line {\n  fill: none;\n  stroke: #2f5fd0;\n  stroke-width: 4px;\n}\n.note {\n  font-size: 14px;\n  fill: #18203a;\n}\n${extra}`;

const RING_HTML =
  '<svg class="ring" width="160" height="160" viewBox="0 0 160 160" role="img" aria-label="達成率 72%">' +
  '<circle class="rail" cx="80" cy="80" r="64" />' +
  '<circle data-id="bar" class="bar" cx="80" cy="80" r="64" pathLength="100" transform="rotate(-90 80 80)" />' +
  "</svg>";

const RING_CSS = (extra: string): string =>
  `.rail,\n.bar {\n  fill: none;\n  stroke-width: 18px;\n}\n.rail {\n  stroke: #dbe4fb;\n}\n.bar {\n  stroke: #2f5fd0;\n${extra}}\n`;

const SPARK_HTML =
  '<div class="card"><p class="name">今月の来店数</p>' +
  '<svg class="spark" viewBox="0 0 100 40" preserveAspectRatio="none" role="img" aria-label="来店数の小さな折れ線グラフ。増えている">' +
  '<path data-id="line" class="line" d="M2 34 20 22 38 28 56 10 74 18 98 5" />' +
  "</svg></div>";

const SPARK_CSS = (extra: string): string =>
  `.card {\n  padding: 12px;\n  background: #fff;\n}\n.name {\n  margin: 0 0 8px;\n}\n/* 箱の幅いっぱいに引きのばすグラフ */\n.spark {\n  display: block;\n  width: 100%;\n  height: 100px;\n}\n.line {\n  fill: none;\n  stroke: #2f5fd0;\n  stroke-width: 4px;\n${extra}}\n`;

export const svgStrokesTrack: Track = {
  id: "svg-strokes",
  title: "SVG の線（stroke-dasharray・vector-effect）",
  summary: "見込みの線を破線に、達成率を輪の長さに、引きのばしたグラフの線を同じ太さに。画像を作り直さず、CSS で線を整える。",
  emoji: "📈",
  lessons: [
    {
      id: "stroke-dash-forecast",
      title: "見込みの線を破線にする: stroke-dasharray",
      explanation:
        "<p>折れ線グラフで、実績と見込みが同じ線だと、どこまでが<b>本当の数字</b>か分かりません。見込みは破線にするのが決まりごとです。</p><p>SVG の線は <code>border</code> ではなく <code>stroke</code> で描くので、<code>border-style: dashed</code> は効きません。代わりに <code>stroke-dasharray</code> に<b>線の長さとすき間の長さ</b>を並べます。<code>8 6</code> なら、8 描いて 6 あける、をくり返します。色だけで区別するより、色の見分けにくい人や白黒の印刷にも伝わります。</p><p>主要ブラウザすべてで使えます（Baseline: 広く利用可能）。</p>",
      mdnPath: "/ja/docs/Web/CSS/Reference/Properties/stroke-dasharray",
      viz: { concept: "none" },
      challenge: {
        starterHTML: CHART_HTML,
        starterCSS: CHART_CSS(""),
        task: "見込みの線（.forecast）だけを、8 描いて 6 あける破線にしよう。実績の線は、つながったままにします。",
        snapshot: { props: ["stroke-dasharray"] },
        validators: [
          {
            kind: "allOf",
            of: [
              { kind: "computedEquals", id: "forecast", prop: "stroke-dasharray", value: "8px, 6px", message: "見込みの線が、8 描いて 6 あける破線になっていません（.forecast に stroke-dasharray: 8 6）" },
              { kind: "computedEquals", id: "actual", prop: "stroke-dasharray", value: "none", message: "実績の線まで破線になっています（.line ではなく .forecast に指定します）" },
            ],
          },
        ],
        hints: ["破線の模様は、描く長さとあける長さの 2 つの数で決めます", ".forecast { stroke-dasharray: 8 6; }"],
        solution: CHART_CSS(".forecast {\n  stroke-dasharray: 8 6;\n}\n"),
      },
    },
    {
      id: "stroke-ring",
      title: "達成率を輪の長さで見せる: stroke-dasharray と pathLength",
      explanation:
        "<p>輪の形のグラフは、円の線を<b>途中まで</b>描けば作れます。破線の 1 本目の長さを「達成した分」、すき間を「残り」より長くすると、線は 1 本だけ見えます。</p><p>難しいのは円周の計算です。半径 64 の円周は約 402 なので、72% は約 289 になります。SVG 側に <code>pathLength=\"100\"</code> と書いておくと、<b>1 周を 100</b> と数えてくれるので、<code>72 100</code> のように割合をそのまま書けます。この円には、もう付けてあります。</p><p>円の線は右端（3 時の位置）から始まります。12 時から始めるために、ここでは SVG 側で 90 度戻しています。</p>",
      mdnPath: "/ja/docs/Web/CSS/Reference/Properties/stroke-dasharray",
      viz: { concept: "none" },
      challenge: {
        starterHTML: RING_HTML,
        starterCSS: RING_CSS(""),
        task: "青い輪が 1 周ぶん描かれています。達成率 72% の長さだけ描こう。円には pathLength=\"100\" が付いているので、1 周は 100 と数えます。",
        snapshot: { props: ["stroke-dasharray"] },
        validators: [
          {
            kind: "computedMatches",
            id: "bar",
            prop: "stroke-dasharray",
            // Any gap of 28 or more keeps the second dash out of sight.
            pattern: "^72px, (?:2[89]|[3-9]\\d|\\d{3,})(?:\\.\\d+)?px$",
            message: "青い線が 72 の長さになっていません（stroke-dasharray に、描く長さ 72 と、28 以上のすき間を並べます）",
          },
        ],
        hints: ["描く長さは 72、すき間は残りの 28 以上にします。すき間を 100 にしておくと、割合が変わっても直さずに済みます", "stroke-dasharray: 72 100;"],
        solution: RING_CSS("  stroke-dasharray: 72 100;\n"),
      },
    },
    {
      id: "non-scaling-stroke",
      title: "引きのばしても線の太さを保つ: vector-effect",
      explanation:
        "<p>小さな折れ線グラフを <code>preserveAspectRatio=\"none\"</code> で箱の幅いっぱいに引きのばすと、<b>線まで一緒に</b>のびます。横だけが大きくのびるので、急な坂の線は太く、平らな線は細くなり、太さがばらばらに見えます。</p><p><code>vector-effect: non-scaling-stroke</code> を付けると、形だけがのびて、線は <code>stroke-width</code> に書いた太さのまま描かれます。地図や図面を拡大するときに、線を太らせたくない場合にも使えます。</p><p>主要ブラウザすべてで使えます（Baseline: 広く利用可能）。</p>",
      mdnPath: "/ja/docs/Web/CSS/Reference/Properties/vector-effect",
      viz: { concept: "none" },
      challenge: {
        starterHTML: SPARK_HTML,
        starterCSS: SPARK_CSS(""),
        task: "引きのばしたグラフの線が、向きによって太くなったり細くなったりしています。どこも 4px の太さで描かれるようにしよう。",
        snapshot: { props: ["vector-effect", "stroke-width"] },
        validators: [
          {
            kind: "allOf",
            of: [
              { kind: "computedEquals", id: "line", prop: "vector-effect", value: "non-scaling-stroke", message: "線が図と一緒に引きのばされています（.line に vector-effect: non-scaling-stroke）" },
              { kind: "computedEquals", id: "line", prop: "stroke-width", value: "4px", message: "線の太さは 4px のままにしておきましょう（細くしても、ばらつきは残ります）" },
            ],
          },
        ],
        hints: ["線（stroke）は拡大しない、という名前の値があります", "vector-effect: non-scaling-stroke;"],
        solution: SPARK_CSS("  vector-effect: non-scaling-stroke;\n"),
      },
    },
  ],
};
