import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { buildCatPointCloud, type CatCloudBuffers } from '../three/catPointCloud';

interface ParticleCatHeroProps {
  scrollProgress: number;
}

const VERTEX_SHADER = /* glsl */ `
  attribute vec3 aColor;
  attribute vec3 aRandom;
  attribute float aRegion;
  attribute float aSize;

  uniform float uTime;
  uniform float uPixelRatio;
  uniform float uScrollProgress;
  uniform float uHoverStrength;
  uniform float uReducedMotion;
  uniform vec3 uPointerLocal;

  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    vec3 pos = position;
    float motion = 1.0 - uReducedMotion;

    float isGroundShadow = (aRegion >= 3.99 && pos.y < -0.90) ? 1.0 : 0.0;
    float floatWeight = 1.0 - isGroundShadow * 0.85;

    // Gentle living float
    pos.y += sin(uTime * 0.95) * 0.032 * motion * floatWeight;

    // Subtle organic breathing & micro-drift
    float phase = aRandom.x;
    float microAmp = (aRegion >= 3.99 ? 0.02 : 0.0042) * motion * floatWeight;
    pos.x += sin(uTime * 1.25 + phase) * microAmp * aRandom.y;
    pos.y += cos(uTime * 1.05 + phase * 1.3) * microAmp * aRandom.z;
    pos.z += sin(uTime * 1.15 + phase * 0.7) * microAmp;

    // Gentle living wag on wrapped tail tip
    if (aRegion >= 3.0 && aRegion < 3.99) {
      float tailT = clamp(aRegion - 3.0, 0.0, 1.0);
      float sway = pow(tailT, 1.5) * sin(uTime * 1.6 - tailT * 2.2) * 0.038 * motion;
      pos.x += sway;
      pos.z += sway * 0.45;
    }

    // Cursor / touch proximity ripple
    float pointerGlow = 0.0;
    if (uHoverStrength > 0.005) {
      vec3 toParticle = pos - uPointerLocal;
      float dist = length(toParticle);
      float radius = 0.62;
      if (dist < radius && dist > 0.0001) {
        float influence = smoothstep(radius, 0.0, dist) * uHoverStrength;
        vec3 pushDir = normalize(toParticle);
        pos += pushDir * influence * 0.11;
        pos.z += influence * 0.07;
        pointerGlow = influence;
      }
    }

    // Scroll dispersion
    float sp = clamp(uScrollProgress, 0.0, 1.0);
    if (sp > 0.001) {
      vec3 outward = normalize(pos + vec3(0.0, 0.1, 0.0001));
      pos += outward * sp * (0.28 + abs(aRandom.y) * 0.45);
      pos.y += sp * 0.42;
    }

    // Balanced studio lighting tailored for crisp legibility on a white canvas
    vec3 worldNormal = normalize((modelMatrix * vec4(normal, 0.0)).xyz);
    vec3 keyDir = normalize(vec3(-0.4, 0.8, 0.7));

    float keyLight = max(0.0, dot(worldNormal, keyDir));
    float shade = (aRegion >= 1.8 && aRegion < 2.2)
      ? 1.04
      : (0.72 + keyLight * 0.28);

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPosition;

    float distToCam = max(1.2, -mvPosition.z);
    float basePointSize = aSize * uPixelRatio * (10.5 / distToCam);
    float minPt = 1.8 * uPixelRatio;
    float maxPt = 4.6 * uPixelRatio;
    gl_PointSize = clamp(basePointSize + pointerGlow * 1.6 * uPixelRatio, minPt, maxPt);

    vec3 shaded = aColor * shade;
    shaded = mix(shaded, vec3(0.95, 0.55, 0.25), pointerGlow * 0.22);
    vColor = clamp(shaded, 0.0, 1.0);

    float baseAlpha = isGroundShadow > 0.5
      ? 0.34
      : (aRegion >= 3.99 ? 0.54 : 0.96);
    vAlpha = baseAlpha * (1.0 - smoothstep(0.22, 0.95, uScrollProgress));
  }
`;

