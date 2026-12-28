import type { Track } from "./types.js";

const BARS_HTML =
  '<div class="chart">' +
  '<p class="label">村 100 人</p><i data-id="b1" class="bar" style="--n: 100"></i>' +
  '<p class="label">町 10,000 人</p><i data-id="b2" class="bar" style="--n: 10000"></i>' +
  '<p class="label">市 1,000,000 人</p><i data-id="b3" class="bar" style="--n: 1000000"></i>' +
  "</div>";

const BARS_CSS = (width: string): string =>
  `.chart {\n  padding: 12px;\n  background: #fff;\n}\n.label {\n  margin: 8px 0 4px;\n  font-size: 14px;\n}\n.bar {\n  display: block;\n  height: 20px;\n  background: #2f5fd0;\n  width: ${width};\n}\n`;

const TAGS_HTML =
  '<p class="tags"><span data-id="t1" class="tag" style="--n: 1">刺しゅう</span> ' +
  '<span data-id="t2" class="tag" style="--n: 8">登山</span> ' +
  '<span data-id="t3" class="tag" style="--n: 64">料理</span></p>';

const TAGS_CSS = (size: string): string =>
  `.tags {\n  margin: 0;\n  padding: 12px;\n  background: #fff;\n  line-height: 1.6;\n}\n/* --n は、そのタグが付いた記事の数 */\n.tag {\n  margin-inline-end: 12px;\n  color: #2f5fd0;\n  font-size: ${size};\n}\n`;

const HISTORY_HTML = `<ol class="history">${["さっき見た本", "昨日見た本", "おととい見た本", "3 日前に見た本", "4 日前に見た本", "5 日前に見た本"]
  .map((t, i) => `<li class="item"><i data-id="h${i}" class="mark" style="--days: ${i}"></i>${t}</li>`)
  .join("")}</ol>`;

const HISTORY_CSS = (opacity: string): string =>
  `.history {\n  margin: 0;\n  padding: 0;\n  list-style: none;\n  background: #fff;\n}\n.item {\n  display: flex;\n  align-items: center;\n  gap: 12px;\n  padding: 6px 12px;\n}\n/* --days は、何日前に見たか */\n.mark {\n  width: 60px;\n  height: 20px;\n  border-radius: 4px;\n  background: #2f5fd0;\n  opacity: ${opacity};\n}\n`;

