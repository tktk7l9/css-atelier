/** @vitest-environment jsdom */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { getByRole, getByText, queryByText, within } from "@testing-library/dom";
import userEvent from "@testing-library/user-event";
import { LESSONS, TRACKS, loadTrack, nextLesson } from "./engine/content/index.js";
import type { Lesson } from "./engine/content/types.js";
import type { Snapshot } from "./engine/validate/snapshot.js";
import { parseCss } from "./engine/validate/css-parse.js";
import type { VizSignals } from "./engine/viz-map.js";

// The sandbox (iframe + constructable stylesheets) and the Three.js visualizer
// are replaced by recording doubles: jsdom renders neither. Everything else —
// buttons, editor, banner, hints, undo, drafts, completion — runs for real.

const fakes = vi.hoisted(() => {
  const state = {
    css: "",
    loaded: [] as { html: string; css: string }[],
    viewports: [] as (number | null)[],
    /** Computed values reported by the snapshot, keyed by element id. */
    computed: {} as Record<string, Record<string, string>>,
    /** Per-viewport computed override (for multi-state lessons). */
    computedAt: {} as Record<string, Record<string, Record<string, string>>>,
    destroyed: 0,
    viz: {
      created: 0,
      concepts: [] as string[],
      updates: [] as string[],
      disposed: 0,
      reducedMotion: null as boolean | null,
    },
  };
  return { state };
});

vi.mock("./sandbox/sandbox.js", () => ({
  createSandbox: (iframe: HTMLIFrameElement) => {
    const s = fakes.state;
    let viewport: number | null = null;
    return {
      load: async (html: string, css: string) => {
        s.loaded.push({ html, css });
        s.css = css;
      },
      setUserCSS: (css: string) => {
        s.css = css;
      },
      setViewport: (w: number | null) => {
        viewport = w;
        s.viewports.push(w);
        iframe.style.width = w == null ? "" : `${w}px`;
      },
      snapshot: (): Snapshot => {
        const table = (viewport != null && s.computedAt[String(viewport)]) || s.computed;
        return {
          viewport: { w: viewport ?? 800, h: 600 },
          elements: Object.entries(table).map(([id, computed], order) => ({
            id,
            tag: "div",
            rect: { x: 0, y: 0, w: 100, h: 50 },
            computed,
            parentId: null,
            order,
          })),
          declarations: parseCss(s.css),
          css: s.css,
        };
      },
      destroy: () => {
        s.destroyed++;
      },
    };
  },
}));

vi.mock("./viz/index.js", () => ({
  createVisualizer: (_canvas: HTMLCanvasElement, reducedMotion: boolean) => {
    const v = fakes.state.viz;
    v.created++;
    v.reducedMotion = reducedMotion;
    return {
      setConcept: (c: string) => void v.concepts.push(c),
      update: (sig: VizSignals) => void v.updates.push(sig.concept),
      resize: () => void 0,
      dispose: () => void v.disposed++,
    };
  },
}));

import { createApp, type AppCallbacks, type AppController } from "./app.js";

// main.ts loads a lesson's track before handing the lesson to the runtime;
// load every track once so lessons can be opened by id here.
const FULL = new Map<string, Lesson>(
  (await Promise.all(TRACKS.map((t) => loadTrack(t.id)))).flatMap((t) =>
    t.lessons.map((l) => [l.id, l] as const),
  ),
);
const lessonById = (id: string): Lesson | undefined => FULL.get(id);
const loaded = (id: string): Lesson => {
  const lesson = FULL.get(id);
  if (!lesson) throw new Error(`no lesson ${id}`);
  return lesson;
};

const PADDING = "box-model-padding"; // 3D lesson with 2 hints
const CLASS = "selectors-class"; // first lesson, no 3D
const CQ = "cq-query"; // viewport 500 + an extra 360px state
const LAST = LESSONS[LESSONS.length - 1].id;

const nextFrame = (): Promise<void> => new Promise((r) => requestAnimationFrame(() => r()));
const settle = async (): Promise<void> => {
  for (let i = 0; i < 6; i++) await nextFrame();
};
const wait = (ms: number): Promise<void> => new Promise((r) => setTimeout(r, ms));

