import { encode } from "uqr";

type Props = {
  value: string;
  className?: string;
};

/** Crisp SVG QR code. Dark modules use currentColor; the quiet zone is white. */
export default function QrCode({ value, className }: Props) {
  const { data } = encode(value, { ecc: "M", border: 0 });
  const size = data.length;
  const quiet = 2;
  const path = data
    .flatMap((row, y) => row.map((dark, x) => (dark ? `M${x} ${y}h1v1h-1z` : "")))
    .join("");

  return (
    <svg
      viewBox={`${-quiet} ${-quiet} ${size + quiet * 2} ${size + quiet * 2}`}
      className={className}
      role="img"
      aria-label={`QR code for ${value}`}
      shapeRendering="crispEdges"
    >
      <rect
        x={-quiet}
        y={-quiet}
        width={size + quiet * 2}
        height={size + quiet * 2}
        fill="#fff"
      />
      <path d={path} fill="currentColor" />
    </svg>
  );
}
