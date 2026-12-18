/** @jsxImportSource react */
import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { Tooltip } from "@base-ui/react/tooltip";
import { Button } from "@/components/ui/button.react";
import { Separator } from "@/components/ui/separator.react";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group.react";
import { track, type UsageEvent } from "@/lib/analytics";
import { toggleTheme, useDarkMode } from "@/lib/theme";
import { cn } from "@/lib/utils";

const storageKey = "writing.readingPreferences";
const themes = ["Original", "Quiet", "Paper", "Bold", "Calm", "Focus"];
const spacings = ["Tight", "Normal", "Loose"];
const defaults = { size: 100, theme: "Original", font: "Auto", leading: "Normal", flow: "Normal" };
const changeEvents = {
  size: "reader_change_size",
  theme: "reader_change_theme",
  font: "reader_change_typeface",
  leading: "reader_change_line_height",
  flow: "reader_change_paragraph_spacing",
} satisfies Record<keyof typeof defaults, UsageEvent>;
const options: { key: "font" | "leading" | "flow"; label: string; choices: string[] }[] = [
  { key: "font", label: "Typeface", choices: ["Auto", "Sans", "Serif", "Mono"] },
  { key: "leading", label: "Line height", choices: spacings },
  { key: "flow", label: "Paragraph spacing", choices: spacings },
];

function isCustomised(prefs: typeof defaults) {
  return prefs.size !== defaults.size || prefs.theme !== defaults.theme ||
    options.some(({ key }) => prefs[key] !== defaults[key]);
}

function loadPreferences(): typeof defaults {
  const prefs = { ...defaults };
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) ?? "{}");
    const { size, theme } = saved;
    if (Number.isInteger(size) && size >= 80 && size <= 150 && size % 10 === 0) {
      prefs.size = size;
    }
    if (themes.includes(theme)) prefs.theme = theme;
    for (const { key, choices } of options) {
      if (choices.includes(saved[key])) prefs[key] = saved[key];
    }
    return prefs;
  } catch {
    return defaults;
  }
}

// Astro type-checks named slots as children and forwards them as props at runtime.
interface ReaderIcons {
  children?: ReactNode;
  textIcon?: ReactNode;
  chevron?: ReactNode;
  closeIcon?: ReactNode;
  appearanceIcon?: ReactNode;
  settingsIcon?: ReactNode;
  lineHeightIcon?: ReactNode;
  paragraphSpacingIcon?: ReactNode;
}

