import React, { useEffect, useState } from "react";
import { Menu, Sparkles, X } from "lucide-react";
import { Button } from "../common/Button";
import { useActiveSection } from "../../hooks/useActiveSection";

const NAV_LINKS = [
  { id: "product", label: "Product" },
  { id: "features", label: "Features" },
  { id: "personality", label: "Personality" },
  { id: "privacy", label: "Privacy" }
];

const SECTION_IDS = NAV_LINKS.map((item) => item.id);

export function Navbar({ onOpenAuth, onOpenDemo }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const activeId = useActiveSection(SECTION_IDS);

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const handleLinkClick = (event, id) => {
    event.preventDefault();
    setMenuOpen(false);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
      window.history.replaceState(null, "", `#${id}`);
    }
  };

  return (
    <header className="sticky top-0 z-30 border-b border-white/10 bg-[#101426]/90 backdrop-blur-md">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-full focus:bg-[#57ddf2] focus:px-4 focus:py-2 focus:text-xs focus:font-semibold focus:text-[#101426]"
      >
        Skip to content
      </a>

      <div className="mx-auto flex h-[68px] max-w-[1100px] items-center justify-between px-5">
        <a
          href="#top"
          onClick={(event) => {
            event.preventDefault();
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
          className="inline-flex items-baseline gap-2 text-2xl font-extrabold tracking-tight text-[#f5f7ff] no-underline"
        >
          <span>luti.</span>
          <span className="hidden sm:inline font-mono-label text-[10px] uppercase tracking-widest text-[#57ddf2]">
            preview
          </span>
        </a>

        <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-2">
          {NAV_LINKS.map((link) => {
            const isActive = activeId === link.id;
            return (
              <a
                key={link.id}
                href={`#${link.id}`}
                onClick={(event) => handleLinkClick(event, link.id)}
                aria-current={isActive ? "location" : undefined}
                className={`rounded-full px-3.5 py-1.5 text-[13px] font-medium transition no-underline ${
                  isActive
                    ? "bg-white/10 text-[#57ddf2]"
                    : "text-[#b2bdd4] hover:text-[#f5f7ff] hover:bg-white/5"
                }`}
              >
                {link.label}
              </a>
            );
          })}
        </nav>

        <div className="flex items-center gap-2.5">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onOpenAuth("in")}
            className="hidden sm:inline-flex"
          >
            Sign in
          </Button>
          <Button variant="primary" size="sm" onClick={onOpenDemo}>
            <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Try demo</span>
          </Button>
          <button
            type="button"
            id="mobile-menu-toggle"
            aria-expanded={menuOpen}
            aria-controls="mobile-nav"
            aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
            onClick={() => setMenuOpen((prev) => !prev)}
            className="inline-flex md:hidden items-center justify-center w-9 h-9 rounded-full border border-white/25 text-[#f5f7ff] hover:border-[#57ddf2] transition cursor-pointer"
          >
            {menuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav
          id="mobile-nav"
          aria-label="Mobile navigation"
          className="md:hidden border-t border-white/10 bg-[#101426] px-5 py-4 flex flex-col gap-2"
        >
          {NAV_LINKS.map((link) => {
            const isActive = activeId === link.id;
            return (
              <a
                key={link.id}
                href={`#${link.id}`}
                onClick={(event) => handleLinkClick(event, link.id)}
                className={`rounded-xl px-4 py-2.5 text-sm font-medium no-underline transition ${
                  isActive
                    ? "bg-[#19233e] text-[#57ddf2]"
                    : "text-[#b2bdd4] hover:bg-[#19233e]/60 hover:text-[#f5f7ff]"
                }`}
              >
                {link.label}
              </a>
            );
          })}
          <div className="pt-2 flex gap-2 border-t border-white/10 mt-1">
            <Button
              variant="secondary"
              size="sm"
              className="flex-1"
              onClick={() => {
                setMenuOpen(false);
                onOpenAuth("in");
              }}
            >
              Sign in
            </Button>
            <Button
              variant="primary"
              size="sm"
              className="flex-1"
              onClick={() => {
                setMenuOpen(false);
                onOpenAuth("up");
              }}
            >
              Get started
            </Button>
          </div>
        </nav>
      )}
    </header>
  );
}
