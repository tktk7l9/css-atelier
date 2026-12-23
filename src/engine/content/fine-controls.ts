import type { Track } from "./types.js";

// Selecting, printing and scaling a picture cannot be seen in a snapshot, so
// these lessons read the computed values.

const COUPON_HTML = '<p data-id="coupon" class="coupon">クーポンコード: <code data-id="code" class="code">WINTER-2026-HX7</code></p>';

const COUPON_CSS = (extra: string): string =>
  `.coupon {\n  margin: 0;\n  padding: 16px;\n  background: #eef1f8;\n}\n.code {\n  padding: 4px 8px;\n  border: 1px dashed #2f5fd0;\n  border-radius: 4px;\n  background: #fff;\n${extra}}\n`;

// An 8 × 8 pixel heart.
const HEART =
  "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAgAAAAIAgMAAAC5YVYYAAAACVBMVEUAAADZNjb///9NzWhuAAAAAXRSTlMAQObYZgAAAB9JREFUeNpjYGBgEBFhSA1lCA1lEA1hYA1gYHQAigEAH6wCjFcnzhAAAAAASUVORK5CYII=";

const PIXEL_HTML = `<img data-id="heart" class="heart" src="${HEART}" alt="ドット絵のハート">`;

const PIXEL_CSS = (extra: string): string => `.heart {\n  display: block;\n  width: 160px;\n  height: 160px;\n${extra}}\n`;

const REPORT_HTML =
  '<div class="chart">' +
  (
    [
      ["電気", "80%"],
      ["ガス", "55%"],
      ["水道", "30%"],
    ] as const
  )
    .map(([name, share], i) => `<div class="row"><span class="name">${name}</span><span data-id="b${i + 1}" class="bar b${i + 1}">${share}</span></div>`)
    .join("") +
  "</div>";

const REPORT_CSS = (extra: string): string =>
  `.row {\n  display: flex;\n  align-items: center;\n  gap: 8px;\n  margin-bottom: 8px;\n}\n.name {\n  width: 48px;\n}\n.bar {\n  padding: 4px 8px;\n  box-sizing: border-box;\n  white-space: nowrap;\n  background: #18203a;\n  color: #fff;\n${extra}}\n.b1 {\n  width: 240px;\n}\n.b2 {\n  width: 165px;\n}\n.b3 {\n  width: 90px;\n}\n`;

