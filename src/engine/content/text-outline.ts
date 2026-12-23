import type { Track } from "./types.js";

// Strokes change pixels, not boxes, so these lessons read the computed values.

const PHOTO_BG =
  "repeating-linear-gradient(45deg, rgb(255 255 255 / 0.35) 0 8px, transparent 8px 16px), linear-gradient(160deg, #ffd27a, #ff8a65 40%, #7b5cd6 75%, #2f5fd0)";

const YEAR_HTML = '<p data-id="year" class="year">2026</p>';

const YEAR_CSS = (color: string, extra = ""): string =>
  `.year {\n  margin: 0;\n  font-size: 80px;\n  font-weight: 800;\n  line-height: 1.2;\n  color: ${color};\n${extra}}\n`;

const PHOTO_HTML = '<div class="photo"><p data-id="title" class="title">夏の海へ</p></div>';

const PHOTO_CSS = (extra: string): string =>
  `.photo {\n  display: grid;\n  place-items: center;\n  height: 180px;\n  background: ${PHOTO_BG};\n}\n.title {\n  margin: 0;\n  font-size: 44px;\n  font-weight: 800;\n  color: #fff;\n  -webkit-text-stroke: 8px #18203a;\n${extra}}\n`;

const CHART_HTML =
  '<svg class="chart" width="300" height="140" viewBox="0 0 300 140" role="img" aria-label="来店数の折れ線グラフ。8 月は 32 件">' +
  '<path class="line" d="M10 120 70 84 130 96 190 40 290 62" />' +
  '<text data-id="label" class="label" x="104" y="80">8 月 32 件</text>' +
  "</svg>";

const CHART_CSS = (extra: string): string =>
  `.chart {\n  background: #fff;\n}\n.line {\n  fill: none;\n  stroke: #2f5fd0;\n  stroke-width: 6px;\n}\n.label {\n  font-size: 20px;\n  font-weight: 700;\n  fill: #18203a;\n${extra}}\n`;

