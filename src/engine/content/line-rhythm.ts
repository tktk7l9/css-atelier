import type { Track } from "./types.js";

const PREVIEW_HTML =
  '<article class="post"><p data-id="small" class="preview">駅前の古い喫茶店が、来月から夜も開くことになりました。看板のプリンはそのままに、夜だけの軽い食事が加わります。店主によると、仕事帰りにひとりで寄れる場所にしたいとのことです。</p></article>' +
  '<article class="post large"><p data-id="large" class="preview">川沿いの桜並木で、枯れた木の植え替えが始まりました。若い木が育つまでの 10 年を、町の人が当番で見守ります。最初の当番は、近くの小学校の 4 年生です。</p></article>';

const PREVIEW_CSS = (height: string): string =>
  `body {\n  display: grid;\n  grid-template-columns: 1fr 1fr;\n  gap: 16px;\n  align-items: start;\n}\n.post {\n  line-height: 1.7;\n  background: #eef1f8;\n}\n.large {\n  font-size: 20px;\n}\n/* 3 行分だけ見せたい */\n.preview {\n  margin: 0;\n  max-height: ${height};\n  overflow: hidden;\n}\n`;

const MEMO_HTML =
  '<p data-id="memo" class="memo">牛乳とパンを買う。クリーニングを受け取る。帰りに郵便局で切手を買う。</p>' +
  '<p data-id="big" class="memo big">土曜は 10 時に駅で集合。雨なら来週に変更。</p>';

const MEMO_CSS = (size: string): string =>
  `body {\n  display: grid;\n  grid-template-columns: 1fr 1fr;\n  gap: 16px;\n  align-items: start;\n}\n.memo {\n  margin: 0;\n  line-height: 2;\n  /* 下の端だけに 1px の線がある模様を、縦にくり返す */\n  background-image: linear-gradient(transparent calc(100% - 1px), #8fa6de 0);\n  background-size: 100% ${size};\n}\n.big {\n  font-size: 22px;\n}\n`;

const COLUMNS_HTML =
  '<div data-id="cols" class="cols"><section><h3 data-id="head" class="head">朝の市場</h3><p data-id="left" class="text">日の出とともに、港の市場が開きます。並ぶのは、その朝に揚がった魚だけです。</p></section>' +
  '<section><p data-id="right" class="text">売り切れれば店じまいなので、8 時を過ぎると半分の店が片付けを始めます。早起きした人だけが、いちばん良い魚を選べます。</p></section></div>';

const COLUMNS_CSS = (head: string): string =>
  `:root,\nbody {\n  line-height: 24px;\n}\n/* うすい線は、本文の行の位置 */\n.cols {\n  display: grid;\n  grid-template-columns: 1fr 1fr;\n  gap: 24px;\n  background: linear-gradient(transparent 23px, #c9d4f3 0) 0 0 / 100% 24px;\n}\n.text {\n  margin: 0;\n}\n.head {\n  margin: 0;\n  font-size: 20px;\n${head}}\n`;

