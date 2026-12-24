import { Box2 } from "three";
import type { Font } from "three/addons/loaders/FontLoader.js";

import { mountPoints } from "./mount-points";
import { FONTS } from "./store";
import type { FontId, SizeId } from "./store";

export const SIZE_HEIGHTS_MM: Record<SizeId, number> = {
  large: 152.4,
  medium: 101.6,
  small: 76.2,
};

export const SIZE_INCHES_LABEL: Record<SizeId, string> = {
  large: '6" TALL',
  medium: '4" TALL',
  small: '3" TALL',
};

export const HOLE_DIAMETER_MM = 4.2;
export const LETTER_W_MM = 279.4;
export const LETTER_H_MM = 215.9;
const PT_PER_MM = 72 / 25.4;
const BORDER_MARGIN_MM = 8;
const MAX_SINGLE_PAGE_WIDTH_MM = LETTER_W_MM - BORDER_MARGIN_MM * 2;
const SPLICE_OVERLAP_MARGIN_MM = 12;

const f = (n: number) => n.toFixed(3);

export interface Vec2 {
  x: number;
  y: number;
}

export interface TemplateShape {
  outer: Vec2[];
  counters: Vec2[][];
}

export interface TemplateHole {
  id: string;
  char: string;
  charIndex: number;
  x: number;
  y: number;
}

export interface TemplatePage {
  pageNumber: number;
  totalPages: number;
  offsetX: number;
  offsetY: number;
  spliceLineX: number | null;
  shapesWall: TemplateShape[];
  holes: TemplateHole[];
  spanMinX: number;
  spanMaxX: number;
  spanMinY: number;
  spanMaxY: number;
  baselineY: number;
  capTopY: number;
}

export interface TemplateModel {
  orderId: string;
  digits: string;
  sizeKey: SizeId;
  fontKey: FontId;
  color: string;
  pageW: number;
  pageH: number;
  scale: number;
  pages: TemplatePage[];
}

export interface BuildTemplateInput {
  orderId?: string;
  digits: string;
  size: SizeId;
  font: FontId;
  color?: string;
}

const cleanRing = (raw: Vec2[]): Vec2[] => {
  const out: Vec2[] = [];
  for (const p of raw) {
    const prev = out.at(-1);
    if (!prev || Math.hypot(p.x - prev.x, p.y - prev.y) > 1e-4) {
      out.push({ x: p.x, y: p.y });
    }
  }
  const [first] = out;
  const last = out.at(-1);
  if (
    out.length > 1 &&
    first &&
    last &&
    Math.hypot(first.x - last.x, first.y - last.y) < 1e-4
  ) {
    out.pop();
  }
  return out;
};

export const computeFontScaleForSize = (
  font: Font,
  sizeKey: SizeId
): number => {
  const refShapes = font.generateShapes("8", 1);
  const refBox = new Box2();
  for (const s of refShapes) {
    for (const p of s.extractPoints(16).shape) {
      refBox.expandByPoint(p);
    }
  }
  const refHeight = refBox.max.y - refBox.min.y;
  if (refHeight <= 0) {
    throw new Error("Reference glyph height must be positive");
  }
  return SIZE_HEIGHTS_MM[sizeKey] / refHeight;
};

const escapeXml = (value: string): string =>
  value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");

const escapePdfText = (value: string): string =>
  value.replaceAll("\\", "\\\\").replaceAll("(", "\\(").replaceAll(")", "\\)");

const formatHeaderMeta = (model: TemplateModel): string => {
  const sizeLabel = `${model.sizeKey.toUpperCase()} (${SIZE_INCHES_LABEL[model.sizeKey]})`;
  const fontLabel = FONTS[model.fontKey]?.name ?? model.fontKey;
  const colorLabel = model.color.toUpperCase();
  return `ORDER: ${model.orderId}  |  ADDRESS: ${model.digits}  |  SIZE: ${sizeLabel}  |  FONT: ${fontLabel.toUpperCase()}  |  COLOR: ${colorLabel}  |  STUDS: M4 x 50mm / #8-32 x 2"`;
};

