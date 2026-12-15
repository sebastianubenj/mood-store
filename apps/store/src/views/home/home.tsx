import { PageLoading } from "@/components/ui/page-loading";
import { StoreImage } from "@/components/store-image";
import { lazy, Suspense, useCallback, useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { Button, FormAlert, PageHeader } from "@weaveui/ds";
import {
  Navigation,
  NavigationBagTrigger,
  NavigationLink,
  NavigationMenuLink,
  NavigationSearchTrigger,
  NavigationSection,
} from "@weaveui/ds";
import { useAuth } from "@/lib/auth-context";
import { addProductToBag, useBag, useBagUnitCount } from "@/lib/bag";
import { PRODUCTS, type HomeProduct } from "@/lib/catalog";
import { HomeProducts } from "@/patterns/home-products/home-products";
import { NavigationBagLoaded } from "@/components/ui/navigation-bag-loaded";
import { HomeFooter } from "./home-footer";
import type { ConfirmedOrder } from "@/views/order-confirmed/order-confirmed";

const ContactUs = lazy(() => import("@/views/contact-us/contact-us").then(({ ContactUs }) => ({ default: ContactUs })));
const Warranty = lazy(() => import("@/views/warranty/warranty").then(({ Warranty }) => ({ default: Warranty })));
const ReturnsRefunds = lazy(() => import("@/views/returns-refunds/returns-refunds").then(({ ReturnsRefunds }) => ({ default: ReturnsRefunds })));
const ShippingDelivery = lazy(() => import("@/views/shipping-delivery/shipping-delivery").then(({ ShippingDelivery }) => ({ default: ShippingDelivery })));
const ProductSetup = lazy(() => import("@/views/product-setup/product-setup").then(({ ProductSetup }) => ({ default: ProductSetup })));
const OurStory = lazy(() => import("@/views/our-story/our-story").then(({ OurStory }) => ({ default: OurStory })));
const Faqs = lazy(() => import("@/views/faqs/faqs").then(({ Faqs }) => ({ default: Faqs })));
const CareMaintenance = lazy(() => import("@/views/care-maintenance/care-maintenance").then(({ CareMaintenance }) => ({ default: CareMaintenance })));
const ProductDetailContent = lazy(() => import("@/patterns/product-detail-content/product-detail-content").then(({ ProductDetailContent }) => ({ default: ProductDetailContent })));
const Bag = lazy(() => import("@/views/bag/bag").then(({ Bag }) => ({ default: Bag })));
const CheckoutEntry = lazy(() => import("@/views/checkout-entry/checkout-entry").then(({ CheckoutEntry }) => ({ default: CheckoutEntry })));
const Checkout = lazy(() => import("@/views/checkout/checkout").then(({ Checkout }) => ({ default: Checkout })));
const PaymentMethods = lazy(() => import("@/views/payment-methods/payment-methods").then(({ PaymentMethods }) => ({ default: PaymentMethods })));
const GettingStarted = lazy(() => import("@/views/getting-started/getting-started").then(({ GettingStarted }) => ({ default: GettingStarted })));
const CreativeWorkflows = lazy(() => import("@/views/creative-workflows/creative-workflows").then(({ CreativeWorkflows }) => ({ default: CreativeWorkflows })));
const BehindTheDesign = lazy(() => import("@/views/behind-the-design/behind-the-design").then(({ BehindTheDesign }) => ({ default: BehindTheDesign })));
const OurPhilosophy = lazy(() => import("@/views/our-philosophy/our-philosophy").then(({ OurPhilosophy }) => ({ default: OurPhilosophy })));
const SavedAddresses = lazy(() => import("@/views/saved-addresses/saved-addresses").then(({ SavedAddresses }) => ({ default: SavedAddresses })));
const OrderConfirmed = lazy(() => import("@/views/order-confirmed/order-confirmed").then(({ OrderConfirmed }) => ({ default: OrderConfirmed })));

interface ProductGroup {
  heading: string;
  productIds: string[];
}

const groups = {
  synths: {
    heading: "Synths & Samplers",
    productIds: ["sp-16", "a01", "gx-24", "sp-40"],
  },
  controllers: {
    heading: "Controllers & Mixers",
    productIds: ["fx-32", "mx-4"],
  },
  recording: {
    heading: "Mics & Recorders",
    productIds: ["mk-20", "fx-mic", "ar-4"],
  },
  speakers: {
    heading: "Speakers",
    productIds: ["sp-12"],
  },
} satisfies Record<string, ProductGroup>;

type HomeMenu = { label: string } & (
  | { groups: ProductGroup[]; links?: never }
  | { links: string[]; groups?: never }
);

const menus: HomeMenu[] = [
  { label: "Products", groups: Object.values(groups) },
  {
    label: "Discover",
    links: ["Creative workflows", "Behind the design"],
  },
  {
    label: "Learn",
    links: ["Getting started", "Product setup", "Care & maintenance"],
  },
  {
    label: "Support",
    links: ["FAQs", "Shipping & delivery", "Returns & refunds", "Warranty", "Contact us"],
  },
  {
    label: "About",
    links: ["Our story", "Our philosophy"],
  },
];

function MenuContent({
  menu,
  onSelect,
  onNavigate,
}: {
  menu: HomeMenu;
  onSelect: (id: string) => void;
  onNavigate?: (path: string) => void;
}) {
  const links = menu.links?.map((label) => (
    <NavigationMenuLink
      key={label}
      href={label === "Contact us" ? "/support/contact-us" : label === "Warranty" ? "/support/warranty" : label === "Returns & refunds" ? "/support/returns-refunds" : label === "Shipping & delivery" ? "/support/shipping-delivery" : label === "Product setup" ? "/learn/product-setup" : label === "Our story" ? "/about/our-story" : label === "Our philosophy" ? "/about/our-philosophy" : label === "Behind the design" ? "/discover/behind-the-design" : label === "Creative workflows" ? "/discover/creative-workflows" : label === "Getting started" ? "/learn/getting-started" : label === "Care & maintenance" ? "/learn/care-maintenance" : label === "FAQs" ? "/support/faqs" : "#"}
      onClick={(event) => {
        const href = event.currentTarget.getAttribute("href");
        if (!href || href === "#") { event.preventDefault(); return; }
        if (!onNavigate || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
        event.preventDefault();
        onNavigate(href);
      }}
    >
      {label}
    </NavigationMenuLink>
  ));

  return (
    <>
      <div className="contents md:hidden">
        {menu.groups ? (
          <ProductLinks groups={menu.groups} onSelect={onSelect} mobile />
        ) : (
          <NavigationSection>{links}</NavigationSection>
        )}
      </div>
      <div className="hidden md:contents">
        {menu.groups ? (
          <ProductLinks groups={menu.groups} onSelect={onSelect} />
        ) : (
          <NavigationSection heading={menu.label}>
            {links}
          </NavigationSection>
        )}
      </div>
    </>
  );
}

function ProductLinks({
  groups: sections,
  onSelect,
  mobile = false,
}: {
  groups: ProductGroup[];
  onSelect: (id: string) => void;
  mobile?: boolean;
}) {
  return sections.map((group) => (
    <NavigationSection
      key={group.heading}
      heading={group.heading}
      size={mobile || group.heading === groups.synths.heading ? "lg" : "sm"}
      className={mobile ? "px-0 first:mt-(--primitives-spacing-4) last:mb-(--primitives-spacing-12) [&>h2]:px-(--primitives-spacing-8)" : undefined}
    >
      {group.productIds.flatMap((id) => {
        const product = PRODUCTS.find((candidate) => candidate.id === id);
        return product
          ? [
              <NavigationMenuLink
                key={id}
                href={`/products/${id}`}
                onClick={(event) => {
                  if (
                    event.metaKey ||
                    event.ctrlKey ||
                    event.shiftKey ||
                    event.altKey
                  )
                    return;
                  event.preventDefault();
                  onSelect(id);
                }}
              >
                {product.name}
              </NavigationMenuLink>,
            ]
          : [];
      })}
    </NavigationSection>
  ));
}

export interface HomeProps {
  onNavigate?: (path: string) => void;
  pageLoading?: boolean;
  onReview?: () => void;
  showContactUs?: boolean;
  showWarranty?: boolean;
  showReturnsRefunds?: boolean;
  showShippingDelivery?: boolean;
  showProductSetup?: boolean;
  showOurStory?: boolean;
  showFaqs?: boolean;
  showCareMaintenance?: boolean;
  showGettingStarted?: boolean;
  showCreativeWorkflows?: boolean;
  showBehindTheDesign?: boolean;
  showPhilosophy?: boolean;
  showBag?: boolean;
  showCheckout?: boolean;
  onCheckout?: () => void;
  showCheckoutEntry?: boolean;
  onCheckoutLogin?: import("@weaveui/ds").LoginProps["onSubmit"];
  onContinueAsGuest?: () => void;
  showSavedAddresses?: boolean;
  showPaymentMethods?: boolean;
  onPaymentMethods?: () => void;
  onSavedAddresses?: () => void;
  onConfirm?: (order: ConfirmedOrder) => void;
  confirmedOrder?: ConfirmedOrder;
  onContinueShopping?: () => void;
  product?: HomeProduct;
  onSelectProduct?: (id: string) => void;
}

export function Home({ onNavigate, pageLoading = false, showContactUs = false, showWarranty = false, showReturnsRefunds = false, showShippingDelivery = false, showProductSetup = false, showOurStory = false, showFaqs = false, showCareMaintenance = false, showGettingStarted = false, showCreativeWorkflows = false, showBehindTheDesign = false, showPhilosophy = false, onReview, product, onSelectProduct, showBag = false, showCheckout = false, showCheckoutEntry = false, onCheckoutLogin, onContinueAsGuest, showSavedAddresses = false, showPaymentMethods = false, onPaymentMethods, onSavedAddresses, onCheckout, onConfirm, confirmedOrder, onContinueShopping }: HomeProps) {
  const { loggedIn, logOut, error } = useAuth();
  const bagItems = useBag();
  const bagUnitCount = useBagUnitCount();
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState<string | null>(null);
  const renderLoadedBag = useCallback((device: "desktop" | "mobile", profile: ReactNode) => (
    <NavigationBagLoaded device={device} profile={profile} items={bagItems} title="Bag" reviewLabel="Review bag" onReview={() => { setOpen(false); setValue(null); onReview?.(); }} />
  ), [bagItems, onReview]);
  const [search, setSearch] = useState("");
  const searchInputRef = useRef<HTMLInputElement>(null);
  const query = search.trim().toLocaleLowerCase();
  const results = query ? PRODUCTS.filter((product) => product.name.toLocaleLowerCase().includes(query)) : [];
  const [destination, setDestination] = useState<{ id: string } | null>(null);

  const pendingNavigation = useRef<(() => void) | null>(null);
  useEffect(() => () => { pendingNavigation.current?.(); }, []);

  function closeMenuThen(action: () => void) {
    // Keep the current page mounted until the desktop panel finishes closing.
    pendingNavigation.current?.();
    const panel = document.querySelector<HTMLElement>('[data-slot="navigation-panel"]');
    const shouldAnimate = Boolean(value && panel && window.matchMedia("(min-width: 768px)").matches && !window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    if (!shouldAnimate || !panel) {
      setOpen(false);
      setValue(null);
      action();
      return;
    }
    let done = false;
    function cleanup() {
      window.clearTimeout(timer);
      panel?.removeEventListener("transitionend", finish);
      pendingNavigation.current = null;
    }
    function finish(event?: TransitionEvent) {
      if (event && (event.target !== panel || event.propertyName !== "clip-path")) return;
      if (done) return;
      done = true;
      cleanup();
      action();
    }
    pendingNavigation.current = cleanup;
    panel.addEventListener("transitionend", finish);
    // Fallback if the browser suppresses the transition event.
    const duration = getComputedStyle(panel).getPropertyValue("--semantics-motion-duration-320").trim();
    const durationMs = duration.endsWith("ms") ? parseFloat(duration) : parseFloat(duration) * 1000;
    const timer = window.setTimeout(finish, (Number.isFinite(durationMs) ? durationMs : 320) + 100);
    setOpen(false);
    setValue(null);
  }

  function navigateFromMenu(path: string) {
    closeMenuThen(() => onNavigate?.(path));
  }

  function selectProduct(id: string) {
    closeMenuThen(() => {
      if (onSelectProduct) onSelectProduct(id);
      else setDestination({ id });
    });
  }

  useEffect(() => {
    if (!destination) return;
    const product = document.getElementById(`product-${destination.id}`);
    product?.scrollIntoView({ block: "start" });
    product?.focus({ preventScroll: true });
  }, [destination]);

  return (
    <>
      <Navigation
        logoHref="/"
        logoLabel="Home"
        searchLabel="Search"
        clearSearchLabel="Clear search"
        searchValue={search}
        searchInputRef={searchInputRef}
        onSearchValueChange={setSearch}
        searchResults={results.length > 0 ? (
          <section aria-label="Search results" className="mt-(--primitives-spacing-4) w-full">
            <h2 className="m-0 font-sans [font-weight:var(--semantics-typography-body-font-weight)] text-(length:--semantics-typography-label-label-sm-font-size) leading-(--semantics-typography-label-label-sm-lh-snug) tracking-(--semantics-typography-label-label-sm-tracking-0-125) [color:var(--semantics-colors-foreground-subtle-on-subtlest)]">Search results</h2>
            <ul className="m-0 mt-(--primitives-spacing-4) flex list-none flex-col gap-(--primitives-spacing-4) p-0">
              {results.map((product) => (
                <li key={product.id}>
                  <a href={`/products/${product.id}`} onClick={(event) => {
                    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
                    event.preventDefault();
                    selectProduct(product.id);
                  }} className="relative flex w-full items-center gap-(--primitives-spacing-2) no-underline [color:var(--semantics-colors-foreground-default)] hover:[background-color:var(--semantics-colors-interaction-secondary-hover)] outline-none after:pointer-events-none after:absolute after:hidden after:content-[''] after:[inset:calc(-1*(var(--primitives-spacing-out-of-scale-0-75)+var(--primitives-ring-focus-width-ring-2)))] after:[border:var(--primitives-ring-focus-width-ring-2)_solid_var(--semantics-colors-border-highlight)] after:[border-radius:var(--primitives-radius-rounded-sm)] focus-visible:after:block">
                    <StoreImage src={product.src} alt="" className="size-(--primitives-spacing-12) shrink-0 object-contain [background-color:var(--semantics-colors-background-subtle)]" />
                    <span className="font-sans [font-weight:var(--semantics-typography-label-font-weight)] text-(length:--semantics-typography-label-label-lg-font-size) leading-(--semantics-typography-button-button-lg-lh-snug) tracking-(--semantics-typography-label-label-lg-tracking-0-125)">{product.name}</span>
                  </a>
                </li>
              ))}
            </ul>
          </section>
        ) : query ? (
          <section aria-live="polite" className="mt-(--primitives-spacing-4) flex w-full flex-col items-center gap-(--primitives-spacing-8) text-center">
            <div className="flex w-full flex-col items-center">
              <div className="relative size-(--primitives-spacing-out-of-scale-30) overflow-hidden">
                <StoreImage src="/search-empty.png" alt="" className="absolute top-[-9.49%] left-[-9.49%] size-[118.98%] max-w-none" />
              </div>
              <PageHeader title="No results found" titleAs="h2" description={`We couldn't find any products matching "${search.trim()}".`} className="pt-(--primitives-spacing-8) md:pt-(--primitives-spacing-8) md:[&_[data-slot=title]]:[font-weight:var(--semantics-typography-heading-font-weight)] md:[&_[data-slot=title]]:text-(length:--semantics-typography-heading-heading-xl-font-size) md:[&_[data-slot=title]]:leading-(--semantics-typography-heading-heading-xl-lh-tight) md:[&_[data-slot=title]]:tracking-(--semantics-typography-heading-heading-xl-tracking-tight) [&_[data-slot=description]]:text-(length:--semantics-typography-body-body-md-font-size) [&_[data-slot=description]]:leading-(--semantics-typography-body-body-md-lh-normal) [&_[data-slot=description]]:tracking-(--semantics-typography-body-body-md-tracking-tight) [&_[data-slot=description]]:[color:var(--semantics-colors-foreground-subtle-on-subtlest)] md:[&_[data-slot=description]]:text-(length:--semantics-typography-body-body-lg-font-size) md:[&_[data-slot=description]]:leading-(--semantics-typography-body-body-lg-lh-normal) md:[&_[data-slot=description]]:tracking-(--semantics-typography-body-body-lg-tracking-tight)" />
              <p className="m-0 mt-(--primitives-spacing-4) font-sans [font-weight:var(--semantics-typography-body-font-weight)] text-(length:--semantics-typography-body-body-md-font-size) leading-(--semantics-typography-body-body-md-lh-normal) tracking-(--semantics-typography-body-body-md-tracking-tight) md:text-(length:--semantics-typography-body-body-lg-font-size) md:leading-(--semantics-typography-body-body-lg-lh-normal) md:tracking-(--semantics-typography-body-body-lg-tracking-tight)">Try a different search term.</p>
            </div>
            <Button variant="outline" size="md" onClick={() => { setSearch(""); searchInputRef.current?.focus(); }}>Clear search</Button>
          </section>
        ) : null}
        menuLabel="Menu"
        closeLabel="Close"
        backLabel="Back"
        open={open}
        onOpenChange={setOpen}
        value={value}
        onValueChange={setValue}
        menu={
          <NavigationSection>
            {menus.map((menu) => (
              <NavigationMenuLink
                key={menu.label}
                href="#products"
                submenu={<MenuContent menu={menu} onSelect={selectProduct} onNavigate={onNavigate ? navigateFromMenu : undefined} />}
              >
                {menu.label}
              </NavigationMenuLink>
            ))}
          </NavigationSection>
        }
      >
        {menus.map((menu) => (
          <NavigationLink
            key={menu.label}
            value={menu.label.toLowerCase()}
            menuOnly
            menu={<MenuContent menu={menu} onSelect={selectProduct} onNavigate={onNavigate ? navigateFromMenu : undefined} />}
            menuLabel={`${menu.label} menu`}
          >
            {menu.label}
          </NavigationLink>
        ))}
        <NavigationSearchTrigger />
        <NavigationBagTrigger
          aria-label="Bag"
          signInHref="/login"
          loggedIn={loggedIn}
          onPaymentMethods={onPaymentMethods ? () => { setOpen(false); setValue(null); onPaymentMethods(); } : undefined}
          onSavedAddresses={onSavedAddresses ? () => { setOpen(false); setValue(null); onSavedAddresses(); } : undefined}
          onLogOut={() => {
            void logOut();
          }}
          unitCount={bagUnitCount}
          renderLoadedBag={renderLoadedBag}
        />
      </Navigation>
      <main>
        {error ? (
          <FormAlert className="px-(--semantics-layout-mobile-grid-margin) md:px-(--semantics-layout-desktop-grid-margin)">
            {error}
          </FormAlert>
        ) : null}
        <Suspense fallback={<PageLoading details={showCheckout || showSavedAddresses || showPaymentMethods} title={showCheckout ? "Checkout" : showSavedAddresses ? "Saved addresses" : showPaymentMethods ? "Payment methods" : undefined} checkout={showCheckout} />}>
        {pageLoading ? <PageLoading details title={showCheckout ? "Checkout" : showSavedAddresses ? "Saved addresses" : showPaymentMethods ? "Payment methods" : undefined} checkout={showCheckout} /> : showContactUs ? <ContactUs /> : showWarranty ? <Warranty /> : showReturnsRefunds ? <ReturnsRefunds /> : showShippingDelivery ? <ShippingDelivery /> : showProductSetup ? <ProductSetup /> : showOurStory ? <OurStory /> : showFaqs ? <Faqs /> : showCareMaintenance ? <CareMaintenance /> : showGettingStarted ? <GettingStarted /> : showCreativeWorkflows ? <CreativeWorkflows /> : showBehindTheDesign ? <BehindTheDesign /> : showPhilosophy ? <OurPhilosophy /> : confirmedOrder ? <OrderConfirmed order={confirmedOrder} onContinue={() => onContinueShopping?.()} /> : showSavedAddresses ? <SavedAddresses /> : showPaymentMethods ? <PaymentMethods /> : showCheckoutEntry ? <CheckoutEntry onSubmit={async values => onCheckoutLogin?.(values)} onContinueAsGuest={() => onContinueAsGuest?.()} /> : showCheckout ? <Checkout onConfirm={order => onConfirm?.(order)} /> : showBag ? <Bag onCheckout={onCheckout} /> : product ? <ProductDetailContent key={product.id} product={product} onAdd={() => addProductToBag(product)} /> : <HomeProducts onAction={addProductToBag} />}
        </Suspense>
      </main>
      <HomeFooter />
    </>
  );
}
