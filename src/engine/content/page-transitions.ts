import type { Track } from "./types.js";

// A transition between two pages cannot run in the preview, which shows a single
// document. These lessons read the CSS text and the computed names instead.

const BOOKS_HTML =
  '<ul class="books">' +
  '<li><a href="#" class="book"><span data-id="a" data-name="book-sea" class="cover sea"></span>海の話</a></li>' +
  '<li><a href="#" class="book"><span data-id="b" data-name="book-hill" class="cover hill"></span>丘の話</a></li>' +
  '<li><a href="#" class="book"><span data-id="c" data-name="book-town" class="cover town"></span>町の話</a></li>' +
  "</ul>";

const BOOKS_CSS = (name: string): string =>
  `.books {\n  display: flex;\n  gap: 16px;\n  margin: 0;\n  padding: 16px;\n  list-style: none;\n}\n.book {\n  display: grid;\n  gap: 8px;\n  color: #18203a;\n  text-decoration: none;\n}\n.cover {\n  width: 72px;\n  height: 96px;\n  border-radius: 4px;\n${name}}\n.sea {\n  background: #2f5fd0;\n}\n.hill {\n  background: #1f9d68;\n}\n.town {\n  background: #b4551f;\n}\n`;

const PAGE_HTML =
  '<header data-id="head" class="head">読書の記録</header><main data-id="main" class="main"><h1 class="title">海の話</h1><p class="lead">前のページから、ふわっと切り替わります。</p></main>';

const PAGE_CSS =
  ".head {\n  padding: 12px 16px;\n  background: #18203a;\n  color: #fff;\n}\n.main {\n  padding: 16px;\n  color: #18203a;\n}\n.title {\n  margin: 0 0 8px;\n  font-size: 22px;\n}\n.lead {\n  margin: 0;\n}\n";

const AUTO = "@view-transition\\s*\\{[^{}]*navigation\\s*:\\s*auto\\b[^{}]*\\}";
const NO_PREFERENCE = "@media[^{]*prefers-reduced-motion\\s*:\\s*no-preference[^{]*\\{\\s*";

