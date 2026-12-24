import type { Track } from "./types.js";

const QUIET = "rgb(138, 148, 179)";
const ALERT = "rgb(192, 48, 48)";

const SEARCH_HTML =
  '<div data-id="search" class="search"><span aria-hidden="true">🔎</span><input class="input" type="search" aria-label="記事を検索" placeholder="記事を検索"></div>';

const SEARCH_CSS =
  ".search {\n  display: flex;\n  align-items: center;\n  gap: 8px;\n  width: 280px;\n  padding: 8px 12px;\n  border: 2px solid #8a94b3;\n  border-radius: 999px;\n}\n.input {\n  flex: 1;\n  min-width: 0;\n  border: 0;\n  /* 外側の枠で示すので、既定の線は消す */\n  outline: none;\n  background: transparent;\n  font: inherit;\n}\n";

const COUNT_HTML =
  '<label class="row">大人<input data-id="ok" class="count" type="number" min="1" max="8" value="2"></label>' +
  '<label class="row">子ども<input data-id="over" class="count" type="number" min="0" max="8" value="12"></label>' +
  '<label class="row">部屋の数<input data-id="under" class="count" type="number" min="1" max="4" value="0"></label>' +
  '<label class="row">泊数<input data-id="blank" class="count" type="number" min="1" max="30" required></label>';

const COUNT_CSS =
  ".row {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  width: 220px;\n  margin-bottom: 8px;\n}\n.count {\n  width: 72px;\n  padding: 6px 8px;\n  border: 2px solid #8a94b3;\n  border-radius: 6px;\n  font: inherit;\n}\n";

const group = (name: string, legend: string, id: string, options: string): string =>
  `<fieldset class="group"><legend>${legend}</legend>${options.replaceAll("NAME", name)}<p data-id="${id}" class="hint">どちらかを選んでください</p></fieldset>`;

const CHOICE_HTML =
  group("get", "受け取り方", "todo", '<label><input type="radio" name="NAME">店で受け取る</label><label><input type="radio" name="NAME">届けてもらう</label>') +
  group("pay", "支払い方", "done", '<label><input type="radio" name="NAME" checked>カード</label><label><input type="radio" name="NAME">現金</label>');

const CHOICE_CSS =
  ".group {\n  width: 280px;\n  margin: 0 0 10px;\n  padding: 8px 12px;\n  border: 1px solid #8a94b3;\n  border-radius: 8px;\n}\n.group label {\n  margin-right: 12px;\n}\n.hint {\n  display: none;\n  margin: 6px 0 0;\n  color: #c03030;\n}\n";

