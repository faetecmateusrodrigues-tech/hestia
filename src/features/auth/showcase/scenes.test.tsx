import { act, cleanup, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { Stage } from './engine';
import { showcaseLabels as L } from './labels';
import { showcaseScenes } from './scenes';

/** Plays one scene to the end with fake timers, advancing in small steps so React can render. */
async function playScene(key: string) {
  const scene = showcaseScenes.find((item) => item.key === key);
  if (!scene) {
    throw new Error(`Unknown scene ${key}`);
  }
  const onDone = vi.fn();
  const { Component } = scene;
  render(<Stage>{(makePilot) => <Component makePilot={makePilot} onDone={onDone} />}</Stage>);

  for (let step = 0; step < 4000 && onDone.mock.calls.length === 0; step += 1) {
    await act(async () => {
      await vi.advanceTimersByTimeAsync(50);
    });
  }
  return onDone;
}

describe('login showcase scenes', () => {
  let errorSpy: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    vi.useFakeTimers();
    errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    cleanup();
    vi.useRealTimers();
    errorSpy.mockRestore();
  });

  it('lists the four flows in a stable order', () => {
    expect(showcaseScenes.map((scene) => scene.key)).toEqual([
      'encomendas',
      'reservas',
      'visitantes',
      'avisos',
    ]);
  });

  it('packages: porter receives a package and registers the pickup', async () => {
    const onDone = await playScene('encomendas');

    expect(onDone).toHaveBeenCalledTimes(1);
    expect(errorSpy).not.toHaveBeenCalled();
    expect(screen.getByText(L.packages.description)).toBeInTheDocument();
    expect(screen.getByText(L.packages.pickedUp)).toBeInTheDocument();
    // The older package (another unit) stays waiting.
    expect(screen.getByText(L.packages.waiting)).toBeInTheDocument();
  });

  it('reservations: books the hall and then gets a conflict error', async () => {
    const onDone = await playScene('reservas');

    expect(onDone).toHaveBeenCalledTimes(1);
    expect(errorSpy).not.toHaveBeenCalled();
    expect(screen.getByText(L.reservations.conflict)).toBeInTheDocument();
    expect(screen.getAllByText(L.reservations.confirmed).length).toBeGreaterThanOrEqual(2);
  });

  it('visitors: registers entry and exit', async () => {
    const onDone = await playScene('visitantes');

    expect(onDone).toHaveBeenCalledTimes(1);
    expect(errorSpy).not.toHaveBeenCalled();
    expect(screen.getByText(L.visitors.name)).toBeInTheDocument();
    // Both rows are closed at the end: the earlier visit and the new one.
    expect(screen.getAllByText(L.visitors.closed)).toHaveLength(2);
    expect(screen.queryByText(L.visitors.inside)).not.toBeInTheDocument();
  });

  it('notices: publishes and shows the notice to the resident', async () => {
    const onDone = await playScene('avisos');

    expect(onDone).toHaveBeenCalledTimes(1);
    expect(errorSpy).not.toHaveBeenCalled();
    expect(screen.getByText(L.notices.title)).toBeInTheDocument();
    expect(screen.getByText('Ana Beatriz Lima')).toBeInTheDocument();
  });

  it('stops scripts when the scene unmounts', async () => {
    const scene = showcaseScenes[0];
    if (!scene) {
      throw new Error('missing scene');
    }
    const onDone = vi.fn();
    const { Component } = scene;
    const view = render(
      <Stage>{(makePilot) => <Component makePilot={makePilot} onDone={onDone} />}</Stage>,
    );
    await act(async () => {
      await vi.advanceTimersByTimeAsync(2000);
    });
    view.unmount();
    await act(async () => {
      await vi.advanceTimersByTimeAsync(120_000);
    });

    expect(onDone).not.toHaveBeenCalled();
    expect(errorSpy).not.toHaveBeenCalled();
  });
});
