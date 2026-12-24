import type { Track } from "./types.js";

const PARA_HTML =
  '<p lang="en" data-id="para" class="para">The Mediterranean archipelago offers extraordinary biodiversity, unforgettable landscapes and remarkably approachable restaurants.</p>';

const PARA_CSS = (extra: string): string =>
  `.para {\n  width: 180px;\n  margin: 0;\n  padding: 12px;\n  background: #dbe4fb;\n  color: #18203a;\n  hyphens: auto;\n${extra}}\n`;

const CAPS_HTML =
  '<p lang="en" data-id="news" class="news"><abbr data-id="nasa" class="abbr">NASA</abbr> and <abbr data-id="jaxa" class="abbr">JAXA</abbr> will share the data from the probe.</p>';

const CAPS_CSS = (extra: string): string =>
  `.news {\n  width: 300px;\n  margin: 0;\n  font-family: Georgia, serif;\n  font-size: 20px;\n  line-height: 1.5;\n  color: #18203a;\n}\n${extra}`;

const EM_HTML = '<p data-id="text" class="text">この曲の題名は、<em data-id="em" class="em">Blue Ocean（青い海）</em>です。</p>';

const EM_CSS = (extra: string): string =>
  `.text {\n  width: 320px;\n  margin: 0;\n  line-height: 1.8;\n  color: #18203a;\n}\n.em {\n  font-weight: 700;\n${extra}}\n`;

