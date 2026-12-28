import type { Track } from "./types.js";

const NEWS_HTML = '<p data-id="text" class="text">2026年にWebの標準へ入ったCSSの機能から、すぐ使える10個を選びました。</p>';

const NEWS_CSS = (extra: string): string =>
  `.text {\n  width: 320px;\n  margin: 0;\n  font-size: 20px;\n  line-height: 1.7;\n${extra}}\n`;

const PARTS_HTML =
  '<div class="page"><p data-id="text" class="text">交換用のフィルターは、型番を見て選んでください。2024年より前の製品にはA型が合います。</p>' +
  '<ul class="list"><li data-id="p1" class="part">AF12型B3号</li><li data-id="p2" class="part">AF120型B3号</li></ul></div>';

const PARTS_CSS = (extra: string): string =>
  `.page {\n  width: 340px;\n  line-height: 1.7;\n  text-autospace: normal;\n}\n.text {\n  margin: 0 0 12px;\n}\n.list {\n  margin: 0;\n  padding: 0;\n  list-style: none;\n}\n/* 型番。印刷された表記と同じ並びで見せたい */\n.part {\n  padding: 4px 8px;\n  font-size: 20px;\n  background: #eef1f8;\n${extra}}\n`;

const MENU_HTML = '<p data-id="menu" class="menu">本日のランチ Lunch 11:30-14:00</p>';

const MENU_CSS = (family: string): string => `.menu {\n  margin: 0;\n  font-size: 24px;\n  font-family: ${family};\n}\n`;

