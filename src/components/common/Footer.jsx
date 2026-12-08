"use client";

import { usePathname } from "next/navigation";
import LiquidCanvas from "@/components/common/LiquidCanvas";
import Logo from "@/components/common/Logo";
import BackToTop from "@/components/common/BackToTop";
import { navLinks } from "@/data/home";
import { storyNav } from "@/data/story";
import { siteConfig } from "@/config/site";

const socials = [
  { label: "Instagram", href: siteConfig.socials.instagram },
  { label: "Facebook", href: siteConfig.socials.facebook },
  { label: "LinkedIn", href: siteConfig.socials.linkedin },
  { label: "X / Twitter", href: siteConfig.socials.twitter },
];

export default function Footer() {
  const year = new Date().getFullYear();
  const links = usePathname()?.startsWith("/story") ? storyNav : navLinks;

  return (
    <footer
      data-header="dark"
      className="relative overflow-hidden bg-[linear-gradient(180deg,#0241ce_0%,#012169_70%)] text-white"
    >
      <LiquidCanvas
        className="absolute inset-0 h-full w-full"
        deep="#011650"
        mid="#0241ce"
        light="#9cc4ff"
        speed={0.8}
        interactive={false}
      />
      {/* Blends the footer into the closing section above it */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[12rem] bg-[linear-gradient(180deg,#0241ce_0%,rgba(2,65,206,0)_100%)]" />

      <div className="relative px-[1rem] pb-[7rem] pt-[4rem] lg:px-[2.5rem] lg:pb-[7.5rem] lg:pt-[6rem]">
        <div className="grid gap-[3rem] lg:grid-cols-12 lg:gap-[2rem]">
          <div className="lg:col-span-5">
            <Logo className="text-[3.4rem] lg:text-[4rem]" />
            <p className="mt-[1.6rem] max-w-[24rem] text-[1.05rem] leading-[1.5] text-white/75">
              Fruit drinks with vitamins and electrolytes, and wellness water with a plus. Whatever your movement, O’cean
              moves with you.
            </p>
          </div>

          <nav aria-label="Footer" className="lg:col-span-3 lg:col-start-7">
            <p className="eyebrow text-white/50">Navigate</p>
            <ul className="mt-[1.2rem] flex flex-col gap-[0.5rem]">
              {links.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    className="font-display text-[1.5rem] font-bold tracking-[-0.02em] transition-colors duration-300 hover:text-gold"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="lg:col-span-3">
            <p className="eyebrow text-white/50">Follow</p>
            <ul className="mt-[1.2rem] flex flex-col gap-[0.5rem]">
              {socials.map((item) => (
                <li key={item.label}>
                  <a
                    href={item.href}
                    className="font-display text-[1.5rem] font-bold tracking-[-0.02em] transition-colors duration-300 hover:text-gold"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>

            <p className="eyebrow mt-[2.4rem] text-white/50">Say hello</p>
            <p className="mt-[1.2rem] flex flex-col gap-[0.3rem] text-[1.05rem]">
              <a className="underline-offset-4 hover:underline" href={`mailto:${siteConfig.contact.email}`}>
                {siteConfig.contact.email}
              </a>
              <a
                className="underline-offset-4 hover:underline"
                href={`tel:${siteConfig.contact.phone.replace(/\s/g, "")}`}
              >
                {siteConfig.contact.phone}
              </a>
            </p>
          </div>
        </div>

        <p
          aria-hidden="true"
          className="display pointer-events-none mt-[3rem] select-none text-center text-[30vw] leading-[0.8] text-white/90 lg:mt-[4rem] lg:text-[29rem]"
        >
          O’cean
        </p>

        <div className="mt-[2rem] flex flex-col items-start justify-between gap-[1.2rem] border-t border-white/20 pt-[1.4rem] text-[0.9rem] text-white/65 lg:flex-row lg:items-center">
          <p>
            © {year} {siteConfig.name}. All rights reserved.
          </p>
          <BackToTop />
        </div>
      </div>
    </footer>
  );
}
