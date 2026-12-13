import { expect, test } from "bun:test";

import { DoubleSide, Mesh, MeshBasicMaterial, Raycaster, Vector3 } from "three";
import { TextGeometry } from "three/addons/geometries/TextGeometry.js";
import { FontLoader } from "three/addons/loaders/FontLoader.js";

import { mountPoints } from "./src/lib/mount-points";

for (const file of new Bun.Glob("*.json").scanSync(
  `${import.meta.dir}/public/fonts`
)) {
  test(`pins contact solid rear faces in ${file}`, async () => {
    const font = new FontLoader().parse(
      await Bun.file(`${import.meta.dir}/public/fonts/${file}`).json()
    );
    const material = new MeshBasicMaterial({ side: DoubleSide });
    for (const char of [
      ..."0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ",
      "102A",
      "808",
    ]) {
      const mesh = new Mesh(
        new TextGeometry(char, {
          bevelEnabled: false,
          curveSegments: 16,
          depth: 0.24,
          font,
          size: 0.9,
        }),
        material
      );
      const pins = mountPoints(font, char, 0.9);
      expect(pins).toHaveLength(2 * char.length);
      for (const { radius, x, y } of pins) {
        expect(radius).toBeGreaterThan(0.005);
        for (let step = 0; step < 12; step += 1) {
          const angle = (step * Math.PI) / 6;
          const origin = new Vector3(
            x + radius * Math.cos(angle),
            y + radius * Math.sin(angle),
            -1
          );
          const hits = new Raycaster(
            origin,
            new Vector3(0, 0, 1)
          ).intersectObject(mesh);
          expect(hits[0]?.distance).toBeCloseTo(1);
        }
      }
      mesh.geometry.dispose();
    }
    material.dispose();
  });
}
