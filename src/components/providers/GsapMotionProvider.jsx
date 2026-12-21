'use client';

import { useLayoutEffect } from 'react';
import { usePathname } from 'next/navigation';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

export default function GsapMotionProvider({ children }) {
  const pathname = usePathname();

  useLayoutEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) {
      gsap.set('[data-page-enter], [data-reveal], [data-stagger] > *', {
        clearProps: 'all',
      });
      return undefined;
    }

    const context = gsap.context(() => {
      const page = document.querySelector('[data-page-enter]');
      if (page) {
        gsap.fromTo(
          page,
          { autoAlpha: 0, y: 12 },
          { autoAlpha: 1, y: 0, duration: 0.55, ease: 'power3.out', clearProps: 'transform' }
        );
      }

      const heroTimeline = gsap.timeline({ defaults: { ease: 'power3.out' } });
      if (document.querySelector('[data-hero-copy]')) {
        heroTimeline
          .fromTo(
            '[data-hero-copy] > *',
            { autoAlpha: 0, y: 24 },
            { autoAlpha: 1, y: 0, duration: 0.7, stagger: 0.075 }
          )
          .fromTo(
            '[data-hero-panel]',
            { autoAlpha: 0, x: 28, scale: 0.97 },
            { autoAlpha: 1, x: 0, scale: 1, duration: 0.8 },
            '-=0.55'
          );
      }

      gsap.utils.toArray('[data-reveal]').forEach((element) => {
        gsap.fromTo(
          element,
          { autoAlpha: 0, y: 30 },
          {
            autoAlpha: 1,
            y: 0,
            duration: 0.75,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: element,
              start: 'top 88%',
              once: true,
            },
          }
        );
      });

      gsap.utils.toArray('[data-stagger]').forEach((container) => {
        const children = Array.from(container.children);
        if (!children.length) return;
        gsap.fromTo(
          children,
          { autoAlpha: 0, y: 24 },
          {
            autoAlpha: 1,
            y: 0,
            duration: 0.65,
            stagger: 0.09,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: container,
              start: 'top 86%',
              once: true,
            },
          }
        );
      });

      gsap.utils.toArray('[data-float]').forEach((element, index) => {
        gsap.to(element, {
          y: index % 2 === 0 ? -7 : 7,
          duration: 2.8 + index * 0.25,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
        });
      });
    }, document.body);

    const refreshId = window.requestAnimationFrame(() => ScrollTrigger.refresh());
    return () => {
      window.cancelAnimationFrame(refreshId);
      context.revert();
    };
  }, [pathname]);

  return children;
}
