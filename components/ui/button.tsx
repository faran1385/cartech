import Link from "next/link";
import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

const variants = {
  primary:
    "bg-brand-action text-on-brand hover:brightness-[1.07] active:translate-y-px",
  secondary:
    "border border-border bg-background text-foreground hover:bg-surface active:bg-surface",
  tertiary: "text-brand-action hover:bg-surface active:bg-surface",
} as const;

const sizes = {
  md: "h-11 px-5 text-base",
  sm: "h-9 px-4 text-sm",
  /** Landing page calls to action: 48px on mobile, 54px on desktop. */
  lg: "h-12 rounded-md px-7 text-base md:h-[54px] md:text-[17px] md:font-bold",
} as const;

type BaseProps = {
  variant?: keyof typeof variants;
  size?: keyof typeof sizes;
};

type ButtonProps = BaseProps & ComponentProps<"button"> & { href?: undefined };
type LinkProps = BaseProps &
  Omit<ComponentProps<typeof Link>, "href"> & { href: string };

/** Renders a <button>, or a Next <Link> when `href` is given. */
export function Button(props: ButtonProps | LinkProps) {
  const { variant = "primary", size = "md", className, ...rest } = props;
  const classes = cn(
    "inline-flex items-center justify-center gap-2 rounded-lg font-medium whitespace-nowrap transition-colors disabled:pointer-events-none disabled:opacity-50",
    variants[variant],
    sizes[size],
    className,
  );

  if (typeof (rest as LinkProps).href === "string") {
    return <Link className={classes} {...(rest as Omit<LinkProps, keyof BaseProps>)} />;
  }
  return (
    <button
      type="button"
      className={classes}
      {...(rest as Omit<ButtonProps, keyof BaseProps>)}
    />
  );
}
