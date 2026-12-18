import Image from "next/image";

type Props = {
  image: string | null | undefined;
  name: string;
  className?: string;
  sizes?: string;
};

export function UserAvatar({
  image,
  name,
  className = "h-12 w-12",
  sizes = "48px",
}: Props) {
  const initials =
    name
      .split(/\s+/)
      .map((word) => word[0])
      .join("")
      .slice(0, 2)
      .toUpperCase() || "U";

  return (
    <span
      className={`relative inline-flex shrink-0 overflow-hidden rounded-full bg-navy text-ivory ${className}`}
      aria-label={image ? `${name} profile photo` : `${name} initials`}
    >
      {image ? (
        <Image
          src={image}
          alt=""
          fill
          sizes={sizes}
          unoptimized
          className="object-cover"
        />
      ) : (
        <span aria-hidden="true" className="flex h-full w-full items-center justify-center font-semibold">
          {initials}
        </span>
      )}
    </span>
  );
}
