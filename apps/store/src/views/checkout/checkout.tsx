import { useEffect, useState, type FormEvent, type ChangeEvent, type KeyboardEvent } from "react";
import creditCardType from "credit-card-type";
import { ValidationForm } from "@/components/form-validation";
import { Button, Checkbox, Field, FormAlert, Icon, Input, PageHeader, RadioToggle, iconBox16 } from "@weaveui/ds";
import { CardBrand } from "@/components/payment/card-fields";
import { PaymentCardFields } from "@/components/payment/payment-card-fields";
import { identifyCard } from "@/lib/identify-card";
import { useViewNavigation } from "@/lib/view-navigation";
import { usePaymentMethods, type BillingAddress } from "@/lib/payment-methods-context";
import { AddressEmptyState } from "@/components/address/address-empty-state";
import { PaymentEmptyState } from "@/components/payment/payment-empty-state";
import { AddressFields } from "@/components/address/address-fields";
import { useBagEntries } from "@/lib/bag";
import { useAuth } from "@/lib/auth-context";
import { useAddresses, type Address } from "@/lib/addresses-context";
import { PRODUCTS } from "@/lib/catalog";
import { estimatedDelivery } from "@/lib/delivery";
import type { ConfirmedOrder } from "@/views/order-confirmed/order-confirmed";
type Mode = "summary" | "change" | "add";
const heading = "m-0 font-sans [font-weight:var(--semantics-typography-heading-font-weight)] text-(length:--semantics-typography-heading-heading-sm-font-size) leading-(--semantics-typography-heading-heading-sm-lh-tight) tracking-(--semantics-typography-heading-heading-sm-tracking-tight)";
const body = "font-sans [font-weight:var(--semantics-typography-body-font-weight)] text-(length:--semantics-typography-body-body-md-font-size) leading-(--semantics-typography-body-body-md-lh-normal) tracking-(--semantics-typography-body-body-md-tracking-tight)";
const label = "font-sans [font-weight:var(--semantics-typography-label-font-weight)] text-(length:--semantics-typography-label-label-md-font-size) leading-(--semantics-typography-label-label-md-lh-snug) tracking-(--semantics-typography-label-label-md-tracking-0-125)";
const labelLarge = "font-sans [font-weight:var(--semantics-typography-label-font-weight)] text-(length:--semantics-typography-label-label-lg-font-size) leading-(--semantics-typography-button-button-lg-lh-snug) tracking-(--semantics-typography-label-label-lg-tracking-0-125)";
const cardClass = "rounded-(--primitives-radius-rounded-14) border p-(--primitives-spacing-3)";
const actionClass = `font-sans [font-weight:var(--semantics-typography-button-font-weight)] text-(length:--semantics-typography-button-button-md-font-size) leading-(--semantics-typography-button-button-md-lh-snug) tracking-(--semantics-typography-button-tracking-normal) cursor-pointer border-0 bg-transparent p-0 underline [color:var(--semantics-colors-foreground-highlight)] focus-visible:[outline:var(--primitives-ring-focus-width-ring-2)_solid_var(--semantics-colors-border-highlight)]`;
const muted = "[color:var(--semantics-colors-foreground-subtle-on-subtle)]";
const money = (cents: number) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(cents / 100);

