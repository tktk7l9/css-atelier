import type { Lesson, LessonMeta, Track, TrackId, TrackMeta } from "./types.js";

/**
 * Catalogue order, roughly basics → modern → layout → responsive → polish.
 * Gradients follow the colour tracks (in oklch builds on oklch()), writing
 * modes follow logical properties, and sticky comes before scroll snap (whose
 * scroll-padding lesson uses a sticky header) and after grid (its sidebar
 * lesson is a grid item). Text overflow follows text wrapping, the :has()
 * patterns follow the :has() basics in modern selectors, object-fit follows
 * aspect ratio, and feature queries join the other conditional rules after
 * container queries. Grid alignment follows grid; intrinsic sizes come after
 * subgrid (their label column is a grid track); absolute positioning follows
 * logical properties and writing modes (its last lesson uses the logical
 * insets) and precedes anchor positioning and sticky, which build on it. The
 * 2D transform track sits between transitions and 3D transforms, and comes
 * after positioning (its needle and labels are absolutely positioned). The
 * math functions come last: their lessons build on custom properties,
 * transitions and transforms from earlier tracks. Multi-column and table
 * layout follow the intrinsic sizes (the remaining layout modes), and the
 * float / shape track follows absolute positioning: both take a box out of
 * the normal flow. Generated content (::before / ::after, attribute
 * selectors, counters) joins the selector tracks after the :has() patterns;
 * the flex and grid pattern tracks follow the basics they extend (grid
 * patterns after grid alignment); keyframe animations come after the
 * transform tracks (their frames move the ball with translate) and before the
 * entry animations and @property, whose animation lesson builds on @keyframes.
 * Combinators follow the selector basics; the relative units (calc(), rem,
 * dvh) follow the first units track, and inheritance and its keywords come
 * right after, before custom properties (which inherit too); the ways of
 * hiding follow absolute positioning, which the visually-hidden lesson uses.
 * The structural pseudo-classes follow the combinators; the inline boxes
 * (inline-block, the image gap, unitless line-height) follow the box model;
 * flow-root, clear and display: contents follow the float / shape track; and
 * the scroll areas come right before sticky, whose lessons scroll.
 * How widths are decided (box-sizing, width: auto, max-width: 100%) follows
 * the box model; outlines, shadows and radii follow the colour and gradient
 * tracks; the flex sizing and grid placement tracks follow the pattern tracks
 * of their layout modes.
 * Background images (size, position, layers) follow the gradients they
 * stack with; the typesetting track (indents, underlines) follows the other
 * text tracks; specificity follows :is() and the :has() patterns, whose
 * selectors it weighs; and list markers follow generated content and its
 * counters.
 * Stacking (z-index, stacking contexts, isolation) and what a click reaches
 * (pointer-events, stretched links, 44px targets) follow absolute positioning
 * and the ways of hiding, whose positioned boxes they stack; the form states
 * that a learner cannot change from the preview follow the form styling track.
 * The pitfalls of scale and opacity and the comfort of what a press reaches
 * follow those two tracks; ARIA states follow the form states (both style a
 * state the markup carries); and the text effects follow the typesetting track.
 * Margin collapsing follows how widths are decided (both are box-model
 * basics); the nesting and cascade-layer practice tracks follow their basics.
 * White space follows the other text tracks, and the practice tracks for the
 * structural pseudo-classes and custom properties follow their basics.
 * The page grids (named lines, auto-fit, a footer at the bottom) follow grid
 * placement, and the card rows (flex and grid together) follow them, before
 * subgrid lines up what is inside the cards; container queries in practice
 * follow their basics. Attribute selectors in practice follow the list markers
 * (after generated content, whose external-link lesson uses one); logical
 * properties in practice follow writing modes, whose vertical text they
 * share; and the overflow clipping track follows sticky and scroll snap: its
 * sticky lesson scrolls the same way. Icons beside text follow the flex sizing
 * track (their buttons are inline-flex); fixed positioning follows absolute
 * positioning, whose containing blocks it contrasts; and sticky in practice
 * follows the sticky basics, with the same scroll set-up. The implicit grid
 * tracks follow the card rows; negative margins follow container queries in
 * practice (the breakout lesson uses cqi); and math functions in practice
 * come after the math functions they use.
 * Sibling functions come last but one: they use calc(), animations and
 * transforms from earlier tracks; the value functions (attr() with a type,
 * progress(), random()) follow them. Style queries follow container queries in practice, form
 * polish follows the form styling track, details follow the ARIA states, ruby
 * follows the text tracks, the first letter and line follow typesetting, easing
 * follows keyframes (with the same paused frames), user preferences follow the
 * entry animations, scroll polish follows scroll snap, content values follow the
 * list markers (their counters), and background boxes follow background images.
 * Anchors in practice follow the anchor basics, and the fine text adjustments
 * follow the first letter and line.
 * shape() follows the clip and mask basics, whose polygon() it extends; shadows,
 * blends and masks on cut-out shapes follow the filters; the text metrics follow
 * the fine text adjustments; motion paths follow easing (with the same paused
 * frames as the keyframes); and scroll-driven animations follow the entry
 * animations, since both decide when a keyframe animation runs.
 * Gradient borders and alpha() follow the background boxes, whose clip and
 * origin they use again; outlined text follows the text effects; fallbacks for
 * new CSS follow the feature queries; and copying, scaling and printing come
 * last, on their own.
 * English text inside a page follows the fine text adjustments (it narrows down
 * hyphens: auto); what a field tells the user follows the form states; moving
 * from page to page follows the entry animations; and contrast themes, notches
 * and what a finger or the caret does follow the user preferences.
 * SVG strokes, text and parts follow the text outlines (the first SVG strokes);
 * lh and rlh follow the icons, whose last lesson uses 1lh; Latin letters inside
 * Japanese text follow the Latin text track; and distances and directions follow
 * the maths in practice.
 *
 * This catalogue (titles, summaries, emoji and lesson titles) is all the first
 * screen needs, so it is the only content in the initial bundle. Each track's
 * lessons load with its module (see LOADERS); content.test.ts checks that the
 * two agree.
 */
