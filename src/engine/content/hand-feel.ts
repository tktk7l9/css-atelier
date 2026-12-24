import type { Track } from "./types.js";

const COMPARE_HTML =
  '<div data-id="page" class="page"><p class="lead">つまみを左右に動かすと、前と後を比べられます。</p><div data-id="compare" class="compare"><div class="before"></div><div class="handle"></div></div></div>';

const COMPARE_CSS = (extra: string): string =>
  `.page {\n  width: 280px;\n}\n.lead {\n  margin: 0 0 8px;\n  color: #18203a;\n}\n.compare {\n  position: relative;\n  height: 140px;\n  background: #1f9d68;\n${extra}}\n.before {\n  position: absolute;\n  inset: 0 50% 0 0;\n  background: #8a94b3;\n}\n.handle {\n  position: absolute;\n  inset: 0 auto 0 calc(50% - 2px);\n  width: 4px;\n  background: #fff;\n}\n`;

const DIARY_HTML = '<label class="field">今日のひとこと<input data-id="word" class="word" value="よく晴れた"></label>';

const DIARY_CSS = (extra: string): string =>
  `.field {\n  display: grid;\n  gap: 6px;\n  width: 280px;\n  color: #18203a;\n}\n.word {\n  padding: 10px 12px;\n  border: 0;\n  border-radius: 8px;\n  background: #18203a;\n  color: #dbe4fb;\n${extra}  font: inherit;\n}\n`;

const NOTE_HTML =
  '<div data-id="card" class="card"><label class="label">お問い合わせ<textarea data-id="body" class="body">配送の日を変えたいです。</textarea></label></div>';

const NOTE_CSS = (extra: string): string =>
  `.card {\n  width: 280px;\n  padding: 12px;\n  border: 1px solid #8a94b3;\n  border-radius: 8px;\n}\n.label {\n  display: grid;\n  gap: 6px;\n  color: #18203a;\n}\n.body {\n  box-sizing: border-box;\n  width: 100%;\n  min-height: 80px;\n${extra}  font: inherit;\n}\n`;