export const fieldFeedbackTrack: Track = {
  id: "field-feedback",
  title: "入力欄の様子を伝える（:focus-within・:out-of-range・:indeterminate）",
  summary: "中の欄を選ぶと外の枠が光る、決めた範囲を外れた数字に印が付く、まだ選んでいない質問に案内を出す。どれも CSS だけで書く。",
  emoji: "🔦",
  lessons: [
    {
      id: "focus-within-search",
      title: "中の欄を選んだら、外の枠を光らせる: :focus-within",
      explanation:
        "<p>アイコンと入力欄を 1 つの枠で囲んだ検索の箱では、入力欄の既定の線を消して、<b>外側の枠</b>で「いま入力できる」と示します。消しただけだと、キーボードで操作する人が、いまどこにいるか分からなくなります。</p><p><code>:focus-within</code> は、<b>自分か、自分の中の要素が選ばれている</b>ときに当てはまります。<code>.search:focus-within</code> と書けば、中の input を選んだときに外側の枠の色を変えられます。</p><p>主要ブラウザで、以前から使えます。</p>",
      mdnPath: "/ja/docs/Web/CSS/Reference/Selectors/:focus-within",
      viz: { concept: "none" },
      challenge: {
        starterHTML: SEARCH_HTML,
        starterCSS: SEARCH_CSS,
        task: "中の入力欄を選んでいる間だけ、.search の枠の色が #2f5fd0 になるようにしよう。書けたら、プレビューの入力欄を押して確かめます。",
        snapshot: { props: ["border-top-color"] },
        validators: [
          {
            kind: "allOf",
            of: [
              { kind: "sourceMatches", pattern: "\\.search:(?:focus-within|has\\([^{)]*:focus(?:-visible)?\\s*\\))\\s*\\{[^{}]*border(?:-color)?\\s*:[^;}]*#2f5fd0\\b", message: "入力欄を選んでも、外側の枠が変わりません（.search:focus-within { border-color: #2f5fd0; }）" },
              { kind: "computedEquals", id: "search", prop: "border-top-color", value: QUIET, message: "選んでいないときまで、枠の色が変わっています（.search ではなく .search:focus-within に書きます）" },
            ],
          },
        ],
        hints: [":focus は選ばれた input 自身に、:focus-within はそれを囲む要素にも当てはまります", ".search:focus-within {\n  border-color: #2f5fd0;\n}"],
        solution: SEARCH_CSS + ".search:focus-within {\n  border-color: #2f5fd0;\n}\n",
      },
    },
    {
      id: "out-of-range",
      title: "範囲を外れた数字に印を付ける: :out-of-range",
      explanation:
        "<p>数の入力欄に <code>min</code> と <code>max</code> を書くと、ブラウザは範囲を外れた数を知っています。<code>:out-of-range</code> は、<b>最小より小さい、または最大より大きい</b>値が入った欄に当てはまります。</p><p><code>:invalid</code> と違い、<b>まだ何も入れていない必須の欄には当てはまりません</b>。開いたばかりのフォームが赤くならないので、使いやすくなります。</p><p>赤い枠だけでは、色の区別が苦手な人に伝わりません。実際のフォームでは、「1〜8 人」のような文も添えましょう。</p>",
      mdnPath: "/ja/docs/Web/CSS/Reference/Selectors/:out-of-range",
      viz: { concept: "none" },
      challenge: {
        starterHTML: COUNT_HTML,
        starterCSS: COUNT_CSS,
        task: "範囲を外れた「子ども」（12）と「部屋の数」（0）だけ、枠の色を #c03030 にしよう。まだ入れていない「泊数」は、そのままにします。",
        snapshot: { props: ["border-top-color"] },
        validators: [
          {
            kind: "allOf",
            of: [
              { kind: "computedEquals", id: "over", prop: "border-top-color", value: ALERT, message: "最大の 8 を超えた「子ども」の枠が変わっていません（.count:out-of-range に border-color: #c03030）" },
              { kind: "computedEquals", id: "under", prop: "border-top-color", value: ALERT, message: "最小の 1 に足りない「部屋の数」の枠が変わっていません（:out-of-range は、小さすぎる値にも当てはまります）" },
              { kind: "computedEquals", id: "blank", prop: "border-top-color", value: QUIET, message: "まだ入れていない「泊数」まで赤くなっています（:invalid ではなく :out-of-range を使います）" },
              { kind: "computedEquals", id: "ok", prop: "border-top-color", value: QUIET, message: "範囲に入っている「大人」まで赤くなっています（.count:out-of-range と、欄を選んで書きます）" },
            ],
          },
        ],
        hints: ["min と max は HTML に書いてあります。CSS では、その結果を選ぶだけです", ".count:out-of-range {\n  border-color: #c03030;\n}"],
        solution: COUNT_CSS + ".count:out-of-range {\n  border-color: #c03030;\n}\n",
      },
    },
    {
      id: "indeterminate-radio",
      title: "まだ選んでいない質問に案内を出す: :indeterminate",
      explanation:
        "<p><code>:indeterminate</code> は、<b>まだ決まっていない</b>部品に当てはまります。同じ名前のラジオボタンが 1 つも選ばれていないとき、進み具合の分からない <code>&lt;progress&gt;</code>、JavaScript で「一部だけ選択」にしたチェックボックスの 3 つです。</p><p>ラジオボタンでは、<b>どれか 1 つを選んだ瞬間に外れます</b>。<code>:has()</code> と組み合わせれば、「この質問は、まだ答えていない」を親の側から選べます。<code>.group:has(:indeterminate) .hint</code> は、その質問の案内文です。</p>",
      mdnPath: "/ja/docs/Web/CSS/Reference/Selectors/:indeterminate",
      viz: { concept: "none" },
      challenge: {
        starterHTML: CHOICE_HTML,
        starterCSS: CHOICE_CSS,
        task: "まだ選んでいない「受け取り方」にだけ、隠してある案内（.hint）を display: block で出そう。プレビューで選ぶと、案内は消えます。",
        snapshot: { props: ["display"] },
        validators: [
          {
            kind: "allOf",
            of: [
              { kind: "computedEquals", id: "todo", prop: "display", value: "block", message: "まだ選んでいない「受け取り方」に、案内が出ていません（.group:has(:indeterminate) .hint { display: block; }）" },
              { kind: "computedEquals", id: "done", prop: "display", value: "none", message: "もう選んである「支払い方」にも、案内が出ています（まだ選んでいない .group だけを選びます）" },
              { kind: "sourceMatches", pattern: ":indeterminate|:not\\(\\s*:has\\([^{]*:checked", message: "選んだときに案内が消えるように、部品の状態で選びましょう（.group:has(:indeterminate) .hint）" },
            ],
          },
        ],
        hints: ["親を選ぶ :has() の中に、状態を書きます", ".group:has(:indeterminate) .hint {\n  display: block;\n}"],
        solution: CHOICE_CSS + ".group:has(:indeterminate) .hint {\n  display: block;\n}\n",
      },
    },
  ],
};
