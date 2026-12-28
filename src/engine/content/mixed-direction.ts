import type { ValidatorSpec } from "../validate/primitives.js";
import type { Track } from "./types.js";

// Right-to-left text is judged by where the boxes land: the number after a name, the start of
// each line, and the flip of an icon that sits in a paragraph whose direction came from dir="auto".

const COMMENTS_HTML =
  '<p class="comment" dir="auto"><span>写真がきれいですね</span> <i data-id="ja" class="next"></i></p>' +
  '<p class="comment" dir="auto"><span lang="ar">صورة جميلة جدا</span> <i data-id="ar" class="next"></i></p>';

const COMMENTS_CSS = (extra: string): string =>
  `.comment {\n  margin: 0 0 8px;\n  padding: 12px;\n  border-radius: 8px;\n  background: #eef1f8;\n}\n/* 「続きを読む」の三角 */\n.next {\n  display: inline-block;\n  width: 14px;\n  height: 14px;\n  background: #2f5fd0;\n  clip-path: polygon(0 0, 100% 50%, 0 100%);\n}\n${extra}`;

const NAMES_HTML =
  '<ul class="members">' +
  '<li><span data-id="ja" class="name">佐藤</span> <span data-id="ja-count">24</span> 件の投稿</li>' +
  '<li><span data-id="ar" class="name" lang="ar">أحمد</span> <span data-id="ar-count">31</span> 件の投稿</li>' +
  "</ul>";

const NAMES_CSS = (extra: string): string =>
  `.members {\n  margin: 0;\n  padding: 12px;\n  list-style: none;\n  background: #fff;\n  line-height: 2;\n}\n.name {\n  font-weight: 700;\n${extra}}\n`;

const MEMO_HTML =
  '<div data-id="memo" class="memo"><span data-id="l1">明日の集合は 9 時です</span>\n<span data-id="l2" lang="ar">نلتقي غدا في التاسعة</span>\n<span data-id="l3" lang="en">See you at nine</span></div>';

const MEMO_CSS = (extra: string): string =>
  `.memo {\n  padding: 12px 16px;\n  background: #fff3c4;\n  line-height: 1.8;\n  /* 入力された改行を、そのまま見せる */\n  white-space: pre-line;\n${extra}}\n`;

const startsAt = (id: string, edge: "left" | "right"): ValidatorSpec =>
  edge === "left"
    ? { kind: "offset", a: "memo", b: id, edgeA: "left", edgeB: "left", min: 14, max: 18 }
    : { kind: "offset", a: id, b: "memo", edgeA: "right", edgeB: "right", min: 14, max: 18 };

