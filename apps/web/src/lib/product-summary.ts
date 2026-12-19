import {
  COLOR_OPTIONS,
  SOLID_COLOR_OPTIONS,
  SIZES,
  SOLID_SIZES,
} from "./store";

export const productSummary = ({
  line,
  size,
  color,
  digits,
}: {
  line?: string;
  size: string;
  color: string;
  digits: string;
}) => {
  const solid = line === "envision3d";
  const finish = solid
    ? SOLID_COLOR_OPTIONS.find((c) => c.id === color)
    : undefined;
  const label = solid
    ? finish?.name
    : COLOR_OPTIONS.find((c) => c.id === color)?.name;
  const style = solid
    ? (finish?.category.slice(0, -1) ?? "Non-glow")
    : "UV Glow";
  const dimensions = Object.values(solid ? SOLID_SIZES : SIZES).find(
    (s) => s.id === size
  )?.dimensions;
  return [
    dimensions?.split(" ")[0] ?? size,
    style,
    label?.replace(/^(Fluorescent|Matte|Metallic) /u, "") ?? color,
    digits,
  ].join(" · ");
};
