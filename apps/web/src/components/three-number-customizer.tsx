import * as React from "react";
import * as THREE from "three";
import { TextGeometry } from "three/addons/geometries/TextGeometry.js";
import type { Font } from "three/addons/loaders/FontLoader.js";
import { FontLoader } from "three/addons/loaders/FontLoader.js";

import { mountPoints } from "../lib/mount-points";
import type { ColorId, SolidColorId, FontId } from "../lib/store";
import { HEX_COLORS, SOLID_HEX_COLORS, FONTS } from "../lib/store";

interface ThreeNumberCustomizerProps {
  digits: string;
  color: string;
  size: "small" | "medium" | "large";
  font: FontId;
  line?: "ghn" | "envision3d";
}

// Blur the same glyph outlines onto the wall, including interior cutouts.
const haloTexture = (
  shapes: THREE.Shape[],
  center: THREE.Vector3,
  width: number,
  height: number
) => {
  const canvas = document.createElement("canvas");
  canvas.width = Math.ceil(width * 180);
  canvas.height = Math.ceil(height * 180);
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    return null;
  }
  ctx.translate(canvas.width / 2, canvas.height / 2);
  ctx.scale(180, -180);
  ctx.translate(-center.x, -center.y);
  ctx.fillStyle = "white";
  ctx.filter = "blur(18px)";
  for (const shape of shapes) {
    const paths = shape.extractPoints(16);
    ctx.beginPath();
    for (const loop of [paths.shape, ...paths.holes]) {
      ctx.moveTo(loop[0].x, loop[0].y);
      for (const point of loop) {
        ctx.lineTo(point.x, point.y);
      }
      ctx.closePath();
    }
    ctx.fill("evenodd");
  }
  return new THREE.CanvasTexture(canvas);
};