export const mixedDirectionTrack: Track = {
  id: "mixed-direction",
  title: "右から左の言葉が混ざるとき（:dir()・unicode-bidi）",
  summary: "アラビア語のように右から左へ書く言葉が、日本語の画面に入ってきたとき。矢印の向き、名前の後ろの数字、行ごとの始まりを直す。",
  emoji: "🔀",
  lessons: [
    {
      id: "dir-arrow",
      title: "文字の向きで矢印を返す: :dir()",
      explanation:
        "<p>利用者が書いたコメントは、何語で来るか分かりません。HTML に <code>dir=\"auto\"</code> と書いておくと、ブラウザが<b>最初の文字</b>を見て、左から右か、右から左かを決めます。</p><p>右から左の文では「続き」は左にあるので、右向きの三角は逆を指してしまいます。<code>[dir=\"rtl\"]</code> では選べません。属性の値は <code>auto</code> のままだからです。<code>:dir(rtl)</code> は、属性の文字ではなく<b>実際に決まった向き</b>を見ます。親から受け継いだ向きも分かるので、三角そのものに付けられます。</p><p>主要ブラウザすべてで使えます（Baseline: 広く利用可能。Chrome 120 / Firefox 49 / Safari 16.4 以降）。</p>",
      mdnPath: "/ja/docs/Web/CSS/Reference/Selectors/:dir",
      viz: { concept: "none" },
      challenge: {
        starterHTML: COMMENTS_HTML,
        starterCSS: COMMENTS_CSS(""),
        task: "アラビア語のコメントでも、三角が右を向いています。:dir(rtl) を使って、右から左の文の中の .next だけを scale: -1 1 で左右に返そう。",
        snapshot: { props: ["scale", "transform", "rotate"] },
        validators: [
          {
            kind: "allOf",
            of: [
              {
                kind: "allOf",
                of: [
                  { kind: "computedEquals", id: "ja", prop: "scale", value: "none" },
                  { kind: "computedEquals", id: "ja", prop: "transform", value: "none" },
                  { kind: "computedEquals", id: "ja", prop: "rotate", value: "none" },
                ],
                message: "日本語のコメントの三角まで返っています（.next ではなく .next:dir(rtl) に書きます）",
              },
              {
                kind: "anyOf",
                of: [
                  { kind: "computedEquals", id: "ar", prop: "scale", value: "-1 1" },
                  { kind: "computedEquals", id: "ar", prop: "transform", value: "matrix(-1, 0, 0, 1, 0, 0)" },
                  { kind: "computedEquals", id: "ar", prop: "rotate", value: "180deg" },
                ],
                message: "アラビア語のコメントの三角が、左を向いていません（dir 属性の値は auto のままなので、[dir=\"rtl\"] では選べません。.next:dir(rtl) に scale: -1 1 を書きます）",
              },
            ],
          },
        ],
        hints: ["属性の値ではなく、決まった向きで選びます。かっこの中は rtl（right to left）です", ".next:dir(rtl) { scale: -1 1; }"],
        solution: COMMENTS_CSS(".next:dir(rtl) {\n  scale: -1 1;\n}\n"),
      },
    },
    {
      id: "bidi-isolate",
      title: "名前と数字の順番を守る: unicode-bidi: isolate",
      explanation:
        "<p>「名前 31 件の投稿」と並べたつもりが、名前がアラビア語だと<b>数字が名前の左</b>に移ります。数字には自分の向きがないので、すぐ前の右から左の文字に引きずられて、同じかたまりとして並べられるからです。</p><p><code>unicode-bidi: isolate</code> は、その要素を<b>外と切り離された 1 つのかたまり</b>にします。中は右から左、外は左から右のまま、互いの順番に影響しません。HTML を直せるなら、同じ働きをする <code>&lt;bdi&gt;</code> で名前を囲むのが、いちばん確実です。</p><p>主要ブラウザすべてで使えます（Baseline: 広く利用可能）。</p>",
      mdnPath: "/ja/docs/Web/CSS/Reference/Properties/unicode-bidi",
      viz: { concept: "none" },
      challenge: {
        starterHTML: NAMES_HTML,
        starterCSS: NAMES_CSS(""),
        task: "2 人目の投稿数 31 が、名前の左に出ています。名前（.name）を unicode-bidi: isolate で切り離して、どちらの行も「名前、数字」の順に並べよう。",
        snapshot: { props: ["unicode-bidi"] },
        validators: [
          {
            kind: "allOf",
            of: [
              { kind: "order", ids: ["ja", "ja-count"], axis: "x", message: "1 人目の行の順番が変わっています（名前、数字の順のままにしましょう）" },
              { kind: "order", ids: ["ar", "ar-count"], axis: "x", message: "2 人目の数字が、まだ名前の左にあります（.name に unicode-bidi: isolate を書きます）" },
              {
                kind: "computedMatches",
                id: "ar",
                prop: "unicode-bidi",
                pattern: "^(isolate|plaintext)$",
                message: "順番はそろいました。ここでは、中と外を互いに影響させない unicode-bidi: isolate で切り離しましょう（embed は外の並びに影響し、inline-block は長い名前の折り返し方を変えます）",
              },
            ],
          },
        ],
        hints: ["数字ではなく、名前のほうを周りから切り離します", ".name { unicode-bidi: isolate; }"],
        solution: NAMES_CSS("  unicode-bidi: isolate;\n"),
      },
    },
    {
      id: "bidi-plaintext",
      title: "行ごとに向きを決める: unicode-bidi: plaintext",
      explanation:
        "<p>1 つのメモに、日本語、アラビア語、英語の行が混ざっています。<code>dir=\"auto\"</code> は最初の行だけを見て<b>全体の向き</b>を決めるので、2 行目のアラビア語も左から始まってしまいます。</p><p><code>unicode-bidi: plaintext</code> を箱に書くと、<b>改行で区切られた段落ごと</b>に、最初の文字から向きを決め直します。<code>text-align</code> の初期値 <code>start</code> は「行の始まり側」なので、右から左の行だけが右端から始まります。チャットの入力欄や、書かれたとおりに見せるメモに向いています。</p><p>主要ブラウザすべてで使えます（Baseline: 広く利用可能）。</p>",
      mdnPath: "/ja/docs/Web/CSS/Reference/Properties/unicode-bidi",
      viz: { concept: "none" },
      challenge: {
        starterHTML: MEMO_HTML,
        starterCSS: MEMO_CSS(""),
        task: "アラビア語の 2 行目も、左端から始まっています。.memo に unicode-bidi: plaintext を書いて、2 行目だけが右端から始まるようにしよう。",
        snapshot: { props: ["unicode-bidi", "direction"] },
        validators: [
          {
            kind: "allOf",
            of: [
              { ...startsAt("l2", "right"), message: "アラビア語の行が、右端から始まっていません（.memo に unicode-bidi: plaintext を書きます。text-align は指定しません）" },
              {
                kind: "allOf",
                of: [startsAt("l1", "left"), startsAt("l3", "left")],
                message: "日本語と英語の行まで右に寄っています（全体の向きを変える direction や text-align ではなく、行ごとに決める unicode-bidi: plaintext を使います）",
              },
            ],
          },
        ],
        hints: ["全体の向きを 1 つに決めず、段落ごとに決め直してもらいます", ".memo { unicode-bidi: plaintext; }"],
        solution: MEMO_CSS("  unicode-bidi: plaintext;\n"),
      },
    },
  ],
};
