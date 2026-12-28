import type { ValidatorSpec } from "../validate/primitives.js";
import type { Track } from "./types.js";

// As in keyframes.ts, a motion is judged from frames of it: the same element is shown twice,
// paused by a negative animation-delay at the start (frame 1) and in the middle (frame 2). The
// pausing rules are more specific than the learner's rule, so an `animation` shorthand there
// does not undo them. A checkbox plays the motion on a third copy, which no check reads.

const framesHtml = (cls: string, label: string): string =>
  '<label class="toggle"><input type="checkbox"> 動きを再生</label><div class="stage">' +
  `<div data-id="s1" class="cell f1"><span class="time">はじめ</span><b data-id="a" class="${cls}">${label}</b></div>` +
  `<div data-id="s2" class="cell f2"><span class="time">まんなか</span><b data-id="b" class="${cls}">${label}</b></div>` +
  `<div class="cell demo"><span class="time">再生</span><b class="${cls}">${label}</b></div></div>`;

const STAGE_CSS =
  ".stage {\n  display: flex;\n  gap: 8px;\n  margin-top: 8px;\n}\n.cell {\n  position: relative;\n  flex: 1;\n  height: 150px;\n  background: #eef1f8;\n}\n.time {\n  position: absolute;\n  left: 8px;\n  bottom: 4px;\n  font-size: 12px;\n}\n" +
  "/* プレビュー用: 左の 2 つは、同じ動きを決まった時刻で止めたコマ */\n.f1 b,\n.f2 b {\n  animation-play-state: paused;\n}\n.f1 b {\n  animation-delay: 0s;\n}\n.f2 b {\n  animation-delay: -2s;\n}\n" +
  "/* プレビュー用: チェックを入れると、右の 1 つが動く */\n.demo b {\n  animation-play-state: paused;\n}\n.toggle:has(:checked) + .stage .demo b {\n  animation-play-state: running;\n}\n";

const STICKER_CSS = (extra: string): string =>
  `.sticker {\n  position: absolute;\n  left: 20px;\n  top: 50px;\n  width: 100px;\n  padding: 12px 0;\n  text-align: center;\n  background: #ffd24a;\n  transform: rotate(-12deg);\n  animation: bob 4s ease-in-out infinite;\n${extra}}\n@keyframes bob {\n  50% {\n    transform: translateY(-20px);\n  }\n}\n${STAGE_CSS}`;

const BADGE_CSS = (rule: string): string =>
  `.badge {\n  position: absolute;\n  left: 20px;\n  top: 60px;\n  width: 80px;\n  padding: 8px 0;\n  border-radius: 20px;\n  text-align: center;\n  color: #fff;\n  background-color: #2f5fd0;\n  animation: bob 4s linear infinite;\n}\n${rule}@keyframes bob {\n  50% {\n    translate: 0 -30px;\n  }\n}\n@keyframes glow {\n  50% {\n    background-color: #d93636;\n  }\n}\n${STAGE_CSS}`;

const BALLOON_CSS = (extra: string): string =>
  `.balloon {\n  position: absolute;\n  left: 20px;\n  top: 70px;\n  width: 60px;\n  padding: 18px 0;\n  border-radius: 50%;\n  text-align: center;\n  color: #fff;\n  background: #d93636;\n  animation:\n    rise 4s linear infinite,\n    drift 4s linear infinite;\n${extra}}\n/* 上へ 40px */\n@keyframes rise {\n  50% {\n    translate: 0 -40px;\n  }\n}\n/* 右へ 30px */\n@keyframes drift {\n  50% {\n    translate: 30px 0;\n  }\n}\n${STAGE_CSS}`;

/** Element `id` sits `px` (±1) from the `edge` of its cell. */
const at = (cell: string, id: string, edge: "left" | "top", px: number): ValidatorSpec => ({
  kind: "offset",
  a: cell,
  b: id,
  edgeA: edge,
  edgeB: edge,
  min: px - 1,
  max: px + 1,
});

const TILTED = "^matrix\\(0\\.978148, -0\\.207912, 0\\.207912, 0\\.978148";

