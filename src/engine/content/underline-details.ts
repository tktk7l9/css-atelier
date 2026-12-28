import type { Track } from "./types.js";

const DRAFT_HTML =
  '<p class="draft">会場までの<span data-id="typo" class="typo">交通費は各自で負担</span>してください。受付は 9 時から始まります。</p>';

const DRAFT_CSS = (extra: string): string =>
  `.draft {\n  margin: 0;\n  padding: 16px;\n  background: #fff;\n  color: #222;\n  font-size: 18px;\n  line-height: 2;\n}\n${extra}`;

const FORMULA_HTML =
  '<p class="note"><a data-id="water" class="link" href="#water">H<sub>2</sub>O の性質</a> と <a data-id="gas" class="link" href="#gas">CO<sub>2</sub> の性質</a></p>';

const FORMULA_CSS = (position: string): string =>
  `.note {\n  margin: 0;\n  padding: 16px;\n  background: #fff;\n  font-size: 24px;\n  line-height: 2;\n}\n.link {\n  color: #1a56c4;\n  text-decoration: underline;\n${position}}\n`;

const LABEL_HTML =
  '<ul class="files"><li><a data-id="f1" class="file" href="#f1">photo_gallery.jpg</a></li><li><a data-id="f2" class="file" href="#f2">my_page_query.py</a></li></ul>';

const LABEL_CSS = (extra: string): string =>
  `.files {\n  margin: 0;\n  padding: 16px;\n  list-style: none;\n  background: #fff;\n}\n.file {\n  color: #1a56c4;\n  font-family: monospace;\n  font-size: 24px;\n  line-height: 2;\n  text-decoration: underline;\n${extra}}\n`;