export default function ReaderMenu(icons: ReaderIcons) {
  const [preferences, setPreferences] = useState(defaults);
  const [customising, setCustomising] = useState(false);
  const [spacingTooltip] = useState(() => Tooltip.createHandle<string>());
  const panel = useRef<HTMLDivElement>(null);
  const customiseButton = useRef<HTMLButtonElement>(null);
  const selectedFont = useRef<HTMLButtonElement>(null);
  const dark = useDarkMode();
  const { size, theme, font, leading, flow } = preferences;

  useLayoutEffect(() => {
    // Hydrate the static menu with its defaults before reading this browser's settings.
    const restored = loadPreferences();
    setPreferences(restored);
    document.getElementById("post-start")?.toggleAttribute("data-reader-saved", isCustomised(restored));
  }, []);

  useLayoutEffect(() => {
    const article = document.querySelector<HTMLElement>(".typeset-reading");
    if (!article) return;
    // A deep link can land before the saved typography changes the line breaks.
    const target = article.querySelector<HTMLElement>(":target");
    const atTarget = target && Math.abs(
      target.getBoundingClientRect().top - parseFloat(getComputedStyle(target).scrollMarginTop)
    ) <= 1;

    document.body.dataset.readerTheme = theme;
    article.dataset.font = font;
    article.dataset.leading = leading;
    article.dataset.flow = flow;
    article.style.setProperty("--reader-scale", String(size / 100));
    if (atTarget) target.scrollIntoView();
  }, [size, theme, font, leading, flow]);

  useLayoutEffect(() => {
    const target = customising ? selectedFont.current : customiseButton.current;
    if (!target?.closest(":popover-open")) return;
    // Allow the browser to remove inert before moving focus to the new page.
    const frame = requestAnimationFrame(() => target.focus({ preventScroll: true }));
    return () => cancelAnimationFrame(frame);
  }, [customising]);

  function save(next: typeof defaults) {
    document.getElementById("post-start")?.removeAttribute("data-reader-saved");
    setPreferences(next);
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
    } catch {
      // The current article still honours the selection without storage.
    }
  }

  function change<K extends keyof typeof defaults>(key: K, value: typeof defaults[K]) {
    if (preferences[key] === value) return;
    save({ ...preferences, [key]: value });
    track(changeEvents[key], String(value));
  }

  function reset() {
    if (!isCustomised(preferences)) return;
    save(defaults);
    track("reader_change_reset");
  }

  return (
    <>
      <button
        type="button"
        className="reader-trigger rounded-2xl border border-shark-200/70 backdrop-blur-2xl dark:border-shark-700/70"
        aria-label="Reading settings"
        popoverTarget="reading-settings"
      >
        {icons.textIcon}
        {icons.chevron}
      </button>
      <div
        ref={panel}
        id="reading-settings"
        className="reader-panel"
        popover="auto"
        role="region"
        aria-labelledby="reader-title"
        onBeforeToggle={(event) => {
          if (event.newState === "open") setCustomising(false);
        }}
        onToggle={(event) => {
          if (event.newState === "open") track("reader_open");
        }}
      >
        <div className="reader-header">
          <h2 id="reader-title" className="m-0 grid text-center font-sans text-base font-semibold tracking-normal">
            <span aria-hidden={customising}>Themes & Settings</span>
            <span aria-hidden={!customising}>Customise</span>
          </h2>
          <Button
            variant="ghost"
            size="icon"
            className="absolute right-0"
            aria-label="Close reading settings"
            popoverTarget="reading-settings"
            popoverTargetAction="hide"
          >
            {icons.closeIcon}
          </Button>
        </div>
        <Separator />
        <div className="reader-pages">
          <div className="reader-controls" inert={customising}>
            <div className="flex gap-2">
              <div className="reader-stepper" role="group" aria-label="Font size">
                <Button
                  variant="ghost"
                  disabled={size === 80}
                  aria-label="Decrease font size"
                  onClick={() => change("size", size - 10)}
                >
                  <span className="text-sm/none">A</span>
                </Button>
                {size === 100 && <Separator orientation="vertical" className="my-2" />}
                <output aria-label="Font size" className={cn("self-center text-xs tabular-nums", size === 100 && "sr-only")}>
                  {size}%
                </output>
                <Button
                  variant="ghost"
                  disabled={size === 150}
                  aria-label="Increase font size"
                  onClick={() => change("size", size + 10)}
                >
                  <span className="text-xl/none">A</span>
                </Button>
              </div>
              <Button
                className="w-1/4"
                onClick={(event) => toggleTheme(event, "reader")}
                aria-label="Dark mode"
                aria-pressed={dark}
                title="Toggle dark mode"
              >
                {icons.appearanceIcon}
              </Button>
            </div>
            <ToggleGroup
              className="grid grid-cols-3 gap-2"
              aria-label="Reading theme"
              value={[theme]}
              onValueChange={([value]) => value && change("theme", value)}
            >
              {themes.map(name => (
                <ToggleGroupItem key={name} value={name} data-reader-theme={name} className="reader-swatch">
                  <span aria-hidden="true" className="reader-sample">Aa</span>
                  {name}
                </ToggleGroupItem>
              ))}
            </ToggleGroup>
            <Button ref={customiseButton} onClick={() => {
              setCustomising(true);
              track("reader_customise");
            }}>
              <span data-icon="inline-start">{icons.settingsIcon}</span>
              Customise
            </Button>
          </div>
          <div className="reader-controls reader-options" inert={!customising}>
            {options.map(({ key, label, choices }) => (
              <div key={key}>
                <div id={`reader-${key}`} className="mb-1 text-sm font-medium">{label}</div>
                <ToggleGroup
                  className={key === "font" ? "reader-fonts" : "reader-spacing"}
                  aria-labelledby={`reader-${key}`}
                  value={[preferences[key]]}
                  onValueChange={([value]) => value && change(key, value)}
                >
                  {choices.map(choice => key === "font" ? (
                    <ToggleGroupItem
                      key={choice}
                      value={choice}
                      ref={choice === font ? selectedFont : undefined}
                    >
                      <span aria-hidden="true" className="reader-font-sample" data-font={choice}>Ag</span>
                      {choice}
                    </ToggleGroupItem>
                  ) : (
                    <Tooltip.Trigger
                      key={choice}
                      handle={spacingTooltip}
                      payload={choice}
                      delay={200}
                      aria-label={choice}
                      render={<ToggleGroupItem value={choice} data-spacing={choice} />}
                    >
                      {key === "leading" ? icons.lineHeightIcon : icons.paragraphSpacingIcon}
                    </Tooltip.Trigger>
                  ))}
                </ToggleGroup>
              </div>
            ))}
            <div className="flex gap-2">
              <Button variant="ghost" onClick={reset}>Reset</Button>
              <Button className="flex-1" onClick={() => setCustomising(false)}>Done</Button>
            </div>
          </div>
        </div>
        <Tooltip.Root handle={spacingTooltip} disabled={!customising}>
          {({ payload }) => (
            <Tooltip.Portal container={panel}>
              {/* When the tooltip flips up, leave room for the row heading. */}
              <Tooltip.Positioner
                side="bottom"
                sideOffset={({ side, anchor }) => side === "top" ? anchor.height : 6}
              >
                <Tooltip.Popup className="reader-spacing-tooltip">{payload}</Tooltip.Popup>
              </Tooltip.Positioner>
            </Tooltip.Portal>
          )}
        </Tooltip.Root>
      </div>
    </>
  );
}
