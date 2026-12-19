import Image from "next/image";

type BrandLoaderProps = {
  label?: string;
  size?: "small" | "medium" | "large";
  inline?: boolean;
  className?: string;
};

const heights = { small: 18, medium: 36, large: 52 };

export function BrandLoader({ label, size = "medium", inline = false, className = "" }: BrandLoaderProps) {
  const height = heights[size];

  return (
    <span
      className={`brand-loader ${inline ? "brand-loader-inline" : ""} ${className}`}
      role={label ? "status" : undefined}
      aria-hidden={label ? undefined : true}
    >
      <Image
        className="brand-loader-mark"
        src="/botgenix-mark.png"
        alt=""
        width={Math.round(height * 255 / 384)}
        height={height}
        loading="eager"
      />
      {label ? <span>{label}</span> : null}
    </span>
  );
}
