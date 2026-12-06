import { type ReactNode, useCallback, useLayoutEffect, useRef, useState } from 'react';

import { cn } from '@/lib/utils';

/** Size of the fake app in design pixels; the stage scales it to fit its container. */
export const DESIGN_W = 680;
export const DESIGN_H = 420;

export class Aborted extends Error {
  constructor() {
    super('aborted');
  }
}

interface PointOptions {
  /** Cursor travel time in ms. */
  ms?: number;
  /** Horizontal anchor inside the target, 0 (left) to 1 (right). */
  ax?: number;
  /** Vertical anchor inside the target, 0 (top) to 1 (bottom). */
  ay?: number;
}

/** What a scene script can do: wait, move the mouse, click and type. */
export interface Pilot {
  wait: (ms: number) => Promise<void>;
  move: (id: string, options?: PointOptions) => Promise<void>;
  click: (id: string, options?: PointOptions) => Promise<void>;
  type: (text: string, set: (value: string) => void, msPerChar?: number) => Promise<void>;
  hideCursor: () => void;
}

export type MakePilot = (signal: AbortSignal) => Pilot;

interface CursorState {
  x: number;
  y: number;
  ms: number;
  visible: boolean;
  pressed: boolean;
  pulse: number;
}

const START_CURSOR: CursorState = {
  x: DESIGN_W * 0.86,
  y: DESIGN_H * 0.94,
  ms: 0,
  visible: false,
  pressed: false,
  pulse: 0,
};

function Cursor({ cursor }: { cursor: CursorState }) {
  return (
    <div
      className="pointer-events-none absolute top-0 left-0 z-50"
      style={{
        transform: `translate(${cursor.x}px, ${cursor.y}px)`,
        transition: `transform ${cursor.ms}ms cubic-bezier(0.45, 0.05, 0.2, 1), opacity 300ms`,
        opacity: cursor.visible ? 1 : 0,
      }}
    >
      {cursor.pulse > 0 ? (
        <span
          key={cursor.pulse}
          className="anim-ripple absolute -top-3 -left-3 size-6 rounded-full border-2 border-moss-500"
        />
      ) : null}
      <svg
        width="24"
        height="24"
        viewBox="0 0 24 24"
        className={cn(
          '-translate-x-[5px] -translate-y-[3px] drop-shadow-md transition-transform duration-100',
          cursor.pressed && 'scale-90',
        )}
        aria-hidden="true"
      >
        <path
          d="M5 3l14 8-6.2 1.6L9.6 19 5 3z"
          fill="#ffffff"
          stroke="#1f2a24"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
}

/**
 * Hosts the fake app at a fixed design size, scales it to the available width
 * and provides the pilot (cursor + typing) that scene scripts use.
 */
export function Stage({ children }: { children: (makePilot: MakePilot) => ReactNode }) {
  const outerRef = useRef<HTMLDivElement>(null);
  const layerRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  const [cursor, setCursor] = useState<CursorState>(START_CURSOR);

  useLayoutEffect(() => {
    const outer = outerRef.current;
    if (!outer) {
      return;
    }
    const update = () => setScale(outer.clientWidth / DESIGN_W);
    update();
    const observer = new ResizeObserver(update);
    observer.observe(outer);
    return () => observer.disconnect();
  }, []);

  const makePilot = useCallback<MakePilot>((signal) => {
    const wait = (ms: number) =>
      new Promise<void>((resolve, reject) => {
        if (signal.aborted) {
          reject(new Aborted());
          return;
        }
        const timer = setTimeout(() => {
          signal.removeEventListener('abort', onAbort);
          resolve();
        }, ms);
        const onAbort = () => {
          clearTimeout(timer);
          reject(new Aborted());
        };
        signal.addEventListener('abort', onAbort, { once: true });
      });

    const locate = async (id: string) => {
      for (let attempt = 0; attempt < 40; attempt += 1) {
        const element = layerRef.current?.querySelector<HTMLElement>(`[data-t="${id}"]`);
        if (element) {
          return element;
        }
        await wait(50);
      }
      throw new Error(`Showcase target not found: ${id}`);
    };

    const move = async (id: string, options: PointOptions = {}) => {
      const element = await locate(id);
      const layer = layerRef.current;
      if (!layer) {
        throw new Aborted();
      }
      const box = element.getBoundingClientRect();
      const origin = layer.getBoundingClientRect();
      const ratio = origin.width / DESIGN_W || 1;
      const ms = options.ms ?? 800;
      setCursor((current) => ({
        ...current,
        visible: true,
        ms,
        x: (box.left - origin.left) / ratio + (box.width / ratio) * (options.ax ?? 0.5),
        y: (box.top - origin.top) / ratio + (box.height / ratio) * (options.ay ?? 0.5),
      }));
      await wait(ms + 60);
    };

    return {
      wait,
      move,
      async click(id, options) {
        await move(id, options);
        setCursor((current) => ({ ...current, pressed: true, pulse: current.pulse + 1 }));
        await wait(110);
        setCursor((current) => ({ ...current, pressed: false }));
        await wait(120);
      },
      async type(text, set, msPerChar = 42) {
        for (let index = 1; index <= text.length; index += 1) {
          set(text.slice(0, index));
          await wait(msPerChar + (index % 3) * 14);
        }
      },
      hideCursor() {
        setCursor((current) => ({ ...current, visible: false }));
      },
    };
  }, []);

  return (
    <div
      ref={outerRef}
      className="relative w-full overflow-hidden rounded-xl bg-paper shadow-pop"
      style={{ aspectRatio: `${DESIGN_W} / ${DESIGN_H}` }}
      aria-hidden="true"
    >
      <div
        ref={layerRef}
        className="absolute top-0 left-0 origin-top-left overflow-hidden"
        style={{ width: DESIGN_W, height: DESIGN_H, transform: `scale(${scale})` }}
      >
        {children(makePilot)}
        <Cursor cursor={cursor} />
      </div>
    </div>
  );
}