export const pageTransitionsTrack: Track = {
  id: "page-transitions",
  title: "ページの切り替えをつなぐ（@view-transition・view-transition-name）",
  summary: "リンクで移るときの切り替わりを、CSS だけでなめらかにする。同じ部品を名前でつなぎ、動きが苦手な人には使わない。",
  emoji: "🚪",
  lessons: [
    {
      id: "view-transition-navigation",
      title: "ページの移動をなめらかに: @view-transition",
      explanation:
        "<p>リンクを押して次のページへ移ると、画面はいきなり入れ替わります。<code>@view-transition { navigation: auto; }</code> を書くと、ブラウザが前の画面と次の画面の写しを撮り、<b>重ねてふわっと切り替え</b>ます。JavaScript は要りません。</p><p>決まりは 2 つあります。<b>移る前と移った先の両方のページ</b>に書くこと。同じサイト（同じオリジン）の中の移動であること。全ページで読み込む CSS に 1 度書けば、どちらも満たせます。</p><p>対応していないブラウザは、この行を読み飛ばして、いままでどおり切り替えます。Baseline 2026（2026 年 12 月から主要ブラウザの最新版で利用可: Chrome 126 / Firefox 162 / Safari 18.2 以降）。</p>",
      mdnPath: "/ja/docs/Web/CSS/Reference/At-rules/@view-transition",
      viz: { concept: "none" },
      challenge: {
        starterHTML: PAGE_HTML,
        starterCSS: PAGE_CSS,
        task: "全ページで読み込む CSS に @view-transition を足して、navigation を auto にしよう。プレビューは 1 ページだけなので動きは見えませんが、書き方を確かめます。",
        snapshot: { props: ["view-transition-name"] },
        validators: [
          {
            kind: "sourceMatches",
            pattern: AUTO,
            message: "@view-transition { navigation: auto; } を足しましょう（セレクタの中ではなく、いちばん外側に書きます）",
          },
        ],
        hints: ["セレクタのいらない、@ で始まるブロックです", "@view-transition {\n  navigation: auto;\n}"],
        solution: PAGE_CSS + "@view-transition {\n  navigation: auto;\n}\n",
      },
    },
    {
      id: "view-transition-unique-names",
      title: "同じ部品をつなぐ名前: view-transition-name",
      explanation:
        "<p>前のページの小さな表紙と、次のページの大きな表紙に<b>同じ <code>view-transition-name</code></b> を付けると、ブラウザは「同じもの」とみなして、位置と大きさをつないで動かします。</p><p>名前は、<b>1 ページの中で 1 つずつ</b>です。同じ名前が 2 つあると、そのページの切り替えは<b>すべて取りやめ</b>になります。一覧のカードに共通のクラスで名前を付けると、ここでつまずきます。</p><p>一覧では、HTML の属性から名前を作ると楽です。<code>attr(data-name type(&lt;custom-ident&gt;))</code> は、属性の文字を名前として読みます（2026 年 12 月から主要ブラウザの最新版で利用可）。カードごとに 1 つずつ書いても構いません。</p>",
      mdnPath: "/ja/docs/Web/CSS/Reference/Properties/view-transition-name",
      viz: { concept: "none" },
      challenge: {
        starterHTML: BOOKS_HTML,
        starterCSS: BOOKS_CSS("  view-transition-name: cover;\n"),
        task: "3 つの表紙が同じ名前なので、切り替えが取りやめになります。表紙の data-name 属性（book-sea・book-hill・book-town）を読んで、1 つずつ違う名前にしよう。",
        snapshot: { props: ["view-transition-name"] },
        validators: [
          {
            kind: "allOf",
            of: [
              { kind: "computedEquals", id: "a", prop: "view-transition-name", value: "book-sea", message: "海の話の表紙の名前が book-sea になっていません（view-transition-name: attr(data-name type(<custom-ident>))）" },
              { kind: "computedEquals", id: "b", prop: "view-transition-name", value: "book-hill", message: "丘の話の表紙の名前が book-hill になっていません（3 つとも、違う名前にします）" },
              { kind: "computedEquals", id: "c", prop: "view-transition-name", value: "book-town", message: "町の話の表紙の名前が book-town になっていません（3 つとも、違う名前にします）" },
            ],
          },
        ],
        hints: ["attr() は、2 つ目に type() を書くと、文字列以外の値として読めます", "view-transition-name: attr(data-name type(<custom-ident>));"],
        solution: BOOKS_CSS("  view-transition-name: attr(data-name type(<custom-ident>));\n"),
      },
    },
    {
      id: "view-transition-reduced-motion",
      title: "動きが苦手な人には使わない: @media で囲む",
      explanation:
        "<p>画面全体が動く切り替えで、めまいや吐き気を感じる人がいます。OS の「視差効果を減らす」などの設定は、<code>prefers-reduced-motion</code> で分かります。</p><p><code>@view-transition</code> は、<code>@media</code> の中に書けます。<code>@media (prefers-reduced-motion: no-preference)</code> で囲めば、<b>設定していない人にだけ</b>切り替えを付けられます。</p><p>逆に、<code>reduce</code> のときに <code>navigation: none</code> で消す書き方もあります。囲むほうは、条件を読めないブラウザでも動きが出ないので安全です。</p>",
      mdnPath: "/ja/docs/Web/CSS/Reference/At-rules/@media/prefers-reduced-motion",
      viz: { concept: "none" },
      challenge: {
        starterHTML: PAGE_HTML,
        starterCSS: PAGE_CSS + "@view-transition {\n  navigation: auto;\n}\n",
        task: "ページの切り替えの動きを、動きを減らす設定にしていない人だけに付けよう。@view-transition を @media (prefers-reduced-motion: no-preference) で囲みます。",
        snapshot: { props: ["view-transition-name"] },
        validators: [
          {
            kind: "sourceMatches",
            // Either every @view-transition sits inside the query, or a later one switches it off for reduce.
            pattern:
              `^(?!(?:(?!@media)[\\s\\S])*${AUTO})[\\s\\S]*${NO_PREFERENCE}${AUTO}` +
              `|${AUTO}[\\s\\S]*@media[^{]*prefers-reduced-motion(?:\\s*:\\s*reduce)?\\s*\\)[^{]*\\{\\s*@view-transition\\s*\\{[^{}]*navigation\\s*:\\s*none\\b`,
            message: "動きを減らす設定の人にも、切り替えの動きが出ます（@view-transition を @media (prefers-reduced-motion: no-preference) { … } の中へ移します）",
          },
        ],
        hints: ["ルールを新しく足すのではなく、いまのブロックを囲みます", "@media (prefers-reduced-motion: no-preference) {\n  @view-transition {\n    navigation: auto;\n  }\n}"],
        solution: PAGE_CSS + "@media (prefers-reduced-motion: no-preference) {\n  @view-transition {\n    navigation: auto;\n  }\n}\n",
      },
    },
  ],
};