const FRAGMENT_SHADER = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    vec2 uv = gl_PointCoord - vec2(0.5);
    float dist = length(uv);
    if (dist > 0.5) discard;

    float softEdge = smoothstep(0.5, 0.18, dist);
    float alpha = softEdge * vAlpha;
    if (alpha < 0.08) discard;

    gl_FragColor = vec4(vColor, alpha);
  }
`;

function ParticleCatFallback({
  cloud,
  scrollProgress,
}: {
  cloud: CatCloudBuffers;
  scrollProgress: number;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pointerRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    const start = performance.now();

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      canvas.width = Math.max(1, Math.floor(w * dpr));
      canvas.height = Math.max(1, Math.floor(h * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    const onPointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      pointerRef.current.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointerRef.current.y = ((e.clientY - rect.top) / rect.height) * 2 - 1;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    const draw = (now: number) => {
      const t = (now - start) * 0.001;
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      ctx.clearRect(0, 0, w, h);

      const scale = Math.min(w, h) * 0.38;
      const cx = w * 0.5;
      const cy = h * 0.51 - scrollProgress * 45;
      const yaw = 0.08 + Math.sin(t * 0.35) * 0.06 + pointerRef.current.x * 0.16;
      const cosY = Math.cos(yaw);
      const sinY = Math.sin(yaw);
      const opacityBase = Math.max(0, 1 - scrollProgress * 1.15);

      const { positions, colors, sizes, count } = cloud;
      const step = count > 8500 ? 2 : 1;

      for (let i = 0; i < count; i += step) {
        const i3 = i * 3;
        const x0 = positions[i3];
        const y0 = positions[i3 + 1] + Math.sin(t * 0.95) * 0.025;
        const z0 = positions[i3 + 2];

        const rx = x0 * cosY - z0 * sinY;
        const rz = x0 * sinY + z0 * cosY;
        const persp = 4.6 / (4.6 - rz);
        const sx = cx + rx * scale * persp;
        const sy = cy - y0 * scale * persp;

        const r = Math.max(1.0, sizes[i] * 1.15 * persp);
        const cr = Math.round(colors[i3] * 255);
        const cg = Math.round(colors[i3 + 1] * 255);
        const cb = Math.round(colors[i3 + 2] * 255);

        ctx.fillStyle = `rgba(${cr}, ${cg}, ${cb}, ${(0.92 * opacityBase).toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(sx, sy, r, 0, Math.PI * 2);
        ctx.fill();
      }

      rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
    };
  }, [cloud, scrollProgress]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="block h-full w-full"
    />
  );
}