export const buildTemplateModel = (
  font: Font,
  input: BuildTemplateInput
): TemplateModel => {
  const digits = input.digits.trim().toUpperCase();
  if (!digits) {
    throw new Error("Digits cannot be empty");
  }

  const scale = computeFontScaleForSize(font, input.size);
  const rawShapes: TemplateShape[] = [];
  const rawHoles: TemplateHole[] = [];

  let advance = 0;
  let holeIdx = 1;
  let minX = Number.POSITIVE_INFINITY;
  let minY = Number.POSITIVE_INFINITY;
  let maxX = Number.NEGATIVE_INFINITY;
  let maxY = Number.NEGATIVE_INFINITY;

  for (const [charIndex, ch] of [...digits].entries()) {
    const glyph = font.data.glyphs[ch];
    if (!glyph) {
      throw new Error(`Unsupported character "${ch}" in font "${input.font}"`);
    }
    const offsetMm = advance * scale;
    advance += glyph.ha / font.data.resolution;

    const shapes = font.generateShapes(ch, scale);
    for (const shape of shapes) {
      const ext = shape.extractPoints(24);
      const outer = cleanRing(
        ext.shape.map((p) => ({ x: p.x + offsetMm, y: p.y }))
      );
      const counters = ext.holes.map((hole) =>
        cleanRing(hole.map((p) => ({ x: p.x + offsetMm, y: p.y })))
      );
      for (const p of outer) {
        if (p.x < minX) {
          minX = p.x;
        }
        if (p.y < minY) {
          minY = p.y;
        }
        if (p.x > maxX) {
          maxX = p.x;
        }
        if (p.y > maxY) {
          maxY = p.y;
        }
      }
      rawShapes.push({ counters, outer });
    }

    const pts = mountPoints(font, ch, scale);
    for (const holePt of pts) {
      rawHoles.push({
        char: ch,
        charIndex,
        id: `H${holeIdx}`,
        x: holePt.x + offsetMm,
        y: holePt.y,
      });
      holeIdx += 1;
    }
  }

  const contentW = maxX - minX;
  const contentH = maxY - minY;
  const bandBottomMm = 27;
  const bandTopMm = LETTER_H_MM - 36;
  const offsetY =
    bandBottomMm + (bandTopMm - bandBottomMm - contentH) / 2 - minY;

  const makePage = (
    pageNumber: number,
    totalPages: number,
    offsetX: number,
    spliceWorldX: number | null
  ): TemplatePage => ({
    baselineY: offsetY,
    capTopY: maxY + offsetY,
    holes: rawHoles.map((h) => ({
      ...h,
      x: h.x + offsetX,
      y: h.y + offsetY,
    })),
    offsetX,
    offsetY,
    pageNumber,
    shapesWall: rawShapes.map((s) => ({
      counters: s.counters.map((ring) =>
        ring.map((p) => ({ x: p.x + offsetX, y: p.y + offsetY }))
      ),
      outer: s.outer.map((p) => ({ x: p.x + offsetX, y: p.y + offsetY })),
    })),
    spanMaxX: maxX + offsetX,
    spanMaxY: maxY + offsetY,
    spanMinX: minX + offsetX,
    spanMinY: minY + offsetY,
    spliceLineX: spliceWorldX === null ? null : spliceWorldX + offsetX,
    totalPages,
  });

  const pages: TemplatePage[] = [];
  if (contentW <= MAX_SINGLE_PAGE_WIDTH_MM) {
    const offsetX = (LETTER_W_MM - contentW) / 2 - minX;
    pages.push(makePage(1, 1, offsetX, null));
  } else {
    const spliceWorldX = minX + contentW / 2;
    const offsetX1 =
      LETTER_W_MM - BORDER_MARGIN_MM - SPLICE_OVERLAP_MARGIN_MM - spliceWorldX;
    const offsetX2 = BORDER_MARGIN_MM + SPLICE_OVERLAP_MARGIN_MM - spliceWorldX;
    pages.push(makePage(1, 2, offsetX1, spliceWorldX));
    pages.push(makePage(2, 2, offsetX2, spliceWorldX));
  }

  return {
    color: input.color ?? "standard",
    digits,
    fontKey: input.font,
    orderId: input.orderId ?? "CUSTOM",
    pageH: LETTER_H_MM,
    pageW: LETTER_W_MM,
    pages,
    scale,
    sizeKey: input.size,
  };
};

const findHorizontalSpanHoles = (holes: readonly TemplateHole[]) => {
  let firstHole: TemplateHole | undefined;
  let lastHole: TemplateHole | undefined;
  for (const h of holes) {
    if (
      !firstHole ||
      h.x < firstHole.x ||
      (h.x === firstHole.x && h.y > firstHole.y)
    ) {
      firstHole = h;
    }
    if (
      !lastHole ||
      h.x > lastHole.x ||
      (h.x === lastHole.x && h.y < lastHole.y)
    ) {
      lastHole = h;
    }
  }
  return { firstHole, lastHole };
};

const findVerticalSpanHoles = (holes: readonly TemplateHole[]) => {
  let lo: TemplateHole | undefined;
  let hi: TemplateHole | undefined;
  for (const h of holes) {
    if (!lo || h.y < lo.y) {
      lo = h;
    }
    if (!hi || h.y > hi.y) {
      hi = h;
    }
  }
  return { hi, lo };
};