function Badge() { return <span data-badge className="rounded-(--primitives-radius-rounded-sm) border-(length:--primitives-stroke-width-stroke) [border-color:var(--semantics-colors-border-highlight)] [background-color:var(--semantics-colors-background-info-op10)] px-(--primitives-spacing-1) font-sans [font-weight:var(--semantics-typography-body-font-weight)] text-(length:--semantics-typography-body-body-sm-font-size) leading-(--semantics-typography-body-body-sm-lh-normal) tracking-(--semantics-typography-body-body-sm-tracking-tight) [color:var(--semantics-colors-foreground-highlight)]">Default</span>; }
function Divider() { return <div className="mt-(--primitives-spacing-8) mb-(--primitives-spacing-6) border-t-(length:--primitives-stroke-width-stroke-0-75) [border-color:var(--semantics-colors-border-default)]" />; }
function Actions({ onCancel, submit, disabled = false, selection = false, showCancel = true }: { onCancel: () => void; submit: string; disabled?: boolean; selection?: boolean; showCancel?: boolean }) { return <div className={`gap-(--primitives-spacing-4) ${selection ? "mt-(--primitives-spacing-4) grid grid-cols-2 md:flex md:justify-end" : "flex justify-end"}`}>{showCancel && <Button type="button" variant="outline" size="xs" disabled={disabled} onClick={onCancel}>Cancel</Button>}<Button type="submit" size="xs" disabled={disabled}>{submit}</Button></div>; }
function BillingLines({ address }: { address: BillingAddress }) { return <div className={`${body} ${muted}`}><div>{address.street}{address.line2 ? `, ${address.line2}` : ""}</div><div>{address.city}, {address.state} {address.zip}</div></div>; }
function AddressLines({ address }: { address: Address }) { return <div className={body}><div className={label}>{address.first} {address.last}</div><div className={muted}>{address.street}{address.line2 ? `, ${address.line2}` : ""}</div><div className={muted}>{address.city}, {address.state} {address.zip}</div></div>; }
function formatPhone(event: ChangeEvent<HTMLInputElement>) {
  const input = event.currentTarget;
  const digitsBeforeCaret = input.value.slice(0, input.selectionStart ?? input.value.length).replace(/\D/g, "").length;
  const digits = input.value.replace(/\D/g, "").slice(0, 10);
  input.value = digits.length > 6 ? `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}` : digits.length > 3 ? `(${digits.slice(0, 3)}) ${digits.slice(3)}` : digits.length ? `(${digits}` : "";
  let position = 0;
  let count = 0;
  while (position < input.value.length && count < digitsBeforeCaret) {
    if (/\d/.test(input.value[position])) count++;
    position++;
  }
  input.setSelectionRange(position, position);
}
function phoneKeyDown(event: KeyboardEvent<HTMLInputElement>) {
  const input = event.currentTarget;
  const start = input.selectionStart;
  if (start === null || start !== input.selectionEnd) return;
  if (event.key === "Backspace" && start > 0 && /[^\d]/.test(input.value[start - 1])) {
    let previous = start - 1;
    while (previous > 0 && /[^\d]/.test(input.value[previous])) previous--;
    if (/\d/.test(input.value[previous])) input.setSelectionRange(previous, start);
  } else if (event.key === "Delete" && start < input.value.length && /[^\d]/.test(input.value[start])) {
    let next = start;
    while (next < input.value.length && /[^\d]/.test(input.value[next])) next++;
    if (next < input.value.length) input.setSelectionRange(start, next + 1);
  }
}
export function Checkout({ onConfirm }: { onConfirm: (order: ConfirmedOrder) => void }) {
  const { loggedIn, userId, email: accountEmail } = useAuth();
  const contactKey = `mood-checkout-contact:${userId ?? "guest"}`;
  const [contact, setContact] = useState<{ email: string; phone: string } | null>(() => {
    try {
      const stored = JSON.parse(sessionStorage.getItem(contactKey) ?? "null");
      if (stored && typeof stored.email === "string" && typeof stored.phone === "string") return stored;
    } catch { /* Storage can be unavailable. */ }
    return null;
  });
  const [editingContact, setEditingContact] = useState(loggedIn && !contact);
  function saveContact(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const next = { email: String(data.get("contact-email") ?? "").trim(), phone: String(data.get("contact-phone") ?? "").trim() };
    setContact(next);
    try { sessionStorage.setItem(contactKey, JSON.stringify(next)); } catch { /* Continue in memory. */ }
    setEditingContact(false);
  }
  const [deliveryEstimate] = useState(() => estimatedDelivery());
  const entries = useBagEntries();
  const total = entries.reduce((sum, entry) => sum + (PRODUCTS.find(p => p.id === entry.productId)?.priceCents ?? 0) * entry.quantity, 0);
  const { addresses, defaultAddressId, addAddress: saveAddress, setDefaultAddressId, pending: addressPending, error: addressError, clearError: clearAddressError } = useAddresses();
  const defaultAddress = addresses.findIndex(item => item.id === defaultAddressId);
  const initialIndex = defaultAddress < 0 ? 0 : defaultAddress;
  const [addressId, setAddressId] = useState<string | undefined>(addresses[initialIndex]?.id); const [addressDraft, setAddressDraft] = useState(initialIndex);
  const addressIndex = addresses.findIndex(item => item.id === addressId);
  const { cards, defaultCardId, addCard: saveCard, setDefaultCardId, pending: cardPending, error: cardError, clearError: clearCardError } = usePaymentMethods();
  const initialCardIndex = Math.max(0, cards.findIndex(item => item.id === defaultCardId));
  const [cardId, setCardId] = useState<string | undefined>(cards[initialCardIndex]?.id); const [cardDraft, setCardDraft] = useState(initialCardIndex);
  const cardIndex = cards.findIndex(item => item.id === cardId);
  const defaultCard = cards.findIndex(item => item.id === defaultCardId);
  const [makeAddressDefault, setMakeAddressDefault] = useState(true); const [makeCardDefault, setMakeCardDefault] = useState(true);
  const { pathname, open, back, finish } = useViewNavigation("/checkout");
  const addressMode: Mode = pathname === "/checkout/shipping" ? "change" : pathname === "/checkout/shipping/new" ? "add" : "summary";
  const cardMode: Mode = pathname === "/checkout/payment" ? "change" : pathname === "/checkout/payment/new" ? "add" : "summary";
  function setAddressMode(mode: Mode) { if (mode === "summary") finish(); else open(mode === "change" ? "/checkout/shipping" : "/checkout/shipping/new"); }
  function setCardMode(mode: Mode) { if (mode === "summary") finish(); else open(mode === "change" ? "/checkout/payment" : "/checkout/payment/new"); }
  const [sameBilling, setSameBilling] = useState(true);
  useEffect(() => {
    if (cardMode !== "add") return;
    return () => { setSameBilling(true); };
  }, [cardMode]);
  const address = addresses[addressIndex]; const card = cards[cardIndex];
  async function addAddress(event: FormEvent<HTMLFormElement>) { event.preventDefault(); const f = new FormData(event.currentTarget); const value = (key: string) => String(f.get(key) ?? "").trim(); const id = crypto.randomUUID(); if (await saveAddress({ id, first: value("first"), last: value("last"), name: value("address-name"), street: value("address-street"), line2: value("address-line2"), city: value("address-city"), state: value("address-state"), zip: value("address-zip") }, f.has("default-address"))) { setAddressId(id); setAddressMode("summary"); } }
  async function addCard(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const f = new FormData(event.currentTarget);
    const value = (key: string) => String(f.get(key) ?? "").trim();
    const digits = value("card-number").replace(/\D/g, "");
    const id = crypto.randomUUID();
    const detected = identifyCard(digits);
    const billingAddress: BillingAddress = sameBilling && address
      ? { street: address.street, line2: address.line2, city: address.city, state: address.state, zip: address.zip }
      : { street: value("billing-street"), line2: value("billing-line2"), city: value("billing-city"), state: value("billing-state"), zip: value("billing-zip") };
    if (await saveCard({ id, brand: detected?.niceType ?? "Card", type: detected?.type, last4: digits.slice(-4), billingAddress }, f.has("default-card"))) { setCardId(id); setCardMode("summary"); }
  }
  return <div className="mx-auto w-full max-w-(--semantics-layout-desktop-content-max-width-658) px-(--semantics-layout-mobile-grid-margin) md:px-0 pb-(--primitives-spacing-32)">
    <h1 className="m-0 py-(--primitives-spacing-4) font-sans [font-weight:var(--semantics-typography-heading-font-weight)] text-(length:--semantics-typography-heading-heading-xl-font-size) leading-(--semantics-typography-heading-heading-xl-lh-tight) tracking-(--semantics-typography-heading-heading-xl-tracking-tight)">Checkout</h1>
    <p className={`${body} m-0 mb-(--primitives-spacing-4) [color:var(--semantics-colors-foreground-subtle-on-subtlest)]`}>This is a demo. No payments will be processed. {!loggedIn && "Guest details are saved for this tab only."}</p>
    <section aria-labelledby="contact-heading">
      <div className="flex w-full items-center justify-between gap-(--primitives-spacing-2) md:max-w-[20.0625rem]"><h2 id="contact-heading" className={heading}>{!contact && !editingContact ? "Add contact information" : "Contact information"}</h2>{contact && !editingContact && <button type="button" className={actionClass} onClick={() => setEditingContact(true)}>Change<span className="sr-only"> contact information</span></button>}</div>
      {editingContact ? <form className="mt-(--primitives-spacing-2) flex flex-col gap-(--primitives-spacing-4)" onSubmit={saveContact}>
        <div className="grid gap-(--primitives-spacing-4) md:grid-cols-2"><Field label="Email" htmlFor="contact-email"><Input id="contact-email" name="contact-email" type="email" autoComplete="email" required defaultValue={contact?.email ?? accountEmail ?? ""} placeholder="Enter your email" /></Field><Field label="Phone number" htmlFor="contact-phone" optional><Input id="contact-phone" name="contact-phone" type="text" inputMode="tel" autoComplete="tel" defaultValue={contact?.phone ?? ""} placeholder="(000) 000-0000" pattern="\([0-9]{3}\) [0-9]{3}-[0-9]{4}" title="Enter a 10-digit phone number." onChange={formatPhone} onKeyDown={phoneKeyDown} /></Field></div>
        <Actions onCancel={() => setEditingContact(false)} submit="Confirm contact information" showCancel={Boolean(contact) || !loggedIn} />
      </form> : contact ? <div className={`${cardClass} ${label} mt-(--primitives-spacing-2) flex w-full flex-col gap-(--primitives-spacing-2) md:max-w-[20.0625rem] [background-color:var(--semantics-colors-background-subtle)] [border-color:var(--semantics-colors-border-transparent)]`}><div className="flex items-start gap-(--primitives-spacing-1)"><Icon name="mail" size={iconBox16} aria-hidden="true" /><span className="min-w-0 break-all">{contact.email}</span></div>{contact.phone && <div className="flex items-start gap-(--primitives-spacing-1)"><Icon name="phone" size={iconBox16} aria-hidden="true" /><span>{contact.phone}</span></div>}</div> : <div className="mt-(--primitives-spacing-2) flex flex-col items-center gap-(--primitives-spacing-8)"><div className="flex w-full flex-col items-center"><img src="/checkout-contact-empty.webp" alt="" className="size-(--primitives-spacing-out-of-scale-30) object-contain" /><PageHeader title="No contact information added" titleAs="h3" description="Add your contact information to continue with your order." className="items-center pt-(--primitives-spacing-8) text-center md:pt-(--primitives-spacing-8)" /></div><Button variant="outline" size="xs" leadingIcon="plus" onClick={() => setEditingContact(true)}>Add contact information</Button></div>}
      <Divider />
    </section>
    <section aria-labelledby="shipping-heading"><div className="flex w-full items-center justify-between gap-(--primitives-spacing-2) md:max-w-[20.0625rem]"><h2 id="shipping-heading" className={heading}>{addressMode === "summary" ? "Shipping address" : addressMode === "change" ? "Change shipping address" : "Add new address"}</h2>{addressMode === "summary" && address && <button type="button" className={actionClass} onClick={() => { setAddressDraft(addressIndex); setMakeAddressDefault(defaultAddress === addressIndex); setAddressMode("change"); }}>Change<span className="sr-only"> shipping address</span></button>}</div>{addressError && <FormAlert className="mt-(--primitives-spacing-2)">{addressError}</FormAlert>}
      {addressMode === "summary" && !address ? <div className="mt-(--primitives-spacing-2)"><AddressEmptyState titleAs="h3" buttonSize="xs" description="Add a shipping address to continue with your order." onAdd={() => setAddressMode("add")} /></div> : addressMode === "summary" ? <div className={`${cardClass} mt-(--primitives-spacing-2) w-full md:max-w-[20.0625rem] [background-color:var(--semantics-colors-background-subtle)] [border-color:var(--semantics-colors-border-transparent)]`}><div className="flex items-center gap-(--primitives-spacing-1)"><span className={labelLarge}>{address.name}</span>{addressIndex === defaultAddress && <Badge />}</div><div className="mt-(--primitives-spacing-2) flex items-start gap-(--primitives-spacing-1)"><Icon name="map-pin" size={iconBox16} aria-hidden="true" /><AddressLines address={address} /></div><div className="mt-(--primitives-spacing-2) flex items-start gap-(--primitives-spacing-1)"><Icon name="truck" size={iconBox16} aria-hidden="true" /><div className={body}><div className={label}>Standard shipping</div><div>Estimated delivery: {deliveryEstimate}</div></div></div></div> : addressMode === "change" ? <form className="mt-(--primitives-spacing-2) flex flex-col gap-(--primitives-spacing-4)" onSubmit={async e => { e.preventDefault(); const selected = addresses[addressDraft]; if (!selected || (makeAddressDefault && selected.id !== defaultAddressId && !await setDefaultAddressId(selected.id))) return; setAddressId(selected.id); setAddressMode("summary"); }}><div className="grid gap-(--primitives-spacing-4) md:grid-cols-2">{addresses.map((item, i) => <div key={i} className={`${cardClass} min-h-[9.1875rem] ${i === addressDraft ? "[background-color:var(--semantics-colors-background-subtle)] [border-color:var(--semantics-colors-border-transparent)]" : "[border-color:var(--semantics-colors-border-default)]"}`}><label className="flex cursor-pointer items-start gap-(--primitives-spacing-4)"><RadioToggle name="address-choice" checked={addressDraft === i} onChange={() => { setAddressDraft(i); setMakeAddressDefault(defaultAddress === i); }} /><div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-(--primitives-spacing-1)"><span className={labelLarge}>{item.name}</span>{i === defaultAddress && <Badge />}</div><div className="mt-(--primitives-spacing-2)"><AddressLines address={item} /></div></div></label>{i === addressDraft && i !== defaultAddress && <div className="mt-(--primitives-spacing-2) flex"><Checkbox className="gap-(--primitives-spacing-4)" checked={makeAddressDefault} onChange={e => setMakeAddressDefault(e.target.checked)}><span className={body}>Set as default shipping address</span></Checkbox></div>}</div>)}</div><button type="button" className={`${actionClass} inline-flex items-center gap-(--primitives-spacing-1) self-center`} onClick={() => setAddressMode("add")}><Icon name="plus" size={iconBox16} aria-hidden="true" /> <span>Add new address</span></button><Actions onCancel={() => { clearAddressError(); back(); }} submit="Use this address" disabled={addressPending} selection /></form> : <ValidationForm className="mt-(--primitives-spacing-2) flex flex-col gap-(--primitives-spacing-4)" onSubmit={addAddress}><div className="grid gap-(--primitives-spacing-4) md:grid-cols-2"><AddressFields prefix="address" contact firstId="first" lastId="last" /></div>{addresses.length > 0 && <Checkbox name="default-address"><span className={body}>Set as default shipping address</span></Checkbox>}<Actions onCancel={() => { clearAddressError(); back(addresses.length ? "/checkout/shipping" : "/checkout"); }} submit="Save and use address" disabled={addressPending} /></ValidationForm>}
      <Divider /></section>
    <section aria-labelledby="payment-heading"><div className="flex w-full items-center justify-between gap-(--primitives-spacing-2) md:max-w-[20.0625rem]"><h2 id="payment-heading" className={heading}>{cardMode === "summary" ? "Payment method" : cardMode === "change" ? "Change payment method" : "Add new card"}</h2>{cardMode === "summary" && card && <button type="button" className={actionClass} onClick={() => { setCardDraft(cardIndex); setMakeCardDefault(defaultCard === cardIndex); setCardMode("change"); }}>Change<span className="sr-only"> payment method</span></button>}</div>{cardError && <FormAlert className="mt-(--primitives-spacing-2)">{cardError}</FormAlert>}
      {cardMode === "summary" && !card ? <div className="mt-(--primitives-spacing-2)"><PaymentEmptyState titleAs="h3" buttonSize="xs" description="Add a payment method to continue with your order." onAdd={() => { setSameBilling(true); setCardMode("add"); }} /></div> : cardMode === "summary" ? <div className={`${cardClass} mt-(--primitives-spacing-2) w-full md:max-w-[20.0625rem] [background-color:var(--semantics-colors-background-subtle)] [border-color:var(--semantics-colors-border-transparent)]`}><div className="flex items-center gap-(--primitives-spacing-1)"><Icon name="credit-card" size={iconBox16} aria-hidden="true" /><span className={label}>{card.brand} ····{card.last4}</span>{cardIndex === defaultCard && <Badge />}</div><div className="mt-(--primitives-spacing-2) border-t-(length:--primitives-stroke-width-stroke-0-75) [border-color:var(--semantics-colors-border-default)] pt-(--primitives-spacing-2)"><div className={label}>Billing address</div><BillingLines address={card.billingAddress} /></div></div> : cardMode === "change" ? <form className="mt-(--primitives-spacing-2) flex flex-col gap-(--primitives-spacing-4)" onSubmit={async e => { e.preventDefault(); const selected = cards[cardDraft]; if (!selected || (makeCardDefault && selected.id !== defaultCardId && !await setDefaultCardId(selected.id))) return; setCardId(selected.id); setCardMode("summary"); }}><div className="grid gap-(--primitives-spacing-4) md:grid-cols-2">{cards.map((item, i) => <div key={i} className={`${cardClass} min-h-[4.9375rem] ${i === cardDraft ? "[background-color:var(--semantics-colors-background-subtle)] [border-color:var(--semantics-colors-border-transparent)]" : "[border-color:var(--semantics-colors-border-default)]"}`}><label className="flex cursor-pointer items-center gap-(--primitives-spacing-4)"><RadioToggle name="card-choice" checked={cardDraft === i} onChange={() => { setCardDraft(i); setMakeCardDefault(defaultCard === i); }} /><span className="flex min-w-0 flex-1 flex-wrap items-center gap-(--primitives-spacing-1)">{item.type && <CardBrand brand={creditCardType.getTypeInfo(item.type)} />}<span className={`${label} min-w-0 truncate`}>{item.brand} ····{item.last4}</span>{i === defaultCard && <Badge />}</span></label>{i === cardDraft && i !== defaultCard && <div className="mt-(--primitives-spacing-2) flex"><Checkbox className="gap-(--primitives-spacing-4)" checked={makeCardDefault} onChange={e => setMakeCardDefault(e.target.checked)}><span className={body}>Set as default payment method</span></Checkbox></div>}</div>)}</div><button type="button" className={`${actionClass} inline-flex items-center gap-(--primitives-spacing-1) self-center`} onClick={() => { setSameBilling(true); setCardMode("add"); }}><Icon name="plus" size={iconBox16} aria-hidden="true" /> <span>Add new card</span></button><Actions onCancel={() => { clearCardError(); back(); }} submit="Use this card" disabled={cardPending} selection /></form> : <ValidationForm className="mt-(--primitives-spacing-2) flex flex-col gap-(--primitives-spacing-4)" onSubmit={addCard}><PaymentCardFields />{cards.length > 0 && <Checkbox name="default-card"><span className={body}>Set as default payment method</span></Checkbox>}{address && <div className="flex flex-col gap-(--primitives-spacing-4)"><Checkbox checked={sameBilling} onChange={e => setSameBilling(e.target.checked)}><span className={body}>Use shipping address as billing address</span></Checkbox>{sameBilling && <div className={`${cardClass} w-full md:max-w-[20.0625rem] [background-color:var(--semantics-colors-background-subtle)] [border-color:var(--semantics-colors-border-transparent)]`}><div><div className="flex flex-wrap items-center gap-(--primitives-spacing-1)"><span className={label}>Shipping address</span>{addressIndex === defaultAddress && <Badge />}</div><BillingLines address={address} /></div></div>}</div>}{(!address || !sameBilling) && <div className="grid gap-(--primitives-spacing-4) md:grid-cols-2"><AddressFields prefix="billing" /></div>}<Actions onCancel={() => { clearCardError(); back(cards.length ? "/checkout/payment" : "/checkout"); }} submit="Save and use card" disabled={cardPending} /></ValidationForm>}
      <Divider /></section>
    <section aria-label="Order summary" className={labelLarge}><div className="flex justify-between"><span>Subtotal</span><span>{money(total)}</span></div><div className="mt-(--primitives-spacing-2) flex justify-between"><span>Shipping</span><span>Free</span></div><Divider /><div className="flex justify-between [font-weight:var(--semantics-typography-heading-font-weight)] text-(length:--semantics-typography-heading-heading-lg-font-size) leading-(--semantics-typography-heading-heading-lg-lh-tight) tracking-(--semantics-typography-heading-heading-lg-tracking-tight)"><span>Total</span><span>{money(total)}</span></div><div className="mt-(--primitives-spacing-8) flex justify-center"><Button size="lg" className="w-full md:max-w-[22.375rem]" disabled={entries.length === 0 || !contact || editingContact || !address || !card || addressMode !== "summary" || cardMode !== "summary"} onClick={() => { if (!contact) return; try { sessionStorage.removeItem(contactKey); } catch { /* Storage can be unavailable. */ } onConfirm({ contact: { ...contact }, deliveryEstimate, id: crypto.randomUUID().slice(0, 8).toUpperCase(), items: entries.flatMap(entry => { const product = PRODUCTS.find(p => p.id === entry.productId); return product ? [{ id: product.id, name: product.name, src: product.src, priceCents: product.priceCents, quantity: entry.quantity }] : []; }), address: { ...address }, card: { ...card }, total }); }}>Confirm and pay</Button></div></section>
  </div>;
}
