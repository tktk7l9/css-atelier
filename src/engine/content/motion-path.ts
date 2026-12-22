import type { ValidatorSpec } from "../validate/primitives.js";
import type { Track } from "./types.js";

// A motion path moves the box itself, so these lessons read positions. The dial
// labels are square and turned by multiples of 60 degrees, so a rotated label
// has a larger bounding box than an upright one. The moving ball is shown as
// paused frames, like the keyframes track: a snapshot reads the same positions
// on every run, and a checkbox plays the motion on a fourth ball that no check
// reads.

const PROFILE_HTML =
  '<div class="user"><div data-id="face" class="face">花</div><span data-id="badge" class="badge"></span></div>';

const PROFILE_CSS = (badge: string): string =>
  `.user {\n  position: relative;\n  width: 120px;\n  height: 120px;\n  margin: 16px;\n}\n.face {\n  display: grid;\n  place-items: center;\n  height: 100%;\n  border-radius: 50%;\n  font-size: 40px;\n  color: #fff;\n  background: #7b5cd6;\n}\n.badge {\n  position: absolute;\n  width: 24px;\n  height: 24px;\n  border: 3px solid #fff;\n  border-radius: 50%;\n  background: #2f9d5b;\n${badge}}\n`;

// The unit in the middle also keeps the dial from holding out-of-flow boxes
// only: Chrome 159 then reports their first positions as if the dial had no size.
const DIAL_HTML =
  '<div class="dial"><span class="unit">分</span>' +
  [0, 10, 20, 30, 40, 50].map((m, i) => `<span data-id="t${i}" class="tick t${i}">${m}</span>`).join("") +
  "</div>";

const DIAL_DISTANCES = ["75%", "91.67%", "8.33%", "25%", "41.67%", "58.33%"];

const DIAL_CSS = (extra: string): string =>
  `.dial {\n  display: grid;\n  place-items: center;\n  position: relative;\n  width: 200px;\n  height: 200px;\n  margin: 16px;\n  border-radius: 50%;\n  background: #eef1f8;\n}\n/* 半径 76px の円に沿って並べる（0% は右端で、時計回り） */\n.tick {\n  position: absolute;\n  width: 32px;\n  height: 32px;\n  line-height: 32px;\n  text-align: center;\n  background: #dbe4fb;\n  offset-path: circle(76px);\n${extra}}\n` +
  DIAL_DISTANCES.map((d, i) => `.t${i} {\n  offset-distance: ${d};\n}\n`).join("");

const FRAME_TIMES = ["1", "2", "3"];

const HILL_HTML =
  '<label class="toggle"><input type="checkbox"> 動きを再生</label>' +
  '<div class="frame demo"><div class="ball"></div></div>' +
  FRAME_TIMES.map((_, i) => `<div data-id="l${i + 1}" class="frame f${i + 1}"><div data-id="b${i + 1}" class="ball"></div></div>`).join("");

const HILL_CSS = (keyframes: string): string =>
  `${keyframes}.ball {\n  position: absolute;\n  width: 20px;\n  height: 20px;\n  border-radius: 50%;\n  background: #2f5fd0;\n  /* 左下から、上へふくらんで、右下へ */\n  offset-path: path("M 20 40 Q 120 -20 220 40");\n  animation: climb 4s linear infinite;\n}\n.frame {\n  position: relative;\n  width: 240px;\n  height: 50px;\n  margin-top: 4px;\n  border-radius: 8px;\n  background: #eef1f8;\n}\n` +
  "/* プレビュー用: 下の 3 つは、1 秒・2 秒・3 秒の時点で止めたコマ */\n" +
  ".f1 .ball,\n.f2 .ball,\n.f3 .ball {\n  animation-play-state: paused;\n}\n" +
  FRAME_TIMES.map((t, i) => `.f${i + 1} .ball {\n  animation-delay: -${t}s;\n}\n`).join("") +
  "/* プレビュー用: チェックを入れると、いちばん上のボールが動く */\n" +
  ".demo .ball {\n  animation-name: none;\n  background: #2f9d5b;\n}\n.toggle:has(:checked) ~ .demo .ball {\n  animation-name: climb;\n}\n";

