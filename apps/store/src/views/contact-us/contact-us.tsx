import { useState, type FormEvent } from "react";
import { Button, Field, Input, Link, Select, SelectContent, SelectItem, Textarea } from "@weaveui/ds";
import { InformationalHeader } from "@/components/ui/informational-header";

const body = "m-0 font-sans [font-weight:var(--semantics-typography-body-font-weight)] text-(length:--semantics-typography-body-body-lg-font-size) leading-(--semantics-typography-body-body-lg-lh-normal) tracking-(--semantics-typography-body-body-lg-tracking-tight) [color:var(--semantics-colors-foreground-subtle-on-subtle)]";
const heading = "m-0 font-sans [font-weight:var(--semantics-typography-heading-font-weight)] text-(length:--semantics-typography-heading-heading-lg-font-size) leading-(--semantics-typography-heading-heading-lg-lh-tight) tracking-(--semantics-typography-heading-heading-lg-tracking-tight)";
const link = "font-sans [font-weight:var(--semantics-typography-label-font-weight)] text-(length:--semantics-typography-label-label-md-font-size) leading-(--semantics-typography-label-label-md-lh-snug) tracking-(--semantics-typography-label-label-md-tracking-0-125) [color:var(--semantics-colors-foreground-default)]";
type FieldName = "contact-name" | "contact-email" | "contact-topic" | "contact-message";
type Errors = Partial<Record<FieldName, string>>;

export function ContactUs() {
  const [topic, setTopic] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [submitted, setSubmitted] = useState(false);

  function clearError(field: FieldName) {
    setErrors(current => {
      if (!current[field]) return current;
      const next = { ...current };
      delete next[field];
      return next;
    });
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const name = String(data.get("contact-name") ?? "").trim();
    const email = String(data.get("contact-email") ?? "").trim();
    const message = String(data.get("contact-message") ?? "").trim();
    const next: Errors = {};
    if (!name) next["contact-name"] = "Enter your name.";
    const emailInput = form.elements.namedItem("contact-email") as HTMLInputElement;
    if (!email || emailInput.validity.typeMismatch) next["contact-email"] = "Enter a valid email address.";
    if (!topic) next["contact-topic"] = "Choose a topic.";
    if (!message) next["contact-message"] = "Enter a message.";
    setErrors(next);
    const first = Object.keys(next)[0];
    if (first) { document.getElementById(first)?.focus(); return; }
    form.reset();
    setTopic("");
    setSubmitted(true);
  }

  return <article className="mx-auto w-full max-w-(--semantics-layout-desktop-content-max-width-1062) px-(--semantics-layout-mobile-grid-margin) pb-(--primitives-spacing-32) md:px-(--primitives-spacing-8)">
    <InformationalHeader category="SUPPORT" title="Contact us." description={["Have a question? Explore how you could get in touch with mood.", "This form is a demo. Messages are not sent or stored."]} />
    <section aria-label="Contact form" className="grid gap-(--primitives-spacing-8) border-t-(length:--primitives-stroke-width-stroke-0-75) [border-color:var(--semantics-colors-border-default)] pt-(--primitives-spacing-8) md:grid-cols-2 md:gap-(--primitives-spacing-12) md:pt-(--primitives-spacing-12)">
      <div className="flex flex-col items-start gap-(--primitives-spacing-4)"><h2 className={heading}>Send us a message.</h2><p className={`${body} max-w-(--primitives-max-width-max-w-md)`}>Looking for a quick answer? You might find it in our frequently asked questions.</p><Link href="/support/faqs" className={link}>Frequently asked questions</Link></div>
      {submitted ? <div role="status" className="flex max-w-(--primitives-max-width-max-w-md) flex-col items-start gap-(--primitives-spacing-4)"><h2 className={heading}>Demo complete.</h2><p className={body}>Your message was not sent or stored. This form is part of the mood demo.</p><Button type="button" variant="outline" onClick={() => { setErrors({}); setSubmitted(false); }}>Try again</Button></div> :
        <form noValidate onSubmit={submit} className="flex w-full max-w-(--primitives-max-width-max-w-md) flex-col items-start gap-(--primitives-spacing-4)">
          <Field label="Name" htmlFor="contact-name" error={!!errors["contact-name"]} description={errors["contact-name"]}><Input id="contact-name" name="contact-name" autoComplete="name" required onChange={event => { if (event.currentTarget.value.trim()) clearError("contact-name"); }} error={!!errors["contact-name"]} aria-describedby={errors["contact-name"] ? "contact-name-description" : undefined} /></Field>
          <Field label="Email" htmlFor="contact-email" error={!!errors["contact-email"]} description={errors["contact-email"]}><Input id="contact-email" name="contact-email" type="email" autoComplete="email" required onChange={event => { if (event.currentTarget.value.trim() && event.currentTarget.validity.valid) clearError("contact-email"); }} error={!!errors["contact-email"]} aria-describedby={errors["contact-email"] ? "contact-email-description" : undefined} /></Field>
          <Field label="Topic" htmlFor="contact-topic" error={!!errors["contact-topic"]} description={errors["contact-topic"]}><Select id="contact-topic" name="contact-topic" value={topic} onValueChange={value => { setTopic(value ?? ""); if (value) clearError("contact-topic"); }} placeholder="Select a topic" required error={!!errors["contact-topic"]} aria-describedby={errors["contact-topic"] ? "contact-topic-description" : undefined}><SelectContent><SelectItem value="products">Products</SelectItem><SelectItem value="orders">Orders &amp; delivery</SelectItem><SelectItem value="returns">Returns &amp; warranty</SelectItem><SelectItem value="other">Something else</SelectItem></SelectContent></Select></Field>
          <Field label="Message" htmlFor="contact-message" error={!!errors["contact-message"]} description={errors["contact-message"]}><Textarea id="contact-message" name="contact-message" required onChange={event => { if (event.currentTarget.value.trim()) clearError("contact-message"); }} error={!!errors["contact-message"]} aria-describedby={errors["contact-message"] ? "contact-message-description" : undefined} /></Field>
          <p className={body}>This is a demo. Your message will not be sent or stored.</p>
          <Button type="submit">Send message</Button>
        </form>}
    </section>
  </article>;
}
