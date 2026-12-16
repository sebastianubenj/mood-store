import { useId, useRef, useState } from "react";
import {
  Button,
  Field,
  FormAlert,
  Input,
  Link,
  PageHeader,
  confirmEmailErrorMessage,
} from "@weaveui/ds";

import type { ConfirmEmailAuthResult } from "@/lib/auth";
import { AuthLayout } from "@/views/auth-layout";

export function ResendConfirmation({ onSend }: { onSend: (email: string) => Promise<ConfirmEmailAuthResult> }) {
  const id = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const lock = useRef(false);
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string>();
  const [formError, setFormError] = useState<string>();
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  async function send() {
    if (lock.current) return;

    const value = email.trim();
    const validation = !value
      ? "Enter your email address."
      : !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
        ? "Enter a valid email address."
        : undefined;
    setError(validation);
    if (validation) {
      inputRef.current?.focus();
      return;
    }

    lock.current = true;
    setSending(true);
    setFormError(undefined);
    try {
      const result = await onSend(value);
      if (result === "sent") setSent(true);
      else setFormError(confirmEmailErrorMessage(result));
    } catch {
      setFormError(confirmEmailErrorMessage("network"));
    } finally {
      lock.current = false;
      setSending(false);
    }
  }

  return (
    <AuthLayout logoHref="/" data-slot="resend-confirmation">
      <form
        noValidate
        onSubmit={(event) => { event.preventDefault(); void send(); }}
        className="flex w-full max-w-(--primitives-max-width-max-w-sm) flex-col items-center gap-(--primitives-spacing-10) md:max-w-(--primitives-max-width-max-w-md) md:gap-(--primitives-spacing-12)"
      >
        <div className="flex w-full flex-col items-start gap-(--primitives-spacing-4)">
          <PageHeader
            title={sent ? "Check your email" : "Confirm your email"}
            description={sent ? (
              <>
                If an unconfirmed account exists for{" "}
                <span className="[font-weight:var(--semantics-typography-label-font-weight)] text-(length:--semantics-typography-body-body-md-font-size) md:text-(length:--semantics-typography-body-body-lg-font-size)">
                  {email.trim()}
                </span>
                , we sent a confirmation link. Open it within 1 hour on the same browser and device.
              </>
            ) : "Enter your email address and we’ll send you a new confirmation link."}
          />
          {!sent && (
            <Field label="Email" htmlFor={id} error={Boolean(error)} description={error}>
              <Input
                id={id}
                ref={inputRef}
                type="email"
                autoComplete="email"
                placeholder="Enter your email"
                value={email}
                error={Boolean(error)}
                aria-invalid={Boolean(error)}
                aria-describedby={error ? `${id}-description` : undefined}
                disabled={sending}
                onChange={(event) => {
                  setEmail(event.target.value);
                  setError(undefined);
                  setFormError(undefined);
                }}
              />
            </Field>
          )}
        </div>
        <div className="flex w-full flex-col items-center gap-(--primitives-spacing-6)">
          <div className="flex w-full flex-col gap-(--primitives-spacing-1)">
            <Button type="submit" size="lg" className="w-full" loading={sending}>
              {sending ? "Sending..." : sent ? "Resend confirmation email" : "Send confirmation email"}
            </Button>
            {formError && <FormAlert>{formError}</FormAlert>}
          </div>
          {sent && (
            <Button
              type="button"
              variant="outline"
              size="lg"
              className="w-full"
              disabled={sending}
              onClick={() => {
                setSent(false);
                setError(undefined);
                setFormError(undefined);
              }}
            >
              Use a different email
            </Button>
          )}
          <p className="m-0 flex w-full justify-center font-sans [font-weight:var(--semantics-typography-button-font-weight)] text-(length:--semantics-typography-button-button-xl-font-size) leading-(--semantics-typography-button-button-xl-lh-snug) tracking-(--semantics-typography-button-tracking-normal)">
            <Link href="/login" className="[color:var(--semantics-colors-foreground-highlight)]">
              Back to log in
            </Link>
          </p>
        </div>
      </form>
    </AuthLayout>
  );
}