export const TRACKS: readonly TrackMeta[] = [
  {
    id: "selectors",
    title: "セレクタの基礎",
    summary: "要素をどう狙うか。クラス・子孫・擬似クラスの基本。",
    emoji: "🎯",
    lessons: [
      { id: "selectors-class", title: "クラスで狙う" },
      { id: "selectors-descendant", title: "子孫セレクタで絞り込む" },
      { id: "selectors-first-child", title: "擬似クラス: :first-child" },
    ],
  },
  {
    id: "combinators",
    title: "結合子（> + ~）",
    summary: "> で直下の子、+ で直後の兄弟、~ で後ろのすべての兄弟を選び、HTML にクラスを足さずに狙いを絞る。",
    emoji: "🌳",
    lessons: [
      { id: "child-combinator", title: "直下の子だけ: 子結合子 >" },
      { id: "next-sibling", title: "直後の兄弟だけ: 次兄弟結合子 +" },
      { id: "subsequent-sibling", title: "後ろのすべての兄弟: 後続兄弟結合子 ~" },
    ],
  },
  {
    id: "structural-selectors",
    title: "何番目かで選ぶ（:nth-child・:last-child）",
    summary: ":nth-child(even) で 1 行おき、:last-child で最後だけ、:nth-child(-n + 3) で最初の 3 つを、クラスを足さずに選ぶ。",
    emoji: "🔢",
    lessons: [
      { id: "nth-child-even", title: "1 行おきに色を付ける: :nth-child(even)" },
      { id: "last-child", title: "最後だけ線を消す: :last-child" },
      { id: "nth-child-first-three", title: "最初の 3 つだけ: :nth-child(-n + 3)" },
    ],
  },
  {
    id: "nth-patterns",
    title: "何番目かの応用（of S・:only-child・:first-of-type）",
    summary: ":nth-child(even of :not([hidden])) で表示している行だけを 1 行おきに塗り、:only-child で 1 枚だけのときに全幅にし、:first-of-type で見出しのあとの最初の段落を選ぶ。",
    emoji: "🔁",
    lessons: [
      { id: "nth-child-of", title: "表示している行だけ数える: :nth-child(even of …)" },
      { id: "only-child", title: "1 つだけのときは広く: :only-child" },
      { id: "first-of-type", title: "見出しのあとの最初の段落: p:first-of-type" },
    ],
  },
  {
    id: "box-model",
    title: "ボックスモデル",
    summary: "content・padding・border・margin の4層を理解する。",
    emoji: "📦",
    lessons: [
      { id: "box-model-padding", title: "内側の余白: padding" },
      { id: "box-model-border", title: "枠線: border" },
      { id: "box-model-margin-auto", title: "外側の余白で中央寄せ: margin auto" },
    ],
  },
  {
    id: "sizing-basics",
    title: "幅の決まり方（box-sizing・width: auto・max-width: 100%）",
    summary: "box-sizing: border-box で余白と枠線を幅に含め、width: auto で margin のぶん自動で縮め、max-width: 100% で画像を枠に収める。",
    emoji: "↔️",
    lessons: [
      { id: "box-sizing", title: "余白と枠線を幅に含める: box-sizing: border-box" },
      { id: "width-auto", title: "margin のぶん自動で縮む: width: auto" },
      { id: "image-max-width", title: "画像を枠に収める: max-width: 100% と height: auto" },
    ],
  },
  {
    id: "margin-collapse",
    title: "マージンの相殺（兄弟・親子・flex と grid）",
    summary: "上下に並んだマージンが大きいほうだけになる相殺を知り、親を突き抜ける見出しのマージンを display: flow-root で中に収め、相殺しない flex の並びは gap で間をそろえる。",
    emoji: "🪜",
    lessons: [
      { id: "sibling-collapse", title: "16px + 16px が 16px になる: 兄弟のマージンの相殺" },
      { id: "parent-collapse", title: "親を突き抜けるマージン: display: flow-root で中に収める" },
      { id: "flex-no-collapse", title: "flex の中では相殺しない: gap で間をそろえる" },
    ],
  },
  {
    id: "inline-boxes",
    title: "行の中の箱（inline-block・画像のすき間・line-height）",
    summary: "inline-block で幅の効く部品を行に並べ、画像の下のすき間をなくし、単位なしの line-height で行の高さを文字に合わせる。",
    emoji: "🔤",
    lessons: [
      { id: "inline-block", title: "行に並べたまま幅を効かせる: inline-block" },
      { id: "image-gap", title: "画像の下のすき間をなくす: display: block" },
      { id: "unitless-line-height", title: "行の高さを文字に合わせる: 単位なしの line-height" },
    ],
  },
  {
    id: "units",
    title: "単位と関数値",
    summary: "% ・ clamp() ・ min() — 柔軟なサイズ指定。",
    emoji: "📐",
    lessons: [
      { id: "units-percent", title: "親に対する割合: %" },
      { id: "units-clamp", title: "下限・推奨・上限: clamp()" },
      { id: "units-min", title: "小さい方を採用: min()" },
    ],
  },
  {
    id: "relative-units",
    title: "単位の使い分け（calc()・rem・dvh）",
    summary: "calc() で単位を混ぜて計算し、rem で入れ子でも変わらない大きさに、dvh で画面の高さに合わせる。",
    emoji: "⚖️",
    lessons: [
      { id: "calc-columns", title: "gap を引いて 3 等分: calc()" },
      { id: "rem-nested", title: "入れ子でも同じ大きさ: rem" },
      { id: "dvh-height", title: "画面の残りの高さ: calc(100dvh - 56px)" },
    ],
  },
  {
    id: "inheritance",
    title: "継承とキーワード（inherit・currentColor・revert）",
    summary: "inherit で親の値を受け継ぎ、currentColor で文字の色を使い回し、revert でリセット前のブラウザの見た目に戻す。",
    emoji: "👪",
    lessons: [
      { id: "inherit-font", title: "フォームの文字をそろえる: font: inherit" },
      { id: "current-color", title: "文字の色を使い回す: currentColor" },
      { id: "revert-reset", title: "リセットを元に戻す: revert" },
    ],
  },
  {
    id: "custom-props",
    title: "カスタムプロパティ",
    summary: "CSS 変数で値を一元管理し、var() で再利用する。",
    emoji: "🎨",
    lessons: [
      { id: "custom-props-define", title: "変数を定義して使う: --x と var()" },
      { id: "custom-props-fallback", title: "フォールバック付き var()" },
    ],
  },
  {
    id: "custom-props-in-practice",
    title: "カスタムプロパティの応用（部品ごとの上書き・受け継ぎ・calc）",
    summary: "修飾クラスで変数だけを上書きして部品の色をまとめて変え、親に置いた変数を子に受け継がせてテーマを切り替え、calc() と組み合わせた余白の基準を 1 か所で変える。",
    emoji: "🧰",
    lessons: [
      { id: "custom-prop-override", title: "変数だけを上書きする: 修飾クラスで --btn-color を変える" },
      { id: "custom-prop-inherit", title: "親に置いて子が受け継ぐ: 区画ごとのテーマ色" },
      { id: "custom-prop-calc", title: "余白の基準を 1 か所で変える: calc(var(--space) * 2)" },
    ],
  },
  {
    id: "color",
    title: "色の指定",
    summary: "hsl() と oklch() — 直感的・知覚均等なモダンカラー。",
    emoji: "🌈",
    lessons: [
      { id: "color-hsl", title: "色相・彩度・明度: hsl()" },
      { id: "color-oklch", title: "知覚均等な色: oklch()" },
    ],
  },
  {
    id: "color-functions",
    title: "色の合成と派生",
    summary: "color-mix()・相対色・light-dark() — 1 つの色から配色を組み立てる。",
    emoji: "🧪",
    lessons: [
      { id: "color-mix", title: "色を混ぜる: color-mix()" },
      { id: "color-relative", title: "元の色から派生させる: 相対色構文" },
      { id: "color-light-dark", title: "明暗テーマを 1 行で: light-dark()" },
    ],
  },
  {
    id: "gradients",
    title: "グラデーション",
    summary: "repeating-linear-gradient・conic-gradient・in oklch で、しま模様や円グラフ、色の移り変わりを画像なしで。",
    emoji: "🌅",
    lessons: [
      { id: "gradient-stripes", title: "しま模様: repeating-linear-gradient()" },
      { id: "gradient-conic", title: "円グラフ: conic-gradient()" },
      { id: "gradient-oklch", title: "途中の色をくすませない: in oklch" },
    ],
  },
  {
    id: "backgrounds",
    title: "背景画像の置き方（background-size・background-position・重ね方）",
    summary: "background-size: cover で写真を枠いっぱいに広げ、no-repeat と位置・大きさでアイコンを 1 つだけ置き、背景を重ねて写真の上に色をかぶせる。",
    emoji: "🌄",
    lessons: [
      { id: "bg-cover", title: "写真で埋める: background-size: cover" },
      { id: "bg-icon", title: "アイコンを 1 つだけ置く: no-repeat と位置・大きさ" },
      { id: "bg-layers", title: "写真の上に色を重ねる: 背景を複数指定する" },
    ],
  },
  {
    id: "background-boxes",
    title: "背景の範囲（background-clip・文字の形の背景・background-origin）",
    summary: "background-clip で背景が枠線の下へ広がるのを止め、text の値で背景を文字の形に切り抜き、background-origin で背景の基準を padding の内側に動かす。",
    emoji: "🖌️",
    lessons: [
      { id: "background-clip", title: "背景を枠線の内側で止める: background-clip" },
      { id: "background-clip-text", title: "背景を文字の形に: background-clip: text" },
      { id: "background-origin", title: "背景の基準を動かす: background-origin" },
    ],
  },
  {
    id: "border-alpha",
    title: "グラデーションの縁と半透明（border-area・alpha()）",
    summary: "background-clip: border-area で背景を枠線の形だけに残し、alpha() で変数や文字の色から半透明の色を作る。2026 年に主要ブラウザがそろった書き方。",
    emoji: "💠",
    lessons: [
      { id: "background-border-area", title: "グラデーションを縁だけに: border-area" },
      { id: "alpha-tint", title: "変数の色を薄くする: alpha()" },
      { id: "alpha-current-color", title: "背景が変わっても合う区切り線: alpha() と currentColor" },
    ],
  },
  {
    id: "outline-shadow",
    title: "枠線と影（outline・box-shadow・border-radius）",
    summary: "outline で大きさを変えずに選択を示し、box-shadow を重ねて自然に浮かせ、border-radius で丸い写真とピル形のボタンを作る。",
    emoji: "🪄",
    lessons: [
      { id: "outline-selected", title: "大きさを変えずに線を引く: outline" },
      { id: "layered-shadow", title: "影を重ねて浮かせる: box-shadow" },
      { id: "border-radius-shapes", title: "丸い写真とピル形: border-radius" },
    ],
  },
  {
    id: "text-wrap",
    title: "読みやすい改行",
    summary: "text-wrap: balance / pretty で、見出しと本文の折り返しを整える。",
    emoji: "📝",
    lessons: [
      { id: "text-wrap-balance", title: "見出しの行をそろえる: text-wrap: balance" },
      { id: "text-wrap-pretty", title: "本文の最後の 1 語を救う: text-wrap: pretty" },
    ],
  },
  {
    id: "text-overflow",
    title: "文字のはみ出し",
    summary: "text-overflow・-webkit-line-clamp・overflow-wrap で、長いタイトルや文章、URL を枠に収める。",
    emoji: "📰",
    lessons: [
      { id: "overflow-ellipsis", title: "1 行で省略する: text-overflow: ellipsis" },
      { id: "overflow-line-clamp", title: "3 行で省略する: -webkit-line-clamp" },
      { id: "overflow-wrap-anywhere", title: "長い URL を折り返す: overflow-wrap: anywhere" },
    ],
  },
  {
    id: "typesetting",
    title: "文字の組み方（字下げ・ぶら下げ・下線の位置）",
    summary: "text-indent で段落の頭を 1 字下げ、負の text-indent で ※ の注記をぶら下げ、text-underline-offset でリンクの下線を文字から離す。",
    emoji: "✒️",
    lessons: [
      { id: "text-indent", title: "段落の頭を 1 字下げる: text-indent: 1em" },
      { id: "hanging-indent", title: "※ の注記をぶら下げる: 負の text-indent" },
      { id: "underline-offset", title: "下線を文字から離す: text-underline-offset" },
    ],
  },
  {
    id: "underline-details",
    title: "下線を使い分ける（波線・位置・途切れ）",
    summary: "見直してほしい所に波線を引く、小さな添え字に線が重ならないよう下げる、アンダーバーが読めるように線の途切れ方を変える。",
    emoji: "〰️",
    lessons: [
      { id: "underline-wavy", title: "見直しの印に波線を引く: text-decoration の 3 つの値" },
      { id: "underline-under", title: "添え字の下に線を引く: text-underline-position: under" },
      { id: "underline-skip-ink", title: "アンダーバーを読めるようにする: 下線を離して途切れさせない" },
    ],
  },
  {
    id: "first-letter",
    title: "段落の始まりを飾る（::first-letter・::first-line・::selection）",
    summary: "::first-letter で 1 文字目を大きく落とし、::first-line で 1 行目だけを変え、::selection で選択した文字の色を変える。どれも書ける値が限られる擬似要素を使い分ける。",
    emoji: "🅰️",
    lessons: [
      { id: "first-letter-drop-cap", title: "1 文字目を大きく: ::first-letter" },
      { id: "first-line", title: "1 行目だけ変える: ::first-line" },
      { id: "selection", title: "選択した文字の色: ::selection" },
    ],
  },
  {
    id: "text-fine",
    title: "文字の細かな調整（tabular-nums・line-break・hyphens）",
    summary: "font-variant-numeric: tabular-nums で数字の幅をそろえ、line-break: strict で小さな「っ」などの行頭を避け、hyphens: auto で英文を区切って折り返す。",
    emoji: "🔬",
    lessons: [
      { id: "tabular-nums", title: "数字の幅をそろえる: font-variant-numeric" },
      { id: "line-break-strict", title: "行頭の小さな文字を避ける: line-break" },
      { id: "hyphens-auto", title: "英文を区切って折り返す: hyphens" },
    ],
  },
  {
    id: "latin-text",
    title: "英文と記号の見た目（hyphenate-limit-chars・small-caps・font-synthesis）",
    summary: "短い単語まで区切らない、大文字の略語を文になじませる、日本語をむりに斜めにしない。欧文が混じる文を整える。",
    emoji: "🔡",
    lessons: [
      { id: "hyphenate-limit-chars", title: "短い単語は区切らない: hyphenate-limit-chars" },
      { id: "all-small-caps", title: "大文字の略語を文になじませる: font-variant-caps" },
      { id: "font-synthesis-style", title: "日本語をむりに斜めにしない: font-synthesis-style" },
    ],
  },
  {
    id: "mixed-text",
    title: "和文と英数字を混ぜる（text-autospace・font-family の順番）",
    summary: "漢字やかなと英数字のあいだを少しあける、型番ではあけない、英数字だけ別の書体にする。日本語の文によくある混ぜ書きを整える。",
    emoji: "🈴",
    lessons: [
      { id: "text-autospace-normal", title: "和文と英数字のあいだを少しあける: text-autospace" },
      { id: "text-autospace-off", title: "型番ではあけない: text-autospace: no-autospace" },
      { id: "font-latin-first", title: "英数字だけ別の書体にする: font-family の順番" },
    ],
  },
  {
    id: "text-metrics",
    title: "文字の高さに合わせる（text-box・cap・font-size-adjust）",
    summary: "行の高さに含まれる上下のすき間を text-box で切り取り、アイコンを大文字の高さ（1cap）にそろえ、書体が混ざっても小文字の高さを font-size-adjust でそろえる。",
    emoji: "🎩",
    lessons: [
      { id: "text-box-trim", title: "文字の上下のすき間を切り取る: text-box" },
      { id: "cap-unit-icon", title: "大文字の高さにそろえる: cap" },
      { id: "font-size-adjust-mixed", title: "混ざった書体の大きさをそろえる: font-size-adjust" },
    ],
  },
  {
    id: "text-effects",
    title: "文字の飾り（text-shadow・傍点・大文字）",
    summary: "text-shadow で明るい背景の上の白い文字を読みやすくし、text-emphasis で強調したい語に傍点を付け、text-transform と letter-spacing で英字の小見出しを大文字にそろえる。",
    emoji: "🔠",
    lessons: [
      { id: "text-shadow", title: "明るい背景の上の白い文字に: text-shadow" },
      { id: "text-emphasis", title: "強調したい語に傍点を: text-emphasis" },
      { id: "text-transform", title: "英字の小見出しを大文字に: text-transform と letter-spacing" },
    ],
  },
  {
    id: "text-outline",
    title: "文字の縁取り（-webkit-text-stroke・paint-order）",
    summary: "-webkit-text-stroke で線だけの透けた文字を作り、paint-order で縁を文字の後ろへ回して、写真やグラフの上でも読める文字にする。",
    emoji: "🖍️",
    lessons: [
      { id: "text-stroke-hollow", title: "線だけの透けた文字: -webkit-text-stroke" },
      { id: "paint-order-text", title: "縁を文字の後ろへ回す: paint-order" },
      { id: "paint-order-svg", title: "グラフの線に重なった文字を読ませる: SVG の stroke" },
    ],
  },
  {
    id: "svg-strokes",
    title: "SVG の線（stroke-dasharray・vector-effect）",
    summary: "見込みの線を破線に、達成率を輪の長さに、引きのばしたグラフの線を同じ太さに。画像を作り直さず、CSS で線を整える。",
    emoji: "📈",
    lessons: [
      { id: "stroke-dash-forecast", title: "見込みの線を破線にする: stroke-dasharray" },
      { id: "stroke-ring", title: "達成率を輪の長さで見せる: stroke-dasharray と pathLength" },
      { id: "non-scaling-stroke", title: "引きのばしても線の太さを保つ: vector-effect" },
    ],
  },
  {
    id: "svg-in-css",
    title: "SVG の文字と部品（text-anchor・transform-box・fill）",
    summary: "輪の真ん中に数字を置く、部品をその場で回す、属性で付いた色を変える。HTML の要素とは勝手が違うところを押さえる。",
    emoji: "⚙️",
    lessons: [
      { id: "svg-text-center", title: "輪の真ん中に数字を置く: text-anchor と dominant-baseline" },
      { id: "svg-transform-box", title: "部品をその場で回す: transform-box: fill-box" },
      { id: "svg-fill-override", title: "属性で付いた色を CSS で変える: fill" },
    ],
  },
  {
    id: "white-space",
    title: "空白と改行（pre-line・nowrap・tab-size）",
    summary: "white-space: pre-line で HTML の改行を表示に残し、nowrap で値段を途中で折り返さず、tab-size でコードのタブの幅を詰める。",
    emoji: "↩️",
    lessons: [
      { id: "white-space-pre-line", title: "HTML の改行をそのまま: white-space: pre-line" },
      { id: "white-space-nowrap", title: "値段を途中で折り返さない: white-space: nowrap" },
      { id: "tab-size", title: "コードのタブの幅を詰める: tab-size" },
    ],
  },
  {
    id: "ruby",
    title: "ふりがな（ruby-position・ruby-align・行の間隔）",
    summary: "ruby-position でふりがなを下に置き、ruby-align で親文字より長いふりがなの寄せ方を決め、line-height でふりがなのある行だけ間隔が広がるのを防ぐ。",
    emoji: "🏯",
    lessons: [
      { id: "ruby-position", title: "ふりがなを下に: ruby-position" },
      { id: "ruby-align", title: "長いふりがなの寄せ方: ruby-align" },
      { id: "ruby-line-height", title: "ふりがなの行だけ広がらないように: line-height" },
    ],
  },
  {
    id: "modern-selectors",
    title: "モダンセレクタ",
    summary: ":has() と :is() — 親を狙う / まとめて狙う新しい武器。",
    emoji: "✨",
    lessons: [
      { id: "modern-has", title: "親を狙う: :has()" },
      { id: "modern-is", title: "まとめて狙う: :is()" },
    ],
  },
  {
    id: "has-patterns",
    title: ":has() の応用",
    summary: ":has() で、後ろに続く要素・子の数・中身がないことに応じて、HTML を変えずにスタイルを切り替える。",
    emoji: "🔗",
    lessons: [
      { id: "has-sibling", title: "後ろの要素で選ぶ: :has(+ …)" },
      { id: "has-quantity", title: "数に応じて切り替える: :has(> :nth-child(n))" },
      { id: "has-empty", title: "ないときだけ表示する: :not(:has())" },
    ],
  },
  {
    id: "specificity",
    title: "詳細度（ID・クラス・:where()・:is()）",
    summary: "ID・クラス・要素の 3 つの数で詳細度を比べ、:where() で土台の詳細度を 0 にし、:is() がいちばん強い引数の詳細度になることを知って、!important なしで上書きする。",
    emoji: "🥇",
    lessons: [
      { id: "specificity-columns", title: "どちらが勝つか: 詳細度の比べ方" },
      { id: "where-zero", title: "上書きしやすい土台: :where() で詳細度を 0 に" },
      { id: "is-specificity", title: ":is() の詳細度は、中でいちばん強いもの" },
    ],
  },
  {
    id: "generated-content",
    title: "生成コンテンツ（::before・::after）",
    summary: "::before と ::after で HTML にない飾りや印を足し、属性セレクタで付ける相手を選び、CSS カウンターで番号を振る。",
    emoji: "🔖",
    lessons: [
      { id: "before-content", title: "飾りを足す: ::before と content" },
      { id: "after-attribute", title: "外部リンクに印を付ける: [href^=…]::after" },
      { id: "counter-chapters", title: "番号を自動で振る: counter-reset と counter()" },
    ],
  },
  {
    id: "nested-numbers",
    title: "番号の振り方をもっと（counters()・counter-set）",
    summary: "手順の中の手順に「2-1」と番号を振る、途中の巻を飛ばして 10 から続ける、3 位から 1 位へ数え下ろす。どれも HTML に数字を書かずにできる。",
    emoji: "🪹",
    lessons: [
      { id: "counters-nested", title: "2-1、2-2 と入れ子に振る: counters()" },
      { id: "counter-set-jump", title: "途中から 10 に飛ばす: counter-set" },
      { id: "counter-countdown", title: "3 位から数え下ろす: 負の counter-increment" },
    ],
  },
  {
    id: "list-markers",
    title: "リストの印（消す・変える・中に入れる）",
    summary: "list-style: none と余白のリセットでメニューの点を消し、list-style-type に文字列を指定して印を変え、list-style-position: inside で印を文字といっしょに並べる。",
    emoji: "📋",
    lessons: [
      { id: "list-style-none", title: "メニューの点と字下げを消す: list-style: none" },
      { id: "list-style-string", title: "印を文字に変える: list-style-type: \"✓ \"" },
      { id: "list-style-inside", title: "印を文字といっしょに並べる: list-style-position: inside" },
    ],
  },
  {
    id: "content-values",
    title: "content の値（attr()・quotes・@counter-style）",
    summary: "attr() で属性の値を表示し、quotes で <q> の括弧を日本語のかぎ括弧にし、@counter-style で ① ② ③ のような番号の形を自分で定義する。",
    emoji: "💬",
    lessons: [
      { id: "attr-content", title: "属性の値を表示する: attr()" },
      { id: "quotes-property", title: "括弧を決める: quotes" },
      { id: "counter-style", title: "番号の形を作る: @counter-style" },
    ],
  },
  {
    id: "attribute-selectors",
    title: "属性セレクタの応用（$= と i・~=・:lang()）",
    summary: "[href$=\".pdf\" i] で大文字の拡張子もまとめて選び、~= で空白で区切った語を 1 つずつ調べ、:lang(en) で親から受け継いだ言語も選ぶ。",
    emoji: "🔍",
    lessons: [
      { id: "attr-ends-with-i", title: "拡張子で印を付ける: [href$=\".pdf\" i]" },
      { id: "attr-word", title: "空白で区切った語で選ぶ: [data-tags~=\"sale\"]" },
      { id: "lang-pseudo", title: "言語で選ぶ: :lang(en)" },
    ],
  },
  {
    id: "nesting",
    title: "ネスト",
    summary: "& を使って入れ子でルールを書く（プリプロセッサ不要）。",
    emoji: "🪆",
    lessons: [
      { id: "nesting-amp", title: "入れ子で書く: & とネスト" },
    ],
  },
  {
    id: "nesting-in-practice",
    title: "ネストの応用（& とスペース・入れ子の @media・後ろに付ける &）",
    summary: "&.is-active と & .is-active の違いを知り、@media をルールの中に入れ子で書き、.is-dark & のように & を後ろに付けて親の状態でスタイルを変える。",
    emoji: "🪺",
    lessons: [
      { id: "nesting-compound", title: "& のあとのスペースで変わる: &.is-active" },
      { id: "nesting-media", title: "@media もルールの中に: 入れ子の @media" },
      { id: "nesting-append", title: "親の状態で変える: .is-dark & と後ろに付ける &" },
    ],
  },
  {
    id: "scope",
    title: "スコープ付きスタイル",
    summary: "@scope で、スタイルが届く範囲を DOM の部分木に区切る。",
    emoji: "🔭",
    lessons: [
      { id: "scope-root", title: "範囲を決める: @scope (ルート)" },
      { id: "scope-donut", title: "穴のあいた範囲: @scope (…) to (…)" },
      { id: "scope-proximity", title: "近いほうが勝つ: スコープの近さ" },
    ],
  },
  {
    id: "flexbox",
    title: "Flexbox",
    summary: "1次元レイアウトの定番。主軸と交差軸で要素をそろえる。",
    emoji: "🪡",
    lessons: [
      { id: "flexbox-justify-center", title: "主軸でそろえる: justify-content" },
      { id: "flexbox-align-center", title: "交差軸でそろえる: align-items" },
      { id: "flexbox-place-center", title: "完全中央: justify-content × align-items" },
      { id: "flexbox-row", title: "横一列に並べる: display: flex" },
      { id: "flexbox-grow", title: "余白を埋める: flex: 1" },
      { id: "flexbox-gap", title: "間隔を空ける: gap" },
    ],
  },
  {
    id: "flex-patterns",
    title: "Flexbox の応用",
    summary: "flex-wrap で折り返し、flex-shrink: 0 で縮みを止め、margin-left: auto で 1 つだけ端に寄せる。",
    emoji: "🧵",
    lessons: [
      { id: "flex-wrap", title: "折り返して並べる: flex-wrap" },
      { id: "flex-shrink", title: "縮ませない: flex-shrink: 0" },
      { id: "flex-auto-margin", title: "1 つだけ右端へ: margin-left: auto" },
    ],
  },
  {
    id: "flex-sizing",
    title: "flex の伸び方と順番（flex の比・flex-basis・order）",
    summary: "flex の数で幅を 2:1 に分け、flex-basis を基準に折り返して行を埋め、order で見た目の順番だけを入れ替える。",
    emoji: "🎚️",
    lessons: [
      { id: "flex-ratio", title: "幅を 2:1 に分ける: flex: 2 と flex: 1" },
      { id: "flex-basis-wrap", title: "基準の幅で折り返して埋める: flex: 1 1 140px" },
      { id: "flex-order", title: "見た目の順番だけ入れ替える: order" },
    ],
  },
  {
    id: "icon-alignment",
    title: "アイコンと文字（inline-flex・em・1 行目にそろえる）",
    summary: "inline-flex と align-items: center でボタンのアイコンと文字の中心をそろえ、1em でアイコンを文字の大きさに合わせ、複数行の文では 1 行目の真ん中にアイコンを置く。",
    emoji: "🔔",
    lessons: [
      { id: "inline-flex-icon", title: "アイコンと文字の中心をそろえる: inline-flex" },
      { id: "icon-em", title: "アイコンを文字の大きさに合わせる: 1em" },
      { id: "icon-first-line", title: "複数行の文の 1 行目にそろえる: flex-start と 1lh" },
    ],
  },
  {
    id: "line-rhythm",
    title: "行の高さをものさしにする（lh・rlh）",
    summary: "「3 行分の高さ」「1 行ごとの罫線」「2 行分の見出し」を、px に直さずそのまま書く。文字の大きさが変わってもずれない。",
    emoji: "📓",
    lessons: [
      { id: "lh-preview", title: "ちょうど 3 行分だけ見せる: max-height: 3lh" },
      { id: "lh-ruled-paper", title: "罫線を文字の行に合わせる: background-size: 100% 1lh" },
      { id: "rlh-heading", title: "見出しのあとも行をそろえる: rlh" },
    ],
  },
  {
    id: "grid",
    title: "Grid",
    summary: "2次元レイアウト。行と列のトラックで自在に配置する。",
    emoji: "🧱",
    lessons: [
      { id: "grid-three-columns", title: "列を作る: grid-template-columns" },
      { id: "grid-fr-ratio", title: "比率で分ける: fr 単位" },
      { id: "grid-gap", title: "すき間を空ける: gap" },
      { id: "grid-areas", title: "領域で組む: grid-template-areas" },
    ],
  },
  {
    id: "grid-alignment",
    title: "グリッドでそろえる",
    summary: "place-items・place-self・place-content で、セルの中の位置と、トラック全体の位置をそろえる。",
    emoji: "🔲",
    lessons: [
      { id: "grid-place-items", title: "セルの中央に置く: place-items" },
      { id: "grid-place-self", title: "1 つだけ別の位置に: place-self" },
      { id: "grid-place-content", title: "トラック全体を動かす: place-content" },
    ],
  },
  {
    id: "grid-patterns",
    title: "グリッドの応用",
    summary: "repeat(auto-fill, minmax()) で列の数を幅に任せ、grid-column: 1 / -1 で行いっぱいに広げ、minmax(0, 1fr) で列の広がりを止める。",
    emoji: "🍱",
    lessons: [
      { id: "grid-auto-fill", title: "列の数を幅に任せる: repeat(auto-fill, minmax())" },
      { id: "grid-full-row", title: "行いっぱいに広げる: grid-column: 1 / -1" },
      { id: "grid-minmax-zero", title: "1fr が広がるのを止める: minmax(0, 1fr)" },
    ],
  },
  {
    id: "grid-placement",
    title: "グリッドの配置（span・dense・同じマスに重ねる）",
    summary: "span で 1 枚だけ大きくし、grid-auto-flow: dense ですき間を埋め、同じマスに置いて写真とキャプションを重ねる。",
    emoji: "🔳",
    lessons: [
      { id: "grid-span", title: "1 枚だけ大きくする: grid-column: span 2" },
      { id: "grid-dense", title: "すき間を埋める: grid-auto-flow: dense" },
      { id: "grid-overlap", title: "同じマスに重ねる: grid-area: 1 / 1" },
    ],
  },
  {
    id: "grid-layouts",
    title: "ページのグリッド（名前付きの線・auto-fit・下端のフッター）",
    summary: "名前を付けた線で本文・少し広い範囲・全幅を使い分け、auto-fit で少ないカードを行いっぱいに広げ、auto 1fr auto でフッターを画面の下端に置く。",
    emoji: "🗺️",
    lessons: [
      { id: "named-lines", title: "名前付きの線で幅を使い分ける: grid-column: wide" },
      { id: "auto-fit", title: "少ないカードを広げる: auto-fill と auto-fit" },
      { id: "sticky-footer", title: "フッターを下端に: grid-template-rows: auto 1fr auto" },
    ],
  },
  {
    id: "card-rows",
    title: "カードの並び（ボタンを下端に・高さをそろえる・最後の行）",
    summary: "縦向きの flex と margin-top: auto でボタンを下端にそろえ、li に包まれたカードを li いっぱいに伸ばし、space-between で離れる最後の行を gap で左から詰める。",
    emoji: "🃏",
    lessons: [
      { id: "push-footer", title: "ボタンを下端にそろえる: margin-top: auto" },
      { id: "stretch-cards", title: "li に包んだカードの高さをそろえる: li もグリッドに" },
      { id: "last-row", title: "最後の行が離れる: space-between の代わりに gap" },
    ],
  },
  {
    id: "grid-implicit",
    title: "グリッドの暗黙のトラック（横に流す・-1 が届かない・伸びる行）",
    summary: "grid-auto-flow: column で自動で足される列に横に流し、-1 が明示的な線までしか届かないことを span で補い、高さのある箱で伸びる auto の行を align-content: start で詰める。",
    emoji: "🛤️",
    lessons: [
      { id: "auto-flow-column", title: "横 1 列に流す: grid-auto-flow: column" },
      { id: "minus-one-explicit", title: "-1 が届かない: grid-row: 1 / span 3" },
      { id: "rows-stretch", title: "高さのある箱で行が伸びる: align-content: start" },
    ],
  },
  {
    id: "subgrid",
    title: "サブグリッド",
    summary: "入れ子のグリッドを親のトラックにそろえる subgrid。",
    emoji: "🧩",
    lessons: [
      { id: "subgrid-columns", title: "親の列にそろえる: grid-template-columns: subgrid" },
      { id: "subgrid-rows", title: "カードの中身をそろえる: grid-template-rows: subgrid" },
    ],
  },
  {
    id: "intrinsic-sizing",
    title: "中身に合わせた幅",
    summary: "max-content・min-content・fit-content で、要素の幅を中身の長さから決める。",
    emoji: "📏",
    lessons: [
      { id: "size-max-content", title: "折り返さない幅: max-content" },
      { id: "size-min-content", title: "いちばん狭い幅: min-content" },
      { id: "size-fit-content", title: "はみ出さずに中身の幅に: fit-content" },
    ],
  },
  {
    id: "multicol",
    title: "段組み（multi-column）",
    summary: "columns で中身を段に流し、column-gap・column-span・break-inside で段の間隔・またぎ・途切れを整える。",
    emoji: "🗞️",
    lessons: [
      { id: "multicol-columns", title: "段組みにする: columns" },
      { id: "multicol-span", title: "段をまたぐ見出し: column-span" },
      { id: "multicol-break", title: "途中で段を変えない: break-inside" },
    ],
  },
  {
    id: "tables",
    title: "表のレイアウト（table）",
    summary: "border-collapse で枠線を 1 本に、table-layout: fixed で列幅をそろえ、caption-side で表題を下に。",
    emoji: "📊",
    lessons: [
      { id: "table-collapse", title: "枠線を 1 本にまとめる: border-collapse" },
      { id: "table-fixed", title: "列幅をそろえる: table-layout: fixed" },
      { id: "table-caption", title: "表題を下に置く: caption-side" },
    ],
  },
  {
    id: "logical-props",
    title: "論理プロパティ",
    summary: "left/right ではなく inline/block で、書字方向に強いCSS。",
    emoji: "🧭",
    lessons: [
      { id: "logical-padding", title: "block と inline: padding-block / padding-inline" },
      { id: "logical-margin-auto", title: "margin-inline: auto で中央寄せ" },
    ],
  },
  {
    id: "writing-modes",
    title: "縦書き",
    summary: "writing-mode・text-orientation・text-combine-upright で、日本語の縦組みを CSS で。",
    emoji: "📜",
    lessons: [
      { id: "writing-vertical", title: "縦書きにする: writing-mode: vertical-rl" },
      { id: "writing-orientation", title: "略語を立てる: text-orientation" },
      { id: "writing-tcy", title: "縦中横: text-combine-upright" },
    ],
  },
  {
    id: "logical-props-in-practice",
    title: "論理プロパティの応用（縦書き・右から左）",
    summary: "border-inline-start で縦書きでも行の始まりに線を引き、text-align: start で右から左の言語を行の始まりにそろえ、inline-size で横書きと縦書きの行の長さを 1 つの指定で決める。",
    emoji: "🌐",
    lessons: [
      { id: "border-inline-start", title: "縦書きでも行の始まりに線を: border-inline-start" },
      { id: "text-align-start", title: "右から左の言語も行の始まりに: text-align: start" },
      { id: "inline-size", title: "横書きと縦書きで行の長さをそろえる: inline-size" },
    ],
  },
  {
    id: "mixed-direction",
    title: "右から左の言葉が混ざるとき（:dir()・unicode-bidi）",
    summary: "アラビア語のように右から左へ書く言葉が、日本語の画面に入ってきたとき。矢印の向き、名前の後ろの数字、行ごとの始まりを直す。",
    emoji: "🔀",
    lessons: [
      { id: "dir-arrow", title: "文字の向きで矢印を返す: :dir()" },
      { id: "bidi-isolate", title: "名前と数字の順番を守る: unicode-bidi: isolate" },
      { id: "bidi-plaintext", title: "行ごとに向きを決める: unicode-bidi: plaintext" },
    ],
  },
  {
    id: "positioning",
    title: "絶対配置（absolute・inset）",
    summary: "position: absolute と inset・論理的な inset で、要素を基準の箱の角や全体にぴたりと重ねる。",
    emoji: "📍",
    lessons: [
      { id: "position-relative", title: "基準の箱を決める: position: relative" },
      { id: "position-inset", title: "四辺をまとめて指定する: inset" },
      { id: "position-logical", title: "書字方向に合わせる: inset-inline-end" },
    ],
  },
  {
    id: "fixed-position",
    title: "画面に固定する（fixed・will-change の落とし穴・固定ヘッダーの下）",
    summary: "position: fixed で購入バーを画面の下端に固定し、will-change: transform の祖先に閉じ込められたバーを外に出し、固定ヘッダーの下から本文を始める。",
    emoji: "🧷",
    lessons: [
      { id: "fixed-bar", title: "画面の下に固定する: position: fixed" },
      { id: "fixed-will-change", title: "fixed が箱に閉じ込められる: will-change と transform" },
      { id: "fixed-header-offset", title: "固定ヘッダーの下から本文を始める: padding-top" },
    ],
  },
  {
    id: "hiding",
    title: "隠し方の使い分け（visibility・hidden・visually-hidden）",
    summary: "visibility で場所を残して隠し、hidden 属性を display で打ち消さないようにし、読み上げには残して見た目だけ消す。",
    emoji: "🙈",
    lessons: [
      { id: "visibility-hidden", title: "場所を残して隠す: visibility: hidden" },
      { id: "hidden-attribute", title: "hidden 属性を効かせる: [hidden] { display: none }" },
      { id: "visually-hidden", title: "読み上げには残す: visually-hidden" },
    ],
  },
  {
    id: "stacking",
    title: "重なり順（z-index・重ね合わせコンテキスト・isolation）",
    summary: "z-index で後ろの要素に隠れたメニューを手前に出し、重ね合わせコンテキストの中では z-index を大きくしても外に勝てないことを知り、isolation: isolate で飾りを文字の下に置く。",
    emoji: "📚",
    lessons: [
      { id: "z-index-order", title: "後ろの要素に隠れたメニューを出す: z-index" },
      { id: "stacking-context", title: "z-index: 999 でも出ない: 重ね合わせコンテキスト" },
      { id: "isolation-isolate", title: "飾りを背景の上・文字の下に: isolation: isolate" },
    ],
  },
  {
    id: "hit-areas",
    title: "押せる範囲（pointer-events・カード全体のリンク・44px）",
    summary: "pointer-events: none で飾りの下のボタンを押せるようにし、リンクの ::after をカード全体に広げ、padding で小さなアイコンのボタンを 44px 四方に広げる。",
    emoji: "👆",
    lessons: [
      { id: "pointer-events-none", title: "飾りの下のボタンを押せるように: pointer-events: none" },
      { id: "stretched-link", title: "カード全体をリンクに: ::after を inset: 0 で広げる" },
      { id: "tap-target", title: "押せる範囲を広げる: padding で 44px 四方に" },
    ],
  },
  {
    id: "stacking-effects",
    title: "重なりの落とし穴（scale・opacity）",
    summary: "scale で大きくしても重なり順は変わらないことを知り、opacity が作る重ね合わせコンテキストから吹き出しを出し、opacity: 0 で隠したメニューが押せてしまうのを止める。",
    emoji: "🎭",
    lessons: [
      { id: "scale-stacking", title: "大きくしても後ろに隠れる: scale と z-index" },
      { id: "opacity-stacking", title: "半透明の箱に閉じ込められる: opacity" },
      { id: "opacity-zero-click", title: "見えないのに押せる: opacity: 0 と visibility" },
    ],
  },
  {
    id: "tap-comfort",
    title: "押しやすさの工夫（行全体のリンク・リンクの上のボタン・上下の余白）",
    summary: "リンクを display: block にしてメニューの行全体を押せるようにし、カード全体に広げたリンクの上に保存ボタンを出し、上下の padding で文中のリンクの押せる範囲を行の高さを変えずに広げる。",
    emoji: "🛟",
    lessons: [
      { id: "block-links", title: "行全体を押せるメニュー: リンクを display: block に" },
      { id: "button-over-link", title: "広げたリンクの上にボタンを出す: position と z-index" },
      { id: "inline-link-padding", title: "行の高さを変えずに押せる範囲を広げる: 文中のリンクの上下の padding" },
    ],
  },
  {
    id: "shapes",
    title: "回り込みと図形（float・shape-outside）",
    summary: "float で文章を写真の横に流し、shape-outside で円に沿わせ、shape-margin で余白を取る。",
    emoji: "🫧",
    lessons: [
      { id: "float-left", title: "文章を回り込ませる: float" },
      { id: "shape-circle", title: "丸い写真に沿わせる: shape-outside: circle()" },
      { id: "shape-margin", title: "図形の外側に余白を取る: shape-margin" },
    ],
  },
  {
    id: "formatting-contexts",
    title: "フロートを囲む・下げる（flow-root・clear・display: contents）",
    summary: "display: flow-root で float を囲み、clear で float の下から始め、display: contents で入れ物の箱をなくす。",
    emoji: "🧺",
    lessons: [
      { id: "flow-root", title: "float を囲む: display: flow-root" },
      { id: "clear-float", title: "float の下から始める: clear" },
      { id: "display-contents", title: "入れ物の箱をなくす: display: contents" },
    ],
  },
  {
    id: "aspect-ratio",
    title: "アスペクト比",
    summary: "aspect-ratio で幅から高さを自動計算する。",
    emoji: "🖼️",
    lessons: [
      { id: "aspect-ratio-16-9", title: "16:9 を保つ: aspect-ratio" },
      { id: "aspect-ratio-square", title: "正方形を保つ: aspect-ratio: 1" },
    ],
  },
  {
    id: "object-fit",
    title: "画像の収め方",
    summary: "object-fit と object-position で、縦横比の違う写真やロゴを、ゆがめずに枠へ収める。",
    emoji: "🏞️",
    lessons: [
      { id: "fit-cover", title: "ゆがめずに切り抜く: object-fit: cover" },
      { id: "fit-position", title: "見せる位置を選ぶ: object-position" },
      { id: "fit-contain", title: "切らずに全体を収める: object-fit: contain" },
    ],
  },
  {
    id: "anchor-positioning",
    title: "アンカーポジショニング",
    summary: "要素を別の要素に結びつけて配置する。ツールチップやメニューが CSS だけで。",
    emoji: "⚓",
    lessons: [
      { id: "anchor-position-area", title: "アンカーに結びつける: anchor-name と position-area" },
      { id: "anchor-function", title: "辺を合わせる: anchor() 関数" },
      { id: "anchor-try-fallbacks", title: "はみ出したら反転: position-try-fallbacks" },
    ],
  },
  {
    id: "anchor-in-practice",
    title: "アンカーの応用（anchor-center・anchor-size()・2 つのアンカー）",
    summary: "justify-self: anchor-center でアンカーの中央にそろえ、anchor-size() でメニューの幅をボタンに合わせ、anchor() に名前を書いて 2 つのアンカーの間に線を渡す。",
    emoji: "🪝",
    lessons: [
      { id: "anchor-center", title: "アンカーの中央にそろえる: anchor-center" },
      { id: "anchor-size", title: "アンカーの幅に合わせる: anchor-size()" },
      { id: "anchor-two-names", title: "2 つのアンカーをつなぐ: anchor(--名前 辺)" },
    ],
  },
  {
    id: "scroll-areas",
    title: "スクロールする領域（max-height・overflow-x・min-height: 0）",
    summary: "max-height と overflow で高さに上限を付けてスクロールさせ、広い表は横にスクロールさせ、flex の中では min-height: 0 で縮められるようにする。",
    emoji: "🧻",
    lessons: [
      { id: "max-height-scroll", title: "高さに上限を付けてスクロール: max-height と overflow-y" },
      { id: "overflow-x-table", title: "広い表を横にスクロール: overflow-x: auto" },
      { id: "flex-min-height", title: "flex の中でスクロールさせる: min-height: 0" },
    ],
  },
  {
    id: "sticky",
    title: "スクロール追従（sticky）",
    summary: "position: sticky で、見出しや表の列をスクロールしても画面の端に残す。",
    emoji: "📌",
    lessons: [
      { id: "sticky-header", title: "見出しを上に残す: position: sticky" },
      { id: "sticky-column", title: "表の 1 列目を残す: left: 0" },
      { id: "sticky-sidebar", title: "グリッドの中で追従させる: align-self" },
    ],
  },
  {
    id: "sticky-in-practice",
    title: "スクロール追従の応用（下に貼り付ける・2 段の見出し・親の箱）",
    summary: "bottom: 0 で合計を下に貼り付け、top に上の見出しの高さを書いて 2 段に重ね、sticky が親の箱の中でしか動けないことを知って、横並びの箱ごと貼り付ける。",
    emoji: "🗒️",
    lessons: [
      { id: "sticky-bottom", title: "下に貼り付ける: position: sticky と bottom: 0" },
      { id: "sticky-stacked", title: "2 段に重ねる: top に上の見出しの高さ" },
      { id: "sticky-parent-box", title: "親の箱が小さいと止まらない: 横並びの箱ごと貼り付ける" },
    ],
  },
  {
    id: "scroll-snap",
    title: "スクロールスナップ",
    summary: "スクロールが止まる位置を、要素の端や中央にぴたりと合わせる。",
    emoji: "🧲",
    lessons: [
      { id: "snap-type-align", title: "カルーセルを止める: scroll-snap-type と scroll-snap-align" },
      { id: "snap-padding", title: "固定ヘッダーの下に止める: scroll-padding" },
      { id: "snap-stop-always", title: "1 枚ずつ必ず止める: scroll-snap-stop" },
    ],
  },
  {
    id: "scroll-polish",
    title: "スクロールの仕上げ（overscroll-behavior・scrollbar-gutter・scrollbar-color・overflow-anchor）",
    summary: "overscroll-behavior で端まで来たスクロールが背後へ伝わるのを止め、scrollbar-gutter でスクロールバーの場所を空けておき、scrollbar-width と scrollbar-color で太さと色を決め、overflow-anchor で新しいメッセージが見える位置にとどめる。",
    emoji: "🛝",
    lessons: [
      { id: "overscroll-behavior", title: "背後のページを動かさない: overscroll-behavior" },
      { id: "scrollbar-gutter", title: "バーの場所を空けておく: scrollbar-gutter" },
      { id: "scrollbar-color", title: "細く、色を合わせる: scrollbar-width と scrollbar-color" },
      { id: "overflow-anchor-pin", title: "新しいメッセージを見える位置に: overflow-anchor" },
    ],
  },
  {
    id: "overflow-clip",
    title: "はみ出しの切り取り（overflow: clip と hidden の違い）",
    summary: "overflow-x: hidden で縦まで切れるのを overflow-x: clip で防ぎ、sticky を止めずに切り取り、clip では囲めない float を display: flow-root で囲む。",
    emoji: "📎",
    lessons: [
      { id: "overflow-x-clip", title: "横だけ切る: overflow-x: clip" },
      { id: "clip-keeps-sticky", title: "sticky を止めずに切る: overflow: clip" },
      { id: "clip-flow-root", title: "clip では float を囲めない: display: flow-root と組む" },
    ],
  },
  {
    id: "media-queries",
    title: "メディアクエリ",
    summary: "画面幅に応じてスタイルを切り替える、レスポンシブの基本。",
    emoji: "📱",
    lessons: [
      { id: "media-max-width", title: "狭い画面で切り替える: @media (max-width)" },
      { id: "media-min-width", title: "広い画面で切り替える: @media (min-width)" },
    ],
  },
  {
    id: "container-queries",
    title: "コンテナクエリ",
    summary: "画面ではなく“親の幅”で切り替える、真の部品レスポンシブ。",
    emoji: "🪟",
    lessons: [
      { id: "cq-container-type", title: "コンテナにする: container-type" },
      { id: "cq-query", title: "親の幅で切り替える: @container" },
    ],
  },
  {
    id: "container-queries-in-practice",
    title: "コンテナクエリの応用（cqi・container-name・幅がつぶれる落とし穴）",
    summary: "cqi でカードの幅に合わせて文字を大きくし、container-name で入れ子の外側のコンテナを名指しし、コンテナにしてつぶれた幅を明示して直す。",
    emoji: "🥡",
    lessons: [
      { id: "cq-units", title: "カードの幅に合わせる: cqi 単位" },
      { id: "container-name", title: "外側のコンテナを名指しする: container-name" },
      { id: "inline-size-zero", title: "コンテナにしたら幅がつぶれた: 幅を明示する" },
    ],
  },
  {
    id: "style-queries",
    title: "値で切り替える部品（style() クエリ・contrast-color()）",
    summary: "@container style() でカスタムプロパティの値に応じて中の要素を切り替え、調べる相手が祖先であることを押さえ、contrast-color() で背景に合わせた文字色を選ばせる。",
    emoji: "🎏",
    lessons: [
      { id: "style-query-tone", title: "変数の値で切り替える: @container style()" },
      { id: "style-query-self", title: "調べるのは祖先: 自分自身には効かない" },
      { id: "contrast-color-button", title: "読める文字色を選ばせる: contrast-color()" },
    ],
  },
  {
    id: "negative-margins",
    title: "負のマージン（端まで広げる・重ねる・列から飛び出す）",
    summary: "負の margin-inline で写真をカードの余白の外まで広げ、負の margin-top でアイコンを表紙に重ね、calc(50% - 50cqi) で列の中の写真をページの端から端まで広げる。",
    emoji: "🥞",
    lessons: [
      { id: "negative-bleed", title: "余白の外まで広げる: 負の margin-inline" },
      { id: "negative-overlap", title: "前の要素に重ねる: 負の margin-top" },
      { id: "negative-breakout", title: "列から飛び出す: margin-inline: calc(50% - 50cqi)" },
    ],
  },
  {
    id: "supports",
    title: "機能クエリ（@supports）",
    summary: "@supports で、ブラウザが対応しているかどうかに応じて CSS を切り替え、古いブラウザ向けの指定を分けておく。",
    emoji: "🛡️",
    lessons: [
      { id: "supports-not", title: "古いブラウザ向けの指定を分ける: @supports not" },
      { id: "supports-selector", title: "セレクタの対応を調べる: selector()" },
      { id: "supports-or", title: "接頭辞つきも合わせて調べる: not と or" },
    ],
  },
  {
    id: "safe-fallbacks",
    title: "新しい書き方の備え（2 行書き・at-rule()・revert-rule）",
    summary: "古い値を先に書いて新しい値で上書きし、@supports at-rule() で @ 付きの機能の有無を調べ、revert-rule で「この行はなかったこと」にする。",
    emoji: "🪂",
    lessons: [
      { id: "fallback-declaration", title: "古い値を先に書いておく: 同じプロパティを 2 行" },
      { id: "supports-at-rule", title: "@ 付きの機能があるか調べる: at-rule()" },
      { id: "revert-rule-hook", title: "変数がなければ、この行はなかったことに: revert-rule" },
    ],
  },
  {
    id: "layers",
    title: "カスケードレイヤー",
    summary: "@layer で優先順位を明示的に管理する。",
    emoji: "🗂️",
    lessons: [
      { id: "layers-order", title: "優先順位を決める: @layer" },
    ],
  },
  {
    id: "layers-in-practice",
    title: "レイヤーの応用（レイヤーの外・順番の宣言・!important）",
    summary: "レイヤーの外のスタイルがどのレイヤーにも勝つことを知って古い CSS をレイヤーに入れ、レイヤーの順番を先頭で宣言し、!important でレイヤーの順番が逆になることを使って hidden を必ず効かせる。",
    emoji: "🧅",
    lessons: [
      { id: "unlayered-wins", title: "レイヤーの外がいちばん強い: 古い CSS をレイヤーに入れる" },
      { id: "layer-order-statement", title: "レイヤーの順番は最初に書いた順: 先頭で宣言する" },
      { id: "important-reverses", title: "!important はレイヤーの順番が逆になる: hidden を必ず効かせる" },
    ],
  },
  {
    id: "clip-mask",
    title: "クリップとマスク",
    summary: "clip-path と mask-image で、要素を好きなかたちに切り抜く・ぼかして消す。",
    emoji: "✂️",
    lessons: [
      { id: "clip-circle", title: "円で切り抜く: clip-path: circle()" },
      { id: "clip-polygon", title: "多角形で切り抜く: clip-path: polygon()" },
      { id: "mask-fade", title: "ふわっと消す: mask-image" },
    ],
  },
  {
    id: "shape-function",
    title: "曲線で切り抜く（shape()）",
    summary: "clip-path: shape() で、% と calc() を使った曲線・円弧・相対の線を書き、幅が変わっても崩れない波形、切り欠きのあるチケット、矢印のラベルを作る。",
    emoji: "🌊",
    lessons: [
      { id: "shape-wave", title: "幅に合わせて伸びる波形: path() を shape() に" },
      { id: "shape-arc-ticket", title: "まるい切り欠き: arc" },
      { id: "shape-by-tag", title: "いまの点からの距離で書く: to と by" },
    ],
  },
  {
    id: "filters",
    title: "フィルターと合成",
    summary: "filter・backdrop-filter・mix-blend-mode で、写真加工のような効果を CSS だけで。",
    emoji: "🎛️",
    lessons: [
      { id: "filter-functions", title: "白黒にしてぼかす: filter" },
      { id: "filter-backdrop", title: "すりガラス: backdrop-filter" },
      { id: "blend-multiply", title: "色を重ねて混ぜる: mix-blend-mode" },
    ],
  },
  {
    id: "cutout-effects",
    title: "切り抜いた形の影と縁（drop-shadow()・mask-composite）",
    summary: "切り抜いた形に沿った影を親の drop-shadow() で付け、background-blend-mode で写真を 1 色にそろえ、mask-composite: exclude でグラデーションの縁だけを残す。",
    emoji: "🪞",
    lessons: [
      { id: "drop-shadow-parent", title: "切り抜いた形に影を付ける: 親に drop-shadow()" },
      { id: "background-blend-tint", title: "写真を 1 色にそろえる: background-blend-mode" },
      { id: "mask-gradient-border", title: "縁だけを残す: mask-composite: exclude" },
    ],
  },
  {
    id: "mask-placement",
    title: "型紙を並べて切り抜く（mask-size・mask-position）",
    summary: "1 つの丸い穴をくり返して半券のギザギザを作る、左右の縁に半円の切り込みを入れる、はんぱな切れ端をなくす。画像は使わない。",
    emoji: "🎟️",
    lessons: [
      { id: "mask-size-notches", title: "穴を並べてギザギザにする: mask-size" },
      { id: "mask-position-sides", title: "左右に半円の切り込み: mask-position" },
      { id: "mask-repeat-round", title: "はんぱな穴をなくす: mask-repeat: round" },
    ],
  },
  {
    id: "forms",
    title: "フォームの見た目",
    summary: "accent-color・appearance・:user-invalid で、フォーム部品をブランドに合わせて使いやすく。",
    emoji: "☑️",
    lessons: [
      { id: "form-accent-color", title: "部品の色をそろえる: accent-color" },
      { id: "form-appearance", title: "チェックボックスを描き直す: appearance: none" },
      { id: "form-user-invalid", title: "触ってから知らせる: :user-invalid" },
    ],
  },
  {
    id: "form-polish",
    title: "入力欄の仕上げ（field-sizing・::placeholder・::file-selector-button）",
    summary: "field-sizing: content でテキストエリアを中身に合わせ、::placeholder と :placeholder-shown で入力例の見た目を整え、::file-selector-button でファイル選択のボタンを整える。",
    emoji: "🖊️",
    lessons: [
      { id: "field-sizing-content", title: "中身に合わせて伸びる欄: field-sizing: content" },
      { id: "placeholder-shown", title: "入力例の色と、空の欄: ::placeholder と :placeholder-shown" },
      { id: "file-selector-button", title: "ファイル選択のボタン: ::file-selector-button" },
    ],
  },
  {
    id: "form-states",
    title: "フォームの状態で選ぶ（:disabled・:read-only・:default）",
    summary: ":disabled で fieldset ごと無効になった欄まで灰色にし、:read-only で確認画面の欄を文字だけの表示にし、:default で最初から選ばれていたおすすめのプランに印を付ける。",
    emoji: "🔒",
    lessons: [
      { id: "disabled-fieldset", title: "無効な部品をすべて選ぶ: :disabled" },
      { id: "read-only-fields", title: "書き換えられない欄を文字だけに: :read-only" },
      { id: "default-option", title: "最初の選択に印を残す: :default" },
    ],
  },
  {
    id: "field-feedback",
    title: "入力欄の様子を伝える（:focus-within・:out-of-range・:indeterminate）",
    summary: "中の欄を選ぶと外の枠が光る、決めた範囲を外れた数字に印が付く、まだ選んでいない質問に案内を出す。どれも CSS だけで書く。",
    emoji: "🔦",
    lessons: [
      { id: "focus-within-search", title: "中の欄を選んだら、外の枠を光らせる: :focus-within" },
      { id: "out-of-range", title: "範囲を外れた数字に印を付ける: :out-of-range" },
      { id: "indeterminate-radio", title: "まだ選んでいない質問に案内を出す: :indeterminate" },
    ],
  },
  {
    id: "aria-states",
    title: "ARIA の状態で見た目を変える（aria-current・aria-expanded・aria-pressed）",
    summary: "aria-current=\"page\" で今のページに印を付け、aria-expanded で閉じた答えを隠して矢印を回し、aria-pressed で押されている切り替えボタンを塗りつぶす。見た目と読み上げを同じ属性からそろえる。",
    emoji: "🏷️",
    lessons: [
      { id: "aria-current", title: "いまのページに印: [aria-current=\"page\"]" },
      { id: "aria-expanded", title: "開閉の状態で見せ分ける: [aria-expanded]" },
      { id: "aria-pressed", title: "押されている切り替えボタン: [aria-pressed=\"true\"]" },
    ],
  },
  {
    id: "details-disclosure",
    title: "開閉する部品（summary の印・:open・::details-content）",
    summary: "summary の三角を list-style で消し、:open で開いている項目を目立たせ、::details-content で開く部分の余白や背景を整える。スクリプトなしで動く開閉部品の見た目を作る。",
    emoji: "🪗",
    lessons: [
      { id: "summary-marker", title: "三角の印を消す: summary の list-style" },
      { id: "open-pseudo-class", title: "開いている項目を選ぶ: :open" },
      { id: "details-content", title: "開く部分を整える: ::details-content" },
    ],
  },
  {
    id: "transitions",
    title: "トランジション & 変形",
    summary: "transition で滑らかに、transform で拡大・回転。",
    emoji: "🎞️",
    lessons: [
      { id: "transition-duration", title: "滑らかに変化させる: transition" },
      { id: "transform-scale", title: "拡大する: transform: scale()" },
    ],
  },
  {
    id: "transforms-2d",
    title: "変形の中心と組み合わせ",
    summary: "transform-origin と、rotate・scale・translate のプロパティで、回転の中心や変形の組み合わせを思いどおりに。",
    emoji: "🎡",
    lessons: [
      { id: "transform-origin", title: "回転の中心を決める: transform-origin" },
      { id: "transform-individual", title: "回転と拡大を別々に: rotate と scale" },
      { id: "transform-translate-percent", title: "自分の大きさの分だけ戻す: translate: -50%" },
    ],
  },
  {
    id: "transforms-3d",
    title: "3D 変形",
    summary: "perspective・preserve-3d・backface-visibility で、奥行きのある立体を組み立てる。",
    emoji: "🧊",
    lessons: [
      { id: "transform-perspective", title: "奥行きをつける: perspective" },
      { id: "transform-preserve-3d", title: "立体を組み立てる: transform-style: preserve-3d" },
      { id: "transform-backface", title: "裏側を隠す: backface-visibility" },
    ],
  },
  {
    id: "keyframes",
    title: "キーフレームアニメーション",
    summary: "@keyframes で動きを定義し、steps() でコマ送りに、animation-fill-mode で終わったあとの状態を保つ。",
    emoji: "🎠",
    lessons: [
      { id: "keyframes-define", title: "動きを定義する: @keyframes" },
      { id: "keyframes-steps", title: "コマ送りにする: steps()" },
      { id: "keyframes-fill-mode", title: "終わった状態を保つ: animation-fill-mode" },
    ],
  },
  {
    id: "easing",
    title: "動きの緩急（cubic-bezier()・linear()・animation-direction）",
    summary: "cubic-bezier() で速さの変化を自分で決め、linear() で折れ線の点を並べて弾む動きを作り、animation-direction: alternate で行って戻る動きにする。",
    emoji: "🏓",
    lessons: [
      { id: "cubic-bezier", title: "速さの変化を描く: cubic-bezier()" },
      { id: "linear-easing", title: "折れ線で弾ませる: linear()" },
      { id: "animation-direction", title: "行って戻る: animation-direction: alternate" },
    ],
  },
  {
    id: "layered-motion",
    title: "動きを重ねる（animation-composition・2 つの動き）",
    summary: "傾けたまま揺らす、浮かせながら色も変える、上と右へ同時に動かす。片方がもう片方を消してしまうときの直し方。",
    emoji: "🎈",
    lessons: [
      { id: "composition-add", title: "傾けたまま揺らす: animation-composition: add" },
      { id: "two-animations", title: "動きを 2 つ付ける: animation をカンマで並べる" },
      { id: "composition-two", title: "上と右へ同時に: 同じプロパティを動かす 2 つの動き" },
    ],
  },
  {
    id: "motion-path",
    title: "道に沿って置く・動かす（offset-path）",
    summary: "offset-path で道を決め、offset-distance でその上のどこに置くかを指定する。円の縁に印を付け、offset-rotate で向きをそろえ、曲がった道の上を動かす。",
    emoji: "🚂",
    lessons: [
      { id: "offset-path-badge", title: "円の縁に置く: offset-path と offset-distance" },
      { id: "offset-rotate-dial", title: "向きをそろえる: offset-rotate" },
      { id: "offset-distance-animate", title: "曲がった道を進ませる: path() と offset-distance" },
    ],
  },
  {
    id: "entry-animations",
    title: "出現と退場のアニメーション",
    summary: "@starting-style と allow-discrete で、display: none からの出入りを滑らかに。",
    emoji: "🎬",
    lessons: [
      { id: "entry-starting-style", title: "現れる瞬間の出発点: @starting-style" },
      { id: "exit-allow-discrete", title: "消えるときも滑らかに: transition-behavior" },
    ],
  },
  {
    id: "page-transitions",
    title: "ページの切り替えをつなぐ（@view-transition・view-transition-name）",
    summary: "リンクで移るときの切り替わりを、CSS だけでなめらかにする。同じ部品を名前でつなぎ、動きが苦手な人には使わない。",
    emoji: "🚪",
    lessons: [
      { id: "view-transition-navigation", title: "ページの移動をなめらかに: @view-transition" },
      { id: "view-transition-unique-names", title: "同じ部品をつなぐ名前: view-transition-name" },
      { id: "view-transition-reduced-motion", title: "動きが苦手な人には使わない: @media で囲む" },
    ],
  },
  {
    id: "scroll-driven",
    title: "スクロールに合わせて動かす（scroll()・view()・animation-range）",
    summary: "アニメーションを時間ではなくスクロールで進め、読んだ量を示すバー、見えてきたら現れるカード、最初の 100px だけで変わるヘッダーを、スクリプトなしで作る。",
    emoji: "🎢",
    lessons: [
      { id: "scroll-progress-bar", title: "読んだ量を示すバー: animation-timeline: scroll()" },
      { id: "view-fade-in", title: "見えてきたら現れる: view() と animation-range" },
      { id: "scroll-range-header", title: "最初の 100px だけで変わる: animation-range に長さ" },
    ],
  },
  {
    id: "user-preferences",
    title: "利用者の環境に合わせる（prefers-reduced-motion・hover・scroll-behavior）",
    summary: "動きを減らす設定を prefers-reduced-motion で尊重し、ホバーできない端末に効果が残らないよう @media (hover: hover) で囲み、スムーズスクロールも設定に合わせる。",
    emoji: "🌙",
    lessons: [
      { id: "prefers-reduced-motion", title: "動きを減らす設定を尊重する: prefers-reduced-motion" },
      { id: "hover-media-feature", title: "ホバーできる端末だけ: @media (hover: hover)" },
      { id: "scroll-behavior", title: "なめらかなスクロールも設定に合わせる: scroll-behavior" },
    ],
  },
  {
    id: "device-modes",
    title: "端末の設定と形に合わせる（forced-colors・prefers-contrast・safe-area）",
    summary: "色を入れ替えるハイコントラストの表示でもボタンの形を残し、濃い文字を望む人に応え、画面の下の丸みをよける。",
    emoji: "🌗",
    lessons: [
      { id: "forced-colors-border", title: "色が消えても形を残す: 透明な枠線" },
      { id: "prefers-contrast-more", title: "濃い文字を望む人に応える: prefers-contrast: more" },
      { id: "safe-area-inset", title: "画面の下の丸みをよける: env(safe-area-inset-bottom)" },
    ],
  },
  {
    id: "hand-feel",
    title: "手ざわりを整える（touch-action・caret-color・resize）",
    summary: "指で動かす部品とページのスクロールを両立させ、入力の位置を見つけやすくし、入力欄を広げる向きを決める。",
    emoji: "🖐️",
    lessons: [
      { id: "touch-action-pan-y", title: "横になぞる部品と、縦のスクロールを両立: touch-action" },
      { id: "caret-color", title: "入力の位置を見つけやすく: caret-color" },
      { id: "resize-vertical", title: "入力欄を広げる向きを決める: resize: vertical" },
    ],
  },
  {
    id: "registered-props",
    title: "型付きカスタムプロパティ",
    summary: "@property で変数に型と初期値を与え、アニメーションできるようにする。",
    emoji: "🧬",
    lessons: [
      { id: "property-register", title: "変数に型を付ける: @property" },
      { id: "property-animate", title: "変数をアニメーションさせる" },
    ],
  },
  {
    id: "math-functions",
    title: "CSS の数学関数",
    summary: "round()・mod()・sin()/cos() — 値を倍数に丸め、くり返し、円周に並べる。",
    emoji: "🧮",
    lessons: [
      { id: "math-round", title: "倍数にそろえる: round()" },
      { id: "math-mod", title: "4 つごとにくり返す: mod()" },
      { id: "math-trig", title: "円周に並べる: sin() と cos()" },
    ],
  },
  {
    id: "math-in-practice",
    title: "数学関数の応用（max() の余白・minmax と min()・pow() の比）",
    summary: "max() で狭い画面でも余白を残し、minmax(min(200px, 100%), 1fr) で狭い箱からはみ出さないようにし、pow() で見出しの大きさを 1 つの比から決める。",
    emoji: "➗",
    lessons: [
      { id: "max-gutter", title: "最低限の余白を残す: max()" },
      { id: "minmax-min", title: "狭い箱からはみ出さない: minmax(min(200px, 100%), 1fr)" },
      { id: "pow-scale", title: "見出しの大きさを比で決める: pow()" },
    ],
  },
  {
    id: "math-distance",
    title: "離れ具合を計算する（abs()・sign()・hypot()）",
    summary: "真ん中から離れるほど薄くする、左右で向きを変える、2 つの点を線で結ぶ。距離と向きの計算を CSS だけで済ませる。",
    emoji: "📡",
    lessons: [
      { id: "abs-distance", title: "真ん中から離れるほど薄く: abs()" },
      { id: "sign-direction", title: "左右で向きを変える: sign()" },
      { id: "hypot-link", title: "2 つの点を線で結ぶ: hypot() と atan2()" },
    ],
  },
  {
    id: "log-scale",
    title: "桁の違う数を見せる（log()・exp()）",
    summary: "100 人と 100 万人を同じグラフに並べる、人気のタグを大きくしすぎない、古い印ほどゆっくり薄くする。大きさの開きを、関数 1 つでならす。",
    emoji: "🪵",
    lessons: [
      { id: "log-bars", title: "100 と 100 万を並べる: log()" },
      { id: "log-tags", title: "人気のタグを大きくしすぎない: log() と文字の大きさ" },
      { id: "exp-fade", title: "古いほどゆっくり薄く: exp()" },
    ],
  },
  {
    id: "sibling-functions",
    title: "兄弟の番号を計算に使う（sibling-index()・sibling-count()）",
    summary: "sibling-index() で自分が何番目かを calc() に入れて幅や遅れを変え、sibling-count() で兄弟の数に合わせて円の上に等間隔に並べる。",
    emoji: "🪢",
    lessons: [
      { id: "sibling-index-width", title: "何番目かを数値で使う: sibling-index()" },
      { id: "sibling-index-delay", title: "1 つずつ遅らせる: animation-delay と sibling-index()" },
      { id: "sibling-count-ring", title: "数に合わせて等分する: sibling-count()" },
    ],
  },
  {
    id: "value-functions",
    title: "HTML の値・割合・乱数を使う（attr() の型・progress()・random()）",
    summary: "attr() に単位を付けて HTML の数値を幅に使い、progress() で画面幅を 0〜1 の割合に直し、random() で 1 枚ずつ傾きを変える。2026 年に主要ブラウザがそろった関数。",
    emoji: "🎲",
    lessons: [
      { id: "attr-typed-width", title: "HTML の数値を幅に使う: attr() と単位" },
      { id: "progress-font-size", title: "画面幅を 0〜1 に直す: progress()" },
      { id: "random-tilt", title: "1 枚ずつ傾きを変える: random()" },
    ],
  },
  {
    id: "fine-controls",
    title: "コピー・拡大・印刷の細部（user-select・image-rendering・print-color-adjust）",
    summary: "user-select: all でコードを 1 回で選べるようにし、image-rendering: pixelated でドット絵をくっきり拡大し、print-color-adjust で印刷しても棒グラフが消えないようにする。",
    emoji: "🖨️",
    lessons: [
      { id: "user-select-all", title: "1 回で全部選べるコード: user-select: all" },
      { id: "image-rendering-pixelated", title: "ドット絵をくっきり拡大する: image-rendering" },
      { id: "print-color-exact", title: "印刷しても棒グラフを消さない: print-color-adjust" },
    ],
  },
];