function mount(overrides: Partial<AppCallbacks> = {}): {
  app: AppController;
  root: HTMLElement;
  callbacks: AppCallbacks;
} {
  const callbacks: AppCallbacks = {
    onComplete: vi.fn(),
    onBack: vi.fn(),
    onOpen: vi.fn(),
    reducedMotion: false,
    ...overrides,
  };
  const app = createApp(callbacks);
  document.body.append(app.root);
  return { app, root: app.root, callbacks };
}

const editorOf = (root: HTMLElement): HTMLTextAreaElement =>
  getByRole(root, "textbox", { name: "CSS エディタ" }) as HTMLTextAreaElement;
const button = (root: HTMLElement, name: string | RegExp): HTMLButtonElement =>
  getByRole(root, "button", { name }) as HTMLButtonElement;
const banner = (root: HTMLElement): HTMLElement => root.querySelector(".banner") as HTMLElement;
const doneTag = (root: HTMLElement): HTMLElement =>
  root.querySelector(".lesson__done") as HTMLElement;
const isPrimary = (b: HTMLElement): boolean => b.classList.contains("btn--primary");

const PASSING = { card: { "padding-top": "20px", "padding-left": "20px" } };
const FAILING = { card: { "padding-top": "0px", "padding-left": "0px" } };

// jsdom does not implement scrollIntoView; record who was revealed and how.
const revealed: { node: Element; options: unknown }[] = [];

// jsdom has no WebGL either: offer a WebGL 2 context so the (fake) 3D view
// starts, and count how often the app asks and how many contexts it releases.
const webgl = { probes: 0, released: 0 };

beforeEach(() => {
  revealed.length = 0;
  Element.prototype.scrollIntoView = function (this: Element, options?: unknown): void {
    revealed.push({ node: this, options });
  };
  webgl.probes = 0;
  webgl.released = 0;
  HTMLCanvasElement.prototype.getContext = function (id: string) {
    if (id !== "webgl2") return null;
    webgl.probes++;
    const loseContext = { loseContext: () => void webgl.released++ };
    return { getExtension: (name: string) => (name === "WEBGL_lose_context" ? loseContext : null) };
  } as unknown as HTMLCanvasElement["getContext"];
  localStorage.clear();
  const s = fakes.state;
  s.css = "";
  s.loaded = [];
  s.viewports = [];
  s.computed = {};
  s.computedAt = {};
  s.destroyed = 0;
  s.viz = { created: 0, concepts: [], updates: [], disposed: 0, reducedMotion: null };
});

afterEach(() => {
  document.body.innerHTML = "";
});

