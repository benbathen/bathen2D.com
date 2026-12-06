import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import * as THREE from 'three';
import { Logo3d } from './logo-3d';

@Component({
  imports: [Logo3d],
  template: `<app-logo-3d [hovered]="hovered()"></app-logo-3d>`
})
class LogoHostComponent {
  readonly hovered = signal(false);
}

function createFakeRenderer(glContext: Record<string, unknown> | null = null): THREE.WebGLRenderer {
  const domElement = document.createElement('canvas');
  return {
    domElement,
    outputColorSpace: '',
    toneMapping: 0,
    toneMappingExposure: 1,
    setPixelRatio: vi.fn(),
    setSize: vi.fn(),
    setClearColor: vi.fn(),
    compile: vi.fn(),
    render: vi.fn(),
    dispose: vi.fn(),
    getContext: vi.fn(() => glContext)
  } as unknown as THREE.WebGLRenderer;
}

function createFakeEnvTarget(): THREE.WebGLRenderTarget {
  return {
    texture: new THREE.Texture(),
    dispose: vi.fn()
  } as unknown as THREE.WebGLRenderTarget;
}

describe('Logo3d', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Logo3d, LogoHostComponent]
    }).compileComponents();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('renders SVG fallback when WebGLRenderer throws during initialization', () => {
    vi.spyOn(
      Logo3d.prototype as unknown as { createRenderer: () => never },
      'createRenderer'
    ).mockImplementation(() => {
      throw new Error('WebGL unavailable');
    });

    const fixture = TestBed.createComponent(Logo3d);
    fixture.detectChanges();

    expect(fixture.componentInstance.webglUnavailable()).toBe(true);
    expect(fixture.nativeElement.querySelector('svg')).toBeTruthy();
    expect(fixture.nativeElement.querySelector('.logo-3d-canvas')).toBeNull();
  });

  it('falls back safely when probing WebGL2 throws an exception', () => {
    const origCreateElement = document.createElement.bind(document);
    vi.spyOn(document, 'createElement').mockImplementation(((tagName: string) => {
      const el = origCreateElement(tagName);
      if (tagName === 'canvas') {
        (el as HTMLCanvasElement).getContext = vi.fn(() => {
          throw new Error('Context probe failed');
        }) as unknown as HTMLCanvasElement['getContext'];
      }
      return el;
    }) as typeof document.createElement);

    vi.spyOn(
      Logo3d.prototype as unknown as { createRenderer: () => never },
      'createRenderer'
    ).mockImplementation(() => {
      throw new Error('No WebGL');
    });

    const fixture = TestBed.createComponent(Logo3d);
    fixture.detectChanges();
    expect(fixture.componentInstance.webglUnavailable()).toBe(true);
  });

  it('initializes full 3D scene in software GL mode with fenceSync polling and disposes cleanly', () => {
    vi.useFakeTimers();

    Object.defineProperty(window, 'matchMedia', {
      writable: true,
      configurable: true,
      value: vi.fn(() => ({ matches: false }))
    });

    // Simulate WebGL2 context returning SwiftShader (software GL)
    const loseContext = vi.fn();
    const origCreateElement = document.createElement.bind(document);
    vi.spyOn(document, 'createElement').mockImplementation(((tagName: string) => {
      const el = origCreateElement(tagName);
      if (tagName === 'canvas') {
        (el as HTMLCanvasElement).getContext = vi.fn(() => ({
          RENDERER: 0x1f01,
          getExtension: vi.fn((name: string) =>
            name === 'WEBGL_debug_renderer_info'
              ? { UNMASKED_RENDERER_WEBGL: 0x9246 }
              : { loseContext }
          ),
          getParameter: vi.fn(() => 'Google SwiftShader')
        })) as unknown as HTMLCanvasElement['getContext'];
      }
      return el;
    }) as typeof document.createElement);

    // Provide fenceSync that is UNSIGNALED once, then SIGNALED
    let syncCalls = 0;
    const syncHandle = {};
    const fakeGl = {
      SYNC_GPU_COMMANDS_COMPLETE: 1,
      SYNC_STATUS: 2,
      UNSIGNALED: 3,
      SIGNALED: 4,
      fenceSync: vi.fn(() => syncHandle),
      flush: vi.fn(),
      deleteSync: vi.fn(),
      getSyncParameter: vi.fn(() => {
        syncCalls += 1;
        return syncCalls === 1 ? 3 : 4;
      })
    };

    const fakeRenderer = createFakeRenderer(fakeGl);
    const fakeEnvTarget = createFakeEnvTarget();

    vi.spyOn(
      Logo3d.prototype as unknown as { createRenderer: () => THREE.WebGLRenderer },
      'createRenderer'
    ).mockReturnValue(fakeRenderer);
    vi.spyOn(
      Logo3d.prototype as unknown as { createEnvironmentTarget: () => THREE.WebGLRenderTarget },
      'createEnvironmentTarget'
    ).mockReturnValue(fakeEnvTarget);

    const fixture = TestBed.createComponent(LogoHostComponent);
    fixture.detectChanges();

    expect(loseContext).toHaveBeenCalled();
    expect(fakeRenderer.setSize).toHaveBeenCalledWith(38, 38);
    expect(fakeRenderer.render).toHaveBeenCalledTimes(1);

    // Hover state changes damping targets on next scheduled frame
    fixture.componentInstance.hovered.set(true);
    fixture.detectChanges();

    // Advance through UNSIGNALED poll -> SIGNALED -> 80ms pacing -> next tick
    vi.advanceTimersByTime(100);
    expect(fakeGl.fenceSync).toHaveBeenCalled();
    expect(fakeGl.deleteSync).toHaveBeenCalled();
    expect(fakeRenderer.render).toHaveBeenCalledTimes(2);

    // Destroy mid-poll to cover disposed cleanup
    fixture.destroy();
    vi.advanceTimersByTime(20);
    expect(fakeEnvTarget.dispose).toHaveBeenCalled();
    expect(fakeRenderer.dispose).toHaveBeenCalled();
    expect(fakeRenderer.domElement.parentNode).toBeNull();
  });

  it('falls back to setTimeout pacing when software GL context has no fenceSync', () => {
    vi.useFakeTimers();

    Object.defineProperty(window, 'matchMedia', {
      writable: true,
      configurable: true,
      value: vi.fn(() => ({ matches: false }))
    });

    const fakeRenderer = createFakeRenderer(null);
    const fakeEnvTarget = createFakeEnvTarget();

    vi.spyOn(
      Logo3d.prototype as unknown as { createRenderer: () => THREE.WebGLRenderer },
      'createRenderer'
    ).mockReturnValue(fakeRenderer);
    vi.spyOn(
      Logo3d.prototype as unknown as { createEnvironmentTarget: () => THREE.WebGLRenderTarget },
      'createEnvironmentTarget'
    ).mockReturnValue(fakeEnvTarget);

    const fixture = TestBed.createComponent(Logo3d);
    fixture.detectChanges();

    expect(fakeRenderer.render).toHaveBeenCalledTimes(1);
    vi.advanceTimersByTime(90);
    expect(fakeRenderer.render).toHaveBeenCalledTimes(2);

    fixture.destroy();
    expect(fakeRenderer.dispose).toHaveBeenCalled();
  });

  it('uses requestAnimationFrame and compiles shaders on hardware WebGL2 GPUs', () => {
    Object.defineProperty(window, 'matchMedia', {
      writable: true,
      configurable: true,
      value: vi.fn(() => ({ matches: false }))
    });

    const origCreateElement = document.createElement.bind(document);
    vi.spyOn(document, 'createElement').mockImplementation(((tagName: string) => {
      const el = origCreateElement(tagName);
      if (tagName === 'canvas') {
        (el as HTMLCanvasElement).getContext = vi.fn(() => ({
          RENDERER: 0x1f01,
          getExtension: vi.fn(() => null),
          getParameter: vi.fn(() => 'ANGLE (Apple, Apple M3 Pro)')
        })) as unknown as HTMLCanvasElement['getContext'];
      }
      return el;
    }) as typeof document.createElement);

    const rafCallbacks: FrameRequestCallback[] = [];
    vi.spyOn(window, 'requestAnimationFrame').mockImplementation((cb) => {
      rafCallbacks.push(cb);
      return rafCallbacks.length;
    });
    const cancelSpy = vi.spyOn(window, 'cancelAnimationFrame').mockImplementation(() => {});

    const fakeRenderer = createFakeRenderer(null);
    const fakeEnvTarget = createFakeEnvTarget();

    vi.spyOn(
      Logo3d.prototype as unknown as { createRenderer: () => THREE.WebGLRenderer },
      'createRenderer'
    ).mockReturnValue(fakeRenderer);
    vi.spyOn(
      Logo3d.prototype as unknown as { createEnvironmentTarget: () => THREE.WebGLRenderTarget },
      'createEnvironmentTarget'
    ).mockReturnValue(fakeEnvTarget);

    const fixture = TestBed.createComponent(Logo3d);
    fixture.detectChanges();

    expect(fakeRenderer.compile).toHaveBeenCalledTimes(1);
    expect(fakeRenderer.render).toHaveBeenCalledTimes(1);
    expect(rafCallbacks.length).toBeGreaterThanOrEqual(1);

    // Run queued rAF callbacks (triggers next Logo3d tick)
    const pending = [...rafCallbacks];
    for (const cb of pending) {
      cb(performance.now() + 16);
    }
    expect(fakeRenderer.render).toHaveBeenCalledTimes(2);

    // Destroy then invoke a stale rAF callback to exercise disposed guard
    const staleCb = rafCallbacks[rafCallbacks.length - 1];
    fixture.destroy();
    expect(cancelSpy).toHaveBeenCalled();
    staleCb(performance.now() + 32);
    expect(fakeRenderer.render).toHaveBeenCalledTimes(2);
  });

  it('renders a single static frame when prefers-reduced-motion is enabled', () => {
    vi.useFakeTimers();

    Object.defineProperty(window, 'matchMedia', {
      writable: true,
      configurable: true,
      value: vi.fn(() => ({ matches: true }))
    });

    const fakeRenderer = createFakeRenderer(null);
    const fakeEnvTarget = createFakeEnvTarget();

    vi.spyOn(
      Logo3d.prototype as unknown as { createRenderer: () => THREE.WebGLRenderer },
      'createRenderer'
    ).mockReturnValue(fakeRenderer);
    vi.spyOn(
      Logo3d.prototype as unknown as { createEnvironmentTarget: () => THREE.WebGLRenderTarget },
      'createEnvironmentTarget'
    ).mockReturnValue(fakeEnvTarget);

    const fixture = TestBed.createComponent(Logo3d);
    fixture.detectChanges();

    expect(fakeRenderer.render).toHaveBeenCalledTimes(1);
    vi.advanceTimersByTime(300);
    expect(fakeRenderer.render).toHaveBeenCalledTimes(1);

    fixture.destroy();
  });
});
