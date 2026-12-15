import { Button, LoginForm, PageHeader, type LoginSubmitResult, type LoginValues } from "@weaveui/ds";

const headerStyle = "!pt-(--primitives-spacing-4) [&_[data-slot=title]]:md:[font-weight:var(--semantics-typography-heading-font-weight)] [&_[data-slot=title]]:md:text-(length:--semantics-typography-heading-heading-xl-font-size) [&_[data-slot=title]]:md:leading-(--semantics-typography-heading-heading-xl-lh-tight) [&_[data-slot=title]]:md:tracking-(--semantics-typography-heading-heading-xl-tracking-tight)";

export function CheckoutEntry({ onSubmit, onContinueAsGuest }: {
  onSubmit: (values: LoginValues) => Promise<LoginSubmitResult | void>;
  onContinueAsGuest: () => void;
}) {
  return (
    <div className="mx-auto w-full max-w-(--primitives-max-width-max-w-md) px-(--semantics-layout-mobile-grid-margin) pb-(--primitives-spacing-32) md:box-content md:px-0">
      <PageHeader title="How would you like to continue?" className={headerStyle} />
      <LoginForm
        className="!max-w-none mt-(--primitives-spacing-4)"
        title="Sign in"
        description="Use your saved details for a faster checkout."
        headerClassName={headerStyle}
        forgotPasswordHref="/forgot-password?next=checkout"
        onSubmit={onSubmit}
        footer={submitting => <>
          <div className="flex w-full items-center gap-(--primitives-spacing-4)" aria-hidden="true">
            <span className="flex-1 border-t [border-color:var(--semantics-colors-border-default)]" />
            <span className="font-sans text-(length:--semantics-typography-body-body-md-font-size) leading-(--semantics-typography-body-body-md-lh-normal) [color:var(--semantics-colors-foreground-default)]">or</span>
            <span className="flex-1 border-t [border-color:var(--semantics-colors-border-default)]" />
          </div>
          <PageHeader title="Continue as guest" titleAs="h2" description="Continue without creating an account." className={headerStyle} />
          <Button type="button" variant="outline" size="lg" className="w-full" disabled={submitting} onClick={onContinueAsGuest}>Continue as guest</Button>
        </>}
      />
    </div>
  );
}
