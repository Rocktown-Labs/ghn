import { describe, expect, test } from "bun:test";

import { FontLoader } from "three/addons/loaders/FontLoader.js";

import {
  buildTemplateModel,
  computeFontScaleForSize,
  generateTemplatePdf,
  generateTemplateSvg,
  generateTemplateSvgs,
  SIZE_HEIGHTS_MM,
} from "../lib/drilling-template";
import { mountPoints } from "../lib/mount-points";
import { FONTS } from "../lib/store";
import type { FontId, SizeId } from "../lib/store";

const loadFont = async (fontId: FontId) => {
  const file = FONTS[fontId].file.replace(/^\//u, "");
  const json = await Bun.file(`${import.meta.dir}/../../public/${file}`).json();
  return new FontLoader().parse(json);
};

describe("1:1 drilling template generator", () => {
  test("produces valid single-page PDF 1.4 and SVG with rulers and accurate drill bits", async () => {
    const font = await loadFont("modern");
    const model = buildTemplateModel(font, {
      color: "green",
      digits: "42",
      font: "modern",
      orderId: "ord_test_123",
      size: "medium",
    });

    expect(model.pages).toHaveLength(1);
    expect(model.pages[0].spliceLineX).toBeNull();

    const pdfBytes = generateTemplatePdf(model);
    expect(pdfBytes).toBeInstanceOf(Uint8Array);
    const pdfText = new TextDecoder("latin1").decode(pdfBytes);
    expect(pdfText.startsWith("%PDF-1.4\n")).toBe(true);
    expect(pdfText.trimEnd().endsWith("%%EOF")).toBe(true);
    expect(pdfText).toContain("/Count 1");
    expect(pdfText).toContain('MEDIUM \\(4" TALL\\)');
    expect(pdfText).toContain("ord_test_123");
    expect(pdfText).toContain("CHECK SCALE: 50.0 mm");
    expect(pdfText).toContain("CHECK SCALE: 2.00 in \\(50.8 mm\\)");
    expect(pdfText).toContain('Brick/Concrete 3/16" / Wood 9/64" or 5/32"');
    expect(pdfText).not.toContain('11/64"');

    const svg = generateTemplateSvg(model);
    expect(svg.startsWith('<?xml version="1.0" encoding="UTF-8"?>')).toBe(true);
    expect(svg).toContain('width="279.4mm" height="215.9mm"');
    expect(svg).toContain("MEDIUM (4&quot; TALL)");
    expect(svg).toContain("PRINT AT 100% / ACTUAL SIZE");
    expect(svg).toContain("CHECK SCALE: 50.0 mm");
    expect(svg).toContain("CHECK SCALE: 2.00 in (50.8 mm)");
    expect(svg).toContain('Brick/Concrete 3/16" / Wood 9/64" or 5/32"');
    expect(svg).not.toContain("11/64");
  });

  test("hole counts and relative coordinates match mountPoints() exactly", async () => {
    const font = await loadFont("serif");
    const digits = "42";
    const size: SizeId = "medium";
    const model = buildTemplateModel(font, {
      color: "blue",
      digits,
      font: "serif",
      size,
    });

    const scale = computeFontScaleForSize(font, size);
    const expected = mountPoints(font, digits, scale);
    const [page] = model.pages;

    expect(page.holes).toHaveLength(expected.length);
    for (let i = 0; i < expected.length; i += 1) {
      expect(page.holes[i].x - page.offsetX).toBeCloseTo(expected[i].x, 5);
      expect(page.holes[i].y - page.offsetY).toBeCloseTo(expected[i].y, 5);
    }
  });

  test('dynamically prints Small 3", Medium 4", and Large 6" labels and physical heights', async () => {
    const font = await loadFont("stencil");
    const expectedLabels: Record<SizeId, string> = {
      large: 'LARGE (6" TALL)',
      medium: 'MEDIUM (4" TALL)',
      small: 'SMALL (3" TALL)',
    };

    for (const size of ["small", "medium", "large"] as const) {
      const model = buildTemplateModel(font, {
        color: "white",
        digits: "8",
        font: "stencil",
        size,
      });
      const [page] = model.pages;
      const measuredHeight = page.spanMaxY - page.spanMinY;
      expect(measuredHeight).toBeCloseTo(SIZE_HEIGHTS_MM[size], 1);

      const pdfText = new TextDecoder("latin1").decode(
        generateTemplatePdf(model)
      );
      expect(pdfText).toContain(
        expectedLabels[size].replace("(", "\\(").replace(")", "\\)")
      );

      const svg = generateTemplateSvg(model);
      expect(svg).toContain(expectedLabels[size].replace('"', "&quot;"));
    }
  });

  test('tiles wide 5-char Large "88888" across 2 US Letter landscape pages with splice marks', async () => {
    const font = await loadFont("modern");
    const model = buildTemplateModel(font, {
      color: "green",
      digits: "88888",
      font: "modern",
      orderId: "ord_wide_88888",
      size: "large",
    });

    expect(model.pages).toHaveLength(2);
    expect(model.pages[0].spliceLineX).not.toBeNull();
    expect(model.pages[1].spliceLineX).not.toBeNull();
    expect(model.pages[0].spliceLineX ?? -1).toBeGreaterThan(200);
    expect(model.pages[0].spliceLineX ?? 999).toBeLessThan(279.4);
    expect(model.pages[1].spliceLineX ?? -1).toBeGreaterThan(8);
    expect(model.pages[1].spliceLineX ?? 999).toBeLessThan(50);

    const svgs = generateTemplateSvgs(model);
    expect(svgs).toHaveLength(2);
    expect(svgs[0]).toContain("[PAGE 1 OF 2]");
    expect(svgs[0]).toContain("SPLICE LINE (ALIGN WITH PAGE 2)");
    expect(svgs[1]).toContain("[PAGE 2 OF 2]");
    expect(svgs[1]).toContain("SPLICE LINE (ALIGN WITH PAGE 1)");

    const pdfText = new TextDecoder("latin1").decode(
      generateTemplatePdf(model)
    );
    expect(pdfText).toContain("/Count 2");
    expect(pdfText).toContain("[PAGE 1 OF 2]");
    expect(pdfText).toContain("[PAGE 2 OF 2]");
    expect(pdfText).toContain("SPLICE LINE \\(ALIGN WITH PAGE 2\\)");
    expect(pdfText).toContain("SPLICE LINE \\(ALIGN WITH PAGE 1\\)");
  });

  test('keeps per-character dy/dx callouts separate for repeated digits like "88"', async () => {
    const font = await loadFont("modern");
    const model = buildTemplateModel(font, {
      color: "green",
      digits: "88",
      font: "modern",
      size: "medium",
    });

    const svg = generateTemplateSvg(model);
    const matches = svg.match(/8: dy=61\.4mm, dx=47\.4mm/gu) ?? [];
    expect(matches).toHaveLength(2);
  });
});
