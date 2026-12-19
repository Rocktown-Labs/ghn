import { COLOR_OPTIONS, SOLID_COLOR_OPTIONS } from "../lib/store";
import type { ColorId, SolidColorId } from "../lib/store";

const NONE: readonly string[] = [];

export const ColorGrid = ({
  category,
  value,
  onChange,
  inCart = NONE,
}: {
  category: "Glow" | (typeof SOLID_COLOR_OPTIONS)[number]["category"];
  value: string;
  onChange: (id: ColorId | SolidColorId) => void;
  /** Color ids that are already in the cart for this item. */
  inCart?: readonly string[];
}) => {
  const options =
    category === "Glow"
      ? COLOR_OPTIONS
      : SOLID_COLOR_OPTIONS.filter((c) => c.category === category);
  return (
    <div className="grid grid-cols-[repeat(auto-fit,minmax(max(44px,17%),1fr))] gap-2.5 sm:gap-3 pt-1">
      {options.map((c) => (
        <button
          key={c.id}
          type="button"
          aria-label={inCart.includes(c.id) ? `${c.name} (in cart)` : c.name}
          aria-pressed={value === c.id}
          title={inCart.includes(c.id) ? `${c.name} (in cart)` : c.name}
          onClick={() => onChange(c.id)}
          className="flex min-h-11 flex-col items-center gap-1.5 cursor-pointer"
        >
          <span
            style={{ backgroundColor: c.hex }}
            className={`relative size-9 sm:size-10 rounded-full border border-white/20 ${value === c.id ? "ring-2 ring-white ring-offset-2 ring-offset-neutral-900" : ""}`}
          >
            {inCart.includes(c.id) && (
              <span
                aria-hidden="true"
                className="absolute -top-1 -right-1 flex size-4 items-center justify-center rounded-full bg-emerald-400 text-[9px] font-black text-black"
              >
                ✓
              </span>
            )}
          </span>
          <span className="max-w-full break-words text-[10px] leading-tight text-neutral-300">
            {c.name.replace(/^(Fluorescent|Matte|Metallic) /u, "")}
          </span>
        </button>
      ))}
    </div>
  );
};