describe("createApp: opening a lesson", () => {
  it("renders the lesson text, task, MDN link, starter CSS and preview labels", async () => {
    const { app, root } = mount();
    const lesson = lessonById(PADDING)!;
    await app.open(loaded(PADDING));
    expect(getByRole(root, "heading", { level: 1 }).textContent).toBe(lesson.title);
    expect(root.querySelector(".explain")?.innerHTML).toBe(lesson.explanation);
    expect(getByText(root, "課題")).toBeTruthy();
    expect(root.querySelector(".task")?.textContent).toContain(lesson.challenge.task);
    const mdn = getByRole(root, "link", { name: "MDN でもっと学ぶ →" });
    expect(mdn.getAttribute("href")).toBe(`https://developer.mozilla.org${lesson.mdnPath}`);
    expect(editorOf(root).value).toBe(lesson.challenge.starterCSS);
    expect(fakes.state.loaded).toEqual([
      { html: lesson.challenge.starterHTML, css: lesson.challenge.starterCSS },
    ]);
    // An automatic width shows no label at all (no "auto" jargon).
    expect(root.querySelector(".preview__viewport")?.textContent).toBe("");
    expect(queryByText(root, "auto")).toBeNull();
    // The scrollable preview frame is keyboard-reachable and named (WCAG 2.1.1).
    const frame = getByRole(root, "group", { name: "プレビューの表示領域" });
    expect(frame.getAttribute("tabindex")).toBe("0");
    expect(getByText(root, "3D: ボックスモデル")).toBeTruthy();
    expect(button(root, "ヒント（残り 2）").disabled).toBe(false);
    expect(button(root, "次のレッスン →")).toBeTruthy();
    expect(document.activeElement).toBe(getByRole(root, "heading", { level: 1 }));
  });

  it("shows the preview width for a fixed-viewport lesson and restores it afterwards", async () => {
    const { app, root } = mount();
    await app.open(loaded(CQ));
    expect(getByText(root, "幅 500px に固定")).toBeTruthy();
    expect(root.querySelector(".preview__viewport")?.textContent).toBe("幅 500px に固定");
    expect(fakes.state.viewports.at(-1)).toBe(500);
    expect(getByText(root, "プレビュー", { selector: ".preview__head" })).toBeTruthy();
  });

  it("hides the MDN link and the stage for a lesson without them, and offers the catalogue on the last lesson", async () => {
    const { app, root } = mount();
    const last = lessonById(LAST)!;
    expect(last.mdnPath).toBeDefined();
    await app.open(loaded(LAST));
    expect(button(root, "レッスン一覧へ")).toBeTruthy();
    // A lesson without an MDN path hides the link.
    await app.open(loaded(PADDING));
    const noMdn = [...FULL.values()].find((l) => !l.mdnPath);
    if (noMdn) {
      await app.open(loaded(noMdn.id));
      expect(root.querySelector(".mdn-link")?.classList.contains("hidden")).toBe(true);
    }
  });

  it("keeps the newer lesson when an older one is still loading its 3D view", async () => {
    const { app, root } = mount();
    const older = app.open(loaded(PADDING)); // waits for the 3D code
    const newer = app.open(loaded(CLASS));
    await Promise.all([older, newer]);
    expect(getByRole(root, "heading", { level: 1 }).textContent).toBe(loaded(CLASS).title);
    // Only the newer lesson reaches the preview; the older one used to replace it.
    expect(fakes.state.loaded.map((l) => l.html)).toEqual([loaded(CLASS).challenge.starterHTML]);
    expect(fakes.state.viz.concepts).toEqual([]);
  });

  it("creates one visualizer when two 3D lessons are opened in quick succession", async () => {
    const { app } = mount();
    await Promise.all([app.open(loaded(PADDING)), app.open(loaded("flexbox-justify-center"))]);
    expect(fakes.state.viz.created).toBe(1);
    expect(fakes.state.viz.concepts).toEqual(["flexbox"]);
  });

  it("loads the 3D visualizer only for 3D lessons and tears the scene down for 2D ones", async () => {
    const { app, root } = mount({ reducedMotion: true });
    const stage = root.querySelector(".viz__stage") as HTMLElement;
    // The "no 3D on this device" note only replaces a stage that failed to start.
    const note = root.querySelector(".viz__note") as HTMLElement;
    await app.open(loaded(CLASS));
    expect(fakes.state.viz.created).toBe(0);
    expect(stage.classList.contains("hidden")).toBe(true);
    expect(note.classList.contains("hidden")).toBe(true);
    expect(getByText(root, "プレビュー", { selector: ".viz__badge" })).toBeTruthy();

    expect(webgl.probes).toBe(0);
    await app.open(loaded(PADDING));
    // WebGL 2 is asked for once, on a throwaway canvas whose context is released.
    expect(webgl).toEqual({ probes: 1, released: 1 });
    expect(fakes.state.viz.created).toBe(1);
    expect(fakes.state.viz.reducedMotion).toBe(true);
    expect(fakes.state.viz.concepts).toEqual(["box-model"]);
    expect(stage.classList.contains("hidden")).toBe(false);
    expect(note.classList.contains("hidden")).toBe(true);

    await app.open(loaded(CLASS));
    expect(stage.classList.contains("hidden")).toBe(true);
    expect(fakes.state.viz.concepts).toEqual(["box-model", "none"]);
    expect(fakes.state.viz.created).toBe(1);

    await app.open(loaded("flexbox-justify-center"));
    expect(fakes.state.viz.concepts).toEqual(["box-model", "none", "flexbox"]);
    expect(webgl.probes).toBe(1);
    await settle();
    expect(fakes.state.viz.updates.at(-1)).toBe("flexbox");
  });

  it("restores a saved draft instead of the starter CSS", async () => {
    localStorage.setItem(
      "css-atelier:drafts:v1",
      JSON.stringify({ [PADDING]: ".card { padding: 1px }" }),
    );
    const { app, root } = mount();
    await app.open(loaded(PADDING));
    expect(editorOf(root).value).toBe(".card { padding: 1px }");
    expect(fakes.state.loaded[0].css).toBe(".card { padding: 1px }");
  });

  it("resets per-lesson state (hints, banner, undo, Next emphasis) when moving between lessons", async () => {
    const user = userEvent.setup();
    const { app, root } = mount();
    await app.open(loaded(PADDING));
    await user.click(button(root, /ヒント/));
    await user.click(button(root, "解答を見る"));
    expect(getByText(root, "解答を表示しました。")).toBeTruthy();
    expect(root.querySelectorAll(".hint").length).toBe(1);
    fakes.state.computed = { card: { "padding-top": "20px", "padding-left": "20px" } };
    await user.click(button(root, "チェック"));
    await settle();
    expect(button(root, "次のレッスン →").classList.contains("btn--primary")).toBe(true);
    expect(doneTag(root).classList.contains("hidden")).toBe(false);

    await app.open(loaded(CLASS));
    // The pass banner, the promoted Next button and the "done" tag belong to the old lesson.
    expect(banner(root).textContent).toBe("");
    expect(button(root, "次のレッスン →").classList.contains("btn--primary")).toBe(false);
    expect(isPrimary(button(root, "チェック"))).toBe(true);
    expect(doneTag(root).classList.contains("hidden")).toBe(true);
    expect(root.querySelectorAll(".hint").length).toBe(0);
    expect(root.querySelector(".undo")?.classList.contains("hidden")).toBe(true);
    const total = lessonById(CLASS)!.challenge.hints.length;
    expect(button(root, `ヒント（残り ${total}）`)).toBeTruthy();
  });
});

