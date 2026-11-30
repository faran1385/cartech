function Wheel({ x }: { x: number }) {
  return (
    <g transform={`translate(${x} -8)`}>
      <circle r="8" className="fill-background stroke-foreground" />
      <path
        data-p="spokes"
        d="M-5.5 0H5.5M0-5.5V5.5"
        className="stroke-muted"
        strokeWidth="1.6"
      />
    </g>
  );
}

/** The far side and the inside of the cart. Origin: under its handle. */
export function CartBack() {
  return (
    <g data-p="cart" strokeWidth="2.4">
      <path
        d="M-3-72L-83-76L-73-40L-11-40Z"
        className="fill-surface stroke-muted"
      />
      <path d="M-3-72L3-80" className="stroke-muted" fill="none" />
      <g data-p="ghost" opacity="0" className="stroke-brand-action" fill="none">
        <rect
          x="-17"
          y="-13"
          width="34"
          height="26"
          rx="6"
          strokeDasharray="4 5"
        />
        <path d="M-4-6V6L6 0Z" strokeDasharray="3 4" />
      </g>
    </g>
  );
}

/** The near side of the cart, in front of a hand that reaches in. */
export function CartFront() {
  return (
    <g data-p="cart" fill="none" strokeWidth="2.4">
      <g className="stroke-muted" strokeWidth="1.6">
        <path d="M-22-66L-26-34M-38-67L-39-34M-54-68L-52-34M-70-69L-65-34M-9-55L-83-58M-12-45L-80-47" />
      </g>
      <path
        d="M-6-66L-86-70L-76-34L-14-34ZM-14-34L-18-14H-70L-74-8M-18-14V-8"
        className="stroke-foreground"
      />
      <path d="M-6-66L0-74" className="stroke-foreground" />
      <path
        d="M-1.5-72L2-76.5"
        className="stroke-brand-action"
        strokeWidth="6"
      />
      <Wheel x={-18} />
      <Wheel x={-74} />
    </g>
  );
}