export const lineRhythmTrack: Track = {
  id: "line-rhythm",
  title: "行の高さをものさしにする（lh・rlh）",
  summary: "「3 行分の高さ」「1 行ごとの罫線」「2 行分の見出し」を、px に直さずそのまま書く。文字の大きさが変わってもずれない。",
  emoji: "📓",
  lessons: [
    {
      id: "lh-preview",
      title: "ちょうど 3 行分だけ見せる: max-height: 3lh",
      explanation:
        "<p>文章の頭だけを見せたいとき、高さを <code>px</code> で決めると、文字の大きさや行の高さが違う場所で<b>行の途中</b>から切れます。</p><p><code>lh</code> は、<b>その要素の 1 行の高さ</b>を 1 とする単位です。<code>max-height: 3lh</code> なら、文字が大きいカードでも小さいカードでも、ちょうど 3 行で切れます。行数で切るだけなら <code>line-clamp</code> もありますが、<code>lh</code> は高さなので、余白や位置の計算にも使えます。</p><p>主要ブラウザすべてで使えます（Baseline: 広く利用可能。Chrome 109 / Firefox 120 / Safari 16.4 以降）。</p>",
      mdnPath: "/ja/docs/Web/CSS/Reference/Values/length",
      viz: { concept: "none" },
      challenge: {
        starterHTML: PREVIEW_HTML,
        starterCSS: PREVIEW_CSS("90px"),
        task: "どちらのカードも、文が行の途中で切れています。.preview の 1 か所を直して、文字の大きさが違う 2 枚とも、ちょうど 3 行分の高さにしよう。",
        snapshot: { props: ["max-height"] },
        validators: [
          {
            kind: "allOf",
            of: [
              { kind: "sizeApprox", id: "small", h: 81.6, tol: 0.6, message: "左のカードが、ちょうど 3 行分の高さになっていません（.preview に max-height: 3lh）" },
              { kind: "sizeApprox", id: "large", h: 102, tol: 0.6, message: "右のカードが、ちょうど 3 行分の高さになっていません（文字が大きいので、同じ px では合いません。lh はその要素の行の高さを使います）" },
            ],
          },
        ],
        hints: ["1lh は、その要素の 1 行の高さです", "max-height: 3lh;"],
        solution: PREVIEW_CSS("3lh"),
      },
    },
    {
      id: "lh-ruled-paper",
      title: "罫線を文字の行に合わせる: background-size: 100% 1lh",
      explanation:
        "<p>ノートのような罫線は、下の端に線が 1 本ある模様を、縦にくり返して作ります。くり返しの高さが行の高さと少しでも違うと、<b>下へ行くほどずれて</b>、線が文字を横切ります。</p><p><code>background-size: 100% 1lh</code> と書けば、模様の高さがいつも<b>その要素の 1 行</b>と同じになります。文字を大きくしても、<code>line-height</code> を変えても、線は行の下に付いてきます。</p><p><code>lh</code> は、文字の大きさの <code>em</code> と違い、行間まで含めた高さです。</p>",
      mdnPath: "/ja/docs/Web/CSS/Reference/Properties/background-size",
      viz: { concept: "none" },
      challenge: {
        starterHTML: MEMO_HTML,
        starterCSS: MEMO_CSS("26px"),
        task: "罫線の間隔が 26px で決め打ちなので、文字の行とずれています。文字の大きさが違う 2 つのメモの両方で、線が 1 行ごとに引かれるようにしよう。",
        snapshot: { props: ["background-size"] },
        validators: [
          {
            kind: "allOf",
            of: [
              { kind: "computedEquals", id: "memo", prop: "background-size", value: "100% 32px", message: "左のメモの線が、1 行（32px）ごとになっていません（background-size: 100% 1lh）" },
              { kind: "computedEquals", id: "big", prop: "background-size", value: "100% 44px", message: "右のメモの線が、1 行（44px）ごとになっていません（px で決めず、その要素の行の高さを表す 1lh を使います）" },
            ],
          },
        ],
        hints: ["模様の高さを、1 行の高さと同じにします", "background-size: 100% 1lh;"],
        solution: MEMO_CSS("1lh"),
      },
    },
    {
      id: "rlh-heading",
      title: "見出しのあとも行をそろえる: rlh",
      explanation:
        "<p>2 段に並べた文章では、片方に見出しが入ると、そこから先の行が<b>隣の段とずれます</b>。見出しの高さと余白の合計が、本文の行の高さで割り切れないからです。</p><p><code>rlh</code> は、<b>ページ全体（<code>:root</code>）の 1 行の高さ</b>を 1 とする単位です。文字の大きさが違う見出しの中でも、本文の行を基準に書けます。見出しの行の高さと余白を <code>rlh</code> の整数にすると、合計が必ず本文の行の倍数になり、続く文章が隣の段とそろいます。</p><p><code>lh</code> を見出しに使うと、見出し自身の行の高さになるので、ここでは合いません。主要ブラウザすべてで使えます（Baseline: 広く利用可能）。</p>",
      mdnPath: "/ja/docs/Web/CSS/Reference/Values/length",
      viz: { concept: "none" },
      challenge: {
        starterHTML: COLUMNS_HTML,
        starterCSS: COLUMNS_CSS("  line-height: 1.5;\n  margin-bottom: 8px;\n"),
        task: "左の段は、見出しのせいで本文の行がずれています。見出しの行の高さと下の余白を rlh で書いて、合わせて 2 行分にしよう。",
        snapshot: { props: ["line-height", "margin-bottom"] },
        validators: [
          { kind: "offset", a: "cols", b: "left", edgeA: "top", edgeB: "top", min: 47.5, max: 48.5, message: "左の本文が、上から 2 行分（48px）の位置から始まっていません（.head に line-height: 1rlh と margin-bottom: 1rlh）" },
        ],
        hints: ["見出しの行に 1 行分、下の余白に 1 行分を使います", "line-height: 1rlh;\nmargin-bottom: 1rlh;"],
        solution: COLUMNS_CSS("  line-height: 1rlh;\n  margin-bottom: 1rlh;\n"),
      },
    },
  ],
};
