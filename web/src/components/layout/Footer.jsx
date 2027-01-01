import React from "react";

export function Footer({ onNavigate404, onOpenDemo }) {
  return (
    <footer
      id="about"
      className="border-t border-white/10 mt-14 pt-12 pb-12"
    >
      <div className="mx-auto max-w-[1100px] px-5 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8">
        <div>
          <b className="font-display text-xl text-[#f5f7ff]">luti.</b>
          <p className="text-sm text-[#b2bdd4] mt-2">
            A little more life on your desktop.
          </p>
        </div>

        <div>
          <h3 className="font-mono-label text-xs uppercase tracking-wider text-[#f5f7ff] mb-3">
            Product
          </h3>
          <ul className="space-y-2 text-sm list-none p-0 m-0">
            <li>
              <a href="#product" className="text-[#b2bdd4] hover:text-[#57ddf2] no-underline transition">
                Companion
              </a>
            </li>
            <li>
              <a href="#features" className="text-[#b2bdd4] hover:text-[#57ddf2] no-underline transition">
                Features
              </a>
            </li>
            <li>
              <a href="#privacy" className="text-[#b2bdd4] hover:text-[#57ddf2] no-underline transition">
                Privacy
              </a>
            </li>
            <li>
              <button
                type="button"
                onClick={onOpenDemo}
                className="bg-transparent border-0 p-0 text-sm text-[#b2bdd4] hover:text-[#57ddf2] cursor-pointer"
              >
                Interactive demo
              </button>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="font-mono-label text-xs uppercase tracking-wider text-[#f5f7ff] mb-3">
            About
          </h3>
          <p className="text-sm text-[#b2bdd4] leading-relaxed">
            A Windows desktop companion in active development. This site showcases the 2D character and frontend demo.
          </p>
        </div>

        <div>
          <h3 className="font-mono-label text-xs uppercase tracking-wider text-[#f5f7ff] mb-3">
            Contact & routes
          </h3>
          <p className="text-sm text-[#b2bdd4]">Contact: coming soon</p>
          <p className="text-sm text-[#b2bdd4] mt-1">Releases: Windows early access</p>
          <button
            type="button"
            onClick={onNavigate404}
            className="mt-2 bg-transparent border-0 p-0 font-mono-label text-xs text-[#a9a3ef] hover:text-[#57ddf2] cursor-pointer"
          >
            Preview 404 page →
          </button>
        </div>
      </div>
    </footer>
  );
}
