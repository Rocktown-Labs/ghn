import { COLOR_OPTIONS, SOLID_COLOR_OPTIONS } from "../lib/store";
import type { ColorId, SolidColorId } from "../lib/store";

const NONE: readonly string[] = [];

export const ColorGrid = ({
  category,
  value,
  onChange,
  inCart = NONE,
  compact = false,
}: {
  category: "Glow" | (typeof SOLID_COLOR_OPTIONS)[number]["category"];
  value: string;
  onChange: (id: ColorId | SolidColorId) => void;
  /** Color ids in the cart for this character, in any size or typeface. */
  inCart?: readonly string[];
  /** Small dots in one row with the selected color named once below. */
  compact?: boolean;
}) => {
  const options =
    category === "Glow"
      ? COLOR_OPTIONS
      : SOLID_COLOR_OPTIONS.filter((c) => c.category === category);
  if (compact) {
    const selected = options.find((c) => c.id === value);
    return (
      <div className="space-y-1.5">
        <div className="grid grid-cols-[repeat(auto-fit,minmax(22px,1fr))] gap-1">
          {options.map((c) => {
            const label = inCart.includes(c.id)
              ? `${c.name} (in cart)`
              : c.name;
            return (
              <button
                key={c.id}
                type="button"
                aria-label={label}
                aria-pressed={value === c.id}
                title={label}
                onClick={() => onChange(c.id)}
                className="flex h-9 items-center justify-center cursor-pointer"
              >
                <span
                  style={{ backgroundColor: c.hex }}
                  className={`relative size-5 sm:size-6 xl:size-5 rounded-full border border-white/20 ${value === c.id ? "ring-2 ring-white ring-offset-2 ring-offset-neutral-900" : ""}`}
                >
                  {inCart.includes(c.id) && (
                    <span
                      aria-hidden="true"
                      className="absolute -top-1.5 -right-1.5 flex size-3.5 items-center justify-center rounded-full bg-emerald-400 text-[8px] font-black text-black"
                    >
                      ✓
                    </span>
                  )}
                </span>
              </button>
            );
          })}
        </div>
        <p
          className="text-[11px] leading-tight text-neutral-300"
          aria-hidden="true"
        >
          {selected?.name.replace(/^(Fluorescent|Matte|Metallic) /u, "") ?? ""}
        </p>
      </div>
    );
  }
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
