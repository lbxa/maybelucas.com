/** @jsxImportSource react */
import { useEffect, useRef, useState } from "react";
import darkModeIcon from "@hugeicons/static/icons/dark-mode.svg?url";
import { toggleTheme, useDarkMode } from "@/lib/theme";

const FIXED_LINKS = [
  { label: "Home", href: "/" },
  { label: "Writing", href: "/writing" },
];

const RESEARCH = { label: "Research", href: "/research" };

const EXPANDED_LINKS = [
  { label: "Questions", href: "/questions" },
  { label: "Coding", href: "/coding" },
  { label: "Bookshelf", href: "/bookshelf" },
  { label: "Musings", href: "/musings" },
  { label: "Lexicon", href: "/lexicon" },
];

const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";
// On phones, the first menu column spans [Home] and [Writing].
const LINK_GRID =
  "grid gap-x-3 max-[30rem]:grid-cols-[6ch_9ch_1fr] max-[24rem]:gap-x-1 max-[23rem]:gap-x-0.5 sm:gap-x-4";
// Extend each tap target outwards to 44px while keeping the icons 32px apart.
const NAV_BUTTON_CLASS =
  "relative flex h-11 w-8 items-center justify-center rounded-lg before:absolute before:inset-y-0 before:w-3 first:before:right-full last:before:left-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-current";
const NAV_ICON_CLASS = "size-[min(1.5em,1.25rem)]";

