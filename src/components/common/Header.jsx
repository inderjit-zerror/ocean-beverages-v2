"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import Logo from "@/components/common/Logo";
import { ArrowRight, ArrowUpRight } from "@/components/common/Icons";
import { navLinks, ORDER_ANCHOR } from "@/data/home";
import { storyNav } from "@/data/story";
import { siteConfig } from "@/config/site";
import { onSiteReady } from "@/lib/ready";

/*
  Minimal top bar (logo + one link) and a floating dock at the bottom of the
  screen that carries the menu and the main call-to-action everywhere you scroll.
*/
export default function Header() {
  const [open, setOpen] = useState(false);
  const [ready, setReady] = useState(false);
  const [hidden, setHidden] = useState(false);
  // Each homepage has its own section anchors.
  const links = usePathname()?.startsWith("/story") ? storyNav : navLinks;

  useEffect(() => onSiteReady(() => setReady(true)), []);

  // Top-bar colour follows whichever section sits underneath it.
  useEffect(() => {
    const html = document.documentElement;
    let timer = 0;
    let lastY = window.scrollY;

    const probe = () => {
      timer = 0;

      // Tuck the top bar away while reading downwards; bring it back on the way up.
      const y = window.scrollY;
      if (Math.abs(y - lastY) > 8) {
        setHidden(y > lastY && y > window.innerHeight * 0.6);
        lastY = y;
      }

      const stack = document.elementsFromPoint(window.innerWidth / 2, 34);
      for (const el of stack) {
        const host = el.closest("[data-header]");
        if (host) {
          if (html.dataset.nav !== host.dataset.header) html.dataset.nav = host.dataset.header;
          return;
        }
      }
    };
    const schedule = () => {
      if (!timer) timer = window.setTimeout(probe, 90);
    };

    probe();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, []);

  // Lock scrolling and allow Escape while the menu is open.
  useEffect(() => {
    if (!open) return;
    window.lenis?.stop();
    const onKey = (event) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.lenis?.start();
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const close = () => setOpen(false);

  return (
    <>
      <header
        data-site-header
        inert={hidden || !ready}
        className={`pointer-events-none fixed inset-x-0 top-0 z-50 flex items-center justify-between px-[1rem] py-[1rem] text-[var(--header-ink)] transition-[color,opacity,transform] duration-500 ease-expo lg:px-[2.5rem] lg:py-[1.5rem] ${
          ready && !hidden ? "translate-y-0 opacity-100" : "-translate-y-[1.5rem] opacity-0"
        }`}
      >
        <a href="#top" aria-label="O’cean Beverages, back to top" className="pointer-events-auto text-[2rem] lg:text-[2.5rem]">
          <Logo />
        </a>

        <a
          href={ORDER_ANCHOR}
          className="pointer-events-auto inline-flex items-center gap-[0.5rem] rounded-full border border-current px-[1.1rem] py-[0.6rem] text-[0.85rem] font-semibold transition-colors duration-300 hover:bg-[var(--header-ink)] hover:text-[var(--header-paper)] lg:text-[0.9rem]"
        >
          Where to buy
          <ArrowUpRight className="size-[0.95rem]" />
        </a>
      </header>

      {/* Full-screen menu */}
      <div
        id="site-menu"
        aria-hidden={!open}
        inert={!open}
        className={`fixed inset-0 z-[60] flex flex-col justify-between overflow-y-auto bg-navy px-[1rem] pb-[7rem] pt-[6rem] text-white transition-transform duration-700 ease-expo lg:px-[2.5rem] lg:pt-[7rem] ${
          open ? "translate-y-0" : "translate-y-full"
        }`}
      >
        <nav aria-label="Primary">
          <ul className="flex flex-col">
            {links.map((link, i) => (
              <li key={link.href} className="overflow-hidden border-b border-white/15">
                <a
                  href={link.href}
                  onClick={close}
                  style={{ transitionDelay: open ? `${120 + i * 55}ms` : "0ms" }}
                  className={`group flex items-center justify-between py-[0.9rem] transition-transform duration-700 ease-expo lg:py-[0.7rem] ${
                    open ? "translate-y-0" : "translate-y-full"
                  }`}
                >
                  <span className="display text-[11vw] lg:text-[5rem]">{link.label}</span>
                  <span className="flex items-center gap-[1rem] text-white/50">
                    <span className="eyebrow hidden lg:inline">0{i + 1}</span>
                    <ArrowRight className="size-[1.6rem] -translate-x-[0.6rem] opacity-0 transition duration-300 group-hover:translate-x-0 group-hover:opacity-100" />
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="mt-[2.5rem] flex flex-col gap-[0.6rem] text-[0.95rem] text-white/70 lg:flex-row lg:items-end lg:justify-between">
          <p className="max-w-[26rem]">Fruit drinks with vitamins and electrolytes, and wellness water with a plus.</p>
          <p>
            <a className="underline-offset-4 hover:underline" href={`mailto:${siteConfig.contact.email}`}>
              {siteConfig.contact.email}
            </a>
          </p>
        </div>
      </div>

      {/* Floating dock */}
      <div
        data-site-dock
        className={`fixed bottom-[1rem] left-1/2 z-[70] flex -translate-x-1/2 items-center gap-[0.35rem] rounded-full bg-white p-[0.35rem] shadow-[0_0.6rem_2rem_rgba(1,33,105,0.22)] transition-[transform,translate,opacity] duration-700 ease-expo lg:bottom-[1.4rem] ${
          ready ? "translate-y-0 opacity-100" : "translate-y-[6rem] opacity-0"
        }`}
      >
        <button
          type="button"
          aria-expanded={open}
          aria-controls="site-menu"
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen((value) => !value)}
          className="relative grid size-[3.2rem] shrink-0 place-items-center rounded-full bg-foam text-navy transition-colors duration-300 hover:bg-navy hover:text-white"
        >
          <span
            className={`absolute h-[2px] w-[1.25rem] rounded-full bg-current transition-transform duration-500 ease-expo ${
              open ? "rotate-45" : "-translate-y-[0.22rem]"
            }`}
          />
          <span
            className={`absolute h-[2px] w-[1.25rem] rounded-full bg-current transition-transform duration-500 ease-expo ${
              open ? "-rotate-45" : "translate-y-[0.22rem]"
            }`}
          />
        </button>

        <a
          href={ORDER_ANCHOR}
          onClick={close}
          className="group flex h-[3.2rem] items-center gap-[0.7rem] whitespace-nowrap rounded-full bg-ocean pl-[1.4rem] pr-[0.5rem] text-[0.92rem] font-semibold uppercase tracking-[0.06em] text-white transition-colors duration-300 hover:bg-navy"
        >
          Order in minutes
          <span className="grid size-[2.2rem] place-items-center rounded-full bg-white text-ocean transition-transform duration-300 ease-expo group-hover:rotate-[-45deg]">
            <ArrowRight className="size-[1rem]" />
          </span>
        </a>
      </div>
    </>
  );
}