describe("createApp: checking", () => {
  it("passes when the computed styles satisfy the validators, marks completion and promotes Next", async () => {
    const user = userEvent.setup();
    const { app, root, callbacks } = mount();
    await app.open(loaded(PADDING));
    fakes.state.computed = { card: { "padding-top": "20px", "padding-left": "20px" } };
    await user.click(button(root, "チェック"));
    await settle();
    expect(banner(root).textContent).toBe("✓ クリア！ よくできました。");
    expect(banner(root).className).toContain("banner--pass");
    expect(callbacks.onComplete).toHaveBeenCalledWith(PADDING);
    expect(JSON.parse(localStorage.getItem("css-atelier:progress:v1") ?? "[]")).toEqual([PADDING]);
    expect(button(root, "次のレッスン →").classList.contains("btn--primary")).toBe(true);
    // "Next" is the single primary action after a pass.
    expect(isPrimary(button(root, "チェック"))).toBe(false);
  });

  it("lists every failure when the check does not pass", async () => {
    const user = userEvent.setup();
    const { app, root, callbacks } = mount();
    await app.open(loaded(PADDING));
    fakes.state.computed = { card: { "padding-top": "0px", "padding-left": "0px" } };
    await user.click(button(root, "チェック"));
    await settle();
    expect(getByText(root, "もう少し！ 次を確認しましょう:")).toBeTruthy();
    const items = within(banner(root)).getAllByRole("listitem");
    expect(items.length).toBe(2);
    expect(items[0].textContent).toContain("padding-top");
    // The failure text carries the current value so the learner sees the gap.
    expect(items[0].textContent).toContain("（現在 0px）");
    expect(banner(root).className).toContain("banner--fail");
    expect(callbacks.onComplete).not.toHaveBeenCalled();
    expect(localStorage.getItem("css-atelier:progress:v1")).toBeNull();
    expect(button(root, "次のレッスン →").classList.contains("btn--primary")).toBe(false);
    expect(isPrimary(button(root, "チェック"))).toBe(true);
    expect(doneTag(root).classList.contains("hidden")).toBe(true);
  });

  it("sends the editor CSS to the sandbox before measuring", async () => {
    const user = userEvent.setup();
    const { app, root } = mount();
    await app.open(loaded(PADDING));
    const ta = editorOf(root);
    ta.value = ".card { padding: 20px }";
    fakes.state.computed = { card: { "padding-top": "20px", "padding-left": "20px" } };
    await user.click(button(root, "チェック"));
    await settle();
    expect(fakes.state.css).toBe(".card { padding: 20px }");
  });

  it("checks every extra viewport state and restores the lesson viewport", async () => {
    const user = userEvent.setup();
    const { app, root } = mount();
    await app.open(loaded(CQ));
    fakes.state.viewports = [];
    editorOf(root).value = "@container (min-width: 400px) { .card { font-size: 24px } }";
    fakes.state.computed = { card: { "font-size": "24px" } };
    // The narrow state must NOT apply the rule; report the wrong value there.
    fakes.state.computedAt = { "360": { card: { "font-size": "24px" } } };
    await user.click(button(root, "チェック"));
    await settle();
    expect(fakes.state.viewports).toEqual([500, 360, 500]);
    expect(banner(root).className).toContain("banner--fail");
    expect(within(banner(root)).getAllByRole("listitem").length).toBe(1);

    fakes.state.computedAt = { "360": { card: { "font-size": "14px" } } };
    await user.click(button(root, "チェック"));
    await settle();
    expect(banner(root).className).toContain("banner--pass");
  });

  it("Cmd/Ctrl+Enter in the editor runs the check", async () => {
    const user = userEvent.setup();
    const { app, root } = mount();
    await app.open(loaded(PADDING));
    fakes.state.computed = { card: { "padding-top": "20px", "padding-left": "20px" } };
    await user.click(editorOf(root));
    await user.keyboard("{Control>}{Enter}{/Control}");
    await settle();
    expect(banner(root).className).toContain("banner--pass");
  });

  it("does nothing before a lesson is open", async () => {
    const user = userEvent.setup();
    const { root } = mount();
    await user.click(button(root, "チェック"));
    await settle();
    expect(banner(root).textContent).toBe("");
  });
});

