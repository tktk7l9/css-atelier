import type { ValidatorSpec } from "../validate/primitives.js";
import type { HitPoint } from "../validate/snapshot.js";
import type { Track } from "./types.js";

// clip-path also clips the hit area: a point outside the shape reaches what is
// behind the element. These lessons therefore judge the outline itself, by
// hit-testing points on both sides of it, and accept any way of drawing it
// (shape(), or polygon() with calc()). Sizes that matter are
// fixed in px, so the points stay clear of the outline on every machine.

const SHAPE_SUPPORT =
  "<p>Baseline 2026（2026 年 2 月から主要ブラウザの最新版で利用可: Chrome 135 / Firefox 148 / Safari 18.4 以降）。古いブラウザでは <code>clip-path</code> の宣言ごと無視され、切り抜かれない四角のまま表示されます。</p>";

/** The point (fx, fy) of `at` reaches `at` itself (inside the shape) or `behind` (cut away). */
const inside = (at: string, fx: number, fy: number, message: string): ValidatorSpec => ({ kind: "hitTarget", at, fx, fy, top: at, message });
const cut = (at: string, fx: number, fy: number, behind: string, message: string): ValidatorSpec => ({ kind: "hitTarget", at, fx, fy, top: behind, message });
const p = (at: string, fx: number, fy: number): HitPoint => ({ at, fx, fy });

const WAVE_HTML = '<div data-id="page" class="page"><div data-id="hero" class="hero">手を動かして学ぶ CSS</div></div>';

const WAVE_CSS = (shape: string): string =>
  `.page {\n  background: #eef1f8;\n}\n.hero {\n  display: grid;\n  place-items: center;\n  height: 160px;\n  color: #fff;\n  font-weight: 700;\n  background: linear-gradient(120deg, #2f5fd0, #7b5cd6);\n  clip-path: ${shape};\n}\n`;

const WAVE_SHAPE = "shape(\n    from 0 0,\n    hline to 100%,\n    vline to calc(100% - 24px),\n    curve to 0 calc(100% - 24px) with 50% calc(100% + 24px),\n    close\n  )";

const TICKET_HTML = '<div data-id="page" class="page"><div data-id="ticket" class="ticket">入場券　大人 1 枚</div></div>';

const TICKET_CSS = (left: string): string =>
  `.page {\n  padding: 16px;\n  background: #eef1f8;\n}\n.ticket {\n  display: grid;\n  place-items: center;\n  width: 320px;\n  height: 120px;\n  color: #fff;\n  font-weight: 700;\n  background: #2f5fd0;\n  clip-path: shape(\n    from 0 0,\n    hline to 100%,\n    /* 右の辺: 半径 12px の切り欠き */\n    vline to calc(50% - 12px),\n    arc to 100% calc(50% + 12px) of 12px ccw,\n    vline to 100%,\n    hline to 0,\n${left}    close\n  );\n}\n`;

const TAGS_HTML =
  '<div data-id="page" class="page"><div data-id="short" class="tag short">新着</div><div data-id="long" class="tag long">初めての方におすすめの講座</div></div>';

const TAGS_CSS = (shape: string): string =>
  `.page {\n  display: grid;\n  gap: 12px;\n  padding: 16px;\n  background: #eef1f8;\n}\n.tag {\n  height: 48px;\n  padding-left: 16px;\n  line-height: 48px;\n  color: #fff;\n  font-weight: 700;\n  background: #2f5fd0;\n  clip-path: ${shape};\n}\n.short {\n  width: 120px;\n}\n.long {\n  width: 400px;\n}\n`;

