import * as React from "react";
import * as THREE from "three";
import { TextGeometry } from "three/addons/geometries/TextGeometry.js";
import type { Font } from "three/addons/loaders/FontLoader.js";
import { FontLoader } from "three/addons/loaders/FontLoader.js";

import type { ColorId, SolidColorId, FontId } from "../lib/store";
import { HEX_COLORS, SOLID_HEX_COLORS, FONTS } from "../lib/store";

interface ThreeNumberCustomizerProps {
  digits: string;
  color: string;
  size: "small" | "medium" | "large";
  font: FontId;
  line?: "ghn" | "envision3d";
}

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

  // Store references for dynamic updates in the render loop without rebuilding the whole scene
  const textMeshRef = React.useRef<THREE.Mesh | null>(null);
  const spacersGroupRef = React.useRef<THREE.Group | null>(null);
  const glowLightRef = React.useRef<THREE.PointLight | null>(null);
  const fontCache = React.useRef<Record<string, Font>>({});

  // Track mouse interactions for custom drag-to-tilt
  const mouseState = React.useRef({
    currentRotX: 0.1,
    currentRotY: -0.2,
    isDragging: false,
    prevX: 0,
    prevY: 0,
    targetRotX: 0.1,
    targetRotY: -0.2,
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
    const width = container.clientWidth;
    const height = container.clientHeight || 400;

    // 1. Scene Setup
    const scene = new THREE.Scene();
    scene.background = null;

    // 2. Camera Setup
    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
    const camDistance = Math.max(5.8, digits.length * 1.3);
    camera.position.set(0, 0, camDistance);

    // 3. Renderer Setup
    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    container.append(renderer.domElement);

    // 4. Studio Lighting Configuration
    // Ambient light representing soft bounce
    const ambientLight = new THREE.AmbientLight(0xff_ff_ff, 0.28);
    scene.add(ambientLight);

    // Main studio key light casting shadows onto the wall
    const dirLight = new THREE.DirectionalLight(0xff_ff_ff, 1.8);
    dirLight.position.set(4, 6, 8);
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
      color: 0x0c_0c_0e,
      metalness: 0.05,
      roughness: 0.9,
    });
    const wallMesh = new THREE.Mesh(wallGeometry, wallMaterial);
    // Wall sits exactly at Z = -0.4 (creating a 0.45 units stand-off float gap)
    wallMesh.position.set(0, 0, -0.4);
    wallMesh.receiveShadow = true;
    scene.add(wallMesh);

    // Group to hold our custom numbers + stand-off studs for synchronized tilts
    const productGroup = new THREE.Group();
    productGroup.rotation.x = mouseState.current.currentRotX;
    productGroup.rotation.y = mouseState.current.currentRotY;
    scene.add(productGroup);

    // Dynamic colored neon point light simulating ambient filament glow onto the back wall
    // Placed behind the characters to cast a gorgeous ambient halo under-glow!
    const glowLight = new THREE.PointLight(
      new THREE.Color(hexColor),
      isSolid ? 0 : 3.2,
      7
    );
    // Sits in the air gap between number and wall
    glowLight.position.set(0, 0, -0.2);
    glowLight.castShadow = true;
    glowLight.shadow.bias = -0.002;
    glowLight.shadow.mapSize.width = 512;
    scene.add(glowLight);
    glowLightRef.current = glowLight;

    // Group to hold the metal stud spacers
    const spacersGroup = new THREE.Group();
    productGroup.add(spacersGroup);
    spacersGroupRef.current = spacersGroup;

    // 6. Materials
    // Metallic stainless steel material for the stand-off spacers/studs
    const spacerMaterial = new THREE.MeshStandardMaterial({
      color: 0x88_88_88,
      metalness: 0.9,
      roughness: 0.22,
    });

    // 7. Render Stud Spacers based on width of digits
    const renderSpacers = (widthSpan: number) => {
      // Clear old spacers
      while (spacersGroup.children.length > 0) {
        const [child] = spacersGroup.children;
        if (child instanceof THREE.Mesh) {
          child.geometry.dispose();
        }
        spacersGroup.remove(child);
      }

      // Height of stud represents the stand-off distance (0.4 units, approx 1/2 inch)
      const floatDistance = 0.4;
      const spacerRadius = 0.035;

      const spacerGeometry = new THREE.CylinderGeometry(
        spacerRadius,
        spacerRadius,
        floatDistance,
        12
      );
      // align cylinders along Z-axis
      spacerGeometry.rotateX(Math.PI / 2);

      // Place 2 or 3 studs depending on length to hold the virtual sign securely
      const studPositions: number[] = [];
      if (widthSpan < 1.5) {
        studPositions.push(-0.25, 0.25);
      } else if (widthSpan < 3) {
        studPositions.push(-widthSpan / 2.5, widthSpan / 2.5);
      } else {
        studPositions.push(-widthSpan / 2.3, 0, widthSpan / 2.3);
      }

      for (const xPos of studPositions) {
        const spacerMesh = new THREE.Mesh(spacerGeometry, spacerMaterial);
        // Position cylinder in the float gap (Z range from -0.4 to 0)
        spacerMesh.position.set(xPos, 0, -floatDistance / 2);
        spacerMesh.castShadow = true;
        spacersGroup.add(spacerMesh);
      }
    };

    // 8. Load Font and Render Text
    const fontLoader = new FontLoader();

    const renderText = (fontInstance: Font) => {
      if (textMeshRef.current) {
        productGroup.remove(textMeshRef.current);
        textMeshRef.current.geometry.dispose();
      }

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

      textGeometry.center();
      textGeometry.computeBoundingBox();

      // Calculate span width to position spacers dynamically
      let textWidth = 1.5;
      if (textGeometry.boundingBox) {
        textWidth =
          textGeometry.boundingBox.max.x - textGeometry.boundingBox.min.x;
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
        emissiveIntensity: isSolid ? 0 : 1.85,
        metalness: isMetallic ? 0.95 : 0.1,
        roughness: isMetallic ? 0.15 : finishRoughness,
      });

      const textMesh = new THREE.Mesh(textGeometry, textMaterial);
      textMesh.castShadow = true;
      textMesh.receiveShadow = true;
      // Front of text aligns flush with stud top
      textMesh.position.z = 0;

      productGroup.add(textMesh);
      textMeshRef.current = textMesh;

      // Render stand-off metallic studs
      renderSpacers(textWidth);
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
        -0.8,
        Math.min(0.8, mouseState.current.targetRotY)
      );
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
        -0.8,
        Math.min(0.8, mouseState.current.targetRotY)
      );
    };

    container.addEventListener("mousedown", handleMouseDown);
    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseup", handleMouseUp);
    container.addEventListener("touchstart", handleTouchStart, {
      passive: true,
    });
    container.addEventListener("touchmove", handleTouchMove, { passive: true });
    container.addEventListener("touchend", handleMouseUp);

    // 10. Animation rendering loop
    const startTime = performance.now();
    let animationFrameId: number;

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);

      const elapsedTime = (performance.now() - startTime) / 1000;

      // Kinetic hover float
      if (!mouseState.current.isDragging) {
        const hoverX = Math.sin(elapsedTime * 1.1) * 0.05 + 0.1;
        const hoverY = Math.cos(elapsedTime * 0.9) * 0.1 - 0.15;
        mouseState.current.targetRotX = hoverX;
        mouseState.current.targetRotY = hoverY;
      }

      mouseState.current.currentRotX +=
        (mouseState.current.targetRotX - mouseState.current.currentRotX) * 0.1;
      mouseState.current.currentRotY +=
        (mouseState.current.targetRotY - mouseState.current.currentRotY) * 0.1;

      productGroup.rotation.x = mouseState.current.currentRotX;
      productGroup.rotation.y = mouseState.current.currentRotY;

      // Update ambient glow point light slightly in orbit to make the halo feel dynamic!
      if (glowLightRef.current) {
        glowLightRef.current.position.x = Math.sin(elapsedTime * 1.5) * 0.2;
        glowLightRef.current.position.y = Math.cos(elapsedTime * 1.5) * 0.1;
      }

      renderer.render(scene, camera);
    };

    animate();

    const handleResize = () => {
      if (!mountRef.current) {
        return;
      }
      const w = mountRef.current.clientWidth;
      const h = mountRef.current.clientHeight || 400;

      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    window.addEventListener("resize", handleResize);

    // Memory Disposals
    return () => {
      disposed = true;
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
      wallGeometry.dispose();
      wallMaterial.dispose();

      if (container.contains(renderer.domElement)) {
        renderer.domElement.remove();
      }
      renderer.dispose();
    };
  }, [digits, color, size, font, hexColor, activeFontPath, isSolid, line]);

  return (
    <div className="relative w-full h-[400px] bg-neutral-950/40 backdrop-blur-sm rounded-3xl border border-white/5 overflow-hidden flex items-center justify-center cursor-grab active:cursor-grabbing group">
      {/* Three.js canvas hook */}
      <div ref={mountRef} className="absolute inset-0 w-full h-full" />

      {/* Tilt Instructions overlay */}
      <div className="absolute bottom-4 left-0 right-0 flex justify-center pointer-events-none select-none">
        <span className="text-[10px] uppercase font-bold tracking-widest text-neutral-500 bg-neutral-900/60 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/5 transition-opacity duration-300 group-hover:opacity-100 opacity-60">
          Drag to View Floating Stud Spacers
        </span>
      </div>

      {/* Decorative ambient color leaks */}
      <div
        className="absolute -top-16 -right-16 w-36 h-36 rounded-full blur-[100px] opacity-20 pointer-events-none transition-colors duration-500"
        style={{ backgroundColor: hexColor }}
      />
      <div
        className="absolute -bottom-16 -left-16 w-36 h-36 rounded-full blur-[100px] opacity-10 pointer-events-none transition-colors duration-500"
        style={{ backgroundColor: hexColor }}
      />

      {/* Loading overlay */}
      {isLoadingFont && (
        <div className="absolute inset-0 bg-neutral-950/80 backdrop-blur-md flex flex-col items-center justify-center gap-3 transition-opacity">
          <div
            className="w-10 h-10 border-2 border-white/10 border-t-white rounded-full animate-spin"
            style={{ borderTopColor: hexColor }}
          />
          <p className="text-xs font-semibold tracking-wider text-neutral-400 animate-pulse">
            Configuring 3D Filament...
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