const CLIMB = "@keyframes climb {\n  to {\n    offset-distance: 100%;\n  }\n}\n";

/** The centre of `b` sits (x, y) px from the top left of `a`, within 2px. */
const centreAt = (a: string, b: string, x: number, y: number, message: string): ValidatorSpec => ({
  kind: "allOf",
  of: [
    { kind: "offset", a, b, edgeA: "left", edgeB: "centerx", min: x - 2, max: x + 2, message },
    { kind: "offset", a, b, edgeA: "top", edgeB: "centery", min: y - 2, max: y + 2, message },
  ],
});

const upright = (id: string): ValidatorSpec => ({
  kind: "sizeApprox",
  id,
  w: 32,
  h: 32,
  tol: 1,
  message: "数字が傾いています（.tick に offset-rotate: 0deg を足すと、道の向きに合わせて回らなくなります）",
});

const BADGE_MESSAGE =
  "印の中心が、円の右下（45 度）の上にありません（.badge に offset-path: circle() と offset-distance: 12.5%）";
const FRAME_MESSAGE =
  "コマの位置が合っていません（@keyframes climb の to で、offset-distance を 100% にします）";

export const motionPathTrack: Track = {
  id: "motion-path",
  title: "道に沿って置く・動かす（offset-path）",
  summary: "offset-path で道を決め、offset-distance でその上のどこに置くかを指定する。円の縁に印を付け、offset-rotate で向きをそろえ、曲がった道の上を動かす。",
  emoji: "🚂",
  lessons: [
    {
      id: "offset-path-badge",
      title: "円の縁に置く: offset-path と offset-distance",
      explanation:
        "<p>丸いプロフィール写真の右下に「オンライン」の印を付けるとき、<code>right: 0; bottom: 0</code> だと、印は<b>四角い箱の角</b>に置かれ、円の縁から少し離れます。</p><p><code>offset-path</code> は要素を置く<b>道</b>、<code>offset-distance</code> は<b>その道のどこか</b>を決めます。<code>offset-path: circle()</code> は、位置の基準になる親（<code>position: relative</code> の箱）にちょうど収まる円の道です。円の道は<b>右端から始まって時計回り</b>なので、<code>0%</code> が右端、<code>25%</code> が真下、その間の <code>12.5%</code> が右下 45 度です。要素の<b>中心</b>が道の上に乗ります。</p><p><code>offset-path</code> 自体は主要ブラウザすべてで使えます（Baseline: 広く利用可能）。<code>circle()</code> などの図形は Chrome 116・Firefox 122・Safari 18 から使えます。</p>",
      mdnPath: "/ja/docs/Web/CSS/Reference/Properties/offset-path",
      viz: { concept: "none" },
      challenge: {
        starterHTML: PROFILE_HTML,
        starterCSS: PROFILE_CSS("  right: 0;\n  bottom: 0;\n"),
        task: "緑の印（.badge）が、円の縁から外れています。right と bottom を消して、offset-path: circle() と offset-distance で、印の中心を円の右下 45 度の縁に乗せよう。",
        snapshot: { props: [] },
        validators: [centreAt("face", "badge", 102.43, 102.43, BADGE_MESSAGE)],
        hints: [
          "一周が 100% で、右端が 0%、真下が 25% です。右下 45 度はその半分になります",
          "offset-path: circle();\noffset-distance: 12.5%;",
        ],
        solution: PROFILE_CSS("  offset-path: circle();\n  offset-distance: 12.5%;\n"),
      },
    },
    {
      id: "offset-rotate-dial",
      title: "向きをそろえる: offset-rotate",
      explanation:
        "<p>道に沿って置いた要素は、何も指定しないと<b>道の進む向きに合わせて回ります</b>（<code>offset-rotate</code> の初期値は <code>auto</code>）。車や矢印を走らせるなら便利ですが、文字盤の数字では、右端で横倒し、下で逆さまになってしまいます。</p><p><code>offset-rotate: 0deg</code> のように<b>角度だけ</b>を書くと、道の向きに関係なく、いつもその角度になります。<code>auto 90deg</code> なら、道の向きにさらに 90 度を足します。</p><p>主要ブラウザすべてで使えます（Baseline: 広く利用可能。Chrome 56・Firefox 72・Safari 16 から）。道の <code>circle()</code> は Chrome 116・Firefox 122・Safari 18 からです。</p>",
      mdnPath: "/ja/docs/Web/CSS/Reference/Properties/offset-rotate",
      viz: { concept: "none" },
      challenge: {
        starterHTML: DIAL_HTML,
        starterCSS: DIAL_CSS(""),
        task: "タイマーの文字盤の数字が、円に沿って傾いています。.tick に offset-rotate を足して、数字をすべてまっすぐに立てよう。位置は変えません。",
        snapshot: { props: ["offset-rotate"] },
        validators: [
          {
            kind: "allOf",
            of: [
              ...["t1", "t2", "t4", "t5"].map(upright),
              // Upside down or on its side is still a 32px square: read the angle as well.
              { kind: "computedMatches", id: "t0", prop: "offset-rotate", pattern: "^0(?:deg)?$", message: "数字が横倒しや逆さまになっています（offset-rotate: 0deg）" },
              { kind: "order", ids: ["t5", "t0", "t1"], axis: "x", message: "数字の並ぶ位置が変わっています（offset-path と offset-distance はそのままにします）" },
            ],
          },
        ],
        hints: ["初期値の auto は、道の向きに合わせて回す指定です。角度だけを書くと、その角度に固定されます", "offset-rotate: 0deg;"],
        solution: DIAL_CSS("  offset-rotate: 0deg;\n"),
      },
    },
    {
      id: "offset-distance-animate",
      title: "曲がった道を進ませる: path() と offset-distance",
      explanation:
        "<p><code>translate</code> のアニメーションは、2 点の間を<b>まっすぐ</b>進みます。曲がった道を進ませたいときは、<code>offset-path: path(\"…\")</code> で道を描き、<code>@keyframes</code> で <code>offset-distance</code> を <code>0%</code> から <code>100%</code> へ動かします。<code>path()</code> の中身は SVG と同じ書き方で、<code>M</code> が始点、<code>Q</code> が「制御点 終点」の曲線です。</p><p><code>offset-distance</code> の初期値は <code>0</code> なので、<code>from</code> は省けます。プレビューの下の 3 つは、4 秒の動きを 1 秒・2 秒・3 秒の時点で止めて並べたコマです。「動きを再生」にチェックを入れると、いちばん上のボールが動きます。</p><p>主要ブラウザすべてで使えます（Baseline: 広く利用可能。Chrome 64・Firefox 72・Safari 16 から）。</p>",
      mdnPath: "/ja/docs/Web/CSS/Reference/Properties/offset-distance",
      viz: { concept: "none" },
      challenge: {
        starterHTML: HILL_HTML,
        starterCSS: HILL_CSS(""),
        task: "ボールの道（offset-path）と animation: climb 4s linear infinite は書いてありますが、@keyframes climb がまだありません。ボールが道の終わりまで進む @keyframes climb を書こう。",
        snapshot: { props: [] },
        validators: [
          {
            kind: "allOf",
            of: [
              centreAt("l2", "b2", 120, 10, FRAME_MESSAGE),
              centreAt("l1", "b1", 68, 18, FRAME_MESSAGE),
              centreAt("l3", "b3", 172, 18, FRAME_MESSAGE),
            ],
          },
        ],
        hints: ["道のどこにいるかを決めているのは offset-distance です。終わりは 100% です", "@keyframes climb {\n  to {\n    offset-distance: 100%;\n  }\n}"],
        solution: HILL_CSS(CLIMB),
      },
    },
  ],
};
