import Image from "next/image";

// Product image helper: every bottle render shares the same framing, so they line up at any size.
export default function Bottle({ bottle, alt = "", sizes = "30vw", priority = false, className = "" }) {
  return (
    <Image
      src={bottle.src}
      width={bottle.w}
      height={bottle.h}
      alt={alt}
      sizes={sizes}
      priority={priority}
      draggable={false}
      className={className}
    />
  );
}
