import { describe, it, expect } from "bun:test";

import {
  CustomPrintConfigSchema,
  generateConfigId,
  SIZES,
  SOLID_SIZES,
} from "../lib/store";

describe("Glowing House Numbers Configuration Validation (Zod)", () => {
  it("should successfully validate correct configurations", () => {
    const validConfig = {
      color: "green",
      digits: "7",
      font: "modern",
      price: 14.99,
      size: "medium",
      type: "individual",
    };
    const parsed = CustomPrintConfigSchema.safeParse(validConfig);
    expect(parsed.success).toBe(true);
  });

  it("should successfully validate multi-digit alphanumeric address bundles", () => {
    const validBundle = {
      color: "pink",
      digits: "103B",
      font: "serif",
      price: 19.99,
      size: "large",
      type: "bundle",
    };
    const parsed = CustomPrintConfigSchema.safeParse(validBundle);
    expect(parsed.success).toBe(true);
  });

  it("should reject empty digits", () => {
    const invalidConfig = {
      color: "orange",
      digits: "",
      font: "stencil",
      price: 9.99,
      size: "small",
      type: "individual",
    };
    const parsed = CustomPrintConfigSchema.safeParse(invalidConfig);
    expect(parsed.success).toBe(false);
    if (!parsed.success) {
      expect(parsed.error.issues[0].message).toContain("at least one number");
    }
  });

  it("should reject digit inputs exceeding the 5-character limit", () => {
    const invalidConfig = {
      color: "yellow",
      digits: "123456",
      font: "script",
      price: 19.99,
      size: "large",
      type: "bundle",
    };
    const parsed = CustomPrintConfigSchema.safeParse(invalidConfig);
    expect(parsed.success).toBe(false);
    if (!parsed.success) {
      expect(parsed.error.issues[0].message).toContain("up to 5 numbers max");
    }
  });

  it("should reject special characters in digit inputs", () => {
    const invalidConfig = {
      color: "blue",
      // Hyphens are not allowed in our 3D extrusion
      digits: "3-A",
      font: "modern",
      price: 14.99,
      size: "medium",
      type: "individual",
    };
    const parsed = CustomPrintConfigSchema.safeParse(invalidConfig);
    expect(parsed.success).toBe(false);
    if (!parsed.success) {
      expect(parsed.error.issues[0].message).toContain(
        "letters and numbers are supported"
      );
    }
  });

  it("should reject unrecognized sizes, colors, or fonts", () => {
    const invalidConfig = {
      color: "rainbow",
      digits: "9",
      font: "comic-sans",
      price: 100,
      size: "gargantuan",
      type: "individual",
    };
    const parsed = CustomPrintConfigSchema.safeParse(invalidConfig);
    expect(parsed.success).toBe(false);
  });
});

describe("Glowing House Numbers Sizing and Price Checks", () => {
  it("should assert correct prices for all printing sizes", () => {
    expect(SIZES.small.price).toBe(9.99);
    expect(SIZES.medium.price).toBe(14.99);
    expect(SIZES.large.price).toBe(19.99);
  });

  it("lists Small as 3 in tall by 2 in wide by 1 in deep (H × W × D)", () => {
    expect(SIZES.small.dimensions).toBe('3" × 2" × 1"');
    expect(SOLID_SIZES.small.dimensions).toBe('3" × 2" × 1"');
  });

  it("should verify deterministic config ID generation", () => {
    const configA = {
      color: "green" as const,
      digits: " 101 ",
      font: "modern" as const,
      size: "medium" as const,
      type: "individual" as const,
    };

    const configB = {
      color: "green" as const,
      digits: "101",
      font: "modern" as const,
      size: "medium" as const,
      type: "individual" as const,
    };

    const idA = generateConfigId(configA);
    const idB = generateConfigId(configB);

    // Should strip whitespace and normalize uppercase for deterministic grouping
    // Defaults to the GHN line when none is given
    expect(idA).toBe("ghn-individual-101-green-medium-modern");
    expect(idA).toBe(idB);

    const solidId = generateConfigId({
      ...configB,
      color: "black",
      line: "envision3d",
    });
    expect(solidId).toBe("envision3d-individual-101-black-medium-modern");
    expect(solidId).not.toBe(idA);
  });

  it("should differentiate config IDs when configurations vary", () => {
    const configA = {
      color: "green" as const,
      digits: "101",
      font: "modern" as const,
      size: "medium" as const,
      type: "individual" as const,
    };

    const configB = {
      color: "pink" as const,
      digits: "101",
      font: "modern" as const,
      size: "medium" as const,
      type: "individual" as const,
    };

    const idA = generateConfigId(configA);
    const idB = generateConfigId(configB);

    expect(idA).not.toBe(idB);
  });
});
