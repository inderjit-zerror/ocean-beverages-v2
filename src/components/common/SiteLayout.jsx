"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { ViewTransitions } from "next-view-transitions";
import Header from "@/components/common/Header";
import Footer from "@/components/common/Footer";
import LenisScroll from "@/components/common/LenisScroll";
import Preloader from "@/components/common/Preloader";
import PointerFX from "@/components/common/PointerFX";
import { ScrollTrigger } from "@/lib/gsap";

export default function SiteLayout({ children }) {
  const pathname = usePathname();

  // Re-measure scroll positions once fonts and late layout have settled.
  useEffect(() => {
    let alive = true;
    const refresh = () => {
      if (!alive) return;
      ScrollTrigger.refresh();
      window.lenis?.resize();
    };

    const timeout = setTimeout(refresh, 500);
    document.fonts?.ready.then(refresh);

    return () => {
      alive = false;
      clearTimeout(timeout);
    };
  }, [pathname]);

  return (
    <ViewTransitions>
      <LenisScroll>
        <Preloader />
        <Header />
        <main>{children}</main>
        <Footer />
        <PointerFX />
      </LenisScroll>
    </ViewTransitions>
  );
}