export const underlineDetailsTrack: Track = {
  id: "underline-details",
  title: "下線を使い分ける（波線・位置・途切れ）",
  summary: "見直してほしい所に波線を引く、小さな添え字に線が重ならないよう下げる、アンダーバーが読めるように線の途切れ方を変える。",
  emoji: "〰️",
  lessons: [
    {
      id: "underline-wavy",
      title: "見直しの印に波線を引く: text-decoration の 3 つの値",
      explanation:
        "<p><code>text-decoration</code> には、線の<b>種類・形・色</b>をまとめて書けます。<code>text-decoration: underline wavy #c62828</code> なら、赤い波の下線です。順番は自由で、書かなかったものは初期値（<code>solid</code> と文字の色）になります。</p><p>1 つずつ分けて書くなら、<code>text-decoration-line</code>・<code>text-decoration-style</code>・<code>text-decoration-color</code> です。形には <code>wavy</code> のほかに <code>double</code>（二重）、<code>dotted</code>（点線）、<code>dashed</code>（破線）があります。</p><p>ふつうの下線はリンクに見えます。リンクでない所には、形の違う線を使うと区別できます。色だけに頼らないので、色の見え方が違う人にも伝わります。</p><p>主要ブラウザすべてで使えます（Baseline: 広く利用可能）。</p>",
      mdnPath: "/ja/docs/Web/CSS/Reference/Properties/text-decoration",
      viz: { concept: "none" },
      challenge: {
        starterHTML: DRAFT_HTML,
        starterCSS: DRAFT_CSS(".typo {\n  color: #c62828;\n}\n"),
        task: "見直してほしい所（.typo）が、赤い文字だけで示されています。文字の色はやめて、#c62828 の波線の下線を引こう。",
        snapshot: { props: ["color", "text-decoration-line", "text-decoration-style", "text-decoration-color"] },
        validators: [
          {
            kind: "allOf",
            of: [
              { kind: "computedEquals", id: "typo", prop: "text-decoration-line", value: "underline", message: ".typo に下線がありません（text-decoration に underline を書きます）" },
              { kind: "computedEquals", id: "typo", prop: "text-decoration-style", value: "wavy", message: "線の形が波線になっていません（wavy を足します）" },
              { kind: "computedEquals", id: "typo", prop: "text-decoration-color", value: "rgb(198, 40, 40)", message: "線の色を #c62828 にしましょう" },
              { kind: "computedEquals", id: "typo", prop: "color", value: "rgb(34, 34, 34)", message: "文字の色はまわりと同じに戻しましょう（color の行を消し、色は text-decoration のほうに書きます）" },
            ],
          },
        ],
        hints: ["種類・形・色を、空白で区切って 1 行に書けます", ".typo { text-decoration: underline wavy #c62828; }"],
        solution: DRAFT_CSS(".typo {\n  text-decoration: underline wavy #c62828;\n}\n"),
      },
    },
    {
      id: "underline-under",
      title: "添え字の下に線を引く: text-underline-position: under",
      explanation:
        "<p>下線はふつう、文字の<b>ベースライン</b>（アルファベットが並ぶ線）のすぐ下に引かれます。H<sub>2</sub>O のような下付きの数字はそれより下にはみ出すので、線が数字に<b>重なったり途切れたり</b>します。</p><p><code>text-underline-position: under</code> は、線を<b>文字の箱の下の端</b>まで下げます。下付きの数字や、g・p・y の足にも重なりません。化学式や数式のリンクに向いています。</p><p>似た目的の <code>text-underline-offset</code> は、決まった長さだけずらす書き方です。何 px 必要かは文字によって変わりますが、<code>under</code> なら自分で測らずに済みます。2 つは組み合わせることもできます。</p><p>主要ブラウザすべてで使えます（Baseline: 広く利用可能。Chrome 33 / Firefox 74 / Safari 12.1 以降）。</p>",
      mdnPath: "/ja/docs/Web/CSS/Reference/Properties/text-underline-position",
      viz: { concept: "none" },
      challenge: {
        starterHTML: FORMULA_HTML,
        starterCSS: FORMULA_CSS(""),
        task: "下線が、下付きの小さな 2 に重なっています。リンク（.link）の線を、文字の箱のいちばん下まで下げよう。",
        snapshot: { props: ["text-decoration-line", "text-underline-position"] },
        validators: [
          {
            kind: "allOf",
            of: [
              {
                kind: "allOf",
                of: [
                  { kind: "computedMatches", id: "water", prop: "text-decoration-line", pattern: "underline" },
                  { kind: "computedMatches", id: "gas", prop: "text-decoration-line", pattern: "underline" },
                ],
                message: "リンクだと分かるように、下線は残しましょう",
              },
              {
                kind: "allOf",
                of: [
                  { kind: "computedMatches", id: "water", prop: "text-underline-position", pattern: "\\bunder\\b" },
                  { kind: "computedMatches", id: "gas", prop: "text-underline-position", pattern: "\\bunder\\b" },
                ],
                message: "線がまだ添え字と同じ高さにあります（.link に text-underline-position: under を書きます）",
              },
            ],
          },
        ],
        hints: ["線の「位置の決め方」を変えるプロパティです。px は要りません", "text-underline-position: under;"],
        solution: FORMULA_CSS("  text-underline-position: under;\n"),
      },
    },
    {
      id: "underline-skip-ink",
      title: "アンダーバーを読めるようにする: 下線を離して途切れさせない",
      explanation:
        "<p>ブラウザーは、g や p の足に下線がぶつかるとき、そのまわりだけ線を<b>途切れさせます</b>。これが <code>text-decoration-skip-ink: auto</code>（初期値）です。ふつうの文章では読みやすくなります。</p><p>困るのは、<code>my_page</code> のようなファイル名です。アンダーバーと下線がほとんど同じ高さに並び、線があちこちで切れるので、<b>どれがアンダーバーか</b>見分けにくくなります。</p><p>まず <code>text-underline-offset: 0.3em</code> で線を文字から離し、アンダーバーとの間を空けます。離したあとは、足の長い文字とだけ触れるので、<code>text-decoration-skip-ink: none</code> で<b>1 本の続いた線</b>にすると、下線と文字の記号をはっきり分けて読めます。</p><p>主要ブラウザすべてで使えます（Baseline: 広く利用可能。Chrome 64 / Firefox 70 / Safari 15.4 以降）。</p>",
      mdnPath: "/ja/docs/Web/CSS/Reference/Properties/text-decoration-skip-ink",
      viz: { concept: "none" },
      challenge: {
        starterHTML: LABEL_HTML,
        starterCSS: LABEL_CSS(""),
        task: "ファイル名のアンダーバーが下線にまぎれています。リンク（.file）の線を文字から 0.3em 離し、途切れない 1 本の線にしよう。",
        snapshot: { props: ["font-size", "text-underline-offset", "text-decoration-skip-ink", "text-decoration-line"] },
        validators: [
          {
            kind: "allOf",
            of: [
              { kind: "computedMatches", id: "f1", prop: "text-decoration-line", pattern: "underline", message: "リンクだと分かるように、下線は残しましょう" },
              {
                kind: "allOf",
                of: [
                  { kind: "computedMatches", id: "f1", prop: "text-underline-offset", pattern: "^(?:[6-9](?:\\.\\d+)?|1[0-2](?:\\.\\d+)?)px$" },
                  { kind: "computedMatches", id: "f2", prop: "text-underline-offset", pattern: "^(?:[6-9](?:\\.\\d+)?|1[0-2](?:\\.\\d+)?)px$" },
                ],
                message: "線がアンダーバーから離れていません（text-underline-offset: 0.3em。24px の文字なら約 7px です）",
              },
              {
                kind: "allOf",
                of: [
                  { kind: "computedEquals", id: "f1", prop: "text-decoration-skip-ink", value: "none" },
                  { kind: "computedEquals", id: "f2", prop: "text-decoration-skip-ink", value: "none" },
                ],
                message: "g や p の足のまわりで線が切れています（text-decoration-skip-ink: none を足します）",
              },
            ],
          },
        ],
        hints: ["離すのは text-underline-offset、途切れさせないのは text-decoration-skip-ink です", "text-underline-offset: 0.3em; と text-decoration-skip-ink: none;"],
        solution: LABEL_CSS("  text-underline-offset: 0.3em;\n  text-decoration-skip-ink: none;\n"),
      },
    },
  ],
};
