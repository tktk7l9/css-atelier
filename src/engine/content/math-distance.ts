import type { Track } from "./types.js";

const COVERS_HTML = `<div class="row">${[1, 2, 3, 4, 5].map((n) => `<div data-id="c${n}" class="cover" style="--i: ${n}">${n}</div>`).join("")}</div>`;

const COVERS_CSS = (extra: string): string =>
  `.row {\n  display: flex;\n  gap: 12px;\n  padding: 16px;\n}\n.cover {\n  display: grid;\n  place-items: center;\n  width: 80px;\n  height: 110px;\n  border-radius: 8px;\n  font-size: 28px;\n  color: #fff;\n  background: #2f5fd0;\n${extra}}\n`;

const TURN_CSS = (value: string): string =>
  `.row {\n  display: flex;\n  justify-content: center;\n  gap: 12px;\n  padding: 16px;\n  perspective: 500px;\n}\n.cover {\n  display: grid;\n  place-items: center;\n  width: 80px;\n  height: 110px;\n  border-radius: 8px;\n  font-size: 28px;\n  color: #fff;\n  background: #2f5fd0;\n  rotate: y ${value};\n}\n`;

const ROUTE_HTML =
  '<div class="map" style="--dx: 240px; --dy: 100px"><i data-id="link" class="link"></i><i class="pin start"></i><i class="pin goal"></i></div>';

const ROUTE_CSS = (width: string): string =>
  `.map {\n  position: relative;\n  height: 180px;\n  background: #eef1f8;\n}\n.pin {\n  position: absolute;\n  left: 40px;\n  top: 40px;\n  width: 18px;\n  height: 18px;\n  translate: -50% -50%;\n  border-radius: 50%;\n  background: #18203a;\n}\n/* 右へ --dx、下へ --dy だけ離れた点 */\n.goal {\n  margin: var(--dy) 0 0 var(--dx);\n  background: #d93636;\n}\n.link {\n  position: absolute;\n  left: 40px;\n  top: 38px;\n  height: 4px;\n  background: #2f5fd0;\n  transform-origin: 0 50%;\n  rotate: atan2(var(--dy), var(--dx));\n  width: ${width};\n}\n`;

