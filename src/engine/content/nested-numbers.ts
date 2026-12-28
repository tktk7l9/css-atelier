import type { ValidatorSpec } from "../validate/primitives.js";
import type { Track } from "./types.js";

// ::before has no data-id, so a number is judged by how far it pushes the text
// beside it. The numbers are set in a monospace font, so "2-1" is three
// characters (about 29px) wide whatever the digits are.

const item = (id: string, text: string, nested = ""): string => `<li data-id="${id}"><span data-id="${id}-text">${text}</span>${nested}</li>`;

const STEPS_HTML = `<ol class="steps">${item("s1", "材料を切る")}${item("s2", "ソースを作る", `<ol class="steps">${item("s2a", "玉ねぎを炒める")}${item("s2b", "トマトを加える")}</ol>`)}${item("s3", "麺をゆでる")}</ol>`;

const STEPS_CSS = (content: string): string =>
  `.steps {\n  margin: 0;\n  padding: 0;\n  list-style: none;\n  counter-reset: step;\n}\n.steps .steps {\n  padding-inline-start: 24px;\n}\n.steps li {\n  counter-increment: step;\n  line-height: 2;\n}\n.steps li::before {\n  color: #2f5fd0;\n  font-family: monospace;\n  font-size: 16px;\n  content: ${content};\n}\n`;

const SHELF_HTML = `<ol class="shelf">${item("v1", "旅立ちの朝")}${item("v2", "川をわたる")}<li data-id="v10" class="jump"><span data-id="v10-text">城の地下</span></li>${item("v11", "最後の手紙")}</ol>`;

const SHELF_CSS = (extra: string): string =>
  `.shelf {\n  margin: 0;\n  padding: 0;\n  list-style: none;\n  counter-reset: vol;\n}\n.shelf li {\n  counter-increment: vol;\n  line-height: 2;\n}\n.shelf li::before {\n  color: #2f5fd0;\n  font-family: monospace;\n  font-size: 16px;\n  content: counter(vol) " 巻 ";\n}\n${extra}`;

const RANKING_HTML = `<ol data-id="ranking" class="ranking">${item("r3", "いちごのタルト")}${item("r2", "レモンのケーキ")}${item("r1", "焼きプリン")}</ol>`;

const RANKING_CSS = (reset: string, increment: string): string =>
  `.ranking {\n  margin: 0;\n  padding: 0;\n  list-style: none;\n  counter-reset: ${reset};\n}\n.ranking li {\n  counter-increment: ${increment};\n  line-height: 2;\n}\n.ranking li::before {\n  color: #2f5fd0;\n  font-family: monospace;\n  font-size: 16px;\n  content: "第 " counter(rank) " 位 ";\n}\n`;

/** The text of `id` starts at least `min` px after the left edge of its item. */
const textAfter = (id: string, min: number): ValidatorSpec => ({
  kind: "offset",
  a: id,
  b: `${id}-text`,
  edgeA: "left",
  edgeB: "left",
  min,
});

