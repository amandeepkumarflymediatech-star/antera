"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

export function EffectsController() {
  const pathname = usePathname();

  useEffect(() => {
    // 1. Scroll Reveal
    const revealEls = Array.from(
      document.querySelectorAll(".reveal, .reveal-left, .reveal-right, .reveal-scale")
    );
    const revealIo = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("visible");
            revealIo.unobserve(e.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    revealEls.forEach((el) => revealIo.observe(el));

    // 2. Promo banner reveal
    const promoEl = document.querySelector(".promo-banner-section .promo-banner-wrap");
    let promoIo: IntersectionObserver | null = null;
    if (promoEl) {
      promoIo = new IntersectionObserver(
        (entries) => {
          entries.forEach((e) => {
            if (e.isIntersecting) {
              promoEl.classList.add("pb-visible");
              promoIo?.disconnect();
            }
          });
        },
        { threshold: 0.1 }
      );
      promoIo.observe(promoEl);
    }

    // 3. Counters
    const counterEls = Array.from(document.querySelectorAll<HTMLElement>(".counter-num"));
    const timers: ReturnType<typeof setInterval>[] = [];
    const counterIo = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          const el = e.target as HTMLElement;
          if (e.isIntersecting && !el.classList.contains("counted")) {
            el.classList.add("counted");
            const target = parseInt(el.dataset.target || "0", 10);
            const suffix = el.dataset.suffix || "";
            let count = 0;
            const steps = 60;
            const increment = target / steps;
            const timer = setInterval(() => {
              count += increment;
              if (count >= target) {
                count = target;
                clearInterval(timer);
              }
              el.textContent = Math.floor(count) + suffix;
            }, 1600 / steps);
            timers.push(timer);
            counterIo.unobserve(el);
          }
        });
      },
      { threshold: 0.5 }
    );
    counterEls.forEach((el) => counterIo.observe(el));

    // 4. Spotlight
    const spotlightEls = Array.from(document.querySelectorAll<HTMLElement>(".spotlight"));
    const onMove = (e: MouseEvent) => {
      const card = e.currentTarget as HTMLElement;
      const rect = card.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * 100;
      const y = ((e.clientY - rect.top) / rect.height) * 100;
      card.style.setProperty("--mx", `${x}%`);
      card.style.setProperty("--my", `${y}%`);
    };
    spotlightEls.forEach((card) => card.addEventListener("mousemove", onMove));

    // 5. Hero Parallax
    const heroBg = document.querySelector<HTMLElement>(".hero-bg");
    const onScroll = () => {
      if (!heroBg) return;
      const sy = window.scrollY;
      if (sy < window.innerHeight) {
        heroBg.style.transform = `translateY(${sy * 0.4}px)`;
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      revealIo.disconnect();
      promoIo?.disconnect();
      counterIo.disconnect();
      timers.forEach((t) => clearInterval(t));
      spotlightEls.forEach((card) => card.removeEventListener("mousemove", onMove));
      window.removeEventListener("scroll", onScroll);
    };
  }, [pathname]);

  return null;
}