export const handFeelTrack: Track = {
  id: "hand-feel",
  title: "手ざわりを整える（touch-action・caret-color・resize）",
  summary: "指で動かす部品とページのスクロールを両立させ、入力の位置を見つけやすくし、入力欄を広げる向きを決める。",
  emoji: "🖐️",
  lessons: [
    {
      id: "touch-action-pan-y",
      title: "横になぞる部品と、縦のスクロールを両立: touch-action",
      explanation:
        "<p>左右になぞる部品（前後の比較、カルーセル、スライダー）をスマートフォンで使うと、指が少し斜めになっただけで<b>ページのスクロールが始まり</b>、部品の動きが止まります。ブラウザが先に指の動きを引き受けるからです。</p><p><code>touch-action</code> は、その部品の上で<b>ブラウザに任せる動き</b>を決めます。<code>pan-y</code> なら、縦のスクロールだけをブラウザに任せ、横の動きは JavaScript に届きます。</p><p><code>none</code> にすると、部品の上から<b>ページをスクロールできなくなります</b>。画面の大半を占める部品では、先へ進めなくなる人が出ます。<code>pan-y pinch-zoom</code> と書けば、2 本の指での拡大も残せます。</p>",
      mdnPath: "/ja/docs/Web/CSS/Reference/Properties/touch-action",
      viz: { concept: "none" },
      challenge: {
        starterHTML: COMPARE_HTML,
        starterCSS: COMPARE_CSS(""),
        task: ".compare の上で、縦のスクロールだけをブラウザに任せよう。横になぞる動きは、部品のほうで受け取ります。",
        snapshot: { props: ["touch-action"] },
        validators: [
          {
            kind: "allOf",
            of: [
              { kind: "computedMatches", id: "compare", prop: "touch-action", pattern: "^(?:pan-y|pan-y pinch-zoom|pinch-zoom pan-y)$", message: ".compare の上で、縦のスクロールだけを任せる設定になっていません（touch-action: pan-y。none だと、ページをスクロールできなくなります）" },
              { kind: "computedEquals", id: "page", prop: "touch-action", value: "auto", message: "ページ全体の動きまで変わっています（.compare にだけ書きます）" },
            ],
          },
        ],
        hints: ["pan-x は横、pan-y は縦のスクロールを、ブラウザに任せる値です", "touch-action: pan-y;"],
        solution: COMPARE_CSS("  touch-action: pan-y;\n"),
      },
    },
    {
      id: "caret-color",
      title: "入力の位置を見つけやすく: caret-color",
      explanation:
        "<p>入力欄で点滅する縦の線を、キャレットと呼びます。何も書かなければ文字と同じ色なので、<b>暗い欄に淡い文字</b>のデザインでは、どこに入力されるのか見失いがちです。</p><p><code>caret-color</code> で、この線だけの色を変えられます。文字の色はそのままです。<code>transparent</code> にすると線が消え、いま入力できるのかが分からなくなるので、飾りのために消すのはやめましょう。</p><p>主要ブラウザで、以前から使えます。書けたら、プレビューの欄を押して線の色を確かめます。</p>",
      mdnPath: "/ja/docs/Web/CSS/Reference/Properties/caret-color",
      viz: { concept: "none" },
      challenge: {
        starterHTML: DIARY_HTML,
        starterCSS: DIARY_CSS(""),
        task: "暗い入力欄で、入力の位置を示す線だけを #ffd23f（黄色）にしよう。文字の色は変えません。",
        snapshot: { props: ["caret-color", "color"] },
        validators: [
          {
            kind: "allOf",
            of: [
              { kind: "computedEquals", id: "word", prop: "caret-color", value: "rgb(255, 210, 63)", message: "入力の位置を示す線が、黄色になっていません（.word に caret-color: #ffd23f を指定します）" },
              { kind: "computedEquals", id: "word", prop: "color", value: "rgb(219, 228, 251)", message: "文字の色まで変わっています（color ではなく caret-color を使います）" },
            ],
          },
        ],
        hints: ["caret は、文字の入る位置を示す印のことです", "caret-color: #ffd23f;"],
        solution: DIARY_CSS("  caret-color: #ffd23f;\n"),
      },
    },
    {
      id: "resize-vertical",
      title: "入力欄を広げる向きを決める: resize: vertical",
      explanation:
        "<p>複数行の入力欄（<code>textarea</code>）は、パソコンでは右下をつまんで大きさを変えられます。既定では<b>縦にも横にも</b>動くので、横に広げるとカードからはみ出し、まわりの配置が崩れます。</p><p><code>resize: vertical</code> にすれば、動くのは縦だけです。<code>none</code> で止めてしまうと、長い文を書く人が<b>読み返しにくく</b>なるので、縦は残しましょう。</p><p>iPhone と iPad には、このつまみがありません。広げられなくても書けるように、<code>min-height</code> で十分な高さを取っておきます。</p>",
      mdnPath: "/ja/docs/Web/CSS/Reference/Properties/resize",
      viz: { concept: "none" },
      challenge: {
        starterHTML: NOTE_HTML,
        starterCSS: NOTE_CSS(""),
        task: "お問い合わせの欄を、縦にだけ広げられるようにしよう。",
        snapshot: { props: ["resize"] },
        validators: [
          {
            kind: "anyOf",
            of: [
              { kind: "computedEquals", id: "body", prop: "resize", value: "vertical" },
              { kind: "computedEquals", id: "body", prop: "resize", value: "block" },
            ],
            message: "縦にだけ広げられる設定になっていません（.body に resize: vertical。none だと、長い文を書く人が困ります）",
          },
        ],
        hints: ["値は both（縦も横も）・horizontal（横だけ）・vertical（縦だけ）・none（変えられない）です", "resize: vertical;"],
        solution: NOTE_CSS("  resize: vertical;\n"),
      },
    },
  ],
};