export const fineControlsTrack: Track = {
  id: "fine-controls",
  title: "コピー・拡大・印刷の細部（user-select・image-rendering・print-color-adjust）",
  summary: "user-select: all でコードを 1 回で選べるようにし、image-rendering: pixelated でドット絵をくっきり拡大し、print-color-adjust で印刷しても棒グラフが消えないようにする。",
  emoji: "🖨️",
  lessons: [
    {
      id: "user-select-all",
      title: "1 回で全部選べるコード: user-select: all",
      explanation:
        "<p>クーポンコードや注文番号は、書き写すより<b>コピーして使う</b>ものです。<code>user-select: all</code> を指定すると、どこを 1 回クリック（長押し）しても<b>全体が選ばれます</b>。途中のハイフンで選択が切れて、コピーし損ねることもありません。</p><p>反対に <code>user-select: none</code> は選べなくする値です。ドラッグで動かす部品やボタンの文字には便利ですが、<b>文章には使いません</b>。コピーだけでなく、選んで翻訳する・意味を調べる・読み上げることもできなくなるからです。</p><p>Safari が接頭辞なしで使えるのは 27.3 からなので、<code>-webkit-user-select</code> も並べて書きます。Baseline 2026（2026 年 12 月から主要ブラウザの最新版で利用可: Chrome 54 / Firefox 69 / Safari 27.3 以降）。</p>",
      mdnPath: "/ja/docs/Web/CSS/Reference/Properties/user-select",
      viz: { concept: "none" },
      challenge: {
        starterHTML: COUPON_HTML,
        starterCSS: COUPON_CSS(""),
        task: "クーポンコードを、1 回のクリックで全部選べるようにしよう。.code に user-select: all を、古い Safari 向けの -webkit-user-select: all と並べて書きます。",
        snapshot: { props: ["user-select", "-webkit-user-select"] },
        validators: [
          {
            kind: "allOf",
            of: [
              {
                kind: "anyOf",
                of: [
                  { kind: "computedEquals", id: "code", prop: "user-select", value: "all" },
                  { kind: "computedEquals", id: "code", prop: "-webkit-user-select", value: "all" },
                ],
                message: "コードが 1 回で選べません（.code に user-select: all）",
              },
              { kind: "computedMatches", id: "coupon", prop: "user-select", pattern: "^(?!all$)", message: "「クーポンコード:」の文字まで一緒に選ばれます（コードだけを包む .code に指定しましょう）" },
              { kind: "sourceMatches", pattern: "-webkit-user-select\\s*:\\s*all", message: "古い Safari 向けに、-webkit-user-select: all も書いておきましょう" },
              { kind: "sourceMatches", pattern: "(?:^|[\\s;{])user-select\\s*:\\s*all", message: "接頭辞なしの user-select: all も書きましょう" },
            ],
          },
        ],
        hints: ["接頭辞つきと接頭辞なしの 2 行を並べます", "-webkit-user-select: all;\nuser-select: all;"],
        solution: COUPON_CSS("  -webkit-user-select: all;\n  user-select: all;\n"),
      },
    },
    {
      id: "image-rendering-pixelated",
      title: "ドット絵をくっきり拡大する: image-rendering",
      explanation:
        "<p>小さな画像を大きく表示すると、ブラウザは間の色を補って<b>なめらかに</b>します。写真には向いていますが、ドット絵や QR コード、画面の一部を拡大した図では、<b>角がぼやけて</b>しまいます。</p><p><code>image-rendering: pixelated</code> は、色を補わずに、元の 1 ドットを<b>四角いまま</b>大きくします。元の大きさの整数倍（8px の画像なら 160px = 20 倍）にすると、どのドットも同じ大きさになります。<code>&lt;canvas&gt;</code> と背景画像にも効きます。</p><p>主要ブラウザすべてで使えます（Baseline: 広く利用可能）。</p>",
      mdnPath: "/ja/docs/Web/CSS/Reference/Properties/image-rendering",
      viz: { concept: "none" },
      challenge: {
        starterHTML: PIXEL_HTML,
        starterCSS: PIXEL_CSS(""),
        task: "8 × 8 ドットのハートを 160px に拡大したら、ぼやけてしまいました。.heart に image-rendering を指定して、ドットの四角い形を残したまま拡大しよう。",
        snapshot: { props: ["image-rendering"] },
        validators: [
          {
            kind: "allOf",
            of: [
              { kind: "computedEquals", id: "heart", prop: "image-rendering", value: "pixelated", message: "ドットの角がぼやけたままです（.heart に image-rendering: pixelated）" },
              { kind: "sizeApprox", id: "heart", w: 160, h: 160, message: "大きさは 160 × 160px のままにしましょう" },
            ],
          },
        ],
        hints: ["初期値の auto は、間の色を補ってなめらかにします", "image-rendering: pixelated;"],
        solution: PIXEL_CSS("  image-rendering: pixelated;\n"),
      },
    },
    {
      id: "print-color-exact",
      title: "印刷しても棒グラフを消さない: print-color-adjust",
      explanation:
        "<p>印刷するとき、ブラウザはインクを節約するために<b>背景の色を省く</b>ことがあります。背景で描いた棒グラフは棒が消え、濃い背景に白い文字を置いたところは、文字の色まで変えられたり、読めなくなったりします。</p><p><code>print-color-adjust: exact</code> は、<b>この要素の色には意味がある</b>とブラウザに伝えます。初期値の <code>economy</code> は、ブラウザに任せる値です。ページ全体ではなく、色が消えると伝わらなくなる部品にだけ指定して、残りは節約できるようにしておきます。印刷画面で利用者が背景を消す設定を選ぶこともあるので、数字は文字でも書いておくと確実です。</p><p>値は子の要素に受け継がれます。Baseline 2025（2025 年 5 月から主要ブラウザの最新版で利用可: Chrome 136 / Firefox 97 / Safari 15.4 以降。古い Chrome は <code>-webkit-print-color-adjust</code>）。</p>",
      mdnPath: "/ja/docs/Web/CSS/Reference/Properties/print-color-adjust",
      viz: { concept: "none" },
      challenge: {
        starterHTML: REPORT_HTML,
        starterCSS: REPORT_CSS(""),
        task: "この棒グラフは背景の色で描いているので、印刷すると棒が消えることがあります。.bar の色を省かずに印刷するよう、print-color-adjust で指定しよう。",
        snapshot: { props: ["print-color-adjust"] },
        validators: [
          {
            kind: "allOf",
            of: [
              { kind: "computedEquals", id: "b1", prop: "print-color-adjust", value: "exact", message: "棒の色が、印刷で省かれる設定のままです（.bar に print-color-adjust: exact）" },
              { kind: "computedEquals", id: "b3", prop: "print-color-adjust", value: "exact", message: "3 本とも同じ設定にしましょう（.bar に print-color-adjust: exact）" },
              { kind: "sourceMatches", pattern: "^(?![\\s\\S]*(?:\\*|\\bbody|\\bhtml|:root)\\s*\\{[^}]*print-color-adjust)", message: "ページ全体ではなく、色が必要な .bar にだけ指定しましょう（残りはインクを節約できます）" },
            ],
          },
        ],
        hints: ["初期値の economy は、色を省くかどうかをブラウザに任せます", "print-color-adjust: exact;"],
        solution: REPORT_CSS("  print-color-adjust: exact;\n"),
      },
    },
  ],
};