export const nestedNumbersTrack: Track = {
  id: "nested-numbers",
  title: "番号の振り方をもっと（counters()・counter-set）",
  summary: "手順の中の手順に「2-1」と番号を振る、途中の巻を飛ばして 10 から続ける、3 位から 1 位へ数え下ろす。どれも HTML に数字を書かずにできる。",
  emoji: "🪹",
  lessons: [
    {
      id: "counters-nested",
      title: "2-1、2-2 と入れ子に振る: counters()",
      explanation:
        "<p>リストの中にリストがあるとき、どちらの <code>ol</code> にも <code>counter-reset</code> が効くので、同じ名前のカウンターが<b>入れ子に 2 つ</b>できます。<code>counter(step)</code> が表示するのは、そのうち<b>いちばん内側</b>の 1 つだけです。中の手順が 1・2 に戻って見えるのは、このためです。</p><p><code>counters(step, \"-\")</code> は、外側から内側まで<b>すべての数</b>を、2 つめに書いた文字でつないで表示します。1 段めは <code>1</code>、2 段めは <code>2-1</code>、3 段めがあれば <code>2-1-1</code> です。段が増えても、CSS を書き足す必要はありません。</p><p>よく似た名前ですが、最後の <code>s</code> と、つなぐ文字があるかどうかが違います。</p><p>主要ブラウザすべてで使えます（Baseline: 広く利用可能）。</p>",
      mdnPath: "/ja/docs/Web/CSS/Reference/Values/counters",
      viz: { concept: "none" },
      challenge: {
        starterHTML: STEPS_HTML,
        starterCSS: STEPS_CSS('counter(step) ". "'),
        task: "「ソースを作る」の中の手順が、また 1 から始まっています。中の手順が 2-1、2-2 になるように、counters() で外側の番号とハイフンでつなごう。",
        snapshot: { props: [] },
        validators: [
          {
            kind: "allOf",
            of: [
              {
                kind: "sourceMatches",
                pattern: "counters\\(\\s*step\\b",
                message: "中の手順に、外側の番号が付いていません（counter() ではなく、s の付いた counters(step, \"-\") を使います）",
              },
              {
                kind: "sourceMatches",
                pattern: "counters\\(\\s*step\\s*,\\s*([\"'])-\\1",
                message: "番号のあいだをハイフンでつなぎましょう（counters() の 2 つめに \"-\" と書きます）",
              },
              {
                kind: "allOf",
                of: [textAfter("s2a", 28), textAfter("s2b", 28)],
                message: "中の手順の前に 2-1、2-2 が出ていません（content の行の書き方を確かめましょう。かっこや引用符が閉じていないと、その行は無視されます）",
              },
            ],
          },
        ],
        hints: ["counter() は内側の 1 つだけ、counters() は外側から全部を表示します", ".steps li::before { content: counters(step, \"-\") \". \"; }"],
        solution: STEPS_CSS('counters(step, "-") ". "'),
      },
    },
    {
      id: "counter-set-jump",
      title: "途中から 10 に飛ばす: counter-set",
      explanation:
        "<p>図書館の棚に、1 巻、2 巻、10 巻、11 巻だけが残っています。並んだ順に数えると、10 巻が 3 巻になってしまいます。</p><p><code>counter-set: vol 10</code> は、いまあるカウンターの値を<b>その場で 10 に書き換え</b>ます。次の項目は、そこから 11、12 と続きます。同じ要素に <code>counter-increment</code> もあるときは、<b>増やしたあと</b>で書き換えるので、ちょうど 10 になります。</p><p>名前の似た <code>counter-reset: vol 10</code> は、<b>新しいカウンターを内側に作る</b>書き方です。作ったあとで 1 増えるので、表示は 11 になります。しかも、<code>counters()</code> で見ると「2-11」のような入れ子になります。</p><p>主要ブラウザすべてで使えます（Baseline: 広く利用可能。Chrome 85 / Firefox 68 / Safari 17.2 以降）。</p>",
      mdnPath: "/ja/docs/Web/CSS/Reference/Properties/counter-set",
      viz: { concept: "none" },
      challenge: {
        starterHTML: SHELF_HTML,
        starterCSS: SHELF_CSS(""),
        task: "3 つめの本（.jump）は 10 巻です。counter-set で番号を 10 に飛ばして、その次が 11 巻になるようにしよう。",
        snapshot: { props: ["counter-set", "counter-increment", "counter-reset"] },
        validators: [
          {
            kind: "allOf",
            of: [
              {
                kind: "computedEquals",
                id: "v10",
                prop: "counter-reset",
                value: "none",
                message: "counter-reset は、いまの番号を書き換えずに、内側へ新しいカウンターを作ります（counter-set に替えましょう）",
              },
              {
                kind: "anyOf",
                of: [
                  { kind: "computedEquals", id: "v10", prop: "counter-set", value: "vol 10" },
                  { kind: "computedEquals", id: "v10", prop: "counter-increment", value: "vol 8" },
                ],
                message: "3 つめの本（.jump）が 10 巻になっていません（.jump に counter-set: vol 10 を書きます）",
              },
              {
                kind: "allOf",
                of: [
                  { kind: "computedEquals", id: "v11", prop: "counter-set", value: "none" },
                  { kind: "computedEquals", id: "v11", prop: "counter-increment", value: "vol 1" },
                  { kind: "computedEquals", id: "v2", prop: "counter-set", value: "none" },
                  { kind: "computedEquals", id: "v2", prop: "counter-increment", value: "vol 1" },
                ],
                message: "書き換えるのは .jump だけにしましょう（ほかの本は、前の番号から自動で続きます）",
              },
            ],
          },
        ],
        hints: ["書き換えたいのは 3 つめだけなので、.jump に書きます。名前は .shelf で作った vol です", ".jump { counter-set: vol 10; }"],
        solution: SHELF_CSS(".jump {\n  counter-set: vol 10;\n}\n"),
      },
    },
    {
      id: "counter-countdown",
      title: "3 位から数え下ろす: 負の counter-increment",
      explanation:
        "<p>ランキングを 3 位、2 位、1 位の順に見せたいとき、カウンターは<b>減らす</b>こともできます。<code>counter-increment: rank -1</code> と、名前のあとに増やす量を書きます。書かなければ <code>1</code> です。</p><p>はじまりの値は <code>counter-reset: rank 4</code> で決めます。<code>counter-increment</code> は<b>表示する前に</b>効くので、最初の項目を 3 にするには、1 つ手前の 4 から始めます。3 から始めると、2 位、1 位、0 位になります。</p><p>増やす量は自由です。<code>counter-increment: minute 5</code> なら、5 分、10 分、15 分と振れます。</p><p>数字の並びは読み上げの順番を変えません。3 位から順に読まれるので、見出しに「3 位から発表」のように書いておくと親切です。</p>",
      mdnPath: "/ja/docs/Web/CSS/Reference/Properties/counter-increment",
      viz: { concept: "none" },
      challenge: {
        starterHTML: RANKING_HTML,
        starterCSS: RANKING_CSS("rank", "rank"),
        task: "1 位から順に番号が付いています。上から 3 位、2 位、1 位になるように、カウンターのはじまりと増やす量を変えよう。",
        snapshot: { props: ["counter-reset", "counter-increment"] },
        validators: [
          {
            kind: "allOf",
            of: [
              {
                kind: "allOf",
                of: [
                  { kind: "computedEquals", id: "r3", prop: "counter-increment", value: "rank -1" },
                  { kind: "computedEquals", id: "r1", prop: "counter-increment", value: "rank -1" },
                ],
                message: "1 つ進むごとに 1 減るようにしましょう（.ranking li に counter-increment: rank -1）",
              },
              {
                kind: "computedEquals",
                id: "ranking",
                prop: "counter-reset",
                value: "rank 4",
                message: "最初の項目が 3 位になっていません（表示する前に 1 減るので、.ranking の counter-reset は rank 4 から始めます）",
              },
            ],
          },
        ],
        hints: ["増やす量にはマイナスも書けます。表示の前に減ることを忘れずに、はじまりの値を決めます", "counter-reset: rank 4; と counter-increment: rank -1; の組み合わせです"],
        solution: RANKING_CSS("rank 4", "rank -1"),
      },
    },
  ],
};