export const textOutlineTrack: Track = {
  id: "text-outline",
  title: "文字の縁取り（-webkit-text-stroke・paint-order）",
  summary: "-webkit-text-stroke で線だけの透けた文字を作り、paint-order で縁を文字の後ろへ回して、写真やグラフの上でも読める文字にする。",
  emoji: "🖍️",
  lessons: [
    {
      id: "text-stroke-hollow",
      title: "線だけの透けた文字: -webkit-text-stroke",
      explanation:
        "<p><code>-webkit-text-stroke</code> は、文字の<b>輪郭に沿って線</b>を引きます。値は太さと色です。名前は <code>-webkit-</code> 付きですが、Chrome・Firefox・Safari のどれでも<b>この名前のまま</b>使います。</p><p>線だけを残すには、文字の色を <code>transparent</code> にします。背景が透けるので、大きな数字や見出しの飾りに向いています。細い線は読みにくいので、本文のような小さな文字には使いません。フォントによっては、画が重なるところに内側の線が見えることがあります。</p><p>主要ブラウザすべてで使えます（Baseline: 広く利用可能）。</p>",
      mdnPath: "/ja/docs/Web/CSS/Reference/Properties/-webkit-text-stroke",
      viz: { concept: "none" },
      challenge: {
        starterHTML: YEAR_HTML,
        starterCSS: YEAR_CSS("#2f5fd0"),
        task: "塗りつぶされた数字を、線だけの透けた文字にしよう。.year に太さ 2px・色 #2f5fd0 の -webkit-text-stroke を付けて、文字の色を transparent にします。",
        snapshot: { props: ["-webkit-text-stroke-width", "-webkit-text-stroke-color", "-webkit-text-fill-color"] },
        validators: [
          {
            kind: "allOf",
            of: [
              { kind: "computedEquals", id: "year", prop: "-webkit-text-stroke-width", value: "2px", message: ".year に -webkit-text-stroke: 2px #2f5fd0 を指定しましょう" },
              { kind: "computedEquals", id: "year", prop: "-webkit-text-stroke-color", value: "rgb(47, 95, 208)", message: "線の色が #2f5fd0 になっていません（色を省くと、文字の色と同じ transparent になります）" },
              // Follows `color` unless it is set itself, so either way of clearing the fill passes.
              { kind: "computedMatches", id: "year", prop: "-webkit-text-fill-color", pattern: "^(?:transparent|rgba\\(\\d+, \\d+, \\d+, 0\\))$", message: "文字の中が塗られたままです（color: transparent）" },
            ],
          },
        ],
        hints: ["線の太さと色をまとめて書き、文字の色を透明にします", "-webkit-text-stroke: 2px #2f5fd0;\ncolor: transparent;"],
        solution: YEAR_CSS("transparent", "  -webkit-text-stroke: 2px #2f5fd0;\n"),
      },
    },
    {
      id: "paint-order-text",
      title: "縁を文字の後ろへ回す: paint-order",
      explanation:
        "<p>文字の線は、輪郭の<b>内側と外側に半分ずつ</b>引かれます。しかも、ふつうは文字を塗った<b>あと</b>に線を描くので、線を太くするほど文字が内側から削られて、つぶれてしまいます。</p><p><code>paint-order: stroke</code> は、<b>線を先に</b>描いてから文字を塗ります。内側の半分は文字の下に隠れるので、文字の太さは変わらず、<b>外側の半分だけ</b>が縁として見えます。8px の線なら、見える縁は 4px です。写真の上に置く見出しや字幕によく使います。</p><p>HTML の文字に使えるのは Chrome 123・Firefox 60・Safari 11 から（Baseline: 広く利用可能）。</p>",
      mdnPath: "/ja/docs/Web/CSS/Reference/Properties/paint-order",
      viz: { concept: "none" },
      challenge: {
        starterHTML: PHOTO_HTML,
        starterCSS: PHOTO_CSS(""),
        task: "白い見出しに付けた 8px の縁が、文字をつぶしています。縁の太さは変えずに、paint-order で縁を文字の後ろに描いて、白い文字を読めるようにしよう。",
        snapshot: { props: ["paint-order", "-webkit-text-stroke-width"] },
        validators: [
          {
            kind: "allOf",
            of: [
              { kind: "computedEquals", id: "title", prop: "-webkit-text-stroke-width", value: "8px", message: "縁の太さは 8px のままにしましょう（細くすると、写真の上で読みにくくなります）" },
              { kind: "computedMatches", id: "title", prop: "paint-order", pattern: "^(?:markers )?stroke\\b", message: "縁が文字の上に描かれています（.title に paint-order: stroke）" },
            ],
          },
        ],
        hints: ["先に描きたいものの名前を書きます。書かなかったものは、そのあとに描かれます", "paint-order: stroke;"],
        solution: PHOTO_CSS("  paint-order: stroke;\n"),
      },
    },
    {
      id: "paint-order-svg",
      title: "グラフの線に重なった文字を読ませる: SVG の stroke",
      explanation:
        "<p>折れ線グラフのラベルが線に重なると読めなくなります。文字の後ろに四角い背景を敷くと、線が大きく隠れます。<b>文字の形に沿った、背景と同じ色の縁</b>を付ければ、隠れるのは文字のまわりだけです。地図の地名と同じやり方です。</p><p>SVG の文字の色は <code>color</code> ではなく <code>fill</code>、縁は <code>-webkit-text-stroke</code> ではなく <code>stroke</code> と <code>stroke-width</code> で指定します。<code>paint-order: stroke</code> も一緒に書いて、縁を後ろに回します。<code>stroke-linejoin: round</code> を足すと、角の縁がとがりません。</p><p>主要ブラウザすべてで使えます（Baseline: 広く利用可能）。</p>",
      mdnPath: "/ja/docs/Web/CSS/Reference/Properties/paint-order",
      viz: { concept: "none" },
      challenge: {
        starterHTML: CHART_HTML,
        starterCSS: CHART_CSS(""),
        task: "「8 月 32 件」がグラフの線に重なっています。.label に背景と同じ白の stroke（太さ 6px）を付け、paint-order で文字の後ろに描こう。",
        snapshot: { props: ["stroke", "stroke-width", "paint-order", "fill"] },
        validators: [
          {
            kind: "allOf",
            of: [
              { kind: "computedEquals", id: "label", prop: "stroke", value: "rgb(255, 255, 255)", message: ".label に stroke: #fff を指定しましょう（SVG の文字の縁は stroke です）" },
              { kind: "computedEquals", id: "label", prop: "stroke-width", value: "6px", message: "縁の太さを stroke-width: 6px にしましょう（初期値は 1px です）" },
              { kind: "computedMatches", id: "label", prop: "paint-order", pattern: "^(?:markers )?stroke\\b", message: "白い縁が文字の上に描かれています（.label に paint-order: stroke）" },
              { kind: "computedEquals", id: "label", prop: "fill", value: "rgb(24, 32, 58)", message: "文字の色（fill: #18203a）は変えずにおきましょう" },
            ],
          },
        ],
        hints: ["縁の色・縁の太さ・描く順番の 3 つを .label に足します", "stroke: #fff;\nstroke-width: 6px;\npaint-order: stroke;"],
        solution: CHART_CSS("  stroke: #fff;\n  stroke-width: 6px;\n  stroke-linejoin: round;\n  paint-order: stroke;\n"),
      },
    },
  ],
};