const renderPageSvg = (model: TemplateModel, page: TemplatePage): string => {
  const toSvgY = (yWall: number) => model.pageH - yWall;
  const clipId = `printable-area-p${page.pageNumber}`;

  const glyphPaths = page.shapesWall
    .map((s) => {
      const rings = [s.outer, ...s.counters];
      const d = rings
        .map(
          (ring) =>
            `M ${ring.map((p) => `${f(p.x)} ${f(toSvgY(p.y))}`).join(" L ")} Z`
        )
        .join(" ");
      return `<path d="${d}" fill="#F3F4F6" fill-rule="evenodd" stroke="#6B7280" stroke-width="0.4" stroke-dasharray="2.5 1.5"/>`;
    })
    .join("\n    ");

  const visibleHoles = page.holes.filter(
    (h) => h.x >= BORDER_MARGIN_MM && h.x <= model.pageW - BORDER_MARGIN_MM
  );

  const crosshairs = visibleHoles
    .map((h) => {
      const sy = toSvgY(h.y);
      const r = HOLE_DIAMETER_MM / 2;
      return `<g id="${h.id}">
      <circle cx="${f(h.x)}" cy="${f(sy)}" r="${f(r)}" fill="#FFFFFF" stroke="#DC2626" stroke-width="0.45"/>
      <circle cx="${f(h.x)}" cy="${f(sy)}" r="0.45" fill="#DC2626"/>
      <line x1="${f(h.x - 8)}" y1="${f(sy)}" x2="${f(h.x + 8)}" y2="${f(sy)}" stroke="#DC2626" stroke-width="0.3"/>
      <line x1="${f(h.x)}" y1="${f(sy - 8)}" x2="${f(h.x)}" y2="${f(sy + 8)}" stroke="#DC2626" stroke-width="0.3"/>
      <text x="${f(h.x + 3.2)}" y="${f(sy - 3)}" font-family="Helvetica, Arial, sans-serif" font-size="3.1" font-weight="bold" fill="#991B1B">${h.id}</text>
    </g>`;
    })
    .join("\n    ");

  const { firstHole, lastHole } = findHorizontalSpanHoles(page.holes);
  const dimY = Math.max(39, toSvgY(page.spanMaxY) - 6);

  let horizDims = "";
  if (firstHole && lastHole && page.holes.length >= 2) {
    const spanMm = lastHole.x - firstHole.x;
    const spanIn = spanMm / 25.4;
    const labelX =
      page.totalPages === 1 ? (firstHole.x + lastHole.x) / 2 : model.pageW / 2;
    horizDims = `
    <line x1="${f(Math.max(BORDER_MARGIN_MM, firstHole.x))}" y1="${f(dimY)}" x2="${f(Math.min(model.pageW - BORDER_MARGIN_MM, lastHole.x))}" y2="${f(dimY)}" stroke="#2563EB" stroke-width="0.35"/>
    <rect x="${f(labelX - 24)}" y="${f(dimY - 3.2)}" width="48" height="4.8" fill="#FFFFFF"/>
    <text x="${f(labelX)}" y="${f(dimY + 0.4)}" text-anchor="middle" font-family="Helvetica, Arial, sans-serif" font-size="3.1" font-weight="bold" fill="#1D4ED8">SPAN: ${spanMm.toFixed(1)} mm (${spanIn.toFixed(2)} in)</text>`;
  }

  const holesByChar = new Map<string, TemplateHole[]>();
  for (const h of visibleHoles) {
    const key = `${h.charIndex}:${h.char}`;
    const arr = holesByChar.get(key) ?? [];
    arr.push(h);
    holesByChar.set(key, arr);
  }
  let vertDims = "";
  let sideToggle = 0;
  for (const list of holesByChar.values()) {
    if (list.length >= 2) {
      const { hi, lo } = findVerticalSpanHoles(list);
      if (!lo || !hi) {
        continue;
      }
      const ch = lo.char;
      const dyMm = hi.y - lo.y;
      const dxMm = Math.abs(hi.x - lo.x);
      const isLeft = sideToggle % 2 === 0;
      const dimX = Math.max(
        BORDER_MARGIN_MM + 4,
        Math.min(
          model.pageW - BORDER_MARGIN_MM - 4,
          isLeft ? lo.x - 10 : lo.x + 10
        )
      );
      const y1 = toSvgY(hi.y);
      const y2 = toSvgY(lo.y);
      vertDims += `
    <line x1="${f(dimX)}" y1="${f(y1)}" x2="${f(dimX)}" y2="${f(y2)}" stroke="#059669" stroke-width="0.3"/>
    <text x="${f(dimX + (isLeft ? -1.8 : 1.8))}" y="${f((y1 + y2) / 2)}" text-anchor="${isLeft ? "end" : "start"}" font-family="Helvetica, Arial, sans-serif" font-size="2.7" font-weight="bold" fill="#047857">${escapeXml(ch)}: dy=${dyMm.toFixed(1)}mm${dxMm > 0.2 ? `, dx=${dxMm.toFixed(1)}mm` : ""}</text>`;
      sideToggle += 1;
    }
  }

  let spliceMarkup = "";
  if (page.spliceLineX !== null) {
    const sx = page.spliceLineX;
    const topMarkY = toSvgY(page.capTopY) - 14;
    const botMarkY = toSvgY(page.baselineY) + 14;
    const anchor = page.pageNumber === 1 ? "end" : "start";
    const textOffset = page.pageNumber === 1 ? -2.5 : 2.5;
    spliceMarkup = `
    <line x1="${f(sx)}" y1="38" x2="${f(sx)}" y2="${f(model.pageH - 32)}" stroke="#7C3AED" stroke-width="0.45" stroke-dasharray="3 1.5"/>
    <circle cx="${f(sx)}" cy="${f(topMarkY)}" r="2.2" fill="none" stroke="#7C3AED" stroke-width="0.4"/>
    <line x1="${f(sx - 4)}" y1="${f(topMarkY)}" x2="${f(sx + 4)}" y2="${f(topMarkY)}" stroke="#7C3AED" stroke-width="0.35"/>
    <circle cx="${f(sx)}" cy="${f(botMarkY)}" r="2.2" fill="none" stroke="#7C3AED" stroke-width="0.4"/>
    <line x1="${f(sx - 4)}" y1="${f(botMarkY)}" x2="${f(sx + 4)}" y2="${f(botMarkY)}" stroke="#7C3AED" stroke-width="0.35"/>
    <text x="${f(sx + textOffset)}" y="${f(topMarkY - 3)}" text-anchor="${anchor}" font-family="Helvetica, Arial, sans-serif" font-size="2.8" font-weight="bold" fill="#6D28D9">SPLICE LINE (ALIGN WITH PAGE ${page.pageNumber === 1 ? 2 : 1})</text>`;
  }

  const levelY = toSvgY(page.baselineY);
  const topGuideY = toSvgY(page.capTopY);
  const barX = 16;
  const barY = model.pageH - 25;
  const pageBadge =
    page.totalPages > 1
      ? `  [PAGE ${page.pageNumber} OF ${page.totalPages}]`
      : "";

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${model.pageW}mm" height="${model.pageH}mm" viewBox="0 0 ${model.pageW} ${model.pageH}">
  <defs>
    <clipPath id="${clipId}">
      <rect x="${BORDER_MARGIN_MM}" y="35.5" width="${f(model.pageW - BORDER_MARGIN_MM * 2)}" height="${f(model.pageH - 61.5)}"/>
    </clipPath>
  </defs>
  <rect x="0" y="0" width="${model.pageW}" height="${model.pageH}" fill="#FFFFFF"/>
  <rect x="${BORDER_MARGIN_MM}" y="${BORDER_MARGIN_MM}" width="${f(model.pageW - BORDER_MARGIN_MM * 2)}" height="${f(model.pageH - BORDER_MARGIN_MM * 2)}" fill="none" stroke="#111827" stroke-width="0.45"/>

  <g transform="translate(15, 13)">
    <circle cx="5.2" cy="5.2" r="4.8" fill="#F3736F"/>
    <circle cx="13.0" cy="5.2" r="4.8" fill="#7ED092" fill-opacity="0.92"/>
    <circle cx="20.8" cy="5.2" r="4.8" fill="#8DA7F7" fill-opacity="0.92"/>
    <text x="5.2" y="6.9" text-anchor="middle" font-family="Helvetica, Arial, sans-serif" font-size="5.2" font-weight="bold" fill="#FFFFFF">G</text>
    <text x="13.0" y="6.9" text-anchor="middle" font-family="Helvetica, Arial, sans-serif" font-size="5.2" font-weight="bold" fill="#FFFFFF">H</text>
    <text x="20.8" y="6.9" text-anchor="middle" font-family="Helvetica, Arial, sans-serif" font-size="5.2" font-weight="bold" fill="#FFFFFF">N</text>
  </g>
  <text x="45" y="18.2" font-family="Helvetica, Arial, sans-serif" font-size="5.0" font-weight="bold" fill="#111827">GLOWING HOUSE NUMBERS - 1:1 DRILLING TEMPLATE${escapeXml(pageBadge)}</text>
  <text x="45" y="23.2" font-family="Helvetica, Arial, sans-serif" font-size="3.0" fill="#374151">${escapeXml(formatHeaderMeta(model))}</text>

  <rect x="14" y="27.5" width="${f(model.pageW - 28)}" height="7.5" rx="1.2" fill="#FEF2F2" stroke="#DC2626" stroke-width="0.4"/>
  <text x="${f(model.pageW / 2)}" y="32.4" text-anchor="middle" font-family="Helvetica, Arial, sans-serif" font-size="3.2" font-weight="bold" fill="#B91C1C">PRINT AT 100% / ACTUAL SIZE (DO NOT SCALE TO FIT) - VERIFY 50mm AND 2.00" RULERS BELOW BEFORE DRILLING</text>

  <line x1="${BORDER_MARGIN_MM}" y1="${f(levelY)}" x2="${f(model.pageW - BORDER_MARGIN_MM)}" y2="${f(levelY)}" stroke="#111827" stroke-width="0.35" stroke-dasharray="4 2"/>
  <text x="12" y="${f(levelY - 1.5)}" font-family="Helvetica, Arial, sans-serif" font-size="2.7" font-weight="bold" fill="#111827">LEVEL LINE (ALIGN BUBBLE LEVEL HERE)</text>
  <line x1="${f(Math.max(BORDER_MARGIN_MM, page.spanMinX - 8))}" y1="${f(topGuideY)}" x2="${f(Math.min(model.pageW - BORDER_MARGIN_MM, page.spanMaxX + 8))}" y2="${f(topGuideY)}" stroke="#9CA3AF" stroke-width="0.25" stroke-dasharray="2 2"/>

  <g clip-path="url(#${clipId})">
    ${glyphPaths}
    ${horizDims}
    ${vertDims}
    ${crosshairs}
    ${spliceMarkup}
  </g>

  <rect x="${barX}" y="${barY}" width="50.0" height="4.0" fill="none" stroke="#111827" stroke-width="0.4"/>
  <rect x="${barX}" y="${barY}" width="10.0" height="4.0" fill="#111827"/>
  <rect x="${barX + 20}" y="${barY}" width="10.0" height="4.0" fill="#111827"/>
  <rect x="${barX + 40}" y="${barY}" width="10.0" height="4.0" fill="#111827"/>
  <text x="${barX}" y="${barY - 1.5}" font-family="Helvetica, Arial, sans-serif" font-size="2.9" font-weight="bold" fill="#111827">CHECK SCALE: 50.0 mm</text>

  <rect x="${barX + 62}" y="${barY}" width="50.8" height="4.0" fill="none" stroke="#111827" stroke-width="0.4"/>
  <rect x="${barX + 62}" y="${barY}" width="12.7" height="4.0" fill="#111827"/>
  <rect x="${barX + 87.4}" y="${barY}" width="12.7" height="4.0" fill="#111827"/>
  <text x="${barX + 62}" y="${barY - 1.5}" font-family="Helvetica, Arial, sans-serif" font-size="2.9" font-weight="bold" fill="#111827">CHECK SCALE: 2.00 in (50.8 mm)</text>

  <text x="140" y="${barY + 0.2}" font-family="Helvetica, Arial, sans-serif" font-size="2.8" font-weight="bold" fill="#111827">QUICK INSTALL:</text>
  <text x="140" y="${barY + 4}" font-family="Helvetica, Arial, sans-serif" font-size="2.65" fill="#374151">1. Verify rulers  2. Tape flat &amp; level  3. Drill red crosshairs (Brick/Concrete 3/16" / Wood 9/64" or 5/32")</text>
  <text x="140" y="${barY + 7.8}" font-family="Helvetica, Arial, sans-serif" font-size="2.65" fill="#374151">4. Thread studs into number backs &amp; slide 1/2" spacers  5. Add clear exterior silicone &amp; press flat</text>
</svg>
`;
};

export const generateTemplateSvgs = (model: TemplateModel): string[] =>
  model.pages.map((page) => renderPageSvg(model, page));

export const generateTemplateSvg = (model: TemplateModel): string =>
  renderPageSvg(model, model.pages[0]);

const pt = (mm: number) => (mm * PT_PER_MM).toFixed(3);

const createPdfWriter = () => {
  const cmds: string[] = [];
  const push = (cmd: string) => cmds.push(cmd);

  const setStrokeRgb = (r: number, g: number, b: number) =>
    push(`${r.toFixed(3)} ${g.toFixed(3)} ${b.toFixed(3)} RG`);
  const setFillRgb = (r: number, g: number, b: number) =>
    push(`${r.toFixed(3)} ${g.toFixed(3)} ${b.toFixed(3)} rg`);
  const line = (x1: number, y1: number, x2: number, y2: number, wMm = 0.3) => {
    push(`${pt(wMm)} w ${pt(x1)} ${pt(y1)} m ${pt(x2)} ${pt(y2)} l S`);
  };
  const rect = (
    x: number,
    yBottom: number,
    w: number,
    h: number,
    mode: "S" | "f" | "B",
    wMm = 0.3
  ) => {
    push(`${pt(wMm)} w ${pt(x)} ${pt(yBottom)} ${pt(w)} ${pt(h)} re ${mode}`);
  };
  const text = (
    x: number,
    yBottom: number,
    str: string,
    sizeMm: number,
    font: "/F1" | "/F2" = "/F1"
  ) => {
    push(
      `BT ${font} ${pt(sizeMm)} Tf ${pt(x)} ${pt(yBottom)} Td (${escapePdfText(str)}) Tj ET`
    );
  };
  const circlePath = (
    cx: number,
    cy: number,
    r: number,
    op: "S" | "f" | "B"
  ) => {
    const k = 0.552_284_749_8 * r;
    push(`${pt(cx + r)} ${pt(cy)} m`);
    push(
      `${pt(cx + r)} ${pt(cy + k)} ${pt(cx + k)} ${pt(cy + r)} ${pt(cx)} ${pt(cy + r)} c`
    );
    push(
      `${pt(cx - k)} ${pt(cy + r)} ${pt(cx - r)} ${pt(cy + k)} ${pt(cx - r)} ${pt(cy)} c`
    );
    push(
      `${pt(cx - r)} ${pt(cy - k)} ${pt(cx - k)} ${pt(cy - r)} ${pt(cx)} ${pt(cy - r)} c`
    );
    push(
      `${pt(cx + k)} ${pt(cy - r)} ${pt(cx + r)} ${pt(cy - k)} ${pt(cx + r)} ${pt(cy)} c ${op}`
    );
  };

  return {
    circlePath,
    cmds,
    line,
    push,
    rect,
    setFillRgb,
    setStrokeRgb,
    text,
  };
};

type PdfWriter = ReturnType<typeof createPdfWriter>;

const drawPdfDimensionsAndHoles = (
  w: PdfWriter,
  model: TemplateModel,
  page: TemplatePage
) => {
  const { firstHole, lastHole } = findHorizontalSpanHoles(page.holes);
  if (page.holes.length >= 2 && firstHole && lastHole) {
    const dimY = Math.min(model.pageH - 39, page.spanMaxY + 6);
    const spanMm = lastHole.x - firstHole.x;
    const spanIn = spanMm / 25.4;

    w.setStrokeRgb(0.145, 0.388, 0.922);
    w.line(
      Math.max(BORDER_MARGIN_MM, firstHole.x),
      dimY,
      Math.min(model.pageW - BORDER_MARGIN_MM, lastHole.x),
      dimY,
      0.35
    );

    const labelCenterX =
      page.totalPages === 1 ? (firstHole.x + lastHole.x) / 2 : model.pageW / 2;
    w.setFillRgb(1, 1, 1);
    w.rect(labelCenterX - 24, dimY - 1.8, 48, 4.6, "f");
    w.setFillRgb(0.114, 0.306, 0.847);
    w.text(
      labelCenterX - 21,
      dimY - 0.6,
      `SPAN: ${spanMm.toFixed(1)} mm (${spanIn.toFixed(2)} in)`,
      3.1,
      "/F2"
    );
  }

  const visibleHoles = page.holes.filter(
    (h) => h.x >= BORDER_MARGIN_MM && h.x <= model.pageW - BORDER_MARGIN_MM
  );
  const holesByChar = new Map<string, TemplateHole[]>();
  for (const h of visibleHoles) {
    const key = `${h.charIndex}:${h.char}`;
    const arr = holesByChar.get(key) ?? [];
    arr.push(h);
    holesByChar.set(key, arr);
  }
  let sideToggle = 0;
  for (const list of holesByChar.values()) {
    if (list.length < 2) {
      continue;
    }
    const { hi, lo } = findVerticalSpanHoles(list);
    if (!lo || !hi) {
      continue;
    }
    const ch = lo.char;
    const dyMm = hi.y - lo.y;
    const dxMm = Math.abs(hi.x - lo.x);
    const isLeft = sideToggle % 2 === 0;
    const dimX = Math.max(
      BORDER_MARGIN_MM + 4,
      Math.min(
        model.pageW - BORDER_MARGIN_MM - 4,
        isLeft ? lo.x - 10 : lo.x + 10
      )
    );
    w.setStrokeRgb(0.02, 0.588, 0.412);
    w.line(dimX, lo.y, dimX, hi.y, 0.3);
    w.setFillRgb(0.016, 0.471, 0.341);
    const lbl = `${ch}: dy=${dyMm.toFixed(1)}mm${dxMm > 0.2 ? `, dx=${dxMm.toFixed(1)}mm` : ""}`;
    w.text(
      isLeft ? dimX - 24 : dimX + 2,
      (lo.y + hi.y) / 2 - 1,
      lbl,
      2.7,
      "/F2"
    );
    sideToggle += 1;
  }

  for (const h of visibleHoles) {
    const r = HOLE_DIAMETER_MM / 2;
    w.setFillRgb(1, 1, 1);
    w.setStrokeRgb(0.863, 0.149, 0.149);
    w.push(`${pt(0.45)} w`);
    w.circlePath(h.x, h.y, r, "B");
    w.setFillRgb(0.863, 0.149, 0.149);
    w.circlePath(h.x, h.y, 0.45, "f");
    w.line(h.x - 8, h.y, h.x + 8, h.y, 0.3);
    w.line(h.x, h.y - 8, h.x, h.y + 8, 0.3);
    w.setFillRgb(0.6, 0.106, 0.106);
    w.text(h.x + 3.2, h.y + 2.8, h.id, 3.1, "/F2");
  }
};

const buildPdfPageStream = (
  model: TemplateModel,
  page: TemplatePage
): string => {
  const w = createPdfWriter();
  const { circlePath, cmds, line, push, rect, setFillRgb, setStrokeRgb, text } =
    w;

  setFillRgb(1, 1, 1);
  rect(0, 0, model.pageW, model.pageH, "f");
  setStrokeRgb(0.067, 0.094, 0.153);
  rect(
    BORDER_MARGIN_MM,
    BORDER_MARGIN_MM,
    model.pageW - BORDER_MARGIN_MM * 2,
    model.pageH - BORDER_MARGIN_MM * 2,
    "S",
    0.45
  );

  const logoY = model.pageH - 18.2;
  setFillRgb(0.953, 0.451, 0.435);
  circlePath(20.2, logoY, 4.8, "f");
  setFillRgb(0.494, 0.816, 0.573);
  circlePath(28, logoY, 4.8, "f");
  setFillRgb(0.553, 0.655, 0.969);
  circlePath(35.8, logoY, 4.8, "f");
  setFillRgb(1, 1, 1);
  text(18.2, logoY - 1.7, "G", 5, "/F2");
  text(26.1, logoY - 1.7, "H", 5, "/F2");
  text(34, logoY - 1.7, "N", 5, "/F2");

  const pageBadge =
    page.totalPages > 1
      ? `  [PAGE ${page.pageNumber} OF ${page.totalPages}]`
      : "";
  setFillRgb(0.067, 0.094, 0.153);
  text(
    45,
    model.pageH - 18.2,
    `GLOWING HOUSE NUMBERS - 1:1 DRILLING TEMPLATE${pageBadge}`,
    5,
    "/F2"
  );
  setFillRgb(0.216, 0.255, 0.318);
  text(45, model.pageH - 23.2, formatHeaderMeta(model), 3, "/F1");

  setFillRgb(0.996, 0.949, 0.949);
  setStrokeRgb(0.863, 0.149, 0.149);
  rect(14, model.pageH - 35, model.pageW - 28, 7.5, "B", 0.4);
  setFillRgb(0.725, 0.11, 0.11);
  text(
    41,
    model.pageH - 32.4,
    'PRINT AT 100% / ACTUAL SIZE (DO NOT SCALE TO FIT) - VERIFY 50mm & 2.00" RULERS BELOW BEFORE DRILLING',
    3.2,
    "/F2"
  );

  push("[4 2] 0 d");
  setStrokeRgb(0.067, 0.094, 0.153);
  line(
    BORDER_MARGIN_MM,
    page.baselineY,
    model.pageW - BORDER_MARGIN_MM,
    page.baselineY,
    0.35
  );
  push("[] 0 d");
  setFillRgb(0.067, 0.094, 0.153);
  text(
    12,
    page.baselineY + 1.8,
    "LEVEL LINE (ALIGN BUBBLE LEVEL HERE)",
    2.7,
    "/F2"
  );

  push("[2 2] 0 d");
  setStrokeRgb(0.612, 0.639, 0.686);
  line(
    Math.max(BORDER_MARGIN_MM, page.spanMinX - 8),
    page.capTopY,
    Math.min(model.pageW - BORDER_MARGIN_MM, page.spanMaxX + 8),
    page.capTopY,
    0.25
  );
  push("[] 0 d");

  // Clip glyph geometry, callouts, and crosshairs to printable interior
  push("q");
  push(
    `${pt(BORDER_MARGIN_MM)} ${pt(26)} ${pt(model.pageW - BORDER_MARGIN_MM * 2)} ${pt(model.pageH - 61.5)} re W n`
  );

  for (const s of page.shapesWall) {
    setFillRgb(0.953, 0.957, 0.965);
    setStrokeRgb(0.42, 0.447, 0.502);
    push(`${pt(0.4)} w [3 2] 0 d`);
    for (const ring of [s.outer, ...s.counters]) {
      for (const [idx, p] of ring.entries()) {
        push(`${pt(p.x)} ${pt(p.y)} ${idx === 0 ? "m" : "l"}`);
      }
      push("h");
    }
    push("B* [] 0 d");
  }

  drawPdfDimensionsAndHoles(w, model, page);

  if (page.spliceLineX !== null) {
    const sx = page.spliceLineX;
    const topMarkY = page.capTopY + 14;
    const botMarkY = page.baselineY - 14;
    setStrokeRgb(0.486, 0.227, 0.929);
    push("[3 1.5] 0 d");
    line(sx, 32, sx, model.pageH - 38, 0.45);
    push("[] 0 d");
    circlePath(sx, topMarkY, 2.2, "S");
    line(sx - 4, topMarkY, sx + 4, topMarkY, 0.35);
    circlePath(sx, botMarkY, 2.2, "S");
    line(sx - 4, botMarkY, sx + 4, botMarkY, 0.35);
    setFillRgb(0.427, 0.157, 0.851);
    const spliceLabel = `SPLICE LINE (ALIGN WITH PAGE ${page.pageNumber === 1 ? 2 : 1})`;
    text(
      page.pageNumber === 1 ? sx - 64 : sx + 3,
      topMarkY + 3,
      spliceLabel,
      2.8,
      "/F2"
    );
  }

  push("Q");

  const barX = 16;
  const barBottomY = 20;
  setStrokeRgb(0.067, 0.094, 0.153);
  setFillRgb(0.067, 0.094, 0.153);
  rect(barX, barBottomY, 50, 4, "S", 0.4);
  rect(barX, barBottomY, 10, 4, "f");
  rect(barX + 20, barBottomY, 10, 4, "f");
  rect(barX + 40, barBottomY, 10, 4, "f");
  text(barX, barBottomY + 5.5, "CHECK SCALE: 50.0 mm", 2.9, "/F2");

  rect(barX + 62, barBottomY, 50.8, 4, "S", 0.4);
  rect(barX + 62, barBottomY, 12.7, 4, "f");
  rect(barX + 87.4, barBottomY, 12.7, 4, "f");
  text(
    barX + 62,
    barBottomY + 5.5,
    "CHECK SCALE: 2.00 in (50.8 mm)",
    2.9,
    "/F2"
  );

  setFillRgb(0.067, 0.094, 0.153);
  text(140, barBottomY + 5.5, "QUICK INSTALL:", 2.8, "/F2");
  setFillRgb(0.216, 0.255, 0.318);
  text(
    140,
    barBottomY + 2,
    '1. Verify rulers  2. Tape flat & level  3. Drill red crosshairs (Brick/Concrete 3/16" / Wood 9/64" or 5/32")',
    2.65,
    "/F1"
  );
  text(
    140,
    barBottomY - 1.5,
    '4. Thread studs into number backs + slide 1/2" spacers  5. Add clear silicone & press flat',
    2.65,
    "/F1"
  );

  return `${cmds.join("\n")}\n`;
};

export const generateTemplatePdf = (model: TemplateModel): Uint8Array => {
  const encoder = new TextEncoder();

  // Object 1: Catalog, Object 2: Pages, Object 3: F1, Object 4: F2
  // Then per page: Page obj (5 + 2*i) and Content stream obj (6 + 2*i)
  const pageCount = model.pages.length;
  const pageObjIds = model.pages.map((_, i) => 5 + i * 2);
  const kidsRef = pageObjIds.map((id) => `${id} 0 R`).join(" ");

  const objs: string[] = [
    "1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n",
    `2 0 obj\n<< /Type /Pages /Kids [${kidsRef}] /Count ${pageCount} >>\nendobj\n`,
    "3 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n",
    "4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>\nendobj\n",
  ];

  for (const [i, page] of model.pages.entries()) {
    const pageObjId = 5 + i * 2;
    const contentObjId = 6 + i * 2;
    const streamContent = buildPdfPageStream(model, page);
    const streamBytes = encoder.encode(streamContent);
    objs.push(
      `${pageObjId} 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pt(model.pageW)} ${pt(model.pageH)}] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${contentObjId} 0 R >>\nendobj\n`
    );
    objs.push(
      `${contentObjId} 0 obj\n<< /Length ${streamBytes.length} >>\nstream\n${streamContent}endstream\nendobj\n`
    );
  }

  // PDF binary header (%PDF-1.4\n%<4 high bytes>\n)
  const headerBytes = new Uint8Array([
    0x25, 0x50, 0x44, 0x46, 0x2d, 0x31, 0x2e, 0x34, 0x0a, 0x25, 0xe2, 0xe3,
    0xcf, 0xd3, 0x0a,
  ]);

  const chunks: Uint8Array[] = [headerBytes];
  const offsets: number[] = [0];
  let cursor = headerBytes.length;

  for (const obj of objs) {
    offsets.push(cursor);
    const bytes = encoder.encode(obj);
    chunks.push(bytes);
    cursor += bytes.length;
  }

  const xrefOffset = cursor;
  const xrefLines = [`xref\n0 ${objs.length + 1}\n0000000000 65535 f \n`];
  for (let i = 1; i <= objs.length; i += 1) {
    xrefLines.push(`${String(offsets[i]).padStart(10, "0")} 00000 n \n`);
  }
  const trailer =
    `trailer\n<< /Size ${objs.length + 1} /Root 1 0 R >>\n` +
    `startxref\n${xrefOffset}\n%%EOF\n`;

  chunks.push(encoder.encode(xrefLines.join("") + trailer));

  const totalLength = chunks.reduce((sum, c) => sum + c.length, 0);
  const result = new Uint8Array(totalLength);
  let pos = 0;
  for (const chunk of chunks) {
    result.set(chunk, pos);
    pos += chunk.length;
  }
  return result;
};
