import React, { useEffect, useRef } from 'react';
import { useWorkspaceStore } from '../../store/useWorkspaceStore';

interface OrbConfig {
  size: number;
  half: number;
  factor: number;
  className: string;
}

const ORB_CONFIGS: OrbConfig[] = [
  { size: 54, half: 27, factor: 0.35, className: 'cursor-orb-lead' },
  { size: 46, half: 23, factor: 0.30, className: 'cursor-orb-trail-1' },
  { size: 40, half: 20, factor: 0.26, className: 'cursor-orb-trail-2' },
  { size: 34, half: 17, factor: 0.22, className: 'cursor-orb-trail-3' },
  { size: 28, half: 14, factor: 0.19, className: 'cursor-orb-trail-4' },
  { size: 22, half: 11, factor: 0.16, className: 'cursor-orb-trail-5' },
  { size: 16, half: 8, factor: 0.13, className: 'cursor-orb-trail-6' },
];

const INTERACTIVE_SELECTOR =
  'button, a, input, textarea, select, [role="button"], .cursor-pointer, .cursor-hand, .cursor-target, .chip-clickable, .draggable-card, .source-card, .summary-card, .group-card, .result-card, .drop-zone';

export const CursorTrail: React.FC = () => {
  const isEnabled = useWorkspaceStore((state) => state.isCursorTrailEnabled);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const orbElementsRef = useRef<(HTMLDivElement | null)[]>([]);

  // Simulation physics state in refs (zero React re-renders per frame)
  const lastMousePos = useRef({ x: -500, y: -500 });
  const targetPos = useRef({ x: -500, y: -500 });
  const orbs = useRef(
    ORB_CONFIGS.map(() => ({ x: -500, y: -500 }))
  );
  const isDown = useRef(false);
  const isInteractive = useRef(false);
  const isTextInput = useRef(false);
  const hasMovedOnce = useRef(false);
  const isMouseInWindow = useRef(false);
  const currentScale = useRef(1.0);
  const isLoopRunning = useRef(false);
  const rafId = useRef<number | null>(null);

  // 1. Permanent global mouse tracking (remembers real cursor position across toggles)
  useEffect(() => {
    const trackGlobalMouse = (e: MouseEvent) => {
      lastMousePos.current.x = e.clientX;
      lastMousePos.current.y = e.clientY;
      hasMovedOnce.current = true;
      isMouseInWindow.current = true;
    };

    window.addEventListener('mousemove', trackGlobalMouse, { passive: true });
    return () => {
      window.removeEventListener('mousemove', trackGlobalMouse);
    };
  }, []);

  // 2. Trail loop & events when enabled
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const isCoarse = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
    const prefersReducedMotion =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (!isEnabled || isCoarse || prefersReducedMotion) {
      container.style.display = 'none';
      container.style.opacity = '0';
      isLoopRunning.current = false;
      if (rafId.current !== null) {
        cancelAnimationFrame(rafId.current);
        rafId.current = null;
      }
      return;
    }

    // Turned ON: Make visible and immediately snap to last known mouse position
    container.style.display = 'block';

    const loop = () => {
      if (!isLoopRunning.current) return;

      const tx = targetPos.current.x;
      const ty = targetPos.current.y;
      const orbList = orbs.current;
      const elements = orbElementsRef.current;

      // Interpolate lead orb towards pointer target
      const leadFactor = ORB_CONFIGS[0].factor;
      orbList[0].x += (tx - orbList[0].x) * leadFactor;
      orbList[0].y += (ty - orbList[0].y) * leadFactor;

      // Target scale for lead orb: 0.8x on mousedown, 1.5x on interactive, else 1.0x
      const targetScale = isDown.current ? 0.8 : isInteractive.current ? 1.5 : 1.0;
      currentScale.current += (targetScale - currentScale.current) * 0.2;

      // Apply transform to lead orb
      if (elements[0]) {
        const leadHalf = ORB_CONFIGS[0].half;
        elements[0].style.transform = `translate3d(${(orbList[0].x - leadHalf).toFixed(1)}px, ${(orbList[0].y - leadHalf).toFixed(1)}px, 0) scale(${currentScale.current.toFixed(3)})`;
      }

      // Slightly tighten trail factor when interactive
      const trailTighten = isInteractive.current ? 1.25 : 1.0;

      // Follow chain for trailing orbs
      for (let i = 1; i < ORB_CONFIGS.length; i++) {
        const prev = orbList[i - 1];
        const factor = Math.min(0.95, ORB_CONFIGS[i].factor * trailTighten);
        orbList[i].x += (prev.x - orbList[i].x) * factor;
        orbList[i].y += (prev.y - orbList[i].y) * factor;

        if (elements[i]) {
          const half = ORB_CONFIGS[i].half;
          elements[i]!.style.transform = `translate3d(${(orbList[i].x - half).toFixed(1)}px, ${(orbList[i].y - half).toFixed(1)}px, 0)`;
        }
      }

      // Check if settled: pointer stopped and all orbs caught up within 0.25px
      let maxDelta = Math.abs(tx - orbList[0].x) + Math.abs(ty - orbList[0].y);
      for (let i = 1; i < orbList.length; i++) {
        maxDelta += Math.abs(orbList[i].x - orbList[i - 1].x) + Math.abs(orbList[i].y - orbList[i - 1].y);
      }

      const scaleDelta = Math.abs(targetScale - currentScale.current);

      if (maxDelta < 0.25 && scaleDelta < 0.01 && hasMovedOnce.current) {
        // Fully settled: stop animation loop to conserve CPU until next move
        isLoopRunning.current = false;
        rafId.current = null;
        return;
      }

      rafId.current = requestAnimationFrame(loop);
    };

    const wakeLoop = () => {
      if (!isLoopRunning.current && document.visibilityState === 'visible') {
        isLoopRunning.current = true;
        rafId.current = requestAnimationFrame(loop);
      }
    };

    if (hasMovedOnce.current && isMouseInWindow.current) {
      const mx = lastMousePos.current.x;
      const my = lastMousePos.current.y;
      targetPos.current.x = mx;
      targetPos.current.y = my;
      orbs.current.forEach((orb) => {
        orb.x = mx;
        orb.y = my;
      });
      container.style.opacity = isTextInput.current ? '0.25' : '1';
      wakeLoop();
    } else {
      container.style.opacity = '0';
    }

    // Pointer Event Listeners
    const handlePointerMove = (e: PointerEvent) => {
      const clientX = e.clientX;
      const clientY = e.clientY;

      lastMousePos.current.x = clientX;
      lastMousePos.current.y = clientY;
      isMouseInWindow.current = true;

      if (!hasMovedOnce.current) {
        hasMovedOnce.current = true;
        targetPos.current.x = clientX;
        targetPos.current.y = clientY;
        orbs.current.forEach((orb) => {
          orb.x = clientX;
          orb.y = clientY;
        });
        container.style.opacity = isTextInput.current ? '0.25' : '1';
      } else {
        targetPos.current.x = clientX;
        targetPos.current.y = clientY;
        container.style.opacity = isTextInput.current ? '0.25' : '1';
      }

      wakeLoop();
    };

    const handlePointerLeave = (e: PointerEvent) => {
      if (
        e.relatedTarget === null ||
        e.clientX <= 0 ||
        e.clientY <= 0 ||
        e.clientX >= window.innerWidth ||
        e.clientY >= window.innerHeight
      ) {
        isMouseInWindow.current = false;
        container.style.opacity = '0';
      }
    };

    const handlePointerOver = (e: MouseEvent) => {
      const target = e.target as Element | null;
      if (!target) return;

      const interactiveEl = target.closest(INTERACTIVE_SELECTOR);
      isInteractive.current = interactiveEl !== null;

      const isInput =
        target.matches('input, textarea') ||
        target.closest('input, textarea') !== null;
      isTextInput.current = isInput;

      if (container && hasMovedOnce.current && isMouseInWindow.current) {
        container.style.opacity = isInput ? '0.25' : '1';
      }
      wakeLoop();
    };

    const handlePointerDown = () => {
      isDown.current = true;
      wakeLoop();
    };

    const handlePointerUp = () => {
      isDown.current = false;
      wakeLoop();
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        isLoopRunning.current = false;
        if (rafId.current !== null) {
          cancelAnimationFrame(rafId.current);
          rafId.current = null;
        }
      } else {
        wakeLoop();
      }
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('pointerleave', handlePointerLeave, { passive: true });
    window.addEventListener('pointerover', handlePointerOver, { passive: true });
    window.addEventListener('pointerdown', handlePointerDown, { passive: true });
    window.addEventListener('pointerup', handlePointerUp, { passive: true });
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerleave', handlePointerLeave);
      window.removeEventListener('pointerover', handlePointerOver);
      window.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('pointerup', handlePointerUp);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      if (rafId.current !== null) {
        cancelAnimationFrame(rafId.current);
        rafId.current = null;
      }
    };
  }, [isEnabled]);

  return (
    <div
      ref={containerRef}
      className="cursor-trail-overlay"
      aria-hidden="true"
      style={{ display: isEnabled ? 'block' : 'none' }}
    >
      {ORB_CONFIGS.map((cfg, index) => (
        <div
          key={index}
          ref={(el) => {
            orbElementsRef.current[index] = el;
          }}
          className={`cursor-orb ${cfg.className}`}
        />
      ))}
    </div>
  );
};