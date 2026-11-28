import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';

/** Angka yang menghitung naik saat pertama tampil. */
export function CountUp({
  value,
  suffix = '',
  className,
}: {
  value: number;
  suffix?: string;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) {
      element.textContent = `${value}${suffix}`;
      return;
    }

    const state = { value: 0 };
    element.textContent = `0${suffix}`;
    const tween = gsap.to(state, {
      value,
      duration: 1.1,
      ease: 'power2.out',
      onUpdate: () => {
        element.textContent = `${Math.round(state.value)}${suffix}`;
      },
      onComplete: () => {
        element.textContent = `${value}${suffix}`;
      },
    });

    return () => {
      tween.kill();
    };
  }, [value, suffix]);

  return (
    <span ref={ref} className={className}>
      {value}
      {suffix}
    </span>
  );
}