describe("createApp: the result always describes the current CSS", () => {
  it("shows the lesson's own completion state on open and after a pass", async () => {
    const user = userEvent.setup();
    const { app, root } = mount();
    await app.open(loaded(PADDING));
    expect(doneTag(root).textContent).toBe("完了済み");
    expect(doneTag(root).classList.contains("hidden")).toBe(true);
    fakes.state.computed = PASSING;
    await user.click(button(root, "チェック"));
    await settle();
    expect(doneTag(root).classList.contains("hidden")).toBe(false);

    await app.open(loaded(CLASS));
    expect(doneTag(root).classList.contains("hidden")).toBe(true);
    // A revisit reads the stored progress.
    await app.open(loaded(PADDING));
    expect(doneTag(root).classList.contains("hidden")).toBe(false);
    expect(doneTag(root).parentElement).toBe(getByRole(root, "heading", { level: 1 }).parentElement);
  });

  it("drops the result and hands the primary action back to Check once the CSS is edited", async () => {
    const user = userEvent.setup();
    const { app, root } = mount();
    await app.open(loaded(PADDING));
    fakes.state.computed = PASSING;
    await user.click(button(root, "チェック"));
    await settle();
    expect(isPrimary(button(root, "次のレッスン →"))).toBe(true);

    await user.click(editorOf(root));
    await user.keyboard("x");
    expect(banner(root).textContent).toBe("");
    expect(banner(root).className).toBe("banner");
    expect(isPrimary(button(root, "チェック"))).toBe(true);
    expect(isPrimary(button(root, "次のレッスン →"))).toBe(false);
    // Completion itself is not taken back.
    expect(doneTag(root).classList.contains("hidden")).toBe(false);
  });

  it("drops the result when the solution is shown and again when that is undone", async () => {
    const user = userEvent.setup();
    const { app, root } = mount();
    await app.open(loaded(PADDING));
    fakes.state.computed = FAILING;
    await user.click(button(root, "チェック"));
    await settle();
    expect(banner(root).className).toContain("banner--fail");
    await user.click(button(root, "解答を見る"));
    expect(banner(root).textContent).toBe("");

    fakes.state.computed = PASSING;
    await user.click(button(root, "チェック"));
    await settle();
    expect(isPrimary(button(root, "次のレッスン →"))).toBe(true);
    await user.click(button(root, "元に戻す"));
    expect(banner(root).textContent).toBe("");
    expect(isPrimary(button(root, "チェック"))).toBe(true);
    expect(isPrimary(button(root, "次のレッスン →"))).toBe(false);
  });

  it("ignores a second check while one is running", async () => {
    const user = userEvent.setup();
    const { app, root, callbacks } = mount();
    await app.open(loaded(CQ));
    fakes.state.viewports = [];
    fakes.state.computed = { card: { "font-size": "24px" } };
    fakes.state.computedAt = { "360": { card: { "font-size": "14px" } } };
    editorOf(root).value = "@container (min-width: 400px) { .card { font-size: 24px } }";
    button(root, "チェック").click();
    button(root, "チェック").click();
    await settle();
    // One run only: lesson width, narrow state, restore.
    expect(fakes.state.viewports).toEqual([500, 360, 500]);
    expect(callbacks.onComplete).toHaveBeenCalledTimes(1);

    // The guard is released afterwards.
    fakes.state.viewports = [];
    await user.click(button(root, "チェック"));
    await settle();
    expect(fakes.state.viewports).toEqual([500, 360, 500]);
  });

  it("discards a check whose CSS was edited while it ran", async () => {
    const { app, root, callbacks } = mount();
    await app.open(loaded(PADDING));
    fakes.state.computed = PASSING;
    const ta = editorOf(root);
    button(root, "チェック").click();
    // Edit synchronously, before the check's first frame resolves.
    ta.value += "x";
    ta.dispatchEvent(new Event("input", { bubbles: true }));
    await settle();
    expect(banner(root).textContent).toBe("");
    expect(callbacks.onComplete).not.toHaveBeenCalled();
    expect(localStorage.getItem("css-atelier:progress:v1")).toBeNull();
    expect(doneTag(root).classList.contains("hidden")).toBe(true);
    expect(revealed).toEqual([]);
  });

  it("discards a check when the learner moves to another lesson meanwhile", async () => {
    const { app, root, callbacks } = mount();
    await app.open(loaded(CQ));
    fakes.state.computed = { card: { "font-size": "24px" } };
    fakes.state.computedAt = { "360": { card: { "font-size": "14px" } } };
    editorOf(root).value = "@container (min-width: 400px) { .card { font-size: 24px } }";
    button(root, "チェック").click();
    await app.open(loaded(CLASS));
    fakes.state.viewports = [];
    await settle();
    // The old lesson's result, done tag and preview widths never reach the new lesson.
    expect(banner(root).textContent).toBe("");
    expect(doneTag(root).classList.contains("hidden")).toBe(true);
    expect(callbacks.onComplete).not.toHaveBeenCalled();
    expect(fakes.state.viewports).toEqual([]);
    expect(root.querySelector(".preview__viewport")?.textContent).toBe("");
  });

  it("discards a check when the lesson changes during an extra viewport state", async () => {
    const { app, root, callbacks } = mount();
    await app.open(loaded(CQ));
    fakes.state.computed = { card: { "font-size": "24px" } };
    fakes.state.computedAt = { "360": { card: { "font-size": "14px" } } };
    button(root, "チェック").click();
    await nextFrame(); // main state measured; now waiting on the 360px state
    expect(fakes.state.viewports.at(-1)).toBe(360);
    await app.open(loaded(CLASS));
    fakes.state.viewports = [];
    await settle();
    expect(banner(root).textContent).toBe("");
    expect(callbacks.onComplete).not.toHaveBeenCalled();
    expect(fakes.state.viewports).toEqual([]);
  });

  it("scrolls the result banner and each new hint into view, smoothly unless motion is reduced", async () => {
    const user = userEvent.setup();
    const { app, root } = mount();
    await app.open(loaded(PADDING));
    expect(revealed).toEqual([]);
    await user.click(button(root, /ヒント/));
    expect(revealed).toEqual([
      { node: root.querySelector(".hint"), options: { block: "nearest", behavior: "smooth" } },
    ]);
    fakes.state.computed = FAILING;
    await user.click(button(root, "チェック"));
    await settle();
    expect(revealed.at(-1)).toEqual({
      node: banner(root),
      options: { block: "nearest", behavior: "smooth" },
    });
    document.body.innerHTML = "";

    const reduced = mount({ reducedMotion: true });
    await reduced.app.open(loaded(PADDING));
    await user.click(button(reduced.root, /ヒント/));
    expect(revealed.at(-1)?.options).toEqual({ block: "nearest", behavior: "instant" });
  });
});