export default function NavbarReact() {
  const [isOpen, setIsOpen] = useState(false);
  const [visible, setVisible] = useState(true);
  const [isScrolled, setIsScrolled] = useState(() => window.scrollY > 6);
  const isDark = useDarkMode();
  const [currentPath, setCurrentPath] = useState(() => window.location.pathname);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  const closeMenu = () => setIsOpen(false);
  const openTetris = () => {
    setIsOpen(false);
    window.dispatchEvent(new Event("open-tetris"));
  };

  const isActive = (href: string) => {
    if (href === "/") return currentPath === "/";
    return currentPath === href || currentPath.startsWith(`${href}/`);
  };

  const activeExtra = EXPANDED_LINKS.find((link) => isActive(link.href));
  const topLinks = [...FIXED_LINKS, activeExtra ?? RESEARCH];
  const expandedLinks = EXPANDED_LINKS.map((link) =>
    link === activeExtra ? RESEARCH : link,
  );

  useEffect(() => {
    const updateCurrentPath = () => setCurrentPath(window.location.pathname);
    window.addEventListener("popstate", updateCurrentPath);
    document.addEventListener("astro:page-load", updateCurrentPath);
    return () => {
      window.removeEventListener("popstate", updateCurrentPath);
      document.removeEventListener("astro:page-load", updateCurrentPath);
    };
  }, []);

  useEffect(() => {
    let prevY = window.scrollY;
    let ticking = false;

    const update = () => {
      ticking = false;
      const y = window.scrollY;
      const delta = y - prevY;
      setIsScrolled(y > 6);

      // Accumulate small trackpad movements until the scroll direction is clear.
      if (y >= 100 && Math.abs(delta) < 8) return;
      prevY = y;
      const show = y < 100 || delta < 0;
      if (!show) setIsOpen(false);
      setVisible(show);
    };

    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(update);
      }
    };

    const resetAfterNavigation = () => {
      prevY = window.scrollY;
      setIsScrolled(prevY > 6);
      setVisible(true);
      setIsOpen(false);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("astro:page-load", resetAfterNavigation);
    return () => {
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("astro:page-load", resetAfterNavigation);
    };
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setIsOpen(false);
      menuButtonRef.current?.focus({ preventScroll: true });
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen]);

  return (
    <>
      <div
        className={`fixed inset-0 z-40 bg-black/20 ${
          isOpen ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
        style={{ transition: `opacity 300ms ${EASE}` }}
        onClick={closeMenu}
        aria-hidden="true"
      />

      <nav
        data-site-nav-visible={visible}
        data-site-nav-compact={isScrolled && !isOpen}
        className="site-nav z-50"
      >
        <div className="nav-surface">
          <div className="flex h-(--nav-row) items-center justify-between px-(--nav-padding)">
            <div className={`${LINK_GRID} grid-flow-col items-center`}>
              {topLinks.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  aria-current={isActive(link.href) ? "page" : undefined}
                  className={`no-underline transition-colors hover:text-shark-600 dark:hover:text-shark-300 ${
                    isActive(link.href)
                      ? "text-blue-700 dark:text-blue-300"
                      : ""
                  }`}
                >
                  [{link.label}]
                </a>
              ))}
            </div>
            <div className="-mr-1.5 flex shrink-0 items-center">
              <button
                type="button"
                role="switch"
                aria-checked={isDark}
                aria-label="Toggle dark mode"
                title="Toggle dark mode"
                inert={!isOpen}
                onClick={toggleTheme}
                className={`${NAV_BUTTON_CLASS} transition-opacity ease-in-out motion-reduce:transition-none ${
                  isOpen ? "opacity-100 duration-300" : "opacity-0 duration-150"
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`${NAV_ICON_CLASS} bg-current`}
                  style={{ mask: `url("${darkModeIcon}") center / contain no-repeat` }}
                />
              </button>
              <button
                ref={menuButtonRef}
                type="button"
                onClick={() => setIsOpen((prev) => !prev)}
                className={NAV_BUTTON_CLASS}
                aria-label={isOpen ? "Close menu" : "Open menu"}
                aria-expanded={isOpen}
                aria-controls="primary-navigation-menu"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  className={NAV_ICON_CLASS}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={1.5}
                  strokeLinecap="round"
                  aria-hidden="true"
                  focusable="false"
                >
                  <path
                    d="M4 12H20"
                    className="origin-center transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
                    style={{
                      transform: isOpen
                        ? "translateY(0px) rotate(45deg)"
                        : "translateY(-3px) rotate(0deg)",
                    }}
                  />
                  <path
                    d="M4 12H20"
                    className="origin-center transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
                    style={{
                      transform: isOpen
                        ? "translateY(0px) rotate(-45deg)"
                        : "translateY(3px) rotate(0deg)",
                    }}
                  />
                </svg>
              </button>
            </div>
          </div>

          <div
            id="primary-navigation-menu"
            inert={!isOpen}
            className="grid"
            style={{
              gridTemplateRows: isOpen ? "1fr" : "0fr",
              transition: `grid-template-rows 600ms ${EASE}`,
            }}
          >
            <div className="min-h-0 overflow-hidden">
              <div
                className="flex flex-col justify-between gap-5 px-(--nav-padding) pb-4 min-[30rem]:flex-row min-[30rem]:items-center"
                style={{
                  opacity: isOpen ? 1 : 0,
                  transition: isOpen
                    ? `opacity 400ms ${EASE} 150ms`
                    : `opacity 200ms ${EASE}`,
                }}
              >
                <div className={`${LINK_GRID} shrink-0 gap-y-4 max-[30rem]:[&>:nth-child(odd)]:col-span-2 min-[30rem]:gap-y-2 md:gap-y-1.5`}>
                  {expandedLinks.map((link) => (
                    <a
                      key={link.href}
                      href={link.href}
                      onClick={closeMenu}
                      className="cursor-pointer no-underline transition-colors hover:text-shark-600 dark:hover:text-shark-300"
                    >
                      [{link.label}]
                    </a>
                  ))}
                  <button
                    type="button"
                    onClick={openTetris}
                    className="self-start cursor-pointer text-left transition-colors hover:text-shark-600 dark:hover:text-shark-300"
                    aria-label="Open Tetris"
                  >
                    <span
                      className="font-semibold bg-clip-text text-transparent"
                      style={{
                        backgroundImage:
                          "linear-gradient(90deg, var(--tetris-i) 0%, var(--tetris-o) 20%, var(--tetris-t) 40%, var(--tetris-j) 55%, var(--tetris-l) 70%, var(--tetris-s) 85%, var(--tetris-z) 100%)",
                      }}
                    >
                      [Tetris]
                    </span>
                  </button>
                </div>
                <figure className="shrink-0 font-serif text-shark-700 dark:text-shark-200 max-[22.5rem]:hidden max-[30rem]:[@media(max-height:22rem)]:hidden">
                  <blockquote
                    cite="https://www.poetryfoundation.org/poems/46473/if---"
                    className="m-0 text-left text-[0.8125rem] leading-normal tracking-tight not-italic sm:text-sm sm:font-light sm:tracking-normal"
                  >
                    <span className="block text-balance">
                      If you can dream—and not make dreams your master;
                    </span>
                    <span className="block pl-[1em] text-balance">
                      If you can think—and not make thoughts your aim;
                    </span>
                    <span className="block text-balance">
                      If you can meet with Triumph and Disaster
                    </span>
                    <span className="block pl-[1em] text-balance">
                      And treat those two impostors just the same;
                    </span>
                  </blockquote>
                  <figcaption className="mt-2 text-xs tracking-normal text-shark-600 dark:text-shark-300 min-[30rem]:text-right">
                    <cite>If—</cite> by Rudyard Kipling (1910)
                  </figcaption>
                </figure>
              </div>
            </div>
          </div>
        </div>
      </nav>
    </>
  );
}
