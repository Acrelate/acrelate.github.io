import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

/**
 * Unified GSAP + ScrollTrigger motion choreography for Acrelate Website 2.0.
 *
 * Design rules:
 * - Never hides content via CSS before JS loads; `gsap.from()` animates only when
 *   `prefers-reduced-motion: no-preference` is matched, and `mm.revert()` cleanly
 *   restores static presentation on media-query change or page teardown.
 * - Never pins or hijacks scroll.
 * - Separates desktop fine-pointer parallax/magnetic effects from touch/mobile.
 */
export function initMotion(): () => void {
  const mm = gsap.matchMedia();

  // 1) Shared purposeful motion (all viewports, strictly gated by reduced-motion)
  mm.add('(prefers-reduced-motion: no-preference)', () => {
    // Subtle header scroll-progress hairline
    const progressEl = document.querySelector<HTMLElement>('[data-scroll-progress]');
    if (progressEl) {
      gsap.fromTo(
        progressEl,
        { scaleX: 0 },
        {
          scaleX: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: document.documentElement,
            start: 'top top',
            end: 'bottom bottom',
            scrub: 0.25,
          },
        },
      );
    }

    // Restrained Hero entrance choreography
    const heroItems = gsap.utils.toArray<HTMLElement>('[data-hero-enter]');
    if (heroItems.length) {
      gsap.from(heroItems, {
        y: 22,
        opacity: 0,
        duration: 0.85,
        stagger: 0.08,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      });
    }

    // Individual section & editorial block reveals
    const reveals = gsap.utils.toArray<HTMLElement>('[data-reveal]');
    for (const el of reveals) {
      gsap.from(el, {
        y: 26,
        opacity: 0,
        duration: 0.8,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: el,
          start: 'top 88%',
          once: true,
        },
      });
    }

    // Coordinated stagger groups (pillars, poster cards, experiment cards)
    const groups = gsap.utils.toArray<HTMLElement>('[data-stagger-group]');
    for (const group of groups) {
      const items = group.querySelectorAll<HTMLElement>('[data-stagger-item]');
      if (!items.length) continue;
      gsap.from(items, {
        y: 24,
        opacity: 0,
        duration: 0.72,
        stagger: 0.09,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: group,
          start: 'top 86%',
          once: true,
        },
      });
    }
  });

  // 2) Desktop fine-pointer spatial storytelling & tactile micro-interactions
  mm.add('(min-width: 1024px) and (pointer: fine) and (prefers-reduced-motion: no-preference)', () => {
    const cleanups: (() => void)[] = [];

    // Hero -> Selected Works scroll storytelling (no scroll-locking)
    const hero = document.querySelector<HTMLElement>('.studio-hero');
    if (hero) {
      const split = hero.querySelector<HTMLElement>('.hero-split');
      const bottomBar = hero.querySelector<HTMLElement>('.hero-bottom-bar');

      ScrollTrigger.create({
        trigger: hero,
        start: 'top top',
        end: 'bottom top',
        scrub: 0.55,
        onUpdate: (self) => {
          window.dispatchEvent(new CustomEvent<number>('acrelate:hero-scroll', { detail: self.progress }));
        },
      });

      if (split) {
        gsap.to(split, {
          y: -48,
          opacity: 0.16,
          ease: 'none',
          scrollTrigger: {
            trigger: hero,
            start: 'top top',
            end: '75% top',
            scrub: 0.55,
          },
        });
      }

      if (bottomBar) {
        gsap.to(bottomBar, {
          opacity: 0,
          y: -14,
          ease: 'none',
          scrollTrigger: {
            trigger: hero,
            start: 'top top',
            end: '35% top',
            scrub: 0.4,
          },
        });
      }
    }

    // Spatial parallax on cover media wrappers (isolated from inner CSS hover scale)
    const parallaxTracks = gsap.utils.toArray<HTMLElement>('[data-parallax-track]');
    for (const track of parallaxTracks) {
      gsap.fromTo(
        track,
        { yPercent: -5 },
        {
          yPercent: 5,
          ease: 'none',
          scrollTrigger: {
            trigger: track.parentElement ?? track,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 0.7,
          },
        },
      );
    }

    // Bounded magnetic micro-feedback on primary CTAs (max +/-5px, never jitters)
    const magnetics = document.querySelectorAll<HTMLElement>('[data-magnetic]');
    for (const el of magnetics) {
      const xTo = gsap.quickTo(el, 'x', { duration: 0.35, ease: 'power3.out' });
      const yTo = gsap.quickTo(el, 'y', { duration: 0.35, ease: 'power3.out' });
      const onMove = (event: PointerEvent) => {
        const rect = el.getBoundingClientRect();
        const relX = (event.clientX - rect.left) / rect.width - 0.5;
        const relY = (event.clientY - rect.top) / rect.height - 0.5;
        xTo(relX * 10);
        yTo(relY * 8);
      };
      const onLeave = () => {
        xTo(0);
        yTo(0);
      };
      el.addEventListener('pointermove', onMove, { passive: true });
      el.addEventListener('pointerleave', onLeave);
      cleanups.push(() => {
        el.removeEventListener('pointermove', onMove);
        el.removeEventListener('pointerleave', onLeave);
        gsap.set(el, { clearProps: 'x,y' });
      });
    }

    // Subtle pointer sheen on dark experiment cards
    const spotlights = document.querySelectorAll<HTMLElement>('[data-spotlight]');
    for (const card of spotlights) {
      const onMove = (event: PointerEvent) => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty('--mx', `${event.clientX - rect.left}px`);
        card.style.setProperty('--my', `${event.clientY - rect.top}px`);
      };
      card.addEventListener('pointermove', onMove, { passive: true });
      cleanups.push(() => {
        card.removeEventListener('pointermove', onMove);
        card.style.removeProperty('--mx');
        card.style.removeProperty('--my');
      });
    }

    return () => {
      for (const fn of cleanups) fn();
    };
  });

  const dispose = () => {
    mm.revert();
    ScrollTrigger.getAll().forEach((trigger) => trigger.kill());
  };

  window.addEventListener('pagehide', dispose, { once: true });
  return dispose;
}