describe("createApp: hints, reset, solution, undo", () => {
  it("reveals hints one at a time and disables the button at the end", async () => {
    const user = userEvent.setup();
    const { app, root } = mount();
    await app.open(loaded(PADDING));
    const [h1, h2] = lessonById(PADDING)!.challenge.hints;
    await user.click(button(root, "ヒント（残り 2）"));
    expect(getByText(root, `💡 ${h1}`)).toBeTruthy();
    await user.click(button(root, "ヒント（残り 1）"));
    expect(getByText(root, `💡 ${h2}`)).toBeTruthy();
    const done = button(root, "ヒントは以上です");
    expect(done.disabled).toBe(true);
    expect(root.querySelectorAll(".hint").length).toBe(2);
  });

  it("shows the solution with an undo notice and undoes it", async () => {
    const user = userEvent.setup();
    const { app, root } = mount();
    const lesson = lessonById(PADDING)!;
    await app.open(loaded(PADDING));
    const ta = editorOf(root);
    ta.value = ".card { color: red }";
    await user.click(button(root, "解答を見る"));
    expect(ta.value).toBe(lesson.challenge.solution);
    expect(fakes.state.css).toBe(lesson.challenge.solution);
    const status = getByText(root, "解答を表示しました。");
    expect(status.closest("[role=status]")).toBeTruthy();
    expect(root.querySelector(".undo")?.classList.contains("hidden")).toBe(false);

    await user.click(button(root, "元に戻す"));
    expect(ta.value).toBe(".card { color: red }");
    expect(fakes.state.css).toBe(".card { color: red }");
    expect(root.querySelector(".undo")?.classList.contains("hidden")).toBe(true);
    expect(document.activeElement).toBe(ta);
    // A second click is inert: nothing more to undo.
    await user.click(button(root, "元に戻す"));
    expect(ta.value).toBe(".card { color: red }");
  });

  it("resets to the starter CSS, clears the banner and drops the saved draft", async () => {
    const user = userEvent.setup();
    const { app, root } = mount();
    const lesson = lessonById(PADDING)!;
    await app.open(loaded(PADDING));
    fakes.state.computed = { card: { "padding-top": "0px", "padding-left": "0px" } };
    await user.click(button(root, "チェック"));
    await settle();
    expect(banner(root).textContent).not.toBe("");

    const ta = editorOf(root);
    await user.click(ta);
    await user.keyboard("/* x */");
    expect(JSON.parse(localStorage.getItem("css-atelier:drafts:v1") ?? "{}")[PADDING]).toBe(ta.value);
    // Typing already dropped the stale result; check again so reset has one to clear.
    expect(banner(root).textContent).toBe("");
    await user.click(button(root, "チェック"));
    await settle();
    expect(banner(root).textContent).not.toBe("");

    await user.click(button(root, "リセット"));
    expect(ta.value).toBe(lesson.challenge.starterCSS);
    expect(banner(root).textContent).toBe("");
    expect(getByText(root, "最初の状態に戻しました。")).toBeTruthy();
    expect(JSON.parse(localStorage.getItem("css-atelier:drafts:v1") ?? "{}")[PADDING]).toBeUndefined();
  });

  it("does not offer undo when the CSS did not change", async () => {
    const user = userEvent.setup();
    const { app, root } = mount();
    await app.open(loaded(PADDING));
    await user.click(button(root, "リセット"));
    expect(root.querySelector(".undo")?.classList.contains("hidden")).toBe(true);
    expect(queryByText(root, "最初の状態に戻しました。")).toBeNull();
  });

  it("hides the undo notice as soon as the learner types again", async () => {
    const user = userEvent.setup();
    const { app, root } = mount();
    await app.open(loaded(PADDING));
    await user.click(button(root, "解答を見る"));
    expect(root.querySelector(".undo")?.classList.contains("hidden")).toBe(false);
    await user.click(editorOf(root));
    await user.keyboard("x");
    expect(root.querySelector(".undo")?.classList.contains("hidden")).toBe(true);
  });

  it("hint / reset / solution buttons are inert before a lesson is open", async () => {
    const user = userEvent.setup();
    const { root } = mount();
    await user.click(button(root, /ヒント/));
    await user.click(button(root, "リセット"));
    await user.click(button(root, "解答を見る"));
    expect(root.querySelectorAll(".hint").length).toBe(0);
    expect(editorOf(root).value).toBe("");
  });
});

