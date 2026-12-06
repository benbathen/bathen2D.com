import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  inject,
  input,
  signal,
  viewChild
} from '@angular/core';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

@Component({
  selector: 'app-logo-3d',
  template: `
    <span class="logo-3d-shell" aria-hidden="true">
      @if (!webglUnavailable()) {
        <span #canvasHost class="logo-3d-canvas"></span>
      } @else {
        <svg viewBox="0 0 36 36" width="36" height="36" fill="none">
          <polygon points="18,3 31,10.5 31,25.5 18,33 5,25.5 5,10.5" stroke="#1e293b" stroke-width="2" fill="#2563eb" fill-opacity="0.16" />
          <polygon points="18,9 26,18 18,27 10,18" fill="#2563eb" />
        </svg>
      }
    </span>
  `,
  styles: `
:host
  display: inline-flex
  align-items: center
  justify-content: center
  width: 38px
  height: 38px
  flex-shrink: 0

.logo-3d-shell
  display: inline-flex
  align-items: center
  justify-content: center
  width: 38px
  height: 38px

.logo-3d-canvas
  display: block
  width: 38px
  height: 38px
  `,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class Logo3d {
  readonly hovered = input<boolean>(false);
  readonly webglUnavailable = signal<boolean>(false);

  private readonly canvasHost = viewChild<ElementRef<HTMLElement>>('canvasHost');
  private readonly destroyRef = inject(DestroyRef);

  constructor() {
    afterNextRender(() => {
      this.initScene();
    });
  }

  private initScene(): void {
    const hostEl = this.canvasHost()?.nativeElement;
    if (!hostEl) {
      return;
    }

    const isSoftwareGl = (() => {
      try {
        const probe = document.createElement('canvas');
        const gl = probe.getContext('webgl2');
        if (!gl) {
          return true;
        }
        const ext = gl.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
        const gpu = String(gl.getParameter(param) ?? '');
        gl.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = this.createRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance'
      });
    } catch {
      this.webglUnavailable.set(true);
      return;
    }

    const size = 38;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(size, size);
    renderer.setClearColor(0x000000, 0);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = `${size}px`;
    renderer.domElement.style.height = `${size}px`;
    hostEl.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 20);
    camera.position.set(0, 0.12, 3.6);
    camera.lookAt(0, 0, 0);

    // Procedural studio reflections for metallic & clearcoat materials
    const envTarget = this.createEnvironmentTarget(renderer);
    scene.environment = envTarget.texture;

    // Warm/cool 3-point lighting rig
    const hemiLight = new THREE.HemisphereLight(0xdbeafe, 0x1e293b, 1.1);
    const keyLight = new THREE.DirectionalLight(0xfff7ed, 2.2);
    keyLight.position.set(3, 4, 5);
    const rimLight = new THREE.DirectionalLight(0x60a5fa, 1.4);
    rimLight.position.set(-4, -2, -3);
    scene.add(hemiLight, keyLight, rimLight);

    // Composite 4-part architectural emblem (THREE.Group)
    const emblemGroup = new THREE.Group();
    scene.add(emblemGroup);

    // 1. Primary silhouette: Beveled hexagonal frame (ExtrudeGeometry)
    const hexOuter = new THREE.Shape();
    const outerRadius = 0.88;
    const innerRadius = 0.64;
    for (let i = 0; i < 6; i++) {
      const angle = (i / 6) * Math.PI * 2 + Math.PI / 6;
      const x = Math.cos(angle) * outerRadius;
      const y = Math.sin(angle) * outerRadius;
      if (i === 0) {
        hexOuter.moveTo(x, y);
      } else {
        hexOuter.lineTo(x, y);
      }
    }
    hexOuter.closePath();

    const hexHole = new THREE.Path();
    for (let i = 0; i < 6; i++) {
      const angle = (i / 6) * Math.PI * 2 + Math.PI / 6;
      const x = Math.cos(angle) * innerRadius;
      const y = Math.sin(angle) * innerRadius;
      if (i === 0) {
        hexHole.moveTo(x, y);
      } else {
        hexHole.lineTo(x, y);
      }
    }
    hexHole.closePath();
    hexOuter.holes.push(hexHole);

    const frameGeo = new THREE.ExtrudeGeometry(hexOuter, {
      depth: 0.16,
      bevelEnabled: true,
      bevelThickness: 0.045,
      bevelSize: 0.04,
      bevelSegments: 2
    });
    frameGeo.center();

    const frameMat = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      metalness: 0.8,
      roughness: 0.34
    });
    const frameMesh = new THREE.Mesh(frameGeo, frameMat);
    emblemGroup.add(frameMesh);

    // 2. Secondary core: Faceted cobalt octahedron with clearcoat
    const coreGeo = new THREE.OctahedronGeometry(0.45, 0);
    const coreMat = new THREE.MeshPhysicalMaterial({
      color: 0x2563eb,
      metalness: 0.32,
      roughness: 0.12,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08
    });
    const coreMesh = new THREE.Mesh(coreGeo, coreMat);
    emblemGroup.add(coreMesh);

    // 3. Accent detail: Technical wireframe highlight on core facets
    const edgesGeo = new THREE.EdgesGeometry(coreGeo);
    const edgesMat = new THREE.LineBasicMaterial({
      color: 0x93c5fd,
      transparent: true,
      opacity: 0.72
    });
    const coreEdges = new THREE.LineSegments(edgesGeo, edgesMat);
    coreEdges.scale.setScalar(1.02);
    coreMesh.add(coreEdges);

    // 4. Accent detail: Brushed silver-blue orbital bezel ring
    const ringGeo = new THREE.TorusGeometry(0.98, 0.036, 12, 48);
    const ringMat = new THREE.MeshStandardMaterial({
      color: 0xcbd5e1,
      metalness: 0.92,
      roughness: 0.16
    });
    const ringMesh = new THREE.Mesh(ringGeo, ringMat);
    ringMesh.rotation.set(Math.PI * 0.34, Math.PI * 0.14, 0);
    emblemGroup.add(ringMesh);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let rafId = 0;
    let timeoutId = 0;
    let disposed = false;
    let lastTime = performance.now();
    let spinSpeed = 0.42;
    let currentScale = 1;

    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext | null;
      if (!gl || typeof gl.fenceSync !== 'function') {
        timeoutId = window.setTimeout(cb, 80);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) {
            gl.deleteSync(sync);
          }
          return;
        }
        const state = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
        if (state === gl.UNSIGNALED) {
          timeoutId = window.setTimeout(poll, 5);
        } else {
          if (sync) {
            gl.deleteSync(sync);
          }
          timeoutId = window.setTimeout(cb, 80);
        }
      };
      timeoutId = window.setTimeout(poll, 5);
    };

    const renderFrame = (now: number) => {
      if (disposed) {
        return;
      }
      const delta = Math.min((now - lastTime) / 1000, 0.1);
      lastTime = now;

      const isHovered = this.hovered();
      spinSpeed = THREE.MathUtils.damp(spinSpeed, isHovered ? 1.55 : 0.42, 6, delta);
      currentScale = THREE.MathUtils.damp(currentScale, isHovered ? 1.07 : 1.0, 8, delta);

      emblemGroup.rotation.y += delta * spinSpeed;
      emblemGroup.rotation.x = Math.sin(now * 0.0008) * 0.16;
      emblemGroup.scale.setScalar(currentScale);

      coreMesh.rotation.y -= delta * (spinSpeed * 0.65);
      coreMesh.rotation.z += delta * 0.25;
      ringMesh.rotation.z -= delta * 0.3;

      renderer.render(scene, camera);
    };

    const tick = () => {
      if (disposed) {
        return;
      }
      renderFrame(performance.now());
      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        rafId = requestAnimationFrame(tick);
      }
    };

    if (prefersReducedMotion) {
      emblemGroup.rotation.set(0.18, 0.45, 0);
      renderer.render(scene, camera);
    } else {
      tick();
    }

    this.destroyRef.onDestroy(() => {
      disposed = true;
      if (rafId) {
        cancelAnimationFrame(rafId);
      }
      if (timeoutId) {
        clearTimeout(timeoutId);
      }
      frameGeo.dispose();
      frameMat.dispose();
      coreGeo.dispose();
      coreMat.dispose();
      edgesGeo.dispose();
      edgesMat.dispose();
      ringGeo.dispose();
      ringMat.dispose();
      envTarget.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode) {
        renderer.domElement.parentNode.removeChild(renderer.domElement);
      }
    });
  }

  protected createRenderer(options: THREE.WebGLRendererParameters): THREE.WebGLRenderer {
    return new THREE.WebGLRenderer(options);
  }

  protected createEnvironmentTarget(renderer: THREE.WebGLRenderer): THREE.WebGLRenderTarget {
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTarget = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    pmremGenerator.dispose();
    return envTarget;
  }
}
