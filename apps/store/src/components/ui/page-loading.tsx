import { useEffect, useState } from "react";

/** Keeps brief loads quiet while reserving space for the incoming page. */
export function PageLoading({ details = false, title, checkout = false }: { details?: boolean; title?: string; checkout?: boolean }) {
  const [visible, setVisible] = useState(false);
  const [slow, setSlow] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => setVisible(true), 200);
    const slowTimer = window.setTimeout(() => setSlow(true), 8000);
    return () => { window.clearTimeout(timer); window.clearTimeout(slowTimer); };
  }, []);

  return (
    <div className={details ? "mx-auto min-h-[24rem] w-full max-w-(--semantics-layout-desktop-content-max-width-658) px-(--semantics-layout-mobile-grid-margin) pb-(--primitives-spacing-32) md:px-0" : "mx-auto min-h-[24rem] w-full max-w-(--semantics-layout-desktop-content-max-width-1062) px-(--semantics-layout-mobile-grid-margin) py-(--primitives-spacing-12) md:px-(--primitives-spacing-8)"}>
      {title && <h1 className="m-0 py-(--primitives-spacing-4) font-sans [font-weight:var(--semantics-typography-heading-font-weight)] text-(length:--semantics-typography-heading-heading-xl-font-size) leading-(--semantics-typography-heading-heading-xl-lh-tight) tracking-(--semantics-typography-heading-heading-xl-tracking-tight)">{title}</h1>}
      <div role="status" aria-live="polite">
        <span className={slow ? "block mt-6 text-sm [color:var(--semantics-colors-foreground-subtle-on-subtlest)]" : "sr-only"}>{slow ? "Still loading. Please wait." : "Loading page"}</span>
        {visible && (
          <div aria-hidden="true" className="motion-safe:animate-pulse">
            {!title && <><div className="h-4 w-24 rounded [background-color:var(--semantics-colors-background-subtle)]" /><div className="mt-6 h-9 w-3/5 max-w-80 rounded [background-color:var(--semantics-colors-background-subtle)]" /></>}
            {!details && <><div className="mt-6 h-4 w-full max-w-lg rounded [background-color:var(--semantics-colors-background-subtle)]" /><div className="mt-3 h-4 w-4/5 max-w-md rounded [background-color:var(--semantics-colors-background-subtle)]" /></>}
            {checkout ? (
              <div className="mt-6 space-y-8">
                {["Contact information", "Shipping address", "Payment method"].map((label) => <div key={label}><div className="mb-3 text-base font-medium">{label}</div><div className="h-28 rounded-xl [background-color:var(--semantics-colors-background-subtle)] md:max-w-[20.0625rem]" /></div>)}
              </div>
            ) : <><div className={details ? "mt-8 h-32 rounded-xl [background-color:var(--semantics-colors-background-subtle)]" : "mt-10 h-48 rounded-xl [background-color:var(--semantics-colors-background-subtle)] md:h-64"} />{details && <div className="mt-6 h-32 rounded-xl [background-color:var(--semantics-colors-background-subtle)]" />}</>}
          </div>
        )}
      </div>
    </div>
  );
}
