export function Note({ className, children, ...props }: React.ComponentProps<"p">) {
  return (
    <p
      {...props}
      className={`paper sheet-shadow w-max max-w-[min(17rem,100vw-7.5rem)] rotate-[1.4deg] bg-sheet px-3.5 pt-2.5 pb-2 font-display text-[0.9375rem] leading-[1.3] text-pretty sm:pt-3.5 sm:pb-2.5 sm:leading-snug lg:max-w-[19rem] lg:px-4 lg:pt-4 lg:pb-3 lg:text-[1.0625rem] ${className}`}
    >
      <span className="absolute -top-2 left-6 h-4 w-14 -rotate-3 bg-manila/75 shadow-[0_1px_1px_--alpha(var(--color-brown)/15%)]" />
      {children}
    </p>
  );
}