export const latinTextTrack: Track = {
  id: "latin-text",
  title: "英文と記号の見た目（hyphenate-limit-chars・small-caps・font-synthesis）",
  summary: "短い単語まで区切らない、大文字の略語を文になじませる、日本語をむりに斜めにしない。欧文が混じる文を整える。",
  emoji: "🔡",
  lessons: [
    {
      id: "hyphenate-limit-chars",
      title: "短い単語は区切らない: hyphenate-limit-chars",
      explanation:
        "<p><code>hyphens: auto</code> は、英単語をハイフンで区切って折り返します。任せきりにすると、<code>ap-proachable</code> のように 2 文字だけ残して折り返したり、<b>短い単語まで区切ったり</b>して、読みにくくなります。</p><p><code>hyphenate-limit-chars</code> は 3 つの数を取ります。<b>区切ってよい単語の長さ</b>、<b>前に残す文字数</b>、<b>次の行へ送る文字数</b>の最小です。<code>8 4 3</code> なら、8 文字以上の単語だけを、前に 4 文字、後ろに 3 文字は残して区切ります。</p><p>Baseline 2026（2026 年 12 月から主要ブラウザの最新版で利用可: Chrome 109 / Firefox 137 / Safari 27.3 以降）。読めないブラウザでは、これまでどおりの区切り方になります。</p>",
      mdnPath: "/ja/docs/Web/CSS/Reference/Properties/hyphenate-limit-chars",
      viz: { concept: "none" },
      challenge: {
        starterHTML: PARA_HTML,
        starterCSS: PARA_CSS(""),
        task: ".para で、8 文字以上の単語だけを区切るようにしよう。前に 4 文字、次の行に 3 文字は残します。",
        snapshot: { props: ["hyphenate-limit-chars", "hyphens"] },
        validators: [
          {
            kind: "allOf",
            of: [
              { kind: "computedEquals", id: "para", prop: "hyphens", value: "auto", message: "hyphens: auto は残しておきましょう（区切ること自体が止まってしまいます）" },
              { kind: "computedEquals", id: "para", prop: "hyphenate-limit-chars", value: "8 4 3", message: "区切ってよい単語の長さが決まっていません（hyphenate-limit-chars: 8 4 3。順番は、単語の長さ・前・後ろです）" },
            ],
          },
        ],
        hints: ["数字は 3 つ、空白で区切って書きます", "hyphenate-limit-chars: 8 4 3;"],
        solution: PARA_CSS("  hyphenate-limit-chars: 8 4 3;\n"),
      },
    },
    {
      id: "all-small-caps",
      title: "大文字の略語を文になじませる: font-variant-caps",
      explanation:
        "<p>英文に <code>NASA</code> のような大文字だけの略語が並ぶと、そこだけ<b>叫んでいる</b>ように目立ちます。英語の本では、小文字の背の高さに合わせた<b>小さな大文字</b>（スモールキャップス）で組みます。</p><p><code>font-variant-caps: small-caps</code> は<b>小文字だけ</b>を小さな大文字に変えるので、もともと大文字の NASA には効きません。大文字も小さくするのが <code>all-small-caps</code> です。</p><p>HTML の文字は NASA のままなので、コピーや検索、読み上げには影響しません。書体に専用の形がないときは、ブラウザが大文字を縮めて代わりにします。</p>",
      mdnPath: "/ja/docs/Web/CSS/Reference/Properties/font-variant-caps",
      viz: { concept: "none" },
      challenge: {
        starterHTML: CAPS_HTML,
        starterCSS: CAPS_CSS(""),
        task: "略語（.abbr）の NASA と JAXA だけを、小さな大文字で表示しよう。",
        snapshot: { props: ["font-variant-caps"] },
        validators: [
          {
            kind: "allOf",
            of: [
              { kind: "computedEquals", id: "nasa", prop: "font-variant-caps", value: "all-small-caps", message: "NASA が小さな大文字になっていません（.abbr に font-variant-caps: all-small-caps。small-caps は小文字にしか効きません）" },
              { kind: "computedEquals", id: "jaxa", prop: "font-variant-caps", value: "all-small-caps", message: "JAXA も同じにしましょう（.abbr に書けば、両方に効きます）" },
              { kind: "computedEquals", id: "news", prop: "font-variant-caps", value: "normal", message: "文全体が大文字の形になっています（.news ではなく .abbr にだけ書きます）" },
            ],
          },
        ],
        hints: ["大文字も小文字も、すべて（all）小さな大文字にする値です", ".abbr {\n  font-variant-caps: all-small-caps;\n}"],
        solution: CAPS_CSS(".abbr {\n  font-variant-caps: all-small-caps;\n}\n"),
      },
    },
    {
      id: "font-synthesis-style",
      title: "日本語をむりに斜めにしない: font-synthesis-style",
      explanation:
        "<p><code>&lt;em&gt;</code> の文字は、既定で斜体になります。欧文の書体には専用の斜体がありますが、日本語の書体にはほとんどありません。するとブラウザは、<b>ふつうの字を機械的に傾けて</b>代わりにします。画数の多い漢字では、つぶれて読みにくくなります。</p><p><code>font-synthesis-style: none</code> は、この作り物の斜体を止めます。専用の斜体がある欧文は<b>斜体のまま</b>、日本語はまっすぐになります。<code>font-style: normal</code> では、欧文の斜体まで消えてしまいます。</p><p>日本語の強調は、斜体の代わりに太字や圏点（<code>text-emphasis</code>）で表します。</p>",
      mdnPath: "/ja/docs/Web/CSS/Reference/Properties/font-synthesis-style",
      viz: { concept: "none" },
      challenge: {
        starterHTML: EM_HTML,
        starterCSS: EM_CSS(""),
        task: "曲名の「青い海」が、機械的に傾いています。欧文の斜体は残したまま、作り物の斜体だけを止めよう。",
        snapshot: { props: ["font-synthesis-style", "font-style"] },
        validators: [
          {
            kind: "allOf",
            of: [
              { kind: "computedEquals", id: "em", prop: "font-style", value: "italic", message: "欧文の Blue Ocean の斜体まで消えています（font-style は変えず、font-synthesis-style: none を使います）" },
              { kind: "computedEquals", id: "em", prop: "font-synthesis-style", value: "none", message: "作り物の斜体が止まっていません（.em に font-synthesis-style: none を指定します）" },
            ],
          },
        ],
        hints: ["synthesis は「合成」のことです。style は斜体、weight は太字の合成を指します", "font-synthesis-style: none;"],
        solution: EM_CSS("  font-synthesis-style: none;\n"),
      },
    },
  ],
};
