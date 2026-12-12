import type { StudioAsset } from "@/features/editor/types";

export function AssetThumbnail({ shape }: { shape: StudioAsset["shape"] }) {
  return (
    <svg
      viewBox="0 0 120 120"
      className="h-full w-full bg-studio-surface-lowest"
      aria-hidden="true"
    >
      {/* Subtle studio turntable base */}
      <ellipse
        cx="60"
        cy="93"
        rx="34"
        ry="10"
        className="fill-studio-surface-low stroke-studio-outline-variant"
        strokeWidth="1"
      />
      {shape === "mandap" && (
        <g>
          <polygon
            points="32,83 60,94 88,83 60,72"
            className="fill-studio-surface-high stroke-studio-outline"
            strokeWidth="1"
          />
          <line
            x1="37"
            y1="81"
            x2="37"
            y2="42"
            className="stroke-studio-on-surface-variant"
            strokeWidth="2"
          />
          <line
            x1="83"
            y1="81"
            x2="83"
            y2="42"
            className="stroke-studio-on-surface-variant"
            strokeWidth="2"
          />
          <line
            x1="60"
            y1="91"
            x2="60"
            y2="50"
            className="stroke-studio-on-surface"
            strokeWidth="2"
          />
          <polygon
            points="31,43 60,29 89,43 60,54"
            className="fill-studio-surface-highest stroke-studio-primary"
            strokeWidth="1.2"
          />
          <polygon
            points="46,34 60,19 74,34"
            className="fill-studio-primary stroke-studio-primary"
            strokeWidth="1"
          />
        </g>
      )}
      {shape === "arch" && (
        <g>
          <path
            d="M36 90 V48 C36 28 84 28 84 48 V90"
            fill="none"
            className="stroke-studio-secondary"
            strokeWidth="6"
            strokeLinecap="round"
          />
          <path
            d="M36 90 V48 C36 28 84 28 84 48 V90"
            fill="none"
            className="stroke-studio-on-surface"
            strokeWidth="1.2"
            strokeLinecap="round"
          />
        </g>
      )}
      {shape === "chandelier" && (
        <g>
          <line
            x1="60"
            y1="14"
            x2="60"
            y2="34"
            className="stroke-studio-outline"
            strokeWidth="1.4"
          />
          <ellipse
            cx="60"
            cy="40"
            rx="24"
            ry="8"
            fill="none"
            className="stroke-studio-primary"
            strokeWidth="1.8"
          />
          <ellipse
            cx="60"
            cy="53"
            rx="16"
            ry="5.5"
            fill="none"
            className="stroke-studio-on-surface"
            strokeWidth="1.5"
          />
          <ellipse
            cx="60"
            cy="64"
            rx="9"
            ry="3.5"
            fill="none"
            className="stroke-studio-primary"
            strokeWidth="1.5"
          />
        </g>
      )}
      {shape === "table" && (
        <g>
          <ellipse
            cx="60"
            cy="62"
            rx="24"
            ry="11"
            className="fill-studio-surface-high stroke-studio-tertiary"
            strokeWidth="1.4"
          />
          <line
            x1="60"
            y1="73"
            x2="60"
            y2="90"
            className="stroke-studio-on-surface-variant"
            strokeWidth="2.5"
          />
          <circle cx="34" cy="68" r="4.5" className="fill-studio-tertiary" />
          <circle cx="86" cy="68" r="4.5" className="fill-studio-tertiary" />
          <circle cx="46" cy="80" r="4.5" className="fill-studio-tertiary" />
          <circle cx="74" cy="80" r="4.5" className="fill-studio-tertiary" />
        </g>
      )}
      {shape === "backdrop" && (
        <g>
          <rect
            x="26"
            y="32"
            width="68"
            height="54"
            rx="3"
            className="fill-studio-surface-high stroke-studio-primary"
            strokeWidth="1.3"
          />
          {[40, 53, 67, 80].map((x) => (
            <line
              key={x}
              x1={x}
              y1="36"
              x2={x}
              y2="82"
              className="stroke-studio-outline"
              strokeWidth="1.6"
            />
          ))}
        </g>
      )}
      {shape === "pillar" && (
        <g>
          <rect
            x="52"
            y="44"
            width="16"
            height="46"
            rx="2"
            className="fill-studio-surface-high stroke-studio-on-surface-variant"
            strokeWidth="1.2"
          />
          <circle
            cx="60"
            cy="35"
            r="11"
            className="fill-studio-secondary stroke-studio-primary"
            strokeWidth="1.2"
          />
        </g>
      )}
    </svg>
  );
}