export const layeredMotionTrack: Track = {
  id: "layered-motion",
  title: "動きを重ねる（animation-composition・2 つの動き）",
  summary: "傾けたまま揺らす、浮かせながら色も変える、上と右へ同時に動かす。片方がもう片方を消してしまうときの直し方。",
  emoji: "🎈",
  lessons: [
    {
      id: "composition-add",
      title: "傾けたまま揺らす: animation-composition: add",
      explanation:
        "<p>傾けて貼った付せんを上下に揺らすと、揺れているあいだに<b>傾きがなくなります</b>。キーフレームの <code>transform</code> は、要素にもともと付いていた <code>transform: rotate(-12deg)</code> を<b>置き換える</b>からです。</p><p><code>animation-composition: add</code> は、置き換えるのをやめて、もとの値の<b>後ろに足します</b>。<code>rotate(-12deg)</code> のあとに <code>translateY(-20px)</code> が続くので、傾いたまま動きます。キーフレームの側に傾きを書き写さなくてよいので、角度の違う付せんにも同じ動きを使い回せます。</p><p>主要ブラウザすべてで使えます（Baseline: 広く利用可能。Chrome 112 / Firefox 115 / Safari 16 以降）。</p>",
      mdnPath: "/ja/docs/Web/CSS/Reference/Properties/animation-composition",
      viz: { concept: "none" },
      challenge: {
        starterHTML: framesHtml("sticker", "メモ"),
        starterCSS: STICKER_CSS(""),
        task: "まんなかのコマで、付せんの傾きがなくなっています。.sticker に animation-composition: add を書いて、傾いたまま揺れるようにしよう。",
        snapshot: { props: ["transform", "animation-composition"] },
        validators: [
          {
            kind: "allOf",
            of: [
              { kind: "computedMatches", id: "a", prop: "transform", pattern: TILTED, message: "はじめのコマの傾き（-12deg）が変わっています（transform: rotate(-12deg) は、そのまま残します）" },
              { kind: "computedMatches", id: "b", prop: "transform", pattern: TILTED, message: "まんなかのコマで傾きがなくなっています（.sticker に animation-composition: add を書くと、もとの transform に足されます）" },
              { kind: "computedEquals", id: "b", prop: "animation-composition", value: "add", message: "傾きは残せました。ここでは、キーフレームを書き換えずに済む animation-composition: add で足しましょう" },
              { kind: "computedMatches", id: "b", prop: "transform", pattern: `${TILTED}, -4\\.158\\d*, -19\\.563`, message: "まんなかのコマが、傾いたまま 20px 動いた形になっていません（@keyframes bob の動きは、そのまま使います）" },
            ],
          },
        ],
        hints: ["置き換える（replace）のではなく、足します", ".sticker { animation-composition: add; }"],
        solution: STICKER_CSS("  animation-composition: add;\n"),
      },
    },
    {
      id: "two-animations",
      title: "動きを 2 つ付ける: animation をカンマで並べる",
      explanation:
        "<p>浮かぶ動きが付いた印に、新着だけ色の変わる動きを足したくて、<code>.new { animation: glow … }</code> と書きました。すると、<b>浮かぶ動きが止まります</b>。<code>animation</code> は 1 つのプロパティなので、あとの指定が前の指定をまるごと上書きするからです。</p><p>2 つとも動かすには、1 つの <code>animation</code> の中に<b>カンマで並べます</b>。<code>animation: bob 4s linear infinite, glow 4s linear infinite;</code> のように、それぞれに時間とくり返しを書きます。<code>transition</code> や <code>background</code> の重ねがけと同じ考え方です。</p><p>主要ブラウザすべてで使えます（Baseline: 広く利用可能）。</p>",
      mdnPath: "/ja/docs/Web/CSS/Reference/Properties/animation",
      viz: { concept: "none" },
      challenge: {
        starterHTML: framesHtml("badge new", "新着"),
        starterCSS: BADGE_CSS(".new {\n  animation: glow 4s linear infinite;\n}\n"),
        task: ".new を付けたら、上下の動きが消えました。.new の animation に bob と glow をカンマで並べて、30px 浮かびながら色も変わるようにしよう。",
        snapshot: { props: ["background-color", "translate", "animation-name"] },
        validators: [
          {
            kind: "allOf",
            of: [
              { kind: "computedEquals", id: "b", prop: "background-color", value: "rgb(217, 54, 54)", message: "まんなかのコマで、色が赤になっていません（glow 4s linear infinite は残したまま、bob を足します）" },
              { ...at("s2", "b", "top", 30), message: "まんなかのコマで、印が 30px 浮かんでいません（.new の animation に、bob 4s linear infinite もカンマで並べます）" },
              { ...at("s1", "a", "top", 60), message: "はじめのコマの位置が変わっています（位置そのものは動かさず、animation に bob を足しましょう）" },
            ],
          },
        ],
        hints: ["あとから書いた animation は、前の animation をまるごと上書きします。1 つの指定に 2 つ書きます", ".new { animation: bob 4s linear infinite, glow 4s linear infinite; }"],
        solution: BADGE_CSS(".new {\n  animation:\n    bob 4s linear infinite,\n    glow 4s linear infinite;\n}\n"),
      },
    },
    {
      id: "composition-two",
      title: "上と右へ同時に: 同じプロパティを動かす 2 つの動き",
      explanation:
        "<p>風船に「上へ」と「右へ」の 2 つの動きを並べました。ところが、右にしか動きません。どちらも <code>translate</code> を動かしていて、同じプロパティでは<b>最後に書いた動き</b>が前の動きを置き換えるためです。</p><p>ここでも <code>animation-composition: add</code> が使えます。先に書いた動きの値に、あとの動きの値を<b>足し合わせる</b>ので、<code>0 -40px</code> と <code>30px 0</code> が合わさって、右上へ動きます。動きごとに変えたいときは <code>replace, add</code> のように、<code>animation</code> と同じ順番で並べます。</p><p>動きを分けておくと、上がる速さと横に揺れる速さを別々に決められます。</p>",
      mdnPath: "/ja/docs/Web/CSS/Reference/Properties/animation-composition",
      viz: { concept: "none" },
      challenge: {
        starterHTML: framesHtml("balloon", "風船"),
        starterCSS: BALLOON_CSS(""),
        task: "rise（上へ 40px）と drift（右へ 30px）を並べたのに、右にしか動きません。animation-composition で足し合わせて、まんなかのコマで右上に来るようにしよう。",
        snapshot: { props: ["translate", "animation-composition"] },
        validators: [
          {
            kind: "allOf",
            of: [
              { ...at("s2", "b", "left", 50), message: "まんなかのコマで、風船が右へ 30px 動いていません（drift は、そのまま残します）" },
              { ...at("s2", "b", "top", 30), message: "まんなかのコマで、風船が上へ 40px 動いていません（animation-composition: add で、2 つの translate を足し合わせます）" },
              { kind: "computedMatches", id: "b", prop: "animation-composition", pattern: "add|accumulate", message: "動きを 1 つにまとめても作れますが、ここでは 2 つに分けたまま、animation-composition: add で足し合わせましょう" },
            ],
          },
        ],
        hints: ["あとの動きが前の動きを置き換えないようにします", ".balloon { animation-composition: add; }"],
        solution: BALLOON_CSS("  animation-composition: add;\n"),
      },
    },
  ],
};