export const LESSONS: readonly LessonMeta[] = TRACKS.flatMap((t) => t.lessons);

export function lessonById(id: string): LessonMeta | undefined {
  return LESSONS.find((l) => l.id === id);
}

export function trackOf(lessonId: string): TrackMeta | undefined {
  return TRACKS.find((t) => t.lessons.some((l) => l.id === lessonId));
}

/** The lesson after `id` in catalogue order, or undefined at the end. */
export function nextLesson(id: string): LessonMeta | undefined {
  const idx = LESSONS.findIndex((l) => l.id === id);
  return idx >= 0 ? LESSONS[idx + 1] : undefined;
}

/**
 * Each track's lessons (explanations, starters, solutions, validators) are
 * loaded on demand. Vite emits every import() below as its own chunk, so the
 * initial bundle never carries them; the service worker precaches the chunks
 * for offline use (vite.config.ts lists them into sw.js at build time).
 */
const LOADERS: Record<TrackId, () => Promise<Track>> = {
  selectors: () => import("./selectors.js").then((m) => m.selectorsTrack),
  combinators: () => import("./combinators.js").then((m) => m.combinatorsTrack),
  "structural-selectors": () => import("./structural-selectors.js").then((m) => m.structuralSelectorsTrack),
  "nth-patterns": () => import("./nth-patterns.js").then((m) => m.nthPatternsTrack),
  "box-model": () => import("./box-model.js").then((m) => m.boxModelTrack),
  "sizing-basics": () => import("./sizing-basics.js").then((m) => m.sizingBasicsTrack),
  "margin-collapse": () => import("./margin-collapse.js").then((m) => m.marginCollapseTrack),
  "inline-boxes": () => import("./inline-boxes.js").then((m) => m.inlineBoxesTrack),
  units: () => import("./units.js").then((m) => m.unitsTrack),
  "relative-units": () => import("./relative-units.js").then((m) => m.relativeUnitsTrack),
  inheritance: () => import("./inheritance.js").then((m) => m.inheritanceTrack),
  "custom-props": () => import("./custom-props.js").then((m) => m.customPropsTrack),
  "custom-props-in-practice": () => import("./custom-props-in-practice.js").then((m) => m.customPropsInPracticeTrack),
  color: () => import("./color.js").then((m) => m.colorTrack),
  "color-functions": () => import("./color-functions.js").then((m) => m.colorFunctionsTrack),
  gradients: () => import("./gradients.js").then((m) => m.gradientsTrack),
  backgrounds: () => import("./backgrounds.js").then((m) => m.backgroundsTrack),
  "background-boxes": () => import("./background-boxes.js").then((m) => m.backgroundBoxesTrack),
  "border-alpha": () => import("./border-alpha.js").then((m) => m.borderAlphaTrack),
  "outline-shadow": () => import("./outline-shadow.js").then((m) => m.outlineShadowTrack),
  "text-wrap": () => import("./text-wrap.js").then((m) => m.textWrapTrack),
  "text-overflow": () => import("./text-overflow.js").then((m) => m.textOverflowTrack),
  typesetting: () => import("./typesetting.js").then((m) => m.typesettingTrack),
  "underline-details": () => import("./underline-details.js").then((m) => m.underlineDetailsTrack),
  "first-letter": () => import("./first-letter.js").then((m) => m.firstLetterTrack),
  "text-fine": () => import("./text-fine.js").then((m) => m.textFineTrack),
  "latin-text": () => import("./latin-text.js").then((m) => m.latinTextTrack),
  "mixed-text": () => import("./mixed-text.js").then((m) => m.mixedTextTrack),
  "text-metrics": () => import("./text-metrics.js").then((m) => m.textMetricsTrack),
  "text-effects": () => import("./text-effects.js").then((m) => m.textEffectsTrack),
  "text-outline": () => import("./text-outline.js").then((m) => m.textOutlineTrack),
  "svg-strokes": () => import("./svg-strokes.js").then((m) => m.svgStrokesTrack),
  "svg-in-css": () => import("./svg-in-css.js").then((m) => m.svgInCssTrack),
  "white-space": () => import("./white-space.js").then((m) => m.whiteSpaceTrack),
  ruby: () => import("./ruby.js").then((m) => m.rubyTrack),
  "modern-selectors": () => import("./modern-selectors.js").then((m) => m.modernSelectorsTrack),
  "has-patterns": () => import("./has-patterns.js").then((m) => m.hasPatternsTrack),
  specificity: () => import("./specificity.js").then((m) => m.specificityTrack),
  "generated-content": () => import("./generated-content.js").then((m) => m.generatedContentTrack),
  "nested-numbers": () => import("./nested-numbers.js").then((m) => m.nestedNumbersTrack),
  "list-markers": () => import("./list-markers.js").then((m) => m.listMarkersTrack),
  "content-values": () => import("./content-values.js").then((m) => m.contentValuesTrack),
  "attribute-selectors": () => import("./attribute-selectors.js").then((m) => m.attributeSelectorsTrack),
  nesting: () => import("./nesting.js").then((m) => m.nestingTrack),
  "nesting-in-practice": () => import("./nesting-in-practice.js").then((m) => m.nestingInPracticeTrack),
  scope: () => import("./scope.js").then((m) => m.scopeTrack),
  flexbox: () => import("./flexbox.js").then((m) => m.flexboxTrack),
  "flex-patterns": () => import("./flex-patterns.js").then((m) => m.flexPatternsTrack),
  "flex-sizing": () => import("./flex-sizing.js").then((m) => m.flexSizingTrack),
  "icon-alignment": () => import("./icon-alignment.js").then((m) => m.iconAlignmentTrack),
  "line-rhythm": () => import("./line-rhythm.js").then((m) => m.lineRhythmTrack),
  grid: () => import("./grid.js").then((m) => m.gridTrack),
  "grid-alignment": () => import("./grid-alignment.js").then((m) => m.gridAlignmentTrack),
  "grid-patterns": () => import("./grid-patterns.js").then((m) => m.gridPatternsTrack),
  "grid-placement": () => import("./grid-placement.js").then((m) => m.gridPlacementTrack),
  "grid-layouts": () => import("./grid-layouts.js").then((m) => m.gridLayoutsTrack),
  "card-rows": () => import("./card-rows.js").then((m) => m.cardRowsTrack),
  "grid-implicit": () => import("./grid-implicit.js").then((m) => m.gridImplicitTrack),
  subgrid: () => import("./subgrid.js").then((m) => m.subgridTrack),
  "intrinsic-sizing": () => import("./intrinsic-sizing.js").then((m) => m.intrinsicSizingTrack),
  multicol: () => import("./multicol.js").then((m) => m.multicolTrack),
  tables: () => import("./tables.js").then((m) => m.tablesTrack),
  "logical-props": () => import("./logical-props.js").then((m) => m.logicalPropsTrack),
  "writing-modes": () => import("./writing-modes.js").then((m) => m.writingModesTrack),
  "logical-props-in-practice": () =>
    import("./logical-props-in-practice.js").then((m) => m.logicalPropsInPracticeTrack),
  "mixed-direction": () => import("./mixed-direction.js").then((m) => m.mixedDirectionTrack),
  positioning: () => import("./positioning.js").then((m) => m.positioningTrack),
  "fixed-position": () => import("./fixed-position.js").then((m) => m.fixedPositionTrack),
  hiding: () => import("./hiding.js").then((m) => m.hidingTrack),
  stacking: () => import("./stacking.js").then((m) => m.stackingTrack),
  "hit-areas": () => import("./hit-areas.js").then((m) => m.hitAreasTrack),
  "stacking-effects": () => import("./stacking-effects.js").then((m) => m.stackingEffectsTrack),
  "tap-comfort": () => import("./tap-comfort.js").then((m) => m.tapComfortTrack),
  shapes: () => import("./shapes.js").then((m) => m.shapesTrack),
  "formatting-contexts": () => import("./formatting-contexts.js").then((m) => m.formattingContextsTrack),
  "aspect-ratio": () => import("./aspect-ratio.js").then((m) => m.aspectRatioTrack),
  "object-fit": () => import("./object-fit.js").then((m) => m.objectFitTrack),
  "anchor-positioning": () => import("./anchor-positioning.js").then((m) => m.anchorPositioningTrack),
  "anchor-in-practice": () => import("./anchor-in-practice.js").then((m) => m.anchorInPracticeTrack),
  "scroll-areas": () => import("./scroll-areas.js").then((m) => m.scrollAreasTrack),
  sticky: () => import("./sticky.js").then((m) => m.stickyTrack),
  "sticky-in-practice": () => import("./sticky-in-practice.js").then((m) => m.stickyInPracticeTrack),
  "scroll-snap": () => import("./scroll-snap.js").then((m) => m.scrollSnapTrack),
  "scroll-polish": () => import("./scroll-polish.js").then((m) => m.scrollPolishTrack),
  "overflow-clip": () => import("./overflow-clip.js").then((m) => m.overflowClipTrack),
  "media-queries": () => import("./media-queries.js").then((m) => m.mediaQueriesTrack),
  "container-queries": () => import("./container-queries.js").then((m) => m.containerQueriesTrack),
  "container-queries-in-practice": () =>
    import("./container-queries-in-practice.js").then((m) => m.containerQueriesInPracticeTrack),
  "style-queries": () => import("./style-queries.js").then((m) => m.styleQueriesTrack),
  "negative-margins": () => import("./negative-margins.js").then((m) => m.negativeMarginsTrack),
  supports: () => import("./supports.js").then((m) => m.supportsTrack),
  "safe-fallbacks": () => import("./safe-fallbacks.js").then((m) => m.safeFallbacksTrack),
  layers: () => import("./layers.js").then((m) => m.layersTrack),
  "layers-in-practice": () => import("./layers-in-practice.js").then((m) => m.layersInPracticeTrack),
  "clip-mask": () => import("./clip-mask.js").then((m) => m.clipMaskTrack),
  "shape-function": () => import("./shape-function.js").then((m) => m.shapeFunctionTrack),
  filters: () => import("./filters.js").then((m) => m.filtersTrack),
  "cutout-effects": () => import("./cutout-effects.js").then((m) => m.cutoutEffectsTrack),
  "mask-placement": () => import("./mask-placement.js").then((m) => m.maskPlacementTrack),
  forms: () => import("./forms.js").then((m) => m.formsTrack),
  "form-polish": () => import("./form-polish.js").then((m) => m.formPolishTrack),
  "form-states": () => import("./form-states.js").then((m) => m.formStatesTrack),
  "field-feedback": () => import("./field-feedback.js").then((m) => m.fieldFeedbackTrack),
  "aria-states": () => import("./aria-states.js").then((m) => m.ariaStatesTrack),
  "details-disclosure": () => import("./details-disclosure.js").then((m) => m.detailsDisclosureTrack),
  transitions: () => import("./transitions.js").then((m) => m.transitionsTrack),
  "transforms-2d": () => import("./transforms-2d.js").then((m) => m.transforms2dTrack),
  "transforms-3d": () => import("./transforms-3d.js").then((m) => m.transforms3dTrack),
  keyframes: () => import("./keyframes.js").then((m) => m.keyframesTrack),
  easing: () => import("./easing.js").then((m) => m.easingTrack),
  "layered-motion": () => import("./layered-motion.js").then((m) => m.layeredMotionTrack),
  "motion-path": () => import("./motion-path.js").then((m) => m.motionPathTrack),
  "entry-animations": () => import("./entry-animations.js").then((m) => m.entryAnimationsTrack),
  "page-transitions": () => import("./page-transitions.js").then((m) => m.pageTransitionsTrack),
  "scroll-driven": () => import("./scroll-driven.js").then((m) => m.scrollDrivenTrack),
  "user-preferences": () => import("./user-preferences.js").then((m) => m.userPreferencesTrack),
  "device-modes": () => import("./device-modes.js").then((m) => m.deviceModesTrack),
  "hand-feel": () => import("./hand-feel.js").then((m) => m.handFeelTrack),
  "fine-controls": () => import("./fine-controls.js").then((m) => m.fineControlsTrack),
  "registered-props": () => import("./registered-props.js").then((m) => m.registeredPropsTrack),
  "math-functions": () => import("./math-functions.js").then((m) => m.mathFunctionsTrack),
  "math-in-practice": () => import("./math-in-practice.js").then((m) => m.mathInPracticeTrack),
  "math-distance": () => import("./math-distance.js").then((m) => m.mathDistanceTrack),
  "log-scale": () => import("./log-scale.js").then((m) => m.logScaleTrack),
  "sibling-functions": () => import("./sibling-functions.js").then((m) => m.siblingFunctionsTrack),
  "value-functions": () => import("./value-functions.js").then((m) => m.valueFunctionsTrack),
};

export function loadTrack(id: TrackId): Promise<Track> {
  return LOADERS[id]();
}

/** The full lesson with its challenge. Rejects for an id not in the catalogue. */
export async function loadLesson(id: string): Promise<Lesson> {
  const track = trackOf(id);
  const lesson = track && (await loadTrack(track.id)).lessons.find((l) => l.id === id);
  if (!lesson) throw new Error(`unknown lesson: ${id}`);
  return lesson;
}