describe("createApp: typing, drafts and live preview", () => {
  it("saves a draft on every keystroke and pushes the CSS to the preview after a pause", async () => {
    const user = userEvent.setup();
    const { app, root } = mount();
    await app.open(loaded(PADDING));
    const ta = editorOf(root);
    await user.click(ta);
    await user.keyboard("b");
    const expected = `${lessonById(PADDING)!.challenge.starterCSS}b`;
    expect(JSON.parse(localStorage.getItem("css-atelier:drafts:v1") ?? "{}")[PADDING]).toBe(expected);
    expect(fakes.state.css).not.toBe(expected);
    await wait(200);
    await settle();
    expect(fakes.state.css).toBe(expected);
  });
});

describe("createApp: storage failures", () => {
  it("keeps working when storage writes are blocked", async () => {
    const user = userEvent.setup();
    const blocked = (): never => {
      throw new Error("blocked");
    };
    const spies = [
      vi.spyOn(Storage.prototype, "setItem").mockImplementation(blocked),
      vi.spyOn(Storage.prototype, "getItem").mockImplementation(blocked),
    ];
    try {
      const { app, root, callbacks } = mount();
      await app.open(loaded(PADDING));
      await user.click(editorOf(root));
      await user.keyboard("x");
      fakes.state.computed = { card: { "padding-top": "20px", "padding-left": "20px" } };
      await user.click(button(root, "チェック"));
      await settle();
      expect(banner(root).className).toContain("banner--pass");
      expect(callbacks.onComplete).toHaveBeenCalledWith(PADDING);
    } finally {
      for (const spy of spies) spy.mockRestore();
    }
  });
});