export default function ThreeNumberCustomizer({
  digits = "102A",
  color = "green",
  size = "medium",
  font = "modern",
  line = "ghn",
}: ThreeNumberCustomizerProps) {
  const mountRef = React.useRef<HTMLDivElement>(null);
  const [isLoadingFont, setIsLoadingFont] = React.useState(false);
  const [loadingError, setLoadingError] = React.useState(false);

  const fontCache = React.useRef<Record<string, Font>>({});

  // Track mouse interactions for custom drag-to-tilt
  const redraw = React.useRef<(() => void) | null>(null);
  const mouseState = React.useRef({
    currentRotX: 0,
    currentRotY: 0,
    isDragging: false,
    prevX: 0,
    prevY: 0,
    targetRotX: 0,
    targetRotY: 0,
  });

  const isSolid = line === "envision3d";
  const hexColor = isSolid
    ? SOLID_HEX_COLORS[color as SolidColorId] || SOLID_HEX_COLORS.white
    : HEX_COLORS[color as ColorId] || HEX_COLORS.green;
  const activeFontPath = FONTS[font]?.file || FONTS.modern.file;

  React.useEffect(() => {
    if (!mountRef.current) {
      return;
    }

    const container = mountRef.current;
    const width = container.clientWidth || 320;
    const height = container.clientHeight || 180;

    // 1. Scene Setup
    const scene = new THREE.Scene();
    scene.background = null;

    // 2. Camera Setup
    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
    const wallZ = -0.28;
    let span = 1;
    let glyphHeight = 1;

    // 3. Renderer Setup
    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    container.append(renderer.domElement);

    // 4. Studio Lighting Configuration
    // Ambient light representing soft bounce
    const ambientLight = new THREE.AmbientLight(0xff_ff_ff, 0.55);
    scene.add(ambientLight);

    // Main studio key light casting shadows onto the wall
    const dirLight = new THREE.DirectionalLight(0xff_ff_ff, 1.8);
    dirLight.position.set(3, 4, 10);
    dirLight.castShadow = true;
    dirLight.shadow.mapSize.width = 1024;
    dirLight.shadow.mapSize.height = 1024;
    dirLight.shadow.bias = -0.0005;
    scene.add(dirLight);

    // Soft colored fill light to bring out bevel sheen
    const fillLight = new THREE.DirectionalLight(0x7a_a5_ff, 0.45);
    fillLight.position.set(-5, -3, 3);
    scene.add(fillLight);

    // 5. Build Virtual Installation Wall (fixed in the background)
    // Minimalist dark charcoal architectural wall to receive shadows and reflect the fluorescent under-glow
    const wallGeometry = new THREE.PlaneGeometry(24, 16);
    const wallMaterial = new THREE.MeshStandardMaterial({
      color: isSolid ? 0x9c_9a_95 : 0x20_21_24,
      metalness: 0.05,
      roughness: 0.9,
    });
    const wallMesh = new THREE.Mesh(wallGeometry, wallMaterial);
    wallMesh.position.z = wallZ;
    wallMesh.receiveShadow = true;
    // Group to hold our custom numbers + stand-off studs for synchronized tilts
    const productGroup = new THREE.Group();
    productGroup.rotation.x = mouseState.current.currentRotX;
    productGroup.rotation.y = mouseState.current.currentRotY;
    scene.add(productGroup);
    productGroup.add(wallMesh);

    const fitCamera = () => {
      const vFov = THREE.MathUtils.degToRad(camera.fov);
      const halfTan = Math.tan(vFov / 2);
      const fitH = (glyphHeight * 1.48) / (2 * halfTan);
      const fitW = (span * 1.35) / (2 * halfTan * camera.aspect);
      camera.position.z = Math.max(2.55, fitH + 0.45, fitW + 0.45);
      productGroup.position.y = container.clientHeight < 260 ? 0.08 : 0.04;
    };
    fitCamera();

    let halo: THREE.CanvasTexture | null = null;
    // 6. Materials
    // Metallic stainless steel material for the stand-off spacers/studs
    const spacerMaterial = new THREE.MeshStandardMaterial({
      color: 0x88_88_88,
      metalness: 0.35,
      roughness: 0.22,
    });

    const fontLoader = new FontLoader();
    const renderText = (fontInstance: Font) => {
      const displayDigits = digits.trim() || "?";

      let sizeScale = 1;
      if (size === "small") {
        sizeScale = 0.7;
      }
      if (size === "large") {
        sizeScale = 1.35;
      }

      const textGeometry = new TextGeometry(displayDigits, {
        bevelEnabled: true,
        bevelOffset: 0,
        bevelSegments: 4,
        bevelSize: 0.015,
        bevelThickness: 0.03,
        curveSegments: 16,
        // 3D thickness of printed plastic
        depth: 0.24,
        font: fontInstance,
        size: 0.9 * sizeScale,
      });

      textGeometry.computeBoundingBox();
      const bounds = textGeometry.boundingBox;
      if (!bounds) {
        return;
      }
      const center = bounds.getCenter(new THREE.Vector3());
      const rear = bounds.min.z - center.z;
      span = bounds.max.x - bounds.min.x;
      glyphHeight = bounds.max.y - bounds.min.y;
      fitCamera();
      textGeometry.center();
      if (!isSolid) {
        const widthWithGlow = span + 0.9;
        const heightWithGlow = bounds.max.y - bounds.min.y + 0.9;
        halo = haloTexture(
          fontInstance.generateShapes(displayDigits, 0.9 * sizeScale),
          center,
          widthWithGlow,
          heightWithGlow
        );
        if (halo) {
          const light = new THREE.Mesh(
            new THREE.PlaneGeometry(widthWithGlow, heightWithGlow),
            new THREE.MeshBasicMaterial({
              blending: THREE.AdditiveBlending,
              color: hexColor,
              depthWrite: false,
              map: halo,
              opacity: 0.48,
              transparent: true,
            })
          );
          light.position.z = wallZ + 0.001;
          productGroup.add(light);
        }
      }

      if (digits.trim()) {
        for (const { x, y, radius } of mountPoints(
          fontInstance,
          displayDigits,
          0.9 * sizeScale
        )) {
          const pin = new THREE.CylinderGeometry(
            radius,
            radius,
            rear - wallZ,
            24
          );
          pin.rotateX(Math.PI / 2);
          const spacer = new THREE.Mesh(pin, spacerMaterial);
          spacer.position.set(x - center.x, y - center.y, (wallZ + rear) / 2);
          spacer.castShadow = true;
          productGroup.add(spacer);
        }
      }
      // Create glowing fluorescent plastic or solid/metallic material
      const isMetallic =
        isSolid && ["gold", "silver", "bronze"].includes(color);
      const finishRoughness = isSolid ? 0.45 : 0.28;
      const textMaterial = new THREE.MeshStandardMaterial({
        color: new THREE.Color(hexColor),
        emissive: isSolid
          ? new THREE.Color(0x00_00_00)
          : new THREE.Color(hexColor),
        emissiveIntensity: isSolid ? 0 : 0.45,
        metalness: isMetallic ? 0.95 : 0.1,
        roughness: isMetallic ? 0.15 : finishRoughness,
      });

      const textMesh = new THREE.Mesh(textGeometry, textMaterial);
      textMesh.castShadow = true;
      textMesh.receiveShadow = true;
      productGroup.add(textMesh);
      redraw.current?.();
    };

    let disposed = false;
    const loadAndRender = async () => {
      setIsLoadingFont(true);
      setLoadingError(false);

      if (fontCache.current[activeFontPath]) {
        renderText(fontCache.current[activeFontPath]);
        setIsLoadingFont(false);
        return;
      }

      try {
        const loadedFont = await fontLoader.loadAsync(activeFontPath);
        if (disposed) {
          return;
        }
        fontCache.current[activeFontPath] = loadedFont;
        renderText(loadedFont);
        setIsLoadingFont(false);
      } catch (error) {
        if (disposed) {
          return;
        }
        console.error("Error loading 3D font typeface JSON:", error);
        setLoadingError(true);
        setIsLoadingFont(false);
      }
    };

    void loadAndRender();

    // 9. Interactive Drag Orbit kinetics
    const handleMouseDown = (e: MouseEvent) => {
      mouseState.current.isDragging = true;
      mouseState.current.prevX = e.clientX;
      mouseState.current.prevY = e.clientY;
    };

    const handleMouseMove = (e: MouseEvent) => {
      if (!mouseState.current.isDragging) {
        return;
      }
      const deltaX = e.clientX - mouseState.current.prevX;
      const deltaY = e.clientY - mouseState.current.prevY;

      mouseState.current.prevX = e.clientX;
      mouseState.current.prevY = e.clientY;

      mouseState.current.targetRotY += deltaX * 0.005;
      mouseState.current.targetRotX += deltaY * 0.005;

      mouseState.current.targetRotX = Math.max(
        -0.4,
        Math.min(0.4, mouseState.current.targetRotX)
      );
      mouseState.current.targetRotY = Math.max(
        -1.25,
        Math.min(1.25, mouseState.current.targetRotY)
      );
      redraw.current?.();
    };

    const handleMouseUp = () => {
      mouseState.current.isDragging = false;
    };

    const handleTouchStart = (e: TouchEvent) => {
      if (e.touches.length === 1) {
        mouseState.current.isDragging = true;
        mouseState.current.prevX = e.touches[0].clientX;
        mouseState.current.prevY = e.touches[0].clientY;
      }
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (!mouseState.current.isDragging || e.touches.length !== 1) {
        return;
      }
      const deltaX = e.touches[0].clientX - mouseState.current.prevX;
      const deltaY = e.touches[0].clientY - mouseState.current.prevY;

      mouseState.current.prevX = e.touches[0].clientX;
      mouseState.current.prevY = e.touches[0].clientY;

      mouseState.current.targetRotY += deltaX * 0.006;
      mouseState.current.targetRotX += deltaY * 0.006;

      mouseState.current.targetRotX = Math.max(
        -0.4,
        Math.min(0.4, mouseState.current.targetRotX)
      );
      mouseState.current.targetRotY = Math.max(
        -1.25,
        Math.min(1.25, mouseState.current.targetRotY)
      );
      redraw.current?.();
    };

    container.addEventListener("mousedown", handleMouseDown);
    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseup", handleMouseUp);
    container.addEventListener("touchstart", handleTouchStart, {
      passive: true,
    });
    container.addEventListener("touchmove", handleTouchMove, { passive: true });
    container.addEventListener("touchend", handleMouseUp);

    let animationFrameId = 0;
    const animate = () => {
      animationFrameId = 0;
      const state = mouseState.current;
      const dx = state.targetRotX - state.currentRotX;
      const dy = state.targetRotY - state.currentRotY;
      const moving = Math.abs(dx) + Math.abs(dy) > 0.001;
      const step = moving ? 0.17 : 1;
      state.currentRotX += dx * step;
      state.currentRotY += dy * step;
      productGroup.rotation.set(state.currentRotX, state.currentRotY, 0);
      renderer.render(scene, camera);
      if (moving) {
        animationFrameId = requestAnimationFrame(animate);
      }
    };
    redraw.current = () => {
      if (!animationFrameId && !disposed) {
        animationFrameId = requestAnimationFrame(animate);
      }
    };
    animate();

    const handleResize = () => {
      if (!mountRef.current) {
        return;
      }
      const w = mountRef.current.clientWidth;
      const h = mountRef.current.clientHeight;
      if (w <= 0 || h <= 0) {
        return;
      }

      camera.aspect = w / h;
      fitCamera();
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      redraw.current?.();
    };

    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);
    window.addEventListener("resize", handleResize);

    // Memory Disposals
    return () => {
      disposed = true;
      resizeObserver.disconnect();
      window.removeEventListener("resize", handleResize);
      container.removeEventListener("mousedown", handleMouseDown);
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", handleMouseUp);
      container.removeEventListener("touchstart", handleTouchStart);
      container.removeEventListener("touchmove", handleTouchMove);
      container.removeEventListener("touchend", handleMouseUp);

      cancelAnimationFrame(animationFrameId);

      productGroup.traverse((object) => {
        if (object instanceof THREE.Mesh) {
          object.geometry.dispose();
          if (Array.isArray(object.material)) {
            for (const mat of object.material) {
              mat.dispose();
            }
          } else {
            object.material.dispose();
          }
        }
      });
      halo?.dispose();
      dirLight.shadow.dispose();

      if (container.contains(renderer.domElement)) {
        renderer.domElement.remove();
      }
      renderer.dispose();
    };
  }, [digits, color, size, font, hexColor, activeFontPath, isSolid, line]);

  return (
    <div className="relative w-full h-[180px] sm:h-[240px] lg:h-[420px] bg-neutral-950/40 backdrop-blur-sm rounded-2xl sm:rounded-3xl border border-white/5 overflow-hidden flex items-center justify-center cursor-grab active:cursor-grabbing group">
      {/* Three.js canvas hook */}
      <div
        ref={mountRef}
        className="absolute inset-0 w-full h-full touch-pan-y"
      />

      <div className="absolute inset-x-0 bottom-2 flex justify-center gap-1">
        {(
          [
            ["Front", 0],
            ["Angle", -0.6],
            ["Side", -1.23],
          ] as const
        ).map(([title, angle]) => (
          <button
            key={title}
            type="button"
            onClick={() => {
              mouseState.current.targetRotX = 0;
              mouseState.current.targetRotY = angle;
              redraw.current?.();
            }}
            className="rounded-lg bg-neutral-950/85 px-3 py-1.5 text-[11px] font-medium text-white hover:bg-neutral-700 focus-visible:outline-white cursor-pointer"
          >
            {title}
          </button>
        ))}
      </div>
      {/* Loading overlay */}
      {isLoadingFont && (
        <div className="absolute inset-0 bg-neutral-950/80 backdrop-blur-md flex flex-col items-center justify-center gap-3 transition-opacity">
          <div
            className="w-10 h-10 border-2 border-white/10 border-t-white rounded-full animate-spin"
            style={{ borderTopColor: hexColor }}
          />
          <p className="text-xs font-semibold tracking-wider text-neutral-400 animate-pulse">
            Loading preview…
          </p>
        </div>
      )}

      {/* Error overlay */}
      {loadingError && (
        <div className="absolute inset-0 bg-neutral-950/90 backdrop-blur-md flex flex-col items-center justify-center text-center p-6">
          <p className="text-xs font-bold text-red-400 mb-2">
            3D RENDER FAILURE
          </p>
          <p className="text-[11px] text-neutral-400 max-w-xs">
            Failed to fetch typeface geometry. Please check your connection or
            switch font option.
          </p>
        </div>
      )}
    </div>
  );
}
