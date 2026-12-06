import { Play, ShieldCheck } from 'lucide-react';
import { useState } from 'react';

import { cn } from '@/lib/utils';

import { Stage } from './showcase/engine';
import { showcaseScenes } from './showcase/scenes';

function prefersReducedMotion() {
  return (
    typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  );
}

/**
 * Login side panel: a miniature of the real system where a mouse pointer
 * performs the actual flows (receive a package, book a space, register a visitor,
 * publish a notice). Scenes advance on their own and can be picked from the tabs.
 */
export function LoginShowcase() {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(() => !prefersReducedMotion());
  const scene = showcaseScenes[index] ?? showcaseScenes[0];
  if (!scene) {
    return null;
  }
  const { Component } = scene;
  const next = () => setIndex((current) => (current + 1) % showcaseScenes.length);

  return (
    <div className="relative flex h-full flex-col justify-between gap-6">
      <div className="space-y-3">
        <p className="flex items-center gap-2 text-xs font-semibold tracking-[0.2em] text-moss-300 uppercase">
          <ShieldCheck className="size-4" /> Veja o sistema funcionando
        </p>
        <h1
          key={`${scene.key}-title`}
          className="anim-rise max-w-xl text-3xl leading-tight font-semibold text-balance text-paper xl:text-[2rem]"
        >
          {scene.title}
        </h1>
        <p
          key={`${scene.key}-text`}
          style={{ '--d': '0.1s' } as React.CSSProperties}
          className="anim-rise max-w-xl text-sm leading-relaxed text-moss-100"
        >
          {scene.text}
        </p>
      </div>

      <div className="relative mx-auto w-full max-w-[680px]">
        <div
          className="absolute -inset-3 rounded-[28px] bg-moss-700/40 blur-xl"
          aria-hidden="true"
        />
        <div className="relative">
          {playing ? (
            <Stage key={scene.key}>
              {(makePilot) => <Component makePilot={makePilot} onDone={next} />}
            </Stage>
          ) : (
            <button
              type="button"
              onClick={() => setPlaying(true)}
              className="flex aspect-[680/420] w-full flex-col items-center justify-center gap-3 rounded-xl bg-paper text-ink shadow-pop"
            >
              <span className="flex size-12 items-center justify-center rounded-full bg-moss-700 text-white">
                <Play className="size-5" />
              </span>
              <span className="text-sm font-medium">Ver demonstração</span>
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-4 gap-3" role="tablist" aria-label="Fluxos do sistema">
        {showcaseScenes.map((item, position) => {
          const active = position === index;
          return (
            <button
              key={item.key}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => {
                setIndex(position);
                setPlaying(true);
              }}
              className="group text-left"
            >
              <span
                className={cn(
                  'block h-0.5 rounded-full transition-colors',
                  active ? 'bg-paper' : 'bg-moss-600/60 group-hover:bg-moss-400',
                )}
              />
              <span
                className={cn(
                  'mt-2 block text-xs font-medium transition-colors',
                  active ? 'text-paper' : 'text-moss-300 group-hover:text-moss-100',
                )}
              >
                {item.tab}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