describe("createApp: navigation", () => {
  it("Next opens the following lesson, or goes back to the catalogue at the end", async () => {
    const user = userEvent.setup();
    const { app, root, callbacks } = mount();
    await app.open(loaded(PADDING));
    await user.click(button(root, "次のレッスン →"));
    expect(callbacks.onOpen).toHaveBeenCalledWith(nextLesson(PADDING)!.id);
    await app.open(loaded(LAST));
    await user.click(button(root, "レッスン一覧へ"));
    expect(callbacks.onBack).toHaveBeenCalledTimes(1);
  });

  it("Next before any lesson is open falls back to the catalogue", async () => {
    const user = userEvent.setup();
    const { root, callbacks } = mount();
    await user.click(button(root, "次のレッスン →"));
    expect(callbacks.onBack).toHaveBeenCalledTimes(1);
  });

  it("keeps the destructive actions apart from the check button", async () => {
    const { root } = mount();
    const main = root.querySelector(".actions__main") as HTMLElement;
    const sub = root.querySelector(".actions__sub") as HTMLElement;
    expect(within(main).getByRole("button", { name: "チェック" })).toBeTruthy();
    expect(within(sub).getByRole("button", { name: "リセット" })).toBeTruthy();
    expect(within(sub).getByRole("button", { name: "解答を見る" })).toBeTruthy();
    expect(button(root, "チェック").getAttribute("aria-keyshortcuts")).toBe(
      "Meta+Enter Control+Enter",
    );
  });

  it("dispose tears down the visualizer and the sandbox", async () => {
    const { app } = mount();
    await app.open(loaded(PADDING));
    app.dispose();
    expect(fakes.state.viz.disposed).toBe(1);
    expect(fakes.state.destroyed).toBe(1);
  });

  it("dispose without a visualizer only destroys the sandbox", () => {
    const { app } = mount();
    app.dispose();
    expect(fakes.state.viz.disposed).toBe(0);
    expect(fakes.state.destroyed).toBe(1);
  });
});