export function ParticleCatHero({ scrollProgress }: ParticleCatHeroProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const scrollRef = useRef(scrollProgress);
  scrollRef.current = scrollProgress;

  const [useFallback, setUseFallback] = useState(false);
  const [fallbackCloud, setFallbackCloud] = useState<CatCloudBuffers | null>(
    null,
  );

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isMobile = window.innerWidth < 768;
    const particleCount = isMobile ? 8500 : 18500;
    const cloud = buildCatPointCloud(particleCount);

    let isSoftwareGl = false;
    let hasWebGL = false;
    try {
      const probeCanvas = document.createElement('canvas');
      const gl =
        probeCanvas.getContext('webgl2') || probeCanvas.getContext('webgl');
      if (gl) {
        hasWebGL = true;
        const ext = gl.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
        const gpu = String(gl.getParameter(param));
        isSoftwareGl =
          /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
        gl.getExtension('WEBGL_lose_context')?.loseContext();
      }
    } catch {
      hasWebGL = false;
    }

    if (!hasWebGL) {
      setFallbackCloud(cloud);
      setUseFallback(true);
      return;
    }

    let renderer: THREE.WebGLRenderer;
    let geometry: THREE.BufferGeometry;
    let material: THREE.ShaderMaterial;
    let scene: THREE.Scene;
    let camera: THREE.PerspectiveCamera;
    let catPoints: THREE.Points;
    let dpr = 1;
    let uniforms: {
      uTime: { value: number };
      uPixelRatio: { value: number };
      uScrollProgress: { value: number };
      uHoverStrength: { value: number };
      uReducedMotion: { value: number };
      uPointerLocal: { value: THREE.Vector3 };
    };
    let prefersReducedMotion = false;

    const updateCameraFraming = (w: number, h: number) => {
      const fov = 36;
      const aspect = w / Math.max(1, h);
      camera.aspect = aspect;
      const halfFovRad = THREE.MathUtils.degToRad(fov / 2);
      const requiredVertDist = 1.15 / Math.tan(halfFovRad);
      const requiredHorizDist = 0.98 / (Math.tan(halfFovRad) * aspect);
      const dist = Math.max(requiredVertDist, requiredHorizDist, 3.6);

      camera.position.set(0, 0.04, dist);
      camera.lookAt(0, 0.0, 0);
      camera.updateProjectionMatrix();
    };

    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
      });

      dpr = isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2);
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.setPixelRatio(dpr);
      renderer.setClearColor(0xffffff, 0);

      const width = Math.max(1, container.clientWidth);
      const height = Math.max(1, container.clientHeight);
      renderer.setSize(width, height);

      renderer.domElement.style.display = 'block';
      renderer.domElement.style.width = '100%';
      renderer.domElement.style.height = '100%';
      container.appendChild(renderer.domElement);

      scene = new THREE.Scene();
      camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 30);
      updateCameraFraming(width, height);

      geometry = new THREE.BufferGeometry();
      geometry.setAttribute(
        'position',
        new THREE.BufferAttribute(cloud.positions, 3),
      );
      geometry.setAttribute(
        'normal',
        new THREE.BufferAttribute(cloud.normals, 3),
      );
      geometry.setAttribute(
        'aColor',
        new THREE.BufferAttribute(cloud.colors, 3),
      );
      geometry.setAttribute(
        'aRandom',
        new THREE.BufferAttribute(cloud.randoms, 3),
      );
      geometry.setAttribute(
        'aRegion',
        new THREE.BufferAttribute(cloud.regions, 1),
      );
      geometry.setAttribute('aSize', new THREE.BufferAttribute(cloud.sizes, 1));
      geometry.computeBoundingSphere();

      prefersReducedMotion = window.matchMedia
        ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
        : false;

      uniforms = {
        uTime: { value: 0 },
        uPixelRatio: { value: dpr },
        uScrollProgress: { value: 0 },
        uHoverStrength: { value: 0 },
        uReducedMotion: { value: prefersReducedMotion ? 1.0 : 0.0 },
        uPointerLocal: { value: new THREE.Vector3(0, 0, 0) },
      };

      material = new THREE.ShaderMaterial({
        uniforms,
        vertexShader: VERTEX_SHADER,
        fragmentShader: FRAGMENT_SHADER,
        transparent: true,
        depthTest: true,
        depthWrite: true,
        blending: THREE.NormalBlending,
      });

      catPoints = new THREE.Points(geometry, material);
      catPoints.rotation.y = 0.08;
      catPoints.position.set(-0.04, 0.02, 0);
      scene.add(catPoints);

      if (!isSoftwareGl) {
        renderer.compile(scene, camera);
      }
    } catch {
      setFallbackCloud(cloud);
      setUseFallback(true);
      return;
    }

    const _ndc = new THREE.Vector2(0, 0);
    const _raycaster = new THREE.Raycaster();
    const _plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), -0.15);
    const _hitWorld = new THREE.Vector3();
    const _hitLocal = new THREE.Vector3();

    let targetRotX = 0;
    let targetRotY = 0.08;
    let targetHover = 0;
    let pointerClientActive = false;

    const updatePointerFromClient = (clientX: number, clientY: number) => {
      const rect = renderer.domElement.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      _ndc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      _ndc.y = -((clientY - rect.top) / rect.height) * 2 + 1;

      targetRotY = 0.08 + _ndc.x * 0.28;
      targetRotX = -_ndc.y * 0.12;
      targetHover = 1.0;
      pointerClientActive = true;
    };

    const onPointerMove = (e: PointerEvent) => {
      updatePointerFromClient(e.clientX, e.clientY);
    };
    const onPointerLeave = () => {
      targetRotX = 0;
      targetRotY = 0.08;
      targetHover = 0;
      pointerClientActive = false;
    };
    const onTouchMove = (e: TouchEvent) => {
      if (e.touches.length > 0) {
        updatePointerFromClient(e.touches[0].clientX, e.touches[0].clientY);
      }
    };
    const onTouchEnd = () => {
      targetRotX = 0;
      targetRotY = 0.08;
      targetHover = 0;
      pointerClientActive = false;
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerleave', onPointerLeave, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: true });
    window.addEventListener('touchend', onTouchEnd, { passive: true });

    const onResize = () => {
      const w = Math.max(1, container.clientWidth);
      const h = Math.max(1, container.clientHeight);
      const nextDpr = isSoftwareGl
        ? 1
        : Math.min(window.devicePixelRatio || 1, 2);
      renderer.setPixelRatio(nextDpr);
      renderer.setSize(w, h);
      uniforms.uPixelRatio.value = nextDpr;
      updateCameraFraming(w, h);
    };

    const resizeObserver =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(onResize)
        : null;
    resizeObserver?.observe(container);
    window.addEventListener('resize', onResize);

    let contextLost = false;
    const onContextLost = (e: Event) => {
      e.preventDefault();
      contextLost = true;
      setFallbackCloud(cloud);
      setUseFallback(true);
    };
    const onContextRestored = () => {
      contextLost = false;
      setUseFallback(false);
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener(
      'webglcontextrestored',
      onContextRestored,
    );

    const clock = new THREE.Clock();
    let frameId = 0;
    let disposed = false;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (typeof gl.fenceSync !== 'function') {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const state = sync
          ? gl.getSyncParameter(sync, gl.SYNC_STATUS)
          : gl.SIGNALED;
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function tick() {
      if (disposed || contextLost) return;

      try {
        const delta = Math.min(clock.getDelta(), 0.1);
        const elapsed = clock.getElapsedTime();
        uniforms.uTime.value = elapsed;

        const sp = scrollRef.current;
        uniforms.uScrollProgress.value = THREE.MathUtils.damp(
          uniforms.uScrollProgress.value,
          sp,
          6.0,
          delta,
        );

        const idleYaw = prefersReducedMotion
          ? 0
          : Math.sin(elapsed * 0.38) * 0.08;
        catPoints.rotation.y = THREE.MathUtils.damp(
          catPoints.rotation.y,
          targetRotY + idleYaw + sp * 0.45,
          3.5,
          delta,
        );
        catPoints.rotation.x = THREE.MathUtils.damp(
          catPoints.rotation.x,
          targetRotX,
          3.5,
          delta,
        );

        uniforms.uHoverStrength.value = THREE.MathUtils.damp(
          uniforms.uHoverStrength.value,
          targetHover,
          5.0,
          delta,
        );

        if (pointerClientActive && uniforms.uHoverStrength.value > 0.01) {
          _raycaster.setFromCamera(_ndc, camera);
          if (_raycaster.ray.intersectPlane(_plane, _hitWorld)) {
            _hitLocal.copy(_hitWorld);
            catPoints.worldToLocal(_hitLocal);
            uniforms.uPointerLocal.value.lerp(_hitLocal, 0.25);
          }
        }

        renderer.render(scene, camera);

        if (isSoftwareGl) {
          afterDraw(tick);
        } else {
          frameId = requestAnimationFrame(tick);
        }
      } catch {
        setFallbackCloud(cloud);
        setUseFallback(true);
      }
    }

    frameId = requestAnimationFrame(tick);

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObserver?.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerleave', onPointerLeave);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('touchend', onTouchEnd);
      window.removeEventListener('resize', onResize);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener(
        'webglcontextrestored',
        onContextRestored,
      );

      scene.remove(catPoints);
      geometry.dispose();
      material.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div className="relative h-full w-full">
      {useFallback && fallbackCloud ? (
        <ParticleCatFallback
          cloud={fallbackCloud}
          scrollProgress={scrollProgress}
        />
      ) : (
        <div ref={mountRef} className="h-full w-full" aria-hidden="true" />
      )}
    </div>
  );
}
