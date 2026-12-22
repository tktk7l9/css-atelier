import type { Track } from "./types.js";

// Shadows, blends and masks change pixels, not boxes, so these lessons read the
// computed values, like the filter and mask tracks. Lists are accepted with the
// value repeated for every layer, as some engines serialize them.

const PHOTO_BG =
  "repeating-linear-gradient(45deg, rgb(255 255 255 / 0.35) 0 8px, transparent 8px 16px), linear-gradient(160deg, #ffd27a, #ff8a65 40%, #7b5cd6 75%, #2f5fd0)";

const ARROW_HTML = '<div data-id="wrap" class="wrap"><div data-id="tag" class="tag">セール開催中</div></div>';

const ARROW_CSS = (tag: string, wrap: string): string =>
  `.wrap {\n  padding: 16px;\n${wrap}}\n.tag {\n  width: 200px;\n  height: 48px;\n  padding-left: 16px;\n  line-height: 48px;\n  color: #fff;\n  font-weight: 700;\n  background: #2f5fd0;\n  clip-path: polygon(0 0, 85% 0, 100% 50%, 85% 100%, 0 100%);\n${tag}}\n`;

const DUOTONE_HTML = '<div class="row"><div class="photo">元の写真</div><div data-id="tint" class="photo tint">1 色に</div></div>';

const DUOTONE_CSS = (extra: string): string =>
  `.row {\n  display: flex;\n  gap: 12px;\n}\n.photo {\n  width: 180px;\n  height: 120px;\n  padding: 8px;\n  color: #fff;\n  font-weight: 700;\n  background-image:\n    ${PHOTO_BG.replace(", linear", ",\n    linear")};\n}\n.tint {\n  /* いちばん上に、青 1 色のレイヤーを重ねる */\n  background-image:\n    linear-gradient(#2f5fd0, #2f5fd0),\n    ${PHOTO_BG.replace(", linear", ",\n    linear")};\n${extra}}\n`;

const EDGE_HTML =
  '<div class="stage"><div class="card"><span data-id="edge" class="edge"></span>プレミアムプラン</div></div>';

const EDGE_CSS = (extra: string): string =>
  `.stage {\n  padding: 20px;\n  background: ${PHOTO_BG};\n}\n.card {\n  position: relative;\n  width: 240px;\n  padding: 28px 20px;\n  border-radius: 16px;\n  color: #18203a;\n  font-weight: 700;\n  text-align: center;\n}\n/* カードの縁だけに見せたいグラデーション */\n.edge {\n  position: absolute;\n  inset: 0;\n  padding: 6px;\n  border-radius: 16px;\n  background: linear-gradient(90deg, #18203a, #d93636);\n  mask:\n    linear-gradient(black, black) content-box,\n    linear-gradient(black, black);\n${extra}}\n`;

