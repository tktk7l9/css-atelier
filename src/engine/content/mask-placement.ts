import type { Track } from "./types.js";

// A mask never changes the layout box, so these lessons read the computed
// mask-* values.

const COUPON_HTML = '<div data-id="coupon" class="coupon"><b>コーヒー 1 杯無料</b><span>1 月 31 日まで</span></div>';

const COUPON_CSS = (mask: string): string =>
  `.coupon {\n  display: flex;\n  flex-direction: column;\n  justify-content: center;\n  align-items: center;\n  gap: 4px;\n  width: 340px;\n  height: 150px;\n  background: #f4b740;\n  color: #3a2a00;\n${mask}}\n`;

const BOTTOM_NOTCH = "  mask-image: radial-gradient(circle at 50% 100%, transparent 12px, black 13px);\n";
const SIDE_NOTCH = "  mask-image: radial-gradient(circle at 16px 50%, transparent 15px, black 16px);\n";

export const maskPlacementTrack: Track = {
  id: "mask-placement",
  title: "型紙を並べて切り抜く（mask-size・mask-position）",
  summary: "1 つの丸い穴をくり返して半券のギザギザを作る、左右の縁に半円の切り込みを入れる、はんぱな切れ端をなくす。画像は使わない。",
  emoji: "🎟️",
  lessons: [
    {
      id: "mask-size-notches",
      title: "穴を並べてギザギザにする: mask-size",
      explanation:
        "<p><code>mask-image</code> に描いた型紙は、はじめは要素と同じ大きさで<b>1 枚だけ</b>かかります。だから、下の端に丸い穴を描いても、あくのは真ん中の 1 つだけです。</p><p><code>mask-size: 34px 100%</code> とすると、型紙が<b>横 34px の小さな 1 枚</b>になり、背景画像と同じように<b>くり返し</b>並びます。34px ごとに半円の穴があいて、切り取ったレシートや半券のような縁になります。</p><p>背景の <code>background-size</code>・<code>background-position</code>・<code>background-repeat</code> と同じ考え方で、<code>mask-</code> にも 3 つがそろっています。</p><p>主要ブラウザすべてで使えます（Baseline: 広く利用可能。接頭辞なしは Chrome 120 / Firefox 53 / Safari 15.4 以降）。</p>",
      mdnPath: "/ja/docs/Web/CSS/Reference/Properties/mask-size",
      viz: { concept: "none" },
      challenge: {
        starterHTML: COUPON_HTML,
        starterCSS: COUPON_CSS(BOTTOM_NOTCH),
        task: "クーポンの下の端に、穴が 1 つだけあいています。型紙の幅を 34px、高さを 100% にして、穴を端から端まで並べよう。",
        snapshot: { props: ["mask-image", "mask-size", "mask-repeat"] },
        validators: [
          {
            kind: "allOf",
            of: [
              { kind: "computedMatches", id: "coupon", prop: "mask-image", pattern: "^radial-gradient\\(", message: "穴の形（mask-image の行）は、そのまま残しましょう" },
              { kind: "computedMatches", id: "coupon", prop: "mask-size", pattern: "^(?!auto\\b)", message: "型紙がまだ 1 枚の大きさのままです（mask-size: 34px 100% で、幅 34px の型紙がくり返し並びます）" },
              {
                kind: "computedMatches",
                id: "coupon",
                prop: "mask-size",
                pattern: "^(?:34px|10%)(?: (?:100%|auto|150px))?$",
                message: "型紙は幅 34px、高さ 100% にしましょう（高さまで小さくすると、穴が縦にも並びます）",
              },
              { kind: "computedMatches", id: "coupon", prop: "mask-repeat", pattern: "^(?:repeat|repeat-x|round|space)\\b", message: "型紙を横にくり返しましょう（mask-repeat: no-repeat を外します）" },
            ],
          },
        ],
        hints: ["背景画像を小さくして並べる background-size と同じ書き方です", "mask-size: 34px 100%;"],
        solution: COUPON_CSS(`${BOTTOM_NOTCH}  mask-size: 34px 100%;\n`),
      },
    },
    {
      id: "mask-position-sides",
      title: "左右に半円の切り込み: mask-position",
      explanation:
        "<p>チケットの左右の切り込みは、<b>1 つの丸い穴</b>だけで作れます。型紙の左から 16px の所に、直径 32px ほどの穴を描いておきます。</p><p><code>mask-position: -16px 0</code> で型紙を<b>左へ 16px</b> ずらすと、穴の中心がちょうど左の縁に来て、半円の切り込みになります。型紙はくり返すので、右どなりの 1 枚の穴の中心が、同じだけずれて<b>右の縁</b>に来ます。もう 1 つの穴を描かなくても、左右がそろいます。</p><p>要素の幅が変わっても、ずらす量は同じままです。穴の数が増えないので、読む側も <code>mask-composite</code> を使うより追いやすくなります。</p><p>主要ブラウザすべてで使えます（Baseline: 広く利用可能。接頭辞なしは Chrome 120 / Firefox 53 / Safari 15.4 以降）。</p>",
      mdnPath: "/ja/docs/Web/CSS/Reference/Properties/mask-position",
      viz: { concept: "none" },
      challenge: {
        starterHTML: COUPON_HTML,
        starterCSS: COUPON_CSS(SIDE_NOTCH),
        task: "丸い穴が、左の縁のすぐ内側にあいています。型紙を左へ 16px ずらして、左右の縁に半円ずつの切り込みを作ろう。",
        snapshot: { props: ["mask-image", "mask-position", "mask-repeat"] },
        validators: [
          {
            kind: "allOf",
            of: [
              { kind: "computedMatches", id: "coupon", prop: "mask-image", pattern: "^radial-gradient\\(circle at 16px 50%", message: "穴の形（mask-image の行）は、そのまま残しましょう" },
              {
                kind: "computedMatches",
                id: "coupon",
                prop: "mask-position",
                pattern: "^-16px (?:0px|0%|50%|100%)$",
                message: "穴の中心が左右の縁に来ていません（mask-position: -16px 0 で、左へ 16px ずらします）",
              },
              { kind: "computedMatches", id: "coupon", prop: "mask-repeat", pattern: "^(?:repeat|repeat-x|round|space)\\b", message: "右の切り込みがありません（右どなりの型紙が要るので、mask-repeat: no-repeat を外します）" },
            ],
          },
        ],
        hints: ["左へ動かすときは、横の値をマイナスにします", "mask-position: -16px 0;"],
        solution: COUPON_CSS(`${SIDE_NOTCH}  mask-position: -16px 0;\n`),
      },
    },
    {
      id: "mask-repeat-round",
      title: "はんぱな穴をなくす: mask-repeat: round",
      explanation:
        "<p>幅 340px のクーポンに、幅 52px の型紙を並べると、6 枚と半分ほど入ります。<b>最後の 1 枚が途中で切れて</b>、端の穴が欠けます。</p><p><code>mask-repeat: round</code> は、<b>ちょうど整数枚</b>が収まるように、型紙の幅を少しだけ伸び縮みさせます。340 ÷ 52 は約 6.5 なので 7 枚になり、1 枚は約 48.6px に縮みます。幅が変わる要素でも、いつも端がそろいます。</p><p>よく似た <code>space</code> は、幅を変えずに枚数を決め、余りを<b>すき間</b>として配ります。マスクのすき間は透明なので、要素に縦の切れ目が入ります。切り抜きには <code>round</code> が向いています。</p><p>主要ブラウザすべてで使えます（Baseline: 広く利用可能。接頭辞なしは Chrome 120 / Firefox 53 / Safari 15.4 以降）。</p>",
      mdnPath: "/ja/docs/Web/CSS/Reference/Properties/mask-repeat",
      viz: { concept: "none" },
      challenge: {
        starterHTML: COUPON_HTML,
        starterCSS: COUPON_CSS(`${BOTTOM_NOTCH}  mask-size: 52px 100%;\n`),
        task: "端の穴が欠けています。型紙がちょうど整数枚で収まるように、くり返し方を変えよう。",
        snapshot: { props: ["mask-size", "mask-repeat"] },
        validators: [
          {
            kind: "allOf",
            of: [
              { kind: "computedMatches", id: "coupon", prop: "mask-size", pattern: "^52px(?: (?:100%|auto|150px))?$", message: "mask-size の行は、そのまま残しましょう（幅が変わっても合うように、枚数はブラウザーに決めてもらいます）" },
              { kind: "computedMatches", id: "coupon", prop: "mask-repeat", pattern: "^round\\b", message: "端の穴がまだ欠けています（mask-repeat: round を足します）" },
            ],
          },
        ],
        hints: ["枚数がちょうど収まるように、型紙の幅を少し変えてくれる値があります", "mask-repeat: round;"],
        solution: COUPON_CSS(`${BOTTOM_NOTCH}  mask-size: 52px 100%;\n  mask-repeat: round;\n`),
      },
    },
  ],
};