export const logScaleTrack: Track = {
  id: "log-scale",
  title: "桁の違う数を見せる（log()・exp()）",
  summary: "100 人と 100 万人を同じグラフに並べる、人気のタグを大きくしすぎない、古い印ほどゆっくり薄くする。大きさの開きを、関数 1 つでならす。",
  emoji: "🪵",
  lessons: [
    {
      id: "log-bars",
      title: "100 と 100 万を並べる: log()",
      explanation:
        "<p>人口 100 人の村と 100 万人の市を、人数に比例した棒で並べると、村の棒は市の 1 万分の 1 になり、<b>見えなくなります</b>。</p><p><code>log(数, 10)</code> は「10 を何回かけるとその数になるか」を返します。100 は <code>2</code>、1 万は <code>4</code>、100 万は <code>6</code> です。これに一定の長さを掛けると、<b>10 倍になるごとに同じ長さだけ</b>伸びる棒になります（対数目盛り）。</p><p>棒の長さが 3 倍でも、人数は 1 万倍です。読む人が見誤らないように、数字も必ず添えます。</p><p>主要ブラウザすべてで使えます（Baseline: 広く利用可能。Chrome 120 / Firefox 118 / Safari 15.4 以降）。</p>",
      mdnPath: "/ja/docs/Web/CSS/Reference/Values/log",
      viz: { concept: "none" },
      challenge: {
        starterHTML: BARS_HTML,
        starterCSS: BARS_CSS("calc(var(--n) / 1000000 * 300px)"),
        task: "村と町の棒が見えません。--n（人数）を log() に入れて、10 倍ごとに 50px 伸びる棒にしよう。村は 100px、町は 200px、市は 300px になれば成功です。",
        snapshot: { props: [] },
        validators: [
          {
            kind: "allOf",
            of: [
              { kind: "sizeApprox", id: "b3", w: 300, message: "市（100 万人）の棒は 300px にしましょう（log(var(--n), 10) は 6 なので、50px を掛けます）" },
              { kind: "sizeApprox", id: "b1", w: 100, message: "村（100 人）の棒が 100px になっていません（log(var(--n), 10) は 2 なので、50px を掛けます）" },
              { kind: "sizeApprox", id: "b2", w: 200, message: "町（1 万人）の棒が 200px になっていません（log(var(--n), 10) は 4 なので、50px を掛けます）" },
            ],
          },
        ],
        hints: ["「10 を何回かけた数か」に、1 回あたりの長さを掛けます。log() の 2 つめの値が、もとになる数です", "width: calc(log(var(--n), 10) * 50px);"],
        solution: BARS_CSS("calc(log(var(--n), 10) * 50px)"),
      },
    },
    {
      id: "log-tags",
      title: "人気のタグを大きくしすぎない: log() と文字の大きさ",
      explanation:
        "<p>記事の数でタグの文字を大きくするとき、<code>14px + 記事数 × 1px</code> では、64 本のタグが 78px になって画面を占領します。上限で切ると、今度は 64 本と 640 本の差が消えます。</p><p><code>log(数, 2)</code> は「2 倍を何回くり返したか」です。1 本なら <code>0</code>、8 本なら <code>3</code>、64 本なら <code>6</code>。これを使うと、記事が<b>2 倍になるごとに、文字が同じだけ</b>大きくなります。人が感じる差は比率に近いので、見た目にも自然です。</p><p>数が 0 のときの <code>log()</code> はマイナスの無限大になります。0 本のタグは表示しないか、<code>max(1, var(--n))</code> で守ります。</p>",
      mdnPath: "/ja/docs/Web/CSS/Reference/Values/log",
      viz: { concept: "none" },
      challenge: {
        starterHTML: TAGS_HTML,
        starterCSS: TAGS_CSS("calc(14px + var(--n) * 1px)"),
        task: "64 本の「料理」が大きすぎます。記事が 2 倍になるごとに 3px ずつ大きくなるように、log() で直そう。1 本は 14px、8 本は 23px、64 本は 32px になれば成功です。",
        snapshot: { props: ["font-size"] },
        validators: [
          {
            kind: "allOf",
            of: [
              { kind: "computedEquals", id: "t1", prop: "font-size", value: "14px", message: "1 本のタグは 14px のままにしましょう（log(1, 2) は 0 なので、14px に足しても変わりません）" },
              { kind: "computedEquals", id: "t3", prop: "font-size", value: "32px", message: "64 本のタグが 32px になっていません（log(var(--n), 2) は 6 なので、3px を掛けて 14px に足します）" },
              { kind: "computedEquals", id: "t2", prop: "font-size", value: "23px", message: "8 本のタグが 23px になっていません（log(var(--n), 2) は 3 なので、3px を掛けて 14px に足します）" },
            ],
          },
        ],
        hints: ["2 倍を何回くり返した数かを数えるので、log() の 2 つめの値は 2 です", "font-size: calc(14px + log(var(--n), 2) * 3px);"],
        solution: TAGS_CSS("calc(14px + log(var(--n), 2) * 3px)"),
      },
    },
    {
      id: "exp-fade",
      title: "古いほどゆっくり薄く: exp()",
      explanation:
        "<p>履歴の印を、古いほど薄くしたいとします。<code>1 - 日数 × 0.25</code> のような引き算では、4 日前で 0 になり、それより古い印は<b>見えなくなります</b>。</p><p><code>exp(-0.2 * 日数)</code> は、1 日ごとに<b>前の日の約 82%</b> になる計算です（<code>exp(x)</code> は、約 2.718 の x 乗）。はじめは差がはっきりつき、古くなるほど変化がゆるやかになって、0 にはなりません。温かい飲み物が冷めていくのと同じ形の曲線です。</p><p>文字まで薄くすると読めなくなるので、薄くするのは印だけにします。長い一覧では <code>max(0.1, …)</code> で下限を決めておくと、いちばん古い印も残ります。</p><p>主要ブラウザすべてで使えます（Baseline: 広く利用可能。Chrome 120 / Firefox 118 / Safari 15.4 以降）。</p>",
      mdnPath: "/ja/docs/Web/CSS/Reference/Values/exp",
      viz: { concept: "none" },
      challenge: {
        starterHTML: HISTORY_HTML,
        starterCSS: HISTORY_CSS("calc(1 - var(--days) * 0.25)"),
        task: "4 日前と 5 日前の印が消えています。印（.mark）の不透明度を exp(-0.2 * var(--days)) で計算して、古くなるほどゆっくり薄くなり、どれも見えるようにしよう。",
        snapshot: { props: ["opacity"] },
        validators: [
          {
            kind: "allOf",
            of: [
              { kind: "computedEquals", id: "h0", prop: "opacity", value: "1", message: "さっき見た本の印は、薄くしないままにしましょう（exp(0) は 1 です）" },
              { kind: "computedMatches", id: "h5", prop: "opacity", pattern: "^0\\.36", message: "5 日前の本の印の濃さが、約 0.37 になっていません（exp(-0.2 * var(--days)) で計算します。マイナスを忘れると、逆に大きくなります）" },
              { kind: "computedMatches", id: "h1", prop: "opacity", pattern: "^0\\.81", message: "昨日の本の印の濃さが、約 0.82 になっていません（exp(-0.2 * var(--days)) で計算します）" },
              { kind: "computedMatches", id: "h3", prop: "opacity", pattern: "^0\\.54", message: "3 日前の本の印の濃さが、約 0.55 になっていません（1 日ごとに同じ割合で薄くします）" },
            ],
          },
        ],
        hints: ["減っていく形にするので、かっこの中をマイナスにします", "opacity: exp(-0.2 * var(--days));"],
        solution: HISTORY_CSS("exp(-0.2 * var(--days))"),
      },
    },
  ],
};