export const cutoutEffectsTrack: Track = {
  id: "cutout-effects",
  title: "切り抜いた形の影と縁（drop-shadow()・mask-composite）",
  summary: "切り抜いた形に沿った影を親の drop-shadow() で付け、background-blend-mode で写真を 1 色にそろえ、mask-composite: exclude でグラデーションの縁だけを残す。",
  emoji: "🪞",
  lessons: [
    {
      id: "drop-shadow-parent",
      title: "切り抜いた形に影を付ける: 親に drop-shadow()",
      explanation:
        "<p><code>box-shadow</code> は<b>四角い箱</b>の影なので、矢印の形に切り抜いても影は四角のままです。しかも <code>clip-path</code> は影ごと切り取るので、同じ要素に書いた <code>box-shadow</code> は<b>見えなくなります</b>。</p><p><code>filter: drop-shadow()</code> は、<b>描かれた形</b>（透明でないところ）に沿った影を付けます。ただし <code>filter</code> は <code>clip-path</code> より<b>先に</b>かかるので、同じ要素に書くと、やはり影が切り取られます。切り抜いた要素の<b>親</b>に書けば、切り抜かれた後の形に影が付きます。</p><p>値は <code>box-shadow</code> と似ていますが、広がり（4 つ目の長さ）と <code>inset</code> は使えません。主要ブラウザすべてで使えます（Baseline: 広く利用可能）。</p>",
      mdnPath: "/ja/docs/Web/CSS/Reference/Values/filter-function/drop-shadow",
      viz: { concept: "none" },
      challenge: {
        starterHTML: ARROW_HTML,
        starterCSS: ARROW_CSS("  box-shadow: 0 6px 6px rgb(24 32 58 / 0.4);\n", ""),
        task: "矢印のラベル（.tag）に box-shadow を付けたのに、影が見えません。親の .wrap に filter: drop-shadow() を書いて、矢印の形に沿った影（0 6px 6px）を付けよう。",
        snapshot: { props: ["filter", "clip-path"] },
        validators: [
          {
            kind: "allOf",
            of: [
              {
                kind: "computedMatches",
                id: "wrap",
                prop: "filter",
                pattern: "drop-shadow\\(",
                message: "親の .wrap に filter: drop-shadow(0 6px 6px …) を指定しましょう（.tag に書くと、clip-path で影ごと切り取られます）",
              },
              { kind: "computedMatches", id: "wrap", prop: "filter", pattern: "\\b0px 6px 6px\\b", message: "影のずれとぼかしを 0 6px 6px にしましょう" },
              { kind: "computedMatches", id: "tag", prop: "clip-path", pattern: "^polygon\\(", message: ".tag の clip-path は残しておきましょう" },
            ],
          },
        ],
        hints: ["切り抜きは、その要素の影ごと切り取ります。切り抜いた後の形に影を付けられるのは、外側の要素です", ".wrap {\n  filter: drop-shadow(0 6px 6px rgb(24 32 58 / 0.4));\n}"],
        solution: ARROW_CSS("", "  filter: drop-shadow(0 6px 6px rgb(24 32 58 / 0.4));\n"),
      },
    },
    {
      id: "background-blend-tint",
      title: "写真を 1 色にそろえる: background-blend-mode",
      explanation:
        "<p>背景に画像やグラデーションを重ねるとき、<code>background-blend-mode</code> を使うと、上のレイヤーを<b>下のレイヤーと混ぜて</b>描けます。要素を重ねて <code>mix-blend-mode</code> を使うのと違い、混ざるのは<b>その要素の背景どうしだけ</b>なので、中の文字や後ろの要素には影響しません。</p><p>値は <code>background-image</code> と同じ順番で、いちばん上のレイヤーから並べます。足りないぶんは、並びがくり返されます。<code>color</code> は、上のレイヤーの<b>色合い</b>と、下のレイヤーの<b>明るさ</b>を組み合わせます。青 1 色を重ねると、写真が青の濃淡だけになります。</p><p>主要ブラウザすべてで使えます（Baseline: 広く利用可能）。</p>",
      mdnPath: "/ja/docs/Web/CSS/Reference/Properties/background-blend-mode",
      viz: { concept: "none" },
      challenge: {
        starterHTML: DUOTONE_HTML,
        starterCSS: DUOTONE_CSS(""),
        task: "右の写真（.tint）は、上に重ねた青で塗りつぶされています。いちばん上の青いレイヤーだけを background-blend-mode の color で混ぜて、写真の明暗を残したまま青 1 色にしよう。下の 2 つのレイヤーは normal のままにします。",
        snapshot: { props: ["background-blend-mode"] },
        validators: [
          {
            kind: "allOf",
            of: [
              { kind: "computedMatches", id: "tint", prop: "background-blend-mode", pattern: "^color(?:,|$)", message: "いちばん上のレイヤーが混ざっていません（.tint に background-blend-mode: color, normal, normal）" },
              { kind: "computedMatches", id: "tint", prop: "background-blend-mode", pattern: "^color, normal(?:, normal)?$", message: "下のレイヤーは normal にしましょう（値はレイヤーの順に、カンマで区切って並べます）" },
            ],
          },
        ],
        hints: ["値は background-image と同じ順番で、上のレイヤーから並べます。レイヤーは 3 つです", "background-blend-mode: color, normal, normal;"],
        solution: DUOTONE_CSS("  background-blend-mode: color, normal, normal;\n"),
      },
    },
    {
      id: "mask-gradient-border",
      title: "縁だけを残す: mask-composite: exclude",
      explanation:
        "<p>グラデーションの縁取りは、<code>border-image</code> だと角を丸められません。マスクを 2 枚重ねて<b>内側だけを抜く</b>と、角の丸い縁が作れ、カードの中は<b>透けたまま</b>にできます。</p><p>プレビューの <code>.edge</code> には、マスクが 2 枚あります。1 枚目は <code>content-box</code> なので、<code>padding</code> の内側だけ。2 枚目は全体です。初期値の <code>mask-composite: add</code> は 2 枚を<b>足す</b>ので、全体が見えてしまいます。<code>exclude</code> にすると、<b>重なっていないところ</b>、つまり <code>padding</code> の幅の縁だけが残ります。</p><p><code>mask</code> の一括指定は <code>mask-composite</code> を初期値に戻すので、<code>mask</code> の<b>後ろ</b>に書きます。Chrome 120・Firefox 53・Safari 15.4 から使えます（Baseline: 広く利用可能）。</p>",
      mdnPath: "/ja/docs/Web/CSS/Reference/Properties/mask-composite",
      viz: { concept: "none" },
      challenge: {
        starterHTML: EDGE_HTML,
        starterCSS: EDGE_CSS(""),
        task: "グラデーションがカード全体を塗りつぶして、文字が読めません。.edge に mask-composite を足して、6px の縁だけを残そう。",
        snapshot: { props: ["mask-composite", "mask-clip"] },
        validators: [
          {
            kind: "allOf",
            of: [
              { kind: "computedMatches", id: "edge", prop: "mask-composite", pattern: "^exclude(?:,|$)", message: "内側が抜けていません（.edge に mask-composite: exclude を、mask より後ろに書きます）" },
              { kind: "computedMatches", id: "edge", prop: "mask-clip", pattern: "^content-box, border-box$", message: "mask の 2 枚のレイヤー（content-box と全体）は残しておきましょう" },
            ],
          },
        ],
        hints: ["2 枚のマスクが重なっていないところだけを残す値です。mask の一括指定より後ろに書きます", "mask-composite: exclude;"],
        solution: EDGE_CSS("  mask-composite: exclude;\n"),
      },
    },
  ],
};
