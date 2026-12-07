import { ArrowRight } from "@/components/common/Icons";

const variants = {
  gold: "bg-gold text-navy",
  ocean: "bg-ocean text-white",
  navy: "bg-navy text-white",
  white: "bg-white text-navy",
  ghost: "border border-current bg-transparent",
};

// Pill call-to-action. Renders an anchor when `href` is set, otherwise a button.
export default function Button({
  href,
  children,
  variant = "gold",
  icon = true,
  className = "",
  ...rest
}) {
  const Tag = href ? "a" : "button";
  return (
    <Tag
      href={href}
      data-magnetic
      className={`group/btn inline-flex items-center gap-[0.7rem] rounded-full px-[1.5rem] py-[0.95rem] text-[0.95rem] font-semibold uppercase tracking-[0.06em] transition-transform duration-300 ease-expo active:scale-[0.97] lg:text-[0.9rem] ${variants[variant]} ${className}`}
      {...rest}
    >
      <span>{children}</span>
      {icon && (
        <span className="grid size-[1.6rem] place-items-center rounded-full bg-current/15 transition-transform duration-300 ease-expo group-hover/btn:translate-x-[0.25rem]">
          <ArrowRight className="size-[0.95rem]" />
        </span>
      )}
    </Tag>
  );
}