export const mixedTextTrack: Track = {
  id: "mixed-text",
  title: "和文と英数字を混ぜる（text-autospace・font-family の順番）",
  summary: "漢字やかなと英数字のあいだを少しあける、型番ではあけない、英数字だけ別の書体にする。日本語の文によくある混ぜ書きを整える。",
  emoji: "🈴",
  lessons: [
    {
      id: "text-autospace-normal",
      title: "和文と英数字のあいだを少しあける: text-autospace",
      explanation:
        "<p>「2026年にWebの標準」のように漢字やかなと英数字が並ぶと、詰まって見えます。本や雑誌では、あいだに<b>4 分の 1 文字ほどのすき間</b>（四分アキ）を入れて組みます。</p><p><code>text-autospace: normal</code> は、このすき間を<b>見た目だけ</b>足します。半角の空白を手で打つ方法と違って、文字そのものは変わらないので、検索やコピーのじゃまをせず、書く人によるばらつきも出ません。行の頭や終わりには入りません。</p><p>Baseline 2025（2025 年 11 月から主要ブラウザの最新版で利用可: Chrome 140 / Firefox 145 / Safari 18.4 以降）。読めないブラウザでは、詰まったまま表示されるだけです。</p>",
      mdnPath: "/ja/docs/Web/CSS/Reference/Properties/text-autospace",
      viz: { concept: "none" },
      challenge: {
        starterHTML: NEWS_HTML,
        starterCSS: NEWS_CSS(""),
        task: "漢字やかなと英数字が詰まっています。文字は打ち足さずに、あいだへ少しすき間を入れよう。",
        snapshot: { props: ["text-autospace"] },
        validators: [
          { kind: "computedEquals", id: "text", prop: "text-autospace", value: "normal", message: "和文と英数字のあいだが詰まったままです（.text に text-autospace: normal）" },
        ],
        hints: ["文字の間隔全体を広げる letter-spacing ではなく、和文と英数字の境目だけに効くプロパティを使います", "text-autospace: normal;"],
        solution: NEWS_CSS("  text-autospace: normal;\n"),
      },
    },
    {
      id: "text-autospace-off",
      title: "型番ではあけない: text-autospace: no-autospace",
      explanation:
        "<p><code>text-autospace</code> は<b>子へ受け継がれます</b>。ページ全体に <code>normal</code> を付けると、読みものはきれいになりますが、型番・ファイル名・コードのような<b>ひとかたまりの記号</b>にもすき間が入り、空白を含む別の文字列に見えることがあります。</p><p>そこだけ <code>no-autospace</code> で切ります。すき間は見た目だけなので、コピーした文字に空白は入りませんが、画面を見て手で打ち込む人には、見えたとおりが答えになります。</p><p>Baseline 2025（Chrome 140 / Firefox 145 / Safari 18.4 以降）。</p>",
      mdnPath: "/ja/docs/Web/CSS/Reference/Properties/text-autospace",
      viz: { concept: "none" },
      challenge: {
        starterHTML: PARTS_HTML,
        starterCSS: PARTS_CSS(""),
        task: "ページ全体の text-autospace が型番にも効いて、「AF12 型 B3 号」のように空白があるように見えます。型番（.part）だけ、すき間を入れないようにしよう。",
        snapshot: { props: ["text-autospace"] },
        validators: [
          {
            kind: "allOf",
            of: [
              { kind: "computedEquals", id: "p1", prop: "text-autospace", value: "no-autospace", message: "型番にすき間が入ったままです（.part に text-autospace: no-autospace）" },
              { kind: "computedEquals", id: "text", prop: "text-autospace", value: "normal", message: "説明の文のすき間まで消えています（.page の normal は残して、.part だけで切ります）" },
            ],
          },
        ],
        hints: ["受け継いだ値を、型番の側で上書きします", "text-autospace: no-autospace;"],
        solution: PARTS_CSS("  text-autospace: no-autospace;\n"),
      },
    },
    {
      id: "font-latin-first",
      title: "英数字だけ別の書体にする: font-family の順番",
      explanation:
        "<p><code>font-family</code> は、<b>1 文字ごとに</b>前から順に「この字を持っている書体」を探します。日本語の書体には<b>英数字も入っている</b>ので、先に書くと、英数字もその書体で表示され、後ろの欧文の書体は一度も使われません。</p><p>反対に、<b>欧文の書体を先に</b>書くと、英数字はその書体で、欧文の書体が持たない漢字やかなだけが、次の日本語の書体で表示されます。最後には <code>serif</code> や <code>sans-serif</code> を置いて、どれも入っていない端末に備えます。</p><p>Georgia は、Windows・Mac・iPhone には入っていますが、Android などにはありません。その端末では、英数字も次の書体で表示されます。</p><p>書体の名前に空白があるときは、引用符で囲みます。</p>",
      mdnPath: "/ja/docs/Web/CSS/Reference/Properties/font-family",
      viz: { concept: "none" },
      challenge: {
        starterHTML: MENU_HTML,
        starterCSS: MENU_CSS('"Hiragino Sans", "Noto Sans JP", Georgia, sans-serif'),
        task: "英数字を Georgia で見せたいのに、日本語の書体が先にあるので使われていません。並べる順番を変えて、英数字は Georgia、漢字とかなは日本語の書体になるようにしよう。",
        snapshot: { props: ["font-family"] },
        validators: [
          {
            kind: "allOf",
            of: [
              { kind: "computedMatches", id: "menu", prop: "font-family", pattern: "^\"?Georgia\"?,", message: "Georgia がいちばん前にありません（日本語の書体は英数字も持っているので、先に書くとそちらが使われます）" },
              { kind: "computedMatches", id: "menu", prop: "font-family", pattern: "Hiragino Sans|Noto Sans JP", message: "日本語の書体がなくなっています（Georgia には漢字とかながないので、後ろに残しておきます）" },
            ],
          },
        ],
        hints: ["前にある書体から順に、その字があるかを探します", 'font-family: Georgia, "Hiragino Sans", "Noto Sans JP", sans-serif;'],
        solution: MENU_CSS('Georgia, "Hiragino Sans", "Noto Sans JP", sans-serif'),
      },
    },
  ],
};