export const mathDistanceTrack: Track = {
  id: "math-distance",
  title: "離れ具合を計算する（abs()・sign()・hypot()）",
  summary: "真ん中から離れるほど薄くする、左右で向きを変える、2 つの点を線で結ぶ。距離と向きの計算を CSS だけで済ませる。",
  emoji: "📡",
  lessons: [
    {
      id: "abs-distance",
      title: "真ん中から離れるほど薄く: abs()",
      explanation:
        "<p>5 枚のうち 3 枚目を主役にして、離れるほど薄くしたいとします。番号の引き算 <code>var(--i) - 3</code> は、右側では 1・2 ですが、左側では<b>マイナス</b>になります。そのまま使うと、左側は薄くならず、右側だけが薄くなります。</p><p><code>abs()</code> は<b>符号を取って大きさだけ</b>を返します（絶対値）。<code>abs(var(--i) - 3)</code> は、左から 2・1・0・1・2 と、真ん中からの<b>距離</b>になります。JavaScript やカードごとのクラスは要りません。</p><p>Baseline 2025（2025 年 6 月から主要ブラウザの最新版で利用可: Chrome 138 / Firefox 118 / Safari 15.4 以降）。</p>",
      mdnPath: "/ja/docs/Web/CSS/Reference/Values/abs",
      viz: { concept: "none" },
      challenge: {
        starterHTML: COVERS_HTML,
        starterCSS: COVERS_CSS("  /* --i は左から 1〜5 */\n  opacity: calc(1 - (var(--i) - 3) * 0.3);\n"),
        task: "3 枚目から離れるほど薄くしたいのに、左の 2 枚が薄くなりません。引き算の結果を abs() で距離に変えて、左右とも 1 枚ごとに 0.3 ずつ薄くしよう。",
        snapshot: { props: ["opacity"] },
        validators: [
          {
            kind: "allOf",
            of: [
              { kind: "computedEquals", id: "c3", prop: "opacity", value: "1", message: "主役の 3 枚目は、薄くしないままにしましょう" },
              { kind: "computedEquals", id: "c2", prop: "opacity", value: "0.7", message: "左隣の 2 枚目が、右隣の 4 枚目と同じ 0.7 になっていません（3 からの差を abs() で囲みます）" },
              { kind: "computedEquals", id: "c1", prop: "opacity", value: "0.4", message: "左端の 1 枚目が 0.4 になっていません（3 からの差を abs() で囲みます）" },
              { kind: "computedEquals", id: "c4", prop: "opacity", value: "0.7", message: "右側の薄さが変わっています（4 枚目は 0.7、5 枚目は 0.4 のままです）" },
              { kind: "computedEquals", id: "c5", prop: "opacity", value: "0.4", message: "右側の薄さが変わっています（4 枚目は 0.7、5 枚目は 0.4 のままです）" },
            ],
          },
        ],
        hints: ["マイナスの差も、離れた数としては同じです。引き算の部分だけを囲みます", "opacity: calc(1 - abs(var(--i) - 3) * 0.3);"],
        solution: COVERS_CSS("  /* --i は左から 1〜5 */\n  opacity: calc(1 - abs(var(--i) - 3) * 0.3);\n"),
      },
    },
    {
      id: "sign-direction",
      title: "左右で向きを変える: sign()",
      explanation:
        "<p>主役の 3 枚目に向けて、左の札は右を、右の札は左を向かせます。角度はどれも同じ 45 度で、<b>向きだけ</b>が違います。</p><p><code>sign()</code> は数の符号だけを返します。プラスなら <code>1</code>、マイナスなら <code>-1</code>、ちょうど 0 なら <code>0</code> です。<code>sign(3 - var(--i))</code> に角度を掛けると、左の 2 枚は 45 度、真ん中は 0 度、右の 2 枚は -45 度になります。引き算をそのまま掛けると、離れるほど角度まで大きくなってしまいます。</p><p>Baseline 2025（2025 年 6 月から主要ブラウザの最新版で利用可: Chrome 138 / Firefox 118 / Safari 15.4 以降）。</p>",
      mdnPath: "/ja/docs/Web/CSS/Reference/Values/sign",
      viz: { concept: "none" },
      challenge: {
        starterHTML: COVERS_HTML,
        starterCSS: TURN_CSS("45deg"),
        task: "全部の札が同じ向きに 45 度まわっています。rotate の角度を sign() で計算して、左の 2 枚は 45deg、真ん中は 0deg、右の 2 枚は -45deg にしよう（--i は左から 1〜5）。",
        snapshot: { props: ["rotate"] },
        validators: [
          {
            kind: "allOf",
            of: [
              { kind: "computedEquals", id: "c3", prop: "rotate", value: "y 0deg", message: "真ん中の札が正面を向いていません（3 - var(--i) が 0 のとき、sign() は 0 です）" },
              { kind: "computedEquals", id: "c1", prop: "rotate", value: "y 45deg", message: "左の札は 45deg にしましょう（端の札も隣の札も、同じ角度です）" },
              { kind: "computedEquals", id: "c2", prop: "rotate", value: "y 45deg", message: "左の札は 45deg にしましょう（端の札も隣の札も、同じ角度です）" },
              { kind: "computedEquals", id: "c4", prop: "rotate", value: "y -45deg", message: "右の札は -45deg にしましょう（sign() は、マイナスの数に -1 を返します）" },
              { kind: "computedEquals", id: "c5", prop: "rotate", value: "y -45deg", message: "右の札は -45deg にしましょう（sign() は、マイナスの数に -1 を返します）" },
            ],
          },
        ],
        hints: ["左の札でプラスになるように引き算して、符号だけを取り出します", "rotate: y calc(sign(3 - var(--i)) * 45deg);"],
        solution: TURN_CSS("calc(sign(3 - var(--i)) * 45deg)"),
      },
    },
    {
      id: "hypot-link",
      title: "2 つの点を線で結ぶ: hypot() と atan2()",
      explanation:
        "<p>2 つの点のあいだに斜めの線を引くには、<b>角度と長さ</b>が要ります。角度は、縦と横の差から <code>atan2(縦, 横)</code> で出ます。ここでは、もう書いてあります。</p><p>長さは、縦と横を足した数ではありません。直角三角形の斜めの辺なので、<code>hypot(横, 縦)</code> を使います。<b>それぞれを 2 乗して足し、平方根を取る</b>計算（三平方の定理）を、長さの単位のまま済ませてくれます。点の位置が変わっても、2 つの変数を書き換えるだけで線が付いてきます。</p><p>主要ブラウザすべてで使えます（Baseline: 広く利用可能。Chrome 120 / Firefox 118 / Safari 15.4 以降）。</p>",
      mdnPath: "/ja/docs/Web/CSS/Reference/Values/hypot",
      viz: { concept: "none" },
      challenge: {
        starterHTML: ROUTE_HTML,
        starterCSS: ROUTE_CSS("calc(var(--dx) + var(--dy))"),
        task: "黒い点から赤い点へ引いた線が、長すぎて突き抜けています。横の差 --dx と縦の差 --dy から、ちょうど届く長さを計算しよう。",
        snapshot: { props: ["width"] },
        validators: [
          { kind: "computedEquals", id: "link", prop: "width", value: "260px", message: "線の長さが、2 つの点の距離（260px）になっていません（width: hypot(var(--dx), var(--dy))）" },
        ],
        hints: ["足し算ではなく、直角三角形の斜めの辺の長さを求めます", "width: hypot(var(--dx), var(--dy));"],
        solution: ROUTE_CSS("hypot(var(--dx), var(--dy))"),
      },
    },
  ],
};