export const shapeFunctionTrack: Track = {
  id: "shape-function",
  title: "曲線で切り抜く（shape()）",
  summary: "clip-path: shape() で、% と calc() を使った曲線・円弧・相対の線を書き、幅が変わっても崩れない波形、切り欠きのあるチケット、矢印のラベルを作る。",
  emoji: "🌊",
  lessons: [
    {
      id: "shape-wave",
      title: "幅に合わせて伸びる波形: path() を shape() に",
      explanation:
        "<p><code>clip-path: path(\"M0 0 …\")</code> は曲線で切り抜けますが、座標が <b>px だけ</b>なので、要素の幅が変わると形が合わなくなります。<code>shape()</code> は同じ線を CSS の書き方で書く関数で、<code>%</code> や <code>rem</code>、<code>calc()</code> が使えます。</p><p>命令はカンマで区切って並べます。<code>from</code> が始点、<code>hline to</code> と <code>vline to</code> が横線と縦線、<code>curve to 終点 with 制御点</code> が曲線、<code>close</code> が始点に戻って閉じる線です（<code>path()</code> の M・H・V・Q・Z にあたります）。座標は「横 縦」の順です。</p>" +
        SHAPE_SUPPORT,
      mdnPath: "/ja/docs/Web/CSS/Reference/Values/basic-shape/shape",
      viz: { concept: "none" },
      challenge: {
        starterHTML: WAVE_HTML,
        starterCSS: WAVE_CSS('path("M0 0 H300 V136 Q150 184 0 136 Z")'),
        task: "path() が幅 300px の形なので、右側が切れています。shape() に書き換えて、どの幅でも右端まで届く形にしよう。下の辺は、左右が下端から 24px 上、真ん中が下端に届くふくらみです。始点は 0 0、曲線は curve to 0 calc(100% - 24px) with 50% calc(100% + 24px) で書けます。",
        snapshot: { props: [], hits: [p("hero", 0.98, 0.3), p("hero", 0.5, 0.96), p("hero", 0.02, 0.96), p("hero", 0.98, 0.96)] },
        validators: [
          {
            kind: "allOf",
            of: [
              inside("hero", 0.98, 0.3, "右端まで届いていません（shape() で hline to 100% と書くと、幅に合わせて伸びます）"),
              inside("hero", 0.5, 0.96, "下の辺の真ん中が、下端まで届いていません（制御点を calc(100% + 24px) にします）"),
              cut("hero", 0.02, 0.96, "page", "左下が切り抜かれていません（曲線の終点を 0 calc(100% - 24px) にします）"),
              cut("hero", 0.98, 0.96, "page", "右下が切り抜かれていません（vline to calc(100% - 24px) から曲線を始めます）"),
            ],
          },
        ],
        // A shape drawn in px for this width alone falls apart at another one.
        states: [
          {
            viewport: 320,
            validators: [
              {
                kind: "allOf",
                of: [
                  inside("hero", 0.5, 0.96, "幅 320px にすると、波の真ん中が下端に届きません（横の座標を % で書きます）"),
                  cut("hero", 0.98, 0.96, "page", "幅 320px にすると、右下が切り抜かれません（横の座標を % で書きます）"),
                ],
              },
            ],
          },
        ],
        hints: [
          "M は from、H は hline to、V は vline to、Q は curve to … with …、Z は close にあたります。300 は 100%、136 は calc(100% - 24px) です",
          "clip-path: " + WAVE_SHAPE + ";",
        ],
        solution: WAVE_CSS(WAVE_SHAPE),
      },
    },
    {
      id: "shape-arc-ticket",
      title: "まるい切り欠き: arc",
      explanation:
        "<p><code>arc to 終点 of 半径</code> は、いまの点から終点までを<b>円弧</b>で結びます。向きは <code>cw</code>（時計回り）か <code>ccw</code>（反時計回り）で、省略すると <code>ccw</code> です。</p><p>チケットの切り欠きは、辺の途中で半径 12px の半円だけ<b>内側へ</b>回り込む線です。上から下へ進む右の辺では、<code>ccw</code> が左（内側）へふくらみます。下から上へ進む左の辺でも、<code>ccw</code> が右（内側）へふくらみます。輪郭を時計回りに描いているときは、<code>ccw</code> の弧が切り欠き、<code>cw</code> の弧が出っ張りになります。</p>" +
        SHAPE_SUPPORT,
      mdnPath: "/ja/docs/Web/CSS/Reference/Values/basic-shape/shape",
      viz: { concept: "none" },
      challenge: {
        starterHTML: TICKET_HTML,
        starterCSS: TICKET_CSS(""),
        task: "右の辺と同じ切り欠きを、左の辺にも付けよう。左の辺は下から上へ進むので、hline to 0 の後に「calc(50% + 12px) まで縦線、0 calc(50% - 12px) まで半径 12px の弧」を足します。",
        snapshot: { props: [], hits: [p("ticket", 0.985, 0.5), p("ticket", 0.015, 0.5), p("ticket", 0.015, 0.2), p("ticket", 0.015, 0.8), p("ticket", 0.5, 0.5)] },
        validators: [
          {
            kind: "allOf",
            of: [
              inside("ticket", 0.5, 0.5, "チケットの真ん中が消えています（弧の終点と半径を見直しましょう）"),
              cut("ticket", 0.985, 0.5, "page", "右の辺の切り欠きは残しておきましょう"),
              cut("ticket", 0.015, 0.5, "page", "左の辺に切り欠きがありません（vline to calc(50% + 12px) の後に、arc to 0 calc(50% - 12px) of 12px ccw）"),
              inside("ticket", 0.015, 0.2, "左の辺の上のほうまで切れています（切り欠きは真ん中の 24px だけです）"),
              inside("ticket", 0.015, 0.8, "左の辺の下のほうまで切れています（切り欠きは真ん中の 24px だけです）"),
            ],
          },
        ],
        hints: [
          "左の辺は下から上へ進むので、先に calc(50% + 12px)、弧の終点が calc(50% - 12px) です",
          "vline to calc(50% + 12px),\narc to 0 calc(50% - 12px) of 12px ccw,",
        ],
        solution: TICKET_CSS(
          "    /* 左の辺: 下から上へ進む */\n    vline to calc(50% + 12px),\n    arc to 0 calc(50% - 12px) of 12px ccw,\n",
        ),
      },
    },
    {
      id: "shape-by-tag",
      title: "いまの点からの距離で書く: to と by",
      explanation:
        "<p>矢印の形のラベルを <code>polygon(0 0, 85% 0, 100% 50%, …)</code> のように % で書くと、とがった部分の長さも幅に比例するので、<b>長いラベルほど先が間延び</b>します。</p><p><code>shape()</code> の命令は、<code>to</code> なら箱の左上から測った座標、<code>by</code> なら<b>いまの点からの距離</b>で書けます。先を 20px と決めたいときは、<code>hline to calc(100% - 20px)</code> まで進んでから、<code>line by 20px 50%</code>（右へ 20px、下へ高さの半分）、<code>line by -20px 50%</code>（左へ 20px 戻りながら下へ）と書けば、幅がいくつでも同じ形になります。</p>" +
        SHAPE_SUPPORT,
      mdnPath: "/ja/docs/Web/CSS/Reference/Values/basic-shape/shape",
      viz: { concept: "none" },
      challenge: {
        starterHTML: TAGS_HTML,
        starterCSS: TAGS_CSS("polygon(0 0, 85% 0, 100% 50%, 85% 100%, 0 100%)"),
        task: "長いラベルだけ、先が間延びしています。.tag の clip-path を shape() で書き直して、どちらのラベルも、とがった部分を 20px にしよう。",
        snapshot: {
          props: [],
          hits: [p("long", 0.935, 0.05), p("long", 0.99, 0.05), p("long", 0.99, 0.95), p("long", 0.99, 0.5), p("short", 0.8, 0.05), p("short", 0.9, 0.05), p("short", 0.98, 0.5)],
        },
        validators: [
          {
            kind: "allOf",
            of: [
              inside("long", 0.935, 0.05, "長いラベルの先が、まだ 20px より長いままです（hline to calc(100% - 20px) まで進んでから line by 20px 50%）"),
              cut("long", 0.99, 0.05, "page", "長いラベルの右上が切り抜かれていません（calc(100% - 20px) から、右下へ線を引きます）"),
              cut("long", 0.99, 0.95, "page", "長いラベルの右下が切り抜かれていません（先端から line by -20px 50% で戻ります）"),
              inside("long", 0.99, 0.5, "長いラベルの先端が、右端まで届いていません"),
              inside("short", 0.8, 0.05, "短いラベルの先が、20px より長くなっています"),
              cut("short", 0.9, 0.05, "page", "短いラベルの先が、20px になっていません（% ではなく calc(100% - 20px) で決めます）"),
              inside("short", 0.98, 0.5, "短いラベルの先端が、右端まで届いていません"),
            ],
          },
        ],
        hints: [
          "by は、いまの点からの距離です。先端へは 20px 50%、戻りは -20px 50% になります",
          "clip-path: shape(\n  from 0 0,\n  hline to calc(100% - 20px),\n  line by 20px 50%,\n  line by -20px 50%,\n  hline to 0,\n  close\n);",
        ],
        solution: TAGS_CSS(
          "shape(\n    from 0 0,\n    hline to calc(100% - 20px),\n    line by 20px 50%,\n    line by -20px 50%,\n    hline to 0,\n    close\n  )",
        ),
      },
    },
  ],
};
