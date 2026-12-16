import { StrictMode, useState } from "react";
import { MemoryRouter, useLocation, useNavigate } from "react-router-dom";
import type { AuthChangeEvent, Session, AuthError } from "@supabase/supabase-js";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, mocked, userEvent, waitFor, within } from "storybook/test";

import { App } from "./App";
import { AuthProvider } from "./lib/auth-provider";
import { BAG_STORAGE_KEY } from "./lib/bag";
import { checkCompromisedPassword } from "./lib/password-security";
import { exampleSession, supabase as mockSupabase } from "./lib/__mocks__/supabase";
import { getSupabase } from "./lib/supabase";
import { failAccountWrite, failAddressLoad, resetAccountData, restoreAddressLoad, useEmptyAccountData } from "./lib/__mocks__/account-data";

const mockAuth = mocked(mockSupabase.auth, true);
let setTestSession: (session: Session | null) => void = () => {};

function HistoryControls() {
  const navigate = useNavigate();
  const location = useLocation();
  return <div><button type="button" onClick={() => navigate(-1)}>Browser back</button><button type="button" onClick={() => navigate(1)}>Browser forward</button><output aria-label="Current path">{location.pathname}</output></div>;
}

function RemountableApp() {
  const [version, setVersion] = useState(0);
  return <><App key={version} /><button type="button" onClick={() => setVersion(value => value + 1)}>Reload app</button></>;
}

function resetSupabaseMock(initialSession: Session | null = null) {
  resetAccountData();
  let session = initialSession;
  const listeners = new Set<(event: AuthChangeEvent, session: Session | null) => void | Promise<void>>();
  const changeSession = (next: Session | null, event: AuthChangeEvent) => {
    session = next;
    listeners.forEach((listener) => { void listener(event, next); });
  };
  setTestSession = next => changeSession(next, next ? "SIGNED_IN" : "SIGNED_OUT");
  mockAuth.getSession.mockReset().mockImplementation(async () => session ? ({ data: { session }, error: null }) : ({ data: { session: null }, error: null }));
  mockAuth.onAuthStateChange.mockReset().mockImplementation((listener) => {
    listeners.add(listener);
    queueMicrotask(() => { if (listeners.has(listener)) void listener("INITIAL_SESSION", session); });
    return { data: { subscription: { id: "test", callback: listener, unsubscribe: () => { listeners.delete(listener); } } } };
  });
  mockAuth.signInWithPassword.mockReset().mockImplementation(async () => {
    changeSession(exampleSession, "SIGNED_IN");
    return { data: { user: exampleSession.user, session: exampleSession }, error: null };
  });
  mockAuth.exchangeCodeForSession.mockReset().mockImplementation(async () => {
    changeSession(exampleSession, "PASSWORD_RECOVERY");
    return { data: { user: exampleSession.user, session: exampleSession, redirectType: "recovery" }, error: null };
  });
  mockAuth.signOut.mockReset().mockImplementation(async () => {
    changeSession(null, "SIGNED_OUT");
    return { error: null };
  });
  mockAuth.signUp.mockReset().mockResolvedValue({ data: { user: exampleSession.user, session: null }, error: null });
  mockAuth.resetPasswordForEmail.mockReset().mockResolvedValue({ data: {}, error: null });
  mockAuth.resend.mockReset().mockResolvedValue({ data: { user: null, session: null }, error: null });
  mockAuth.updateUser.mockReset().mockResolvedValue({ data: { user: exampleSession.user }, error: null });
  mocked(getSupabase).mockResolvedValue(mockSupabase);
}


const meta = {
  title: "App/Authentication",
  component: App,
  parameters: { layout: "fullscreen", route: "/login" },
  decorators: [(Story, context) => (
    <StrictMode>
      <MemoryRouter key={context.id} initialEntries={[context.parameters.route]}>
        <AuthProvider><Story />{context.parameters.historyControls && <HistoryControls />}</AuthProvider>
      </MemoryRouter>
    </StrictMode>
  )],
  beforeEach: () => {
    const originalUrl = window.location.href;
    const originalTitle = document.title;
    sessionStorage.removeItem("mood-checkout-contact:guest");
    sessionStorage.removeItem("mood-checkout-contact:test-user");
    localStorage.removeItem(BAG_STORAGE_KEY);
    resetSupabaseMock();
    mocked(checkCompromisedPassword).mockResolvedValue("clear");
    return () => { window.history.replaceState({}, "", originalUrl); document.title = originalTitle; };
  },
} satisfies Meta<typeof App>;

export default meta;
type Story = StoryObj<typeof meta>;

async function submitLogin(element: HTMLElement) {
  const canvas = within(element);
  await userEvent.type(await canvas.findByLabelText("Email"), "alex@example.com");
  await userEvent.type(canvas.getByLabelText("Password"), "a-long-test-password");
  await userEvent.click(canvas.getByRole("button", { name: "Log in" }));
}

export const LoginAndLogout: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const body = within(document.body);
    await submitLogin(canvasElement);
    await expect(await canvas.findByRole("heading", { name: "All products" })).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Bag" }));
    await userEvent.click(await body.findByRole("button", { name: "Log out" }));
    await waitFor(() => expect(body.getAllByRole("link", { name: "Log in" }).length).toBeGreaterThan(0));
    await expect(mockAuth.signOut).toHaveBeenCalledTimes(1);
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(body.queryByRole("heading", { name: "Your bag is empty" })).not.toBeInTheDocument());
  },
};

export const UnconfirmedEmail: Story = {
  beforeEach: () => {
    mockAuth.signInWithPassword.mockResolvedValue({ data: { user: null, session: null }, error: { code: "email_not_confirmed", message: "Unconfirmed" } as AuthError });
  },
  play: async ({ canvasElement }) => {
    await submitLogin(canvasElement);
    await expect(await within(canvasElement).findByRole("alert")).toHaveTextContent("Confirm your email");
  },
};

async function submitRegistration(element: HTMLElement) {
  const canvas = within(element);
  await userEvent.type(await canvas.findByLabelText("Full name"), "Alex Example");
  await userEvent.type(await canvas.findByLabelText("Email"), "alex@example.com");
  await userEvent.type(await canvas.findByLabelText("Password"), "a-long-test-password");
  await userEvent.type(await canvas.findByLabelText("Confirm your password"), "a-long-test-password");
  await userEvent.click(canvas.getByRole("button", { name: "Create account" }));
}

export const RegisterAndResend: Story = {
  parameters: { route: "/register" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await submitRegistration(canvasElement);
    await expect(await canvas.findByRole("heading", { name: "Check your email" })).toBeVisible();
    await expect(checkCompromisedPassword).toHaveBeenCalledWith("a-long-test-password");
    await userEvent.click(canvas.getByRole("button", { name: "Resend confirmation email" }));
    await waitFor(() => expect(mockAuth.resend).toHaveBeenCalledTimes(1));
  },
};

export const RecoveryRequest: Story = {
  parameters: { route: "/forgot-password" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.type(await canvas.findByLabelText("Email"), "alex@example.com");
    await userEvent.click(canvas.getByRole("button", { name: /send/i }));
    await expect(await canvas.findByRole("heading", { name: "Check your email" })).toBeVisible();
    await expect(mockAuth.resetPasswordForEmail).toHaveBeenCalledWith("alex@example.com", {
      redirectTo: `${window.location.origin}/reset-password`,
    });
  },
};

export const RecoverAndUpdate: Story = {
  parameters: { route: "/reset-password" },
  beforeEach: () => { window.history.replaceState({}, "", "/reset-password?code=valid-recovery"); },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.type(await canvas.findByLabelText("Password"), "a-new-test-password");
    await userEvent.type(canvas.getByLabelText("Confirm your password"), "a-new-test-password");
    await userEvent.click(canvas.getByRole("button", { name: "Update password" }));
    await expect(await canvas.findByRole("heading", { name: "Password updated" })).toBeVisible();
    await expect(mockAuth.exchangeCodeForSession).toHaveBeenCalledTimes(1);
    await expect(mockAuth.updateUser).toHaveBeenCalledWith({ password: "a-new-test-password" });
    await expect(mockAuth.signOut).toHaveBeenCalledTimes(1);
    await expect(canvas.getByRole("link", { name: "Log in" })).toBeVisible();
  },
};

export const ExpiredLinkWithExistingSession: Story = {
  parameters: { route: "/reset-password" },
  beforeEach: () => {
    resetSupabaseMock(exampleSession);
    window.history.replaceState({}, "", "/reset-password?code=expired-recovery");
    mockAuth.exchangeCodeForSession.mockResolvedValue({ data: { user: null, session: null }, error: { code: "flow_state_expired" } as AuthError });
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(await canvas.findByRole("heading", { name: "This link is not valid" })).toBeVisible();
    await expect(canvas.queryByLabelText("Password")).not.toBeInTheDocument();
    await expect(canvas.getByRole("link", { name: "Request a new link" })).toHaveAttribute("href", "/forgot-password");
    await expect(mockAuth.exchangeCodeForSession).toHaveBeenCalledTimes(1);
  },
};

export const ExpiredConfirmationLink: Story = {
  parameters: { route: "/login" },
  beforeEach: () => {
    window.history.replaceState({}, "", "/login?code=expired-confirmation");
    mockAuth.exchangeCodeForSession.mockResolvedValue({ data: { user: null, session: null }, error: { code: "flow_state_expired" } as AuthError });
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(await canvas.findByRole("link", { name: "Request a new link" })).toHaveAttribute("href", "/resend-confirmation");
  },
};

export const RestoreSession: Story = {
  beforeEach: () => { resetSupabaseMock(exampleSession); },
  play: async ({ canvasElement }) => {
    await expect(await within(canvasElement).findByRole("heading", { name: "All products" })).toBeVisible();
    await expect(mockAuth.signInWithPassword).not.toHaveBeenCalled();
  },
};

export const SessionLoadFailure: Story = {
  beforeEach: () => { mockAuth.getSession.mockRejectedValue(new Error("Storage unavailable")); },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(await canvas.findByRole("alert")).toHaveTextContent("We couldn’t restore your session");
    await expect(canvas.getByRole("button", { name: "Log in" })).toBeVisible();
  },
};

export const EmailConfirmation: Story = {
  beforeEach: () => { window.history.replaceState({}, "", "/login?code=valid-confirmation"); },
  play: async ({ canvasElement }) => {
    await expect(await within(canvasElement).findByRole("heading", { name: "All products" })).toBeVisible();
    await expect(mockAuth.exchangeCodeForSession).toHaveBeenCalledTimes(1);
  },
};

export const CompromisedRegistration: Story = {
  parameters: { route: "/register" },
  beforeEach: () => { mocked(checkCompromisedPassword).mockResolvedValue("compromised"); },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await submitRegistration(canvasElement);
    await expect(await canvas.findByText("This password has appeared in a data breach. Choose a different password.")).toBeVisible();
    await expect(mockAuth.signUp).not.toHaveBeenCalled();
    await waitFor(() => expect(canvas.getByLabelText("Password")).toHaveFocus());
  },
};

export const PasswordCheckUnavailable: Story = {
  parameters: { route: "/register" },
  beforeEach: () => { mocked(checkCompromisedPassword).mockResolvedValue("unavailable"); },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await submitRegistration(canvasElement);
    await expect(await canvas.findByText("We couldn’t check this password right now. Please try again.")).toBeVisible();
    await expect(mockAuth.signUp).not.toHaveBeenCalled();
    await expect(canvas.getByRole("button", { name: "Create account" })).toBeEnabled();
  },
};

export const LogoutFailure: Story = {
  parameters: { route: "/" },
  beforeEach: () => {
    resetSupabaseMock(exampleSession);
    mockAuth.signOut.mockResolvedValue({ error: { message: "Offline" } as AuthError });
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const body = within(document.body);
    await userEvent.click(canvas.getByRole("button", { name: "Bag" }));
    await userEvent.click(await body.findByRole("button", { name: "Log out" }));
    await expect(await canvas.findByRole("alert")).toHaveTextContent("We couldn’t log you out");
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(body.queryByRole("heading", { name: "Your bag is empty" })).toBeNull());
    await userEvent.click(canvas.getByRole("button", { name: "Bag" }));
    await waitFor(() => expect(body.getByRole("button", { name: "Log out" })).toBeVisible());
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(body.queryByRole("heading", { name: "Your bag is empty" })).toBeNull());
  },
};

export const RecoveryLogoutRetry: Story = {
  parameters: { route: "/reset-password" },
  beforeEach: () => {
    window.history.replaceState({}, "", "/reset-password?code=recovery-logout-retry");
    mockAuth.signOut.mockResolvedValueOnce({ error: { message: "Offline" } as AuthError });
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.type(await canvas.findByLabelText("Password"), "a-new-test-password");
    await userEvent.type(canvas.getByLabelText("Confirm your password"), "a-new-test-password");
    await userEvent.click(canvas.getByRole("button", { name: "Update password" }));
    await expect(await canvas.findByRole("heading", { name: "Password updated" })).toBeVisible();
    await expect(canvas.getByRole("alert")).toHaveTextContent("We couldn’t log you out");
    await userEvent.click(canvas.getByRole("link", { name: "Log out" }));
    await expect(await canvas.findByRole("heading", { name: "Welcome back" })).toBeVisible();
    await expect(canvas.queryByRole("alert")).not.toBeInTheDocument();
    await expect(mockAuth.updateUser).toHaveBeenCalledTimes(1);
  },
};

export const BagAfterLogin: Story = {
  beforeEach: () => {
    localStorage.setItem(BAG_STORAGE_KEY, JSON.stringify([{ productId: "sp-16", quantity: 2 }]));
  },
  play: async ({ canvasElement }) => {
    await submitLogin(canvasElement);
    await expect(await within(canvasElement).findByRole("button", { name: "Bag, 2 items" })).toBeVisible();
  },
};

export const CallbackConnectionFailure: Story = {
  parameters: { route: "/reset-password" },
  beforeEach: () => {
    window.history.replaceState({}, "", "/reset-password?code=offline-recovery");
    mockAuth.exchangeCodeForSession.mockResolvedValue({ data: { user: null, session: null },
      error: { name: "AuthRetryableFetchError", message: "Offline" } as AuthError,
    });
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(await canvas.findByRole("alert")).toHaveTextContent("Check your connection and try again");
    await expect(canvas.queryByRole("heading", { name: "This link is not valid" })).not.toBeInTheDocument();
    await expect(window.location.search).toBe("?code=offline-recovery");
    mockAuth.exchangeCodeForSession.mockImplementation(async () => {
      return { data: { user: exampleSession.user, session: exampleSession, redirectType: "recovery" }, error: null };
    });
    mockAuth.getSession.mockResolvedValue({ data: { session: exampleSession }, error: null });
    await userEvent.click(canvas.getByRole("button", { name: "Try again" }));
    await expect(await canvas.findByRole("button", { name: "Update password" })).toBeVisible();
    await expect(mockAuth.exchangeCodeForSession).toHaveBeenCalledTimes(2);
  },
};

export const PasswordRejectedByServer: Story = {
  parameters: { route: "/reset-password" },
  beforeEach: () => {
    resetSupabaseMock(exampleSession);
    mockAuth.updateUser.mockResolvedValue({ data: { user: null }, error: { code: "same_password", message: "Rejected" } as AuthError });
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.type(await canvas.findByLabelText("Password"), "a-new-test-password");
    await userEvent.type(canvas.getByLabelText("Confirm your password"), "a-new-test-password");
    await userEvent.click(canvas.getByRole("button", { name: "Update password" }));
    await expect(await canvas.findByRole("alert")).toHaveTextContent("Choose a password different from your current password.");
    await expect(mockAuth.signOut).not.toHaveBeenCalled();
  },
};

export const BagFlow: Story = {
  parameters: { route: "/products/sp-16" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(await canvas.findByRole("button", { name: "Add to bag" }));
    window.scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" });
    await expect(window.scrollY).toBeGreaterThan(0);
    await userEvent.click(canvas.getByRole("button", { name: "Bag, 1 item" }));
    const review = await within(document.body).findByRole("button", { name: "Review bag" });
    await userEvent.click(review);
    await expect(await canvas.findByRole("heading", { name: "Bag", level: 1 })).toBeVisible();
    await waitFor(() => expect(window.scrollY).toBe(0));
    const increase = canvas.getByRole("button", { name: /Increase quantity of/ });
    const name = increase.getAttribute("aria-label")!.replace("Increase quantity of ", "");
    await userEvent.click(increase);
    await expect(canvas.getByLabelText("Quantity: 2")).toBeVisible();
    await expect(canvas.getAllByText("$4,598")).toHaveLength(3);
    await expect(canvas.getByText("Free")).toBeVisible();
    await expect(canvas.getByRole("button", { name: "Bag, 2 items" })).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: `Decrease quantity of ${name}` }));
    await expect(canvas.getByRole("button", { name: `Decrease quantity of ${name}` })).toBeDisabled();
    await userEvent.click(canvas.getByRole("button", { name: `Remove ${name}` }));
    await expect(canvas.getByRole("heading", { name: "Your bag is empty", level: 1 })).toBeVisible();
    await expect(canvas.getByRole("link", { name: "Log in" })).toHaveAttribute("href", "/login");
    await expect(localStorage.getItem(BAG_STORAGE_KEY)).toBe("[]");
  },
};

export const HomeBagScroll: Story = {
  parameters: { route: "/" },
  beforeEach: () => { localStorage.setItem(BAG_STORAGE_KEY, JSON.stringify([{ productId: "sp-16", quantity: 1 }])); },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await canvas.findByRole("heading", { name: "All products" });
    window.scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" });
    await expect(window.scrollY).toBeGreaterThan(0);
    await userEvent.click(canvas.getByRole("button", { name: "Bag, 1 item" }));
    await userEvent.click(await within(document.body).findByRole("button", { name: "Review bag" }));
    await expect(await canvas.findByRole("heading", { name: "Bag", level: 1 })).toBeVisible();
    await waitFor(() => expect(window.scrollY).toBe(0));
  },
};

export const BagWithItems: Story = {
  parameters: { route: "/bag" },
  beforeEach: () => {
    localStorage.setItem(BAG_STORAGE_KEY, JSON.stringify([
      { productId: "sp-12", quantity: 1 },
      { productId: "sp-16", quantity: 1 },
      { productId: "ar-4", quantity: 3 },
      { productId: "sp-40", quantity: 1 },
      { productId: "fx-32", quantity: 1 },
    ]));
  },
};

export const EmptyBagSignedIn: Story = {
  parameters: { route: "/bag" },
  beforeEach: () => { resetSupabaseMock(exampleSession); },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(await canvas.findByRole("heading", { name: "Your bag is empty" })).toBeVisible();
    await waitFor(() => expect(canvas.getByText("Start adding items.")).toBeVisible());
    await expect(canvas.queryByRole("link", { name: "Log in" })).toBeNull();
  },
};

export const CheckoutBrowserHistory: Story = {
  parameters: { route: "/checkout", historyControls: true },
  beforeEach: () => { localStorage.setItem(BAG_STORAGE_KEY, JSON.stringify([{ productId: "sp-16", quantity: 1 }])); },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const back = canvas.getByRole("button", { name: "Browser back" });
    await userEvent.click(await canvas.findByRole("button", { name: "Change shipping address" }));
    await expect(canvas.getByLabelText("Current path")).toHaveTextContent("/checkout/shipping");
    await waitFor(() => expect(document.title).toBe("Change shipping address | mood."));
    await userEvent.click(canvas.getByRole("radio", { name: /Work/ }));
    await userEvent.click(canvas.getByRole("button", { name: "Use this address" }));
    await userEvent.click(canvas.getByRole("button", { name: "Change shipping address" }));
    await userEvent.click(canvas.getByRole("button", { name: "Add new address" }));
    await expect(canvas.getByLabelText("Current path")).toHaveTextContent("/checkout/shipping/new");
    await waitFor(() => expect(document.title).toBe("Add new address | mood."));
    await userEvent.type(canvas.getByLabelText("First name"), "Draft");
    await userEvent.click(back);
    await expect(canvas.getByRole("heading", { name: "Change shipping address" })).toBeVisible();
    await waitFor(() => expect(document.title).toBe("Change shipping address | mood."));
    await userEvent.click(canvas.getByRole("button", { name: "Add new address" }));
    await expect(canvas.getByLabelText("First name")).toHaveValue("");
    await userEvent.click(canvas.getByRole("button", { name: "Cancel" }));
    await userEvent.click(back);
    await expect(within(canvas.getByRole("heading", { name: "Shipping address" }).closest("section")!).getByText("456 Main Street, Apt 8C")).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Change payment method" }));
    await expect(canvas.getByLabelText("Current path")).toHaveTextContent("/checkout/payment");
    await waitFor(() => expect(document.title).toBe("Change payment method | mood."));
    await userEvent.click(canvas.getByRole("radio", { name: /Mastercard/ }));
    await userEvent.click(canvas.getByRole("button", { name: "Use this card" }));
    await userEvent.click(canvas.getByRole("button", { name: "Change payment method" }));
    await userEvent.click(canvas.getByRole("button", { name: "Add new card" }));
    await expect(canvas.getByLabelText("Current path")).toHaveTextContent("/checkout/payment/new");
    await waitFor(() => expect(document.title).toBe("Add new card | mood."));
    await userEvent.type(canvas.getByLabelText("Cardholder name"), "Draft");
    await userEvent.click(canvas.getByRole("checkbox", { name: "Use shipping address as billing address" }));
    await userEvent.click(back);
    await userEvent.click(canvas.getByRole("button", { name: "Browser forward" }));
    await expect(canvas.getByLabelText("Cardholder name")).toHaveValue("");
    await expect(canvas.getByRole("checkbox", { name: "Use shipping address as billing address" })).toBeChecked();
    await userEvent.click(back);
    await userEvent.click(canvas.getByRole("button", { name: "Add new card" }));
    await expect(canvas.getByLabelText("Cardholder name")).toHaveValue("");
    await userEvent.click(canvas.getByRole("button", { name: "Cancel" }));
    await userEvent.click(back);
    await expect(canvas.getByText("Mastercard ····3737")).toBeVisible();
  },
};

export const CheckoutGuestEntry: Story = {
  parameters: { route: "/bag", historyControls: true },
  beforeEach: () => { localStorage.setItem(BAG_STORAGE_KEY, JSON.stringify([{ productId: "sp-16", quantity: 2 }])); },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(await canvas.findByRole("button", { name: "Go to checkout" }));
    await expect(await canvas.findByRole("heading", { name: "How would you like to continue?" })).toBeVisible();
    await expect(canvas.getByRole("link", { name: "Forgot password?" })).toHaveAttribute("href", "/forgot-password?next=checkout");
    await userEvent.click(canvas.getByRole("button", { name: "Continue as guest" }));
    await expect(await canvas.findByRole("heading", { name: "Checkout" })).toBeVisible();
    await expect(canvas.getAllByText("$4,598").length).toBeGreaterThan(0);
    await userEvent.click(canvas.getByRole("button", { name: "Change shipping address" }));
    await expect(canvas.getByLabelText("Current path")).toHaveTextContent("/checkout/shipping");
    await userEvent.click(canvas.getByRole("button", { name: "Browser back" }));
    await expect(canvas.getByRole("heading", { name: "Checkout" })).toBeVisible();
  },
};

export const CheckoutSignInEntry: Story = {
  parameters: { route: "/bag" },
  beforeEach: () => { localStorage.setItem(BAG_STORAGE_KEY, JSON.stringify([{ productId: "sp-16", quantity: 2 }])); },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(await canvas.findByRole("button", { name: "Go to checkout" }));
    await expect(await canvas.findByRole("heading", { name: "How would you like to continue?" })).toBeVisible();
    await submitLogin(canvasElement);
    await expect(await canvas.findByRole("heading", { name: "Checkout" })).toBeVisible();
    await expect(canvas.getAllByText("$4,598").length).toBeGreaterThan(0);
    await expect(mockAuth.signInWithPassword).toHaveBeenCalledTimes(1);
  },
};

export const CheckoutEntryEmptyBag: Story = {
  parameters: { route: "/checkout/sign-in" },
  play: async ({ canvasElement }) => {
    await expect(await within(canvasElement).findByRole("heading", { name: "Your bag is empty" })).toBeVisible();
  },
};

export const CheckoutSignedInContact: Story = {
  parameters: { route: "/checkout", historyControls: true },
  beforeEach: () => {
    resetSupabaseMock(exampleSession);
    localStorage.setItem(BAG_STORAGE_KEY, JSON.stringify([{ productId: "sp-16", quantity: 1 }]));
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const email = await canvas.findByLabelText("Email");
    await expect(email).toHaveValue("alex@example.com");
    await expect(canvas.getByLabelText(/Phone number/)).toHaveValue("");
    await expect(canvas.getByRole("button", { name: "Confirm and pay" })).toBeDisabled();
    await userEvent.clear(email);
    await userEvent.type(email, "order@example.com");
    await userEvent.type(canvas.getByLabelText(/Phone number/), "4155550132");
    await expect(canvas.getByLabelText(/Phone number/)).toHaveValue("(415) 555-0132");
    await userEvent.click(canvas.getByRole("button", { name: "Confirm contact information" }));
    await expect(canvas.getByText("order@example.com")).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Change shipping address" }));
    await userEvent.click(canvas.getByRole("button", { name: "Use this address" }));
    await expect(canvas.getByText("order@example.com")).toBeVisible();
    await expect(JSON.parse(sessionStorage.getItem("mood-checkout-contact:test-user")!)).toEqual({ email: "order@example.com", phone: "(415) 555-0132" });
  },
};

export const CheckoutFlow: Story = {
  parameters: { route: "/bag" },
  beforeEach: () => {
    localStorage.setItem(BAG_STORAGE_KEY, JSON.stringify([{ productId: "sp-16", quantity: 1 }]));
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(await canvas.findByRole("button", { name: "Go to checkout" }));
    await userEvent.click(await canvas.findByRole("button", { name: "Continue as guest" }));
    await expect(await canvas.findByRole("heading", { name: "Checkout" })).toBeVisible();
    await expect(canvas.getAllByText("$2,299")).toHaveLength(2);
    await expect(canvas.getByRole("button", { name: "Confirm and pay" })).toBeDisabled();
    await userEvent.click(canvas.getByRole("button", { name: "Add contact information" }));
    await userEvent.type(canvas.getByLabelText("Email"), "guest@example.com");
    await userEvent.type(canvas.getByLabelText(/Phone number/), "4155550132");
    await userEvent.click(canvas.getByRole("button", { name: "Confirm contact information" }));
    await expect(canvas.getByText("guest@example.com")).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Change shipping address" }));
    await expect(canvas.queryByRole("checkbox", { name: "Set as default shipping address" })).toBeNull();
    await expect(within(canvas.getByRole("heading", { name: "Change shipping address" }).closest("section")!).getByText("Default")).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Use this address" }));
    await expect(canvas.getByRole("heading", { name: "Shipping address" })).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Change shipping address" }));
    await userEvent.click(canvas.getByRole("radio", { name: /Work/ }));
    await expect(canvas.getByRole("checkbox", { name: "Set as default shipping address" })).not.toBeChecked();
    await userEvent.click(canvas.getByRole("button", { name: "Use this address" }));
    await expect(within(canvas.getByRole("heading", { name: "Shipping address" }).closest("section")!).getByText("456 Main Street, Apt 8C")).toBeVisible();
    await expect(within(canvas.getByRole("heading", { name: "Shipping address" }).closest("section")!).queryByText("Default")).toBeNull();
    await userEvent.click(canvas.getByRole("button", { name: "Change shipping address" }));
    await expect(within(canvas.getByRole("heading", { name: "Change shipping address" }).closest("section")!).getByText("Default")).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Use this address" }));
    await userEvent.click(canvas.getByRole("button", { name: "Change payment method" }));
    await expect(canvas.queryByRole("checkbox", { name: "Set as default payment method" })).not.toBeInTheDocument();
    await userEvent.click(canvas.getByRole("button", { name: "Use this card" }));
    await expect(canvas.getByRole("heading", { name: "Payment method" })).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Change payment method" }));
    await userEvent.click(canvas.getByRole("radio", { name: /Mastercard/ }));
    await expect(canvas.getByRole("checkbox", { name: "Set as default payment method" })).not.toBeChecked();
    await userEvent.click(canvas.getByRole("checkbox", { name: "Set as default payment method" }));
    await userEvent.click(canvas.getByRole("radio", { name: /Visa/ }));
    await expect(canvas.queryByRole("checkbox", { name: "Set as default payment method" })).not.toBeInTheDocument();
    await userEvent.click(canvas.getByRole("radio", { name: /Mastercard/ }));
    await expect(canvas.getByRole("checkbox", { name: "Set as default payment method" })).not.toBeChecked();
    await userEvent.click(canvas.getByRole("button", { name: "Use this card" }));
    await expect(canvas.getByText("Mastercard ····3737")).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Change payment method" }));
    await userEvent.click(canvas.getByRole("button", { name: /Add new card/ }));
    await expect(canvas.getByLabelText("Cardholder name")).toBeVisible();
    const paymentForm = within(canvas.getByRole("heading", { name: "Add new card" }).closest("section")!);
    await expect(paymentForm.getByText("456 Main Street, Apt 8C")).toBeVisible();
    await userEvent.click(canvas.getByRole("checkbox", { name: "Use shipping address as billing address" }));
    await expect(paymentForm.queryByText("456 Main Street, Apt 8C")).toBeNull();
    await expect(canvas.getByLabelText("Street address")).toBeVisible();
    const billingZip = canvas.getByLabelText("ZIP code");
    await userEvent.type(billingZip, "12a3456789");
    await expect(billingZip).toHaveValue("12345-6789");
    await userEvent.click(canvas.getByRole("button", { name: "Cancel" }));
    await userEvent.click(canvas.getByRole("button", { name: "Cancel" }));
    const delivery = canvas.getByText(/Estimated delivery:/).textContent;
    await userEvent.click(canvas.getByRole("button", { name: "Confirm and pay" }));
    await expect(await canvas.findByRole("heading", { name: "Order confirmed!" })).toBeVisible();
    await expect(canvas.getByText(delivery!)).toBeVisible();
    await expect(canvas.getByText(/456 Main Street, Apt 8C/)).toBeVisible();
    await expect(canvas.getByText("Mastercard ····3737")).toBeVisible();
    const confirmedContact = within(canvas.getByRole("heading", { name: "Contact information" }).closest("section")!);
    await expect(confirmedContact.getByText("guest@example.com")).toBeVisible();
    await expect(confirmedContact.getByText("(415) 555-0132")).toBeVisible();
    await expect(canvas.getByText("SP-16 Black")).toBeVisible();
    await expect(canvas.getByText(/No payment is processed, no order is shipped/)).toBeVisible();
    await expect(JSON.parse(localStorage.getItem(BAG_STORAGE_KEY) ?? "null")).toEqual([]);
    await userEvent.click(canvas.getByRole("button", { name: "Continue shopping" }));
    await expect(canvas.queryByRole("heading", { name: "Order confirmed!" })).toBeNull();
  },
};

export const SavedAddressesBrowserHistory: Story = {
  parameters: { route: "/saved-addresses", historyControls: true },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement); const body = within(document.body);
    const back = canvas.getByRole("button", { name: "Browser back" });
    await userEvent.click(await canvas.findByRole("button", { name: "Add new address" }));
    await expect(canvas.getByLabelText("Current path")).toHaveTextContent("/saved-addresses/new");
    await waitFor(() => expect(document.title).toBe("Add new address | mood."));
    await userEvent.type(canvas.getByLabelText("First name"), "Draft");
    await userEvent.click(back);
    await userEvent.click(canvas.getByRole("button", { name: "Add new address" }));
    await expect(canvas.getByLabelText("First name")).toHaveValue("");
    await userEvent.click(canvas.getByRole("button", { name: "Cancel" }));
    await userEvent.click(canvas.getByRole("button", { name: "Options for Home" }));
    await userEvent.click(await body.findByRole("menuitem", { name: "Edit address" }));
    await expect(canvas.getByLabelText("Current path")).toHaveTextContent("/saved-addresses/home/edit");
    await waitFor(() => expect(document.title).toBe("Edit address | mood."));
    await userEvent.clear(canvas.getByLabelText("First name"));
    await userEvent.type(canvas.getByLabelText("First name"), "Draft");
    await userEvent.click(back);
    await expect(canvas.getAllByText("John Doe", { selector: "div" })).toHaveLength(2);
  },
};

export const PaymentMethodsBrowserHistory: Story = {
  parameters: { route: "/payment-methods", historyControls: true },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement); const body = within(document.body);
    const back = canvas.getByRole("button", { name: "Browser back" });
    await userEvent.click(await canvas.findByRole("button", { name: "Add new card" }));
    await expect(canvas.getByLabelText("Current path")).toHaveTextContent("/payment-methods/new");
    await userEvent.type(canvas.getByLabelText("Cardholder name"), "Draft");
    await userEvent.click(back);
    await userEvent.click(canvas.getByRole("button", { name: "Add new card" }));
    await expect(canvas.getByLabelText("Cardholder name")).toHaveValue("");
    await userEvent.click(canvas.getByRole("button", { name: "Cancel" }));
    await userEvent.click(canvas.getByRole("button", { name: "Options for Visa ending in 4242" }));
    await userEvent.click(await body.findByRole("menuitem", { name: "Edit billing address" }));
    await expect(canvas.getByLabelText("Current path")).toHaveTextContent("/payment-methods/visa/billing-address");
    await waitFor(() => expect(document.title).toBe("Edit billing address | mood."));
    await userEvent.clear(canvas.getByLabelText("Street address"));
    await userEvent.type(canvas.getByLabelText("Street address"), "Draft");
    await userEvent.click(back);
    await expect(canvas.getByText("456 Main Street, Apt 8C")).toBeVisible();
  },
};

export const DirectAddressEdit: Story = {
  parameters: { route: "/saved-addresses/home/edit", historyControls: true },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(await canvas.findByRole("heading", { name: "Edit address" })).toBeVisible();
    await expect(canvas.getByLabelText("First name")).toHaveValue("John");
    await userEvent.click(canvas.getByRole("button", { name: "Cancel" }));
    await expect(canvas.getByRole("heading", { name: "Your addresses" })).toBeVisible();
    await expect(canvas.getByLabelText("Current path")).toHaveTextContent("/saved-addresses");
  },
};

export const AccountDataLoadFailure: Story = {
  parameters: { route: "/saved-addresses" },
  beforeEach: () => { resetSupabaseMock(exampleSession); failAddressLoad(); },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(await canvas.findByRole("alert")).toHaveTextContent("Unable to load your saved information.");
    restoreAddressLoad();
    await userEvent.click(canvas.getByRole("button", { name: "Try again" }));
    await expect(await canvas.findByRole("heading", { name: "Home" })).toBeVisible();
  },
};

export const GuestAddressSession: Story = {
  parameters: { route: "/saved-addresses" },
  beforeEach: () => { sessionStorage.removeItem("weave-guest-addresses"); sessionStorage.removeItem("weave-guest-demo-cards"); },
  render: () => <RemountableApp />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(await canvas.findByRole("heading", { name: "No saved addresses yet" })).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Add new address" }));
    await userEvent.click(canvas.getByRole("button", { name: "Save address" }));
    await expect(canvas.getByText("Enter your first name.")).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Use test address" }));
    await expect(canvas.queryByText("Enter your first name.")).not.toBeInTheDocument();
    await expect(canvas.getByLabelText("First name")).toHaveValue("Alex");
    await expect(canvas.getByRole("combobox", { name: "State" })).toHaveTextContent("NY");
    await userEvent.clear(canvas.getByLabelText("Address name"));
    await userEvent.type(canvas.getByLabelText("Address name"), "Studio");
    await userEvent.click(canvas.getByRole("button", { name: "Save address" }));
    await expect(await canvas.findByRole("heading", { name: "Studio" })).toBeVisible();
    await waitFor(() => expect(sessionStorage.getItem("weave-guest-addresses")).toContain("Studio"));
    await userEvent.click(canvas.getByRole("button", { name: "Reload app" }));
    await expect(await canvas.findByRole("heading", { name: "Studio" })).toBeVisible();
  },
};

export const GuestCheckoutStartsEmpty: Story = {
  parameters: { route: "/checkout" },
  beforeEach: () => {
    sessionStorage.removeItem("mood-checkout-contact:guest");
    sessionStorage.removeItem("weave-guest-addresses");
    sessionStorage.removeItem("weave-guest-demo-cards");
    localStorage.setItem(BAG_STORAGE_KEY, JSON.stringify([{ productId: "sp-16", quantity: 1 }]));
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(await canvas.findByText(/Guest details are saved for this tab only\./)).toBeVisible();
    await expect(canvas.getByRole("heading", { name: "No saved addresses yet" })).toBeVisible();
    await expect(canvas.getByRole("heading", { name: "No saved payment methods yet" })).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Add new address" }));
    await userEvent.click(canvas.getByRole("button", { name: "Use test address" }));
    await userEvent.click(canvas.getByRole("button", { name: "Save and use address" }));
    await expect(await canvas.findByText("123 Example Street, Apt 4B")).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Add new card" }));
    await userEvent.click(canvas.getByRole("button", { name: "Use test card" }));
    await userEvent.click(canvas.getByRole("button", { name: "Save and use card" }));
    await expect(await canvas.findByText("Visa ····4242")).toBeVisible();
    await expect(canvas.getByRole("button", { name: "Confirm and pay" })).toBeDisabled();
    await userEvent.click(canvas.getByRole("button", { name: "Add contact information" }));
    await userEvent.type(canvas.getByLabelText("Email"), "guest@example.com");
    await userEvent.click(canvas.getByRole("button", { name: "Confirm contact information" }));
    await expect(canvas.getByRole("button", { name: "Confirm and pay" })).toBeEnabled();
  },
};

export const AccountAddressPersistence: Story = {
  parameters: { route: "/saved-addresses" },
  beforeEach: () => { resetSupabaseMock(exampleSession); useEmptyAccountData(); },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement); const body = within(document.body);
    await expect(await canvas.findByRole("heading", { name: "No saved addresses yet" })).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Add new address" }));
    await userEvent.type(canvas.getByLabelText("First name"), "Alex");
    await userEvent.type(canvas.getByLabelText("Last name"), "Doe");
    await userEvent.type(canvas.getByLabelText("Street address"), "789 Market Street");
    await userEvent.type(canvas.getByLabelText("City"), "New York");
    await userEvent.click(canvas.getByRole("combobox", { name: "State" }));
    await userEvent.click(await body.findByRole("option", { name: "NY" }));
    await userEvent.type(canvas.getByLabelText("ZIP code"), "10001");
    await userEvent.type(canvas.getByLabelText("Address name"), "Studio");
    failAccountWrite();
    await userEvent.click(canvas.getByRole("button", { name: "Save address" }));
    await expect(await canvas.findByRole("alert")).toHaveTextContent("Couldn’t save your changes. Please try again.");
    await expect(canvas.getByLabelText("Street address")).toHaveValue("789 Market Street");
    await userEvent.click(canvas.getByRole("button", { name: "Save address" }));
    await expect(await canvas.findByRole("heading", { name: "Studio" })).toBeVisible();
    await expect(within(canvas.getByRole("heading", { name: "Studio" }).closest("article")!).getByText("Default")).toBeVisible();
    setTestSession({ ...exampleSession, user: { ...exampleSession.user, id: "another-user" } });
    await expect(await canvas.findByRole("heading", { name: "No saved addresses yet" })).toBeVisible();
    await expect(canvas.queryByRole("heading", { name: "Studio" })).not.toBeInTheDocument();
    setTestSession(exampleSession);
    await expect(await canvas.findByRole("heading", { name: "Studio" })).toBeVisible();
  },
};

export const AccountCardPersistence: Story = {
  parameters: { route: "/payment-methods" },
  beforeEach: () => { resetSupabaseMock(exampleSession); useEmptyAccountData(); },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement); const body = within(document.body);
    await expect(await canvas.findByRole("heading", { name: "No saved payment methods yet" })).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Add new card" }));
    await expect(canvas.queryByRole("checkbox", { name: "Set as default payment method" })).not.toBeInTheDocument();
    await userEvent.click(canvas.getByRole("button", { name: "Use test card" }));
    await userEvent.type(canvas.getByLabelText("Street address"), "789 Billing Road");
    await userEvent.type(canvas.getByLabelText("City"), "New York");
    await userEvent.click(canvas.getByRole("combobox", { name: "State" }));
    await userEvent.click(await body.findByRole("option", { name: "NY" }));
    await userEvent.type(canvas.getByLabelText("ZIP code"), "10001");
    await userEvent.click(canvas.getByRole("button", { name: "Save card" }));
    const card = (await canvas.findByText("Visa ····4242")).closest("article")!;
    await expect(within(card).getByText("Default")).toBeVisible();
    await expect(within(card).getByText("789 Billing Road")).toBeVisible();
    setTestSession({ ...exampleSession, user: { ...exampleSession.user, id: "another-user" } });
    await expect(await canvas.findByRole("heading", { name: "No saved payment methods yet" })).toBeVisible();
    setTestSession(exampleSession);
    await expect(await canvas.findByText("789 Billing Road")).toBeVisible();
  },
};

export const SavedAddressesFlow: Story = {
  parameters: { route: "/" },
  beforeEach: () => {
    resetSupabaseMock(exampleSession);
    localStorage.setItem(BAG_STORAGE_KEY, JSON.stringify([{ productId: "sp-16", quantity: 1 }]));
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const body = within(document.body);
    await userEvent.click(await canvas.findByRole("button", { name: "Bag, 1 item" }));
    await userEvent.click(await body.findByRole("button", { name: "Saved addresses" }));
    await expect(await canvas.findByRole("heading", { name: "Saved addresses" })).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Add new address" }));
    await userEvent.type(canvas.getByLabelText("First name"), "Alex");
    await userEvent.type(canvas.getByLabelText("Last name"), "Doe");
    await userEvent.type(canvas.getByLabelText("Street address"), "789 Market Street");
    await userEvent.type(canvas.getByLabelText("City"), "New York");
    await userEvent.click(canvas.getByRole("combobox", { name: "State" }));
    await userEvent.click(await body.findByRole("option", { name: "NY" }));
    await userEvent.type(canvas.getByLabelText("ZIP code"), "10001");
    await userEvent.type(canvas.getByLabelText("Address name"), "Studio");
    await expect(canvas.getByRole("checkbox", { name: "Set as default shipping address" })).not.toBeChecked();
    await userEvent.click(canvas.getByRole("checkbox", { name: "Set as default shipping address" }));
    await userEvent.click(canvas.getByRole("button", { name: "Save address" }));
    await expect(await canvas.findByRole("heading", { name: "Studio" })).toBeVisible();
    await expect(within(canvas.getByRole("heading", { name: "Studio" }).closest("article")!).getByText("Default")).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Bag, 1 item" }));
    await userEvent.click(await body.findByRole("button", { name: "Review bag" }));
    await userEvent.click(await canvas.findByRole("button", { name: "Go to checkout" }));
    await expect(await canvas.findByRole("heading", { name: "Checkout" })).toBeVisible();
    await expect(canvas.getByText("789 Market Street")).toBeVisible();
    await expect(canvas.getByText("Studio")).toBeVisible();
  },
};

export const CheckoutDefaultAddressInProfile: Story = {
  parameters: { route: "/checkout" },
  beforeEach: () => { resetSupabaseMock(exampleSession); },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const body = within(document.body);
    await userEvent.click(await canvas.findByRole("button", { name: "Change shipping address" }));
    await userEvent.click(canvas.getByRole("radio", { name: /Work/ }));
    await userEvent.click(canvas.getByRole("checkbox", { name: "Set as default shipping address" }));
    await userEvent.click(canvas.getByRole("button", { name: "Use this address" }));
    await userEvent.click(canvas.getByRole("button", { name: "Bag" }));
    await userEvent.click(await body.findByRole("button", { name: "Saved addresses" }));
    const work = await canvas.findByRole("heading", { name: "Work" });
    await expect(within(work.closest("article")!).getByText("Default")).toBeVisible();
  },
};

export const ProfileDefaultAddressInCheckout: Story = {
  parameters: { route: "/" },
  beforeEach: () => {
    resetSupabaseMock(exampleSession);
    localStorage.setItem(BAG_STORAGE_KEY, JSON.stringify([{ productId: "sp-16", quantity: 1 }]));
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const body = within(document.body);
    await userEvent.click(await canvas.findByRole("button", { name: "Bag, 1 item" }));
    await userEvent.click(await body.findByRole("button", { name: "Saved addresses" }));
    await userEvent.click(await canvas.findByRole("button", { name: "Options for Work" }));
    await userEvent.click(await body.findByRole("menuitem", { name: "Set as default" }));
    await userEvent.click(canvas.getByRole("button", { name: "Options for Work" }));
    await userEvent.click(await body.findByRole("menuitem", { name: "Edit address" }));
    await userEvent.clear(canvas.getByLabelText("Street address"));
    await userEvent.type(canvas.getByLabelText("Street address"), "789 Updated Street");
    await userEvent.click(canvas.getByRole("button", { name: "Save changes" }));
    await userEvent.click(canvas.getByRole("button", { name: "Bag, 1 item" }));
    await userEvent.click(await body.findByRole("button", { name: "Review bag" }));
    await userEvent.click(await canvas.findByRole("button", { name: "Go to checkout" }));
    await expect(await canvas.findByText("789 Updated Street, Apt 8C")).toBeVisible();
    await expect(within(canvas.getByRole("heading", { name: "Shipping address" }).closest("section")!).getByText("Default")).toBeVisible();
  },
};

export const CheckoutMobile: Story = {
  parameters: { route: "/checkout" },
  globals: { viewport: { value: "mobile1", isRotated: false } },
  beforeEach: () => { localStorage.setItem(BAG_STORAGE_KEY, JSON.stringify([{ productId: "sp-16", quantity: 1 }])); },
};

export const CheckoutNewDetails: Story = {
  parameters: { route: "/checkout" },
  beforeEach: () => { localStorage.setItem(BAG_STORAGE_KEY, JSON.stringify([{ productId: "sp-16", quantity: 1 }])); },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(await canvas.findByRole("button", { name: "Change shipping address" }));
    await userEvent.click(canvas.getByRole("button", { name: /Add new address/ }));
    await expect(canvas.getByRole("checkbox", { name: "Set as default shipping address" })).not.toBeChecked();
    await userEvent.type(canvas.getByLabelText("First name"), "Alex");
    await userEvent.type(canvas.getByLabelText("Last name"), "Doe");
    await userEvent.type(canvas.getByLabelText("Street address"), "789 Market Street");
    await userEvent.type(canvas.getByLabelText("City"), "New York");
    await userEvent.click(canvas.getByRole("combobox", { name: "State" }));
    await userEvent.click(await within(document.body).findByRole("option", { name: "NY" }));
    const zip = canvas.getByLabelText("ZIP code");
    await userEvent.type(zip, "100a0");
    await expect(zip).toHaveValue("1000");
    await expect(zip).toBeInvalid();
    await userEvent.type(zip, "1");
    await expect(zip).toBeValid();
    await userEvent.type(canvas.getByLabelText("Address name"), "Studio");
    await userEvent.click(canvas.getByRole("button", { name: "Save and use address" }));
    await expect(await canvas.findByText("789 Market Street")).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Change shipping address" }));
    await expect(canvas.getByRole("checkbox", { name: "Set as default shipping address" })).not.toBeChecked();
    await expect(within(canvas.getByRole("radio", { name: /Home/ }).closest("label")!).getByText("Default")).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Use this address" }));
    await userEvent.click(canvas.getByRole("button", { name: "Change payment method" }));
    await userEvent.click(canvas.getByRole("button", { name: /Add new card/ }));
    await expect(canvas.getByRole("checkbox", { name: "Set as default payment method" })).not.toBeChecked();
    await userEvent.type(canvas.getByLabelText("Cardholder name"), "Alex Doe");
    const cardNumber = canvas.getByLabelText("Card number");
    await userEvent.type(cardNumber, "4242a424242424242");
    await expect(cardNumber).toHaveValue("4242 4242 4242 4242");
    const expiration = canvas.getByLabelText("Expiration date");
    await userEvent.type(expiration, "1330");
    await expect(expiration).toHaveValue("13/30");
    await expect(expiration).toBeInvalid();
    await userEvent.clear(expiration);
    await userEvent.type(expiration, "1230");
    await expect(expiration).toHaveValue("12/30");
    const security = canvas.getByLabelText("Security code");
    await userEvent.type(security, "1a23");
    await expect(security).toHaveValue("123");
    await userEvent.click(canvas.getByRole("button", { name: "Save and use card" }));
    const payment = within((await canvas.findByRole("heading", { name: "Payment method" })).closest("section")!);
    await expect(await payment.findByText("Visa ····4242")).toBeVisible();
    await expect(payment.getByText("789 Market Street")).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Change payment method" }));
    await expect(canvas.getByRole("checkbox", { name: "Set as default payment method" })).not.toBeChecked();
    await userEvent.click(canvas.getByRole("button", { name: "Use this card" }));
    await userEvent.click(canvas.getByRole("button", { name: "Change shipping address" }));
    await userEvent.click(canvas.getByRole("radio", { name: /Work/ }));
    await userEvent.click(canvas.getByRole("button", { name: "Use this address" }));
    await expect(payment.getByText("789 Market Street")).toBeVisible();
  },
};


export const CheckoutFormValidation: Story = {
  parameters: { route: "/checkout" },
  beforeEach: () => { localStorage.setItem(BAG_STORAGE_KEY, JSON.stringify([{ productId: "sp-16", quantity: 1 }])); },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(await canvas.findByRole("button", { name: "Change shipping address" }));
    await userEvent.click(canvas.getByRole("button", { name: "Add new address" }));
    const first = canvas.getByLabelText("First name");
    await userEvent.type(first, " ");
    await userEvent.tab();
    await expect(canvas.getByText("Enter your first name.")).toBeVisible();
    await userEvent.type(first, "Alex");
    await expect(canvas.queryByText("Enter your first name.")).not.toBeInTheDocument();
    await userEvent.clear(first);
    await userEvent.click(canvas.getByRole("button", { name: "Save and use address" }));
    await expect(first).toHaveFocus();
    await expect(first).toHaveAccessibleDescription("Enter your first name.");
    await expect(canvas.getByText("Select a state.")).toBeVisible();
    await userEvent.type(first, "Alex");
    await expect(canvas.queryByText("Enter your first name.")).not.toBeInTheDocument();
    const zip = canvas.getByLabelText("ZIP code");
    await userEvent.type(zip, "1234");
    await expect(canvas.getByText("Enter a valid ZIP code, such as 10001 or 10001-1234.")).toBeVisible();
    await userEvent.type(zip, "5");
    await expect(canvas.queryByText("Enter a valid ZIP code, such as 10001 or 10001-1234.")).not.toBeInTheDocument();
    await userEvent.click(canvas.getByRole("button", { name: "Cancel" }));
    await userEvent.click(canvas.getByRole("button", { name: "Cancel" }));
    await userEvent.click(canvas.getByRole("button", { name: "Change payment method" }));
    await userEvent.click(canvas.getByRole("button", { name: "Add new card" }));
    await userEvent.click(canvas.getByRole("button", { name: "Save and use card" }));
    await expect(canvas.getByLabelText("Cardholder name")).toHaveFocus();
    await expect(canvas.getByText("Enter your card number.")).toBeVisible();
    await expect(canvas.queryByText("Enter your street address.")).not.toBeInTheDocument();
    await userEvent.type(canvas.getByLabelText("Card number"), "4242424242424241");
    await expect(canvas.getByText("Enter a valid card number.")).toBeVisible();
    await userEvent.clear(canvas.getByLabelText("Card number"));
    await userEvent.type(canvas.getByLabelText("Card number"), "4242424242424242");
    await expect(canvas.queryByText("Enter a valid card number.")).not.toBeInTheDocument();
    await userEvent.type(canvas.getByLabelText("Expiration date"), "0120");
    await expect(canvas.getByText("This card has expired.")).toBeVisible();
    await userEvent.type(canvas.getByLabelText("Security code"), "12");
    await expect(canvas.getByText("Enter the 3-digit security code.")).toBeVisible();
  },
};

export const CheckoutTestCard: Story = {
  parameters: { route: "/checkout" },
  beforeEach: () => { localStorage.setItem(BAG_STORAGE_KEY, JSON.stringify([{ productId: "sp-16", quantity: 1 }])); },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(await canvas.findByRole("button", { name: "Change payment method" }));
    await userEvent.click(canvas.getByRole("button", { name: "Add new card" }));
    await expect(canvas.getByText("Testing this demo?")).toBeVisible();
    await expect(canvas.getByText("Use fictional card details only. No payment will be processed.")).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Save and use card" }));
    await expect(canvas.getByText("Enter your card number.")).toBeVisible();
    const setDefault = canvas.getByRole("checkbox", { name: "Set as default payment method" });
    await userEvent.click(setDefault);
    await userEvent.click(canvas.getByRole("button", { name: "Use test card" }));
    await expect(canvas.getByLabelText("Cardholder name")).toHaveValue("Alex Doe");
    await expect(canvas.getByLabelText("Card number")).toHaveValue("4242 4242 4242 4242");
    const year = String((new Date().getFullYear() + 5) % 100).padStart(2, "0");
    await expect(canvas.getByLabelText("Expiration date")).toHaveValue(`12/${year}`);
    await expect(canvas.getByLabelText("Security code")).toHaveValue("123");
    await expect(canvas.getByRole("img", { name: "Visa" })).toBeVisible();
    await expect(canvas.queryByText("Enter your card number.")).not.toBeInTheDocument();
    await expect(setDefault).toBeChecked();
    await expect(canvas.getByRole("checkbox", { name: "Use shipping address as billing address" })).toBeChecked();
    await userEvent.clear(canvas.getByLabelText("Cardholder name"));
    await userEvent.type(canvas.getByLabelText("Cardholder name"), "Sam Doe");
    await userEvent.click(canvas.getByRole("button", { name: "Save and use card" }));
    const payment = within((await canvas.findByRole("heading", { name: "Payment method" })).closest("section")!);
    await expect(await payment.findByText("Visa ····4242")).toBeVisible();
    await expect(payment.getByText("Default")).toBeVisible();
    await waitFor(() => expect(sessionStorage.getItem("weave-guest-demo-cards")).not.toBeNull());
    const saved = JSON.parse(sessionStorage.getItem("weave-guest-demo-cards")!);
    expect(saved.cards.at(-1)).toMatchObject({ brand: "Visa", last4: "4242" });
    expect(saved.cards.at(-1)).not.toHaveProperty("number");
    expect(saved.cards.at(-1)).not.toHaveProperty("security");
  },
};
export const CheckoutTestCardMobile: Story = { ...CheckoutTestCard, globals: { viewport: { value: "mobile1", isRotated: false } } };

export const CheckoutCardBrands: Story = {
  parameters: { route: "/checkout" },
  beforeEach: () => { localStorage.setItem(BAG_STORAGE_KEY, JSON.stringify([{ productId: "sp-16", quantity: 1 }])); },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(await canvas.findByRole("button", { name: "Change payment method" }));
    await userEvent.click(canvas.getByRole("button", { name: /Add new card/ }));
    const number = canvas.getByLabelText("Card number");
    const security = canvas.getByLabelText("Security code");
    await userEvent.type(number, "3782822463100059");
    await expect(number).toHaveValue("3782 822463 10005");
    await expect(canvas.getByRole("img", { name: "American Express" })).toBeVisible();
    await expect(security).toHaveAttribute("placeholder", "CID");
    await userEvent.type(security, "123");
    await expect(security).toBeInvalid();
    await userEvent.type(security, "4");
    await expect(security).toBeValid();
    await userEvent.clear(number);
    await userEvent.type(number, "5555555555554444999");
    await expect(number).toHaveValue("5555 5555 5555 4444");
    await expect(number).toBeValid();
    await expect(canvas.getByRole("img", { name: "Mastercard" })).toBeVisible();
    await expect(security).toBeInvalid();
    await userEvent.clear(number);
    await userEvent.type(number, "6011111111111117");
    await expect(canvas.getByRole("img", { name: "Discover" })).toBeVisible();
    await userEvent.clear(number);
    await userEvent.type(number, "4111111111111111999");
    await expect(number).toHaveValue("4111 1111 1111 1111");
    await expect(number).toBeValid();
    await expect(canvas.getByRole("img", { name: "Visa" })).toBeVisible();
    await userEvent.keyboard("{Backspace}");
    await expect(number).toBeInvalid();
    await userEvent.clear(number);
    await expect(canvas.queryByRole("img", { name: "Visa" })).not.toBeInTheDocument();
  },
};

export const CheckoutAfterDeletingAllAddresses: Story = {
  parameters: { route: "/" },
  beforeEach: () => {
    resetSupabaseMock(exampleSession);
    localStorage.setItem(BAG_STORAGE_KEY, JSON.stringify([{ productId: "sp-16", quantity: 1 }]));
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const body = within(document.body);
    await userEvent.click(await canvas.findByRole("button", { name: "Bag, 1 item" }));
    await userEvent.click(await body.findByRole("button", { name: "Saved addresses" }));
    for (const name of ["Work", "Home"]) {
      await userEvent.click(await canvas.findByRole("button", { name: `Options for ${name}` }));
      await userEvent.click(await body.findByRole("menuitem", { name: "Delete" }));
      await userEvent.click(within(await body.findByRole("dialog")).getByRole("button", { name: "Delete address" }));
    }
    await userEvent.click(canvas.getByRole("button", { name: "Bag, 1 item" }));
    await userEvent.click(await body.findByRole("button", { name: "Review bag" }));
    await userEvent.click(await canvas.findByRole("button", { name: "Go to checkout" }));
    await userEvent.click(canvas.getByRole("button", { name: "Confirm contact information" }));
    await expect(canvas.getByRole("heading", { name: "No saved addresses yet" })).toBeVisible();
    await expect(canvas.getByRole("button", { name: "Confirm and pay" })).toBeDisabled();
    await userEvent.click(canvas.getByRole("button", { name: "Change payment method" }));
    await userEvent.click(canvas.getByRole("button", { name: "Add new card" }));
    await expect(canvas.queryByRole("checkbox", { name: "Use shipping address as billing address" })).toBeNull();
    await expect(canvas.getByLabelText("Street address")).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Cancel" }));
    await userEvent.click(canvas.getByRole("button", { name: "Cancel" }));
    await userEvent.click(canvas.getByRole("button", { name: "Add new address" }));
    await expect(canvas.queryByRole("checkbox", { name: "Set as default shipping address" })).toBeNull();
    await userEvent.click(canvas.getByRole("button", { name: "Cancel" }));
    await expect(canvas.getByRole("heading", { name: "No saved addresses yet" })).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Add new address" }));
    await userEvent.type(canvas.getByLabelText("First name"), "Alex");
    await userEvent.type(canvas.getByLabelText("Last name"), "Doe");
    await userEvent.type(canvas.getByLabelText("Street address"), "789 Market Street");
    await userEvent.type(canvas.getByLabelText("City"), "New York");
    await userEvent.click(canvas.getByRole("combobox", { name: "State" }));
    await userEvent.click(await body.findByRole("option", { name: "NY" }));
    await userEvent.type(canvas.getByLabelText("ZIP code"), "10001");
    await userEvent.type(canvas.getByLabelText("Address name"), "Studio");
    await userEvent.click(canvas.getByRole("button", { name: "Save and use address" }));
    const shipping = within((await canvas.findByRole("heading", { name: "Shipping address" })).closest("section")!);
    await expect(await shipping.findByText("Studio")).toBeVisible();
    await expect(shipping.getByText("Default")).toBeVisible();
    await expect(canvas.getByRole("button", { name: "Confirm and pay" })).toBeEnabled();
    await userEvent.click(canvas.getByRole("button", { name: "Change shipping address" }));
    await expect(canvas.queryByRole("checkbox", { name: "Set as default shipping address" })).not.toBeInTheDocument();
    await userEvent.click(canvas.getByRole("button", { name: "Add new address" }));
    await userEvent.type(canvas.getByLabelText("First name"), "Alex");
    await userEvent.type(canvas.getByLabelText("Last name"), "Doe");
    await userEvent.type(canvas.getByLabelText("Street address"), "10 Second Street");
    await userEvent.type(canvas.getByLabelText("City"), "New York");
    await userEvent.click(canvas.getByRole("combobox", { name: "State" }));
    await userEvent.click(await body.findByRole("option", { name: "NY" }));
    await userEvent.type(canvas.getByLabelText("ZIP code"), "10001");
    await userEvent.type(canvas.getByLabelText("Address name"), "Second");
    await userEvent.click(canvas.getByRole("checkbox", { name: "Set as default shipping address" }));
    await userEvent.click(canvas.getByRole("button", { name: "Save and use address" }));
    await expect(await shipping.findByText("Second")).toBeVisible();
    await expect(shipping.getByText("Default")).toBeVisible();
  },
};

export const CheckoutAfterDeletingAllAddressesMobile: Story = { ...CheckoutAfterDeletingAllAddresses, globals: { viewport: { value: "mobile1", isRotated: false } } };

export const CheckoutEmptyShippingAddress: Story = {
  parameters: { route: "/" },
  beforeEach: () => {
    resetSupabaseMock(exampleSession);
    localStorage.setItem(BAG_STORAGE_KEY, JSON.stringify([{ productId: "sp-16", quantity: 1 }]));
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const body = within(document.body);
    await userEvent.click(await canvas.findByRole("button", { name: "Bag, 1 item" }));
    await userEvent.click(await body.findByRole("button", { name: "Saved addresses" }));
    for (const name of ["Work", "Home"]) {
      await userEvent.click(await canvas.findByRole("button", { name: `Options for ${name}` }));
      await userEvent.click(await body.findByRole("menuitem", { name: "Delete" }));
      await userEvent.click(within(await body.findByRole("dialog")).getByRole("button", { name: "Delete address" }));
    }
    await userEvent.click(canvas.getByRole("button", { name: "Bag, 1 item" }));
    await userEvent.click(await body.findByRole("button", { name: "Review bag" }));
    await userEvent.click(await canvas.findByRole("button", { name: "Go to checkout" }));
    await expect(canvas.getByRole("heading", { name: "No saved addresses yet" })).toBeVisible();
  },
};
export const CheckoutEmptyShippingAddressMobile: Story = { ...CheckoutEmptyShippingAddress, globals: { viewport: { value: "mobile1", isRotated: false } } };

export const CheckoutCustomBillingAddress: Story = {
  parameters: { route: "/checkout" },
  beforeEach: () => { localStorage.setItem(BAG_STORAGE_KEY, JSON.stringify([{ productId: "sp-16", quantity: 1 }])); },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(await canvas.findByRole("button", { name: "Change payment method" }));
    await userEvent.click(canvas.getByRole("button", { name: "Add new card" }));
    await userEvent.type(canvas.getByLabelText("Cardholder name"), "Alex Doe");
    await userEvent.type(canvas.getByLabelText("Card number"), "4242424242424242");
    await userEvent.type(canvas.getByLabelText("Expiration date"), "1230");
    await userEvent.type(canvas.getByLabelText("Security code"), "123");
    await userEvent.click(canvas.getByRole("checkbox", { name: "Use shipping address as billing address" }));
    await userEvent.type(canvas.getByLabelText("Street address"), "100 Billing Road");
    await userEvent.type(canvas.getByLabelText("City"), "New York");
    await userEvent.click(canvas.getByRole("combobox", { name: "State" }));
    await userEvent.click(await within(document.body).findByRole("option", { name: "NY" }));
    await userEvent.type(canvas.getByLabelText("ZIP code"), "10001");
    await userEvent.click(canvas.getByRole("button", { name: "Save and use card" }));
    const payment = within((await canvas.findByRole("heading", { name: "Payment method" })).closest("section")!);
    await expect(await payment.findByText("100 Billing Road")).toBeVisible();
  },
};

export const PaymentMethodsInCheckout: Story = {
  parameters: { route: "/" },
  beforeEach: () => {
    resetSupabaseMock(exampleSession);
    localStorage.setItem(BAG_STORAGE_KEY, JSON.stringify([{ productId: "sp-16", quantity: 1 }]));
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement); const body = within(document.body);
    await userEvent.click(await canvas.findByRole("button", { name: "Bag, 1 item" }));
    await userEvent.click(await body.findByRole("button", { name: "Payment methods" }));
    await expect(await canvas.findByRole("heading", { name: "Payment methods" })).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Options for Mastercard ending in 3737" }));
    await userEvent.click(await body.findByRole("menuitem", { name: "Edit billing address" }));
    await userEvent.clear(canvas.getByLabelText("Street address"));
    await userEvent.type(canvas.getByLabelText("Street address"), "999 Billing Road");
    await userEvent.click(canvas.getByRole("button", { name: "Save changes" }));
    await userEvent.click(canvas.getByRole("button", { name: "Options for Mastercard ending in 3737" }));
    await userEvent.click(await body.findByRole("menuitem", { name: "Set as default" }));
    await userEvent.click(canvas.getByRole("button", { name: "Bag, 1 item" }));
    await userEvent.click(await body.findByRole("button", { name: "Review bag" }));
    await userEvent.click(await canvas.findByRole("button", { name: "Go to checkout" }));
    const payment = within(canvas.getByRole("heading", { name: "Payment method" }).closest("section")!);
    await expect(payment.getByText("Mastercard ····3737")).toBeVisible();
    await expect(payment.getByText("999 Billing Road, Apt 4B")).toBeVisible();
    await expect(payment.getByText("Default")).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Change payment method" }));
    await userEvent.click(canvas.getByRole("button", { name: "Add new card" }));
    await userEvent.type(canvas.getByLabelText("Cardholder name"), "Alex Doe");
    await userEvent.type(canvas.getByLabelText("Card number"), "5555555555554444");
    await userEvent.type(canvas.getByLabelText("Expiration date"), "1230");
    await userEvent.type(canvas.getByLabelText("Security code"), "123");
    await userEvent.click(canvas.getByRole("checkbox", { name: "Set as default payment method" }));
    await userEvent.click(canvas.getByRole("button", { name: "Save and use card" }));
    await expect(await canvas.findByText("Mastercard ····4444")).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Bag, 1 item" }));
    await userEvent.click(await body.findByRole("button", { name: "Payment methods" }));
    const card = (await canvas.findByText("Mastercard ····4444")).closest("article")!;
    await expect(within(card).getByText("123 Main Street, Apt 4B")).toBeVisible();
    await expect(within(card).getByText("Default")).toBeVisible();
    const defaultCard = canvas.getByText("Mastercard ····3737").closest("article")!;
    await expect(within(defaultCard).queryByText("Default")).not.toBeInTheDocument();
  },
};

export const CheckoutAfterDeletingAllCards: Story = {
  parameters: { route: "/" },
  beforeEach: () => {
    resetSupabaseMock(exampleSession);
    localStorage.setItem(BAG_STORAGE_KEY, JSON.stringify([{ productId: "sp-16", quantity: 1 }]));
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement); const body = within(document.body);
    await userEvent.click(await canvas.findByRole("button", { name: "Bag, 1 item" }));
    await userEvent.click(await body.findByRole("button", { name: "Payment methods" }));
    for (const name of ["Mastercard ending in 3737", "Visa ending in 4242"]) {
      await userEvent.click(await canvas.findByRole("button", { name: `Options for ${name}` }));
      await userEvent.click(await body.findByRole("menuitem", { name: "Delete" }));
      await userEvent.click(within(await body.findByRole("dialog")).getByRole("button", { name: "Delete card" }));
    }
    await userEvent.click(canvas.getByRole("button", { name: "Bag, 1 item" }));
    await userEvent.click(await body.findByRole("button", { name: "Review bag" }));
    await userEvent.click(await canvas.findByRole("button", { name: "Go to checkout" }));
    await userEvent.click(canvas.getByRole("button", { name: "Confirm contact information" }));
    await expect(canvas.getByRole("heading", { name: "No saved payment methods yet" })).toBeVisible();
    await expect(canvas.getByText("Add a payment method to continue with your order.")).toBeVisible();
    await expect(canvas.getByRole("button", { name: "Confirm and pay" })).toBeDisabled();
    await userEvent.click(canvas.getByRole("button", { name: "Add new card" }));
    await expect(canvas.queryByRole("checkbox", { name: "Set as default payment method" })).not.toBeInTheDocument();
    await userEvent.click(canvas.getByRole("button", { name: "Cancel" }));
    await expect(canvas.getByRole("heading", { name: "No saved payment methods yet" })).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Add new card" }));
    await userEvent.type(canvas.getByLabelText("Cardholder name"), "Alex Doe");
    await userEvent.type(canvas.getByLabelText("Card number"), "5555555555554444");
    await userEvent.type(canvas.getByLabelText("Expiration date"), "1230");
    await userEvent.type(canvas.getByLabelText("Security code"), "123");
    await userEvent.click(canvas.getByRole("button", { name: "Save and use card" }));
    const payment = within((await canvas.findByRole("heading", { name: "Payment method" })).closest("section")!);
    await expect(await payment.findByText("Mastercard ····4444")).toBeVisible();
    await expect(payment.getByText("Default")).toBeVisible();
    await expect(canvas.getByRole("button", { name: "Confirm and pay" })).toBeEnabled();
  },
};

export const CheckoutAfterDeletingAllCardsMobile: Story = { ...CheckoutAfterDeletingAllCards, globals: { viewport: { value: "mobile1", isRotated: false } } };

export const AddPaymentWithoutShippingAddress: Story = {
  parameters: { route: "/" },
  beforeEach: () => { resetSupabaseMock(exampleSession); },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement); const body = within(document.body);
    await userEvent.click(await canvas.findByRole("button", { name: "Bag" }));
    await userEvent.click(await body.findByRole("button", { name: "Saved addresses" }));
    for (const name of ["Work", "Home"]) {
      await userEvent.click(await canvas.findByRole("button", { name: `Options for ${name}` }));
      await userEvent.click(await body.findByRole("menuitem", { name: "Delete" }));
      await userEvent.click(within(await body.findByRole("dialog")).getByRole("button", { name: "Delete address" }));
    }
    await userEvent.click(canvas.getByRole("button", { name: "Bag" }));
    await userEvent.click(await body.findByRole("button", { name: "Payment methods" }));
    await userEvent.click(await canvas.findByRole("button", { name: "Add new card" }));
    await expect(canvas.queryByRole("checkbox", { name: "Use default shipping address as billing address" })).toBeNull();
    await expect(canvas.getByLabelText("Street address")).toBeVisible();
  },
};

export const AddedPaymentUsesSavedBillingAddress: Story = {
  parameters: { route: "/" },
  beforeEach: () => {
    resetSupabaseMock(exampleSession);
    localStorage.setItem(BAG_STORAGE_KEY, JSON.stringify([{ productId: "sp-16", quantity: 1 }]));
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement); const body = within(document.body);
    await userEvent.click(await canvas.findByRole("button", { name: "Bag, 1 item" }));
    await userEvent.click(await body.findByRole("button", { name: "Payment methods" }));
    await userEvent.click(await canvas.findByRole("button", { name: "Add new card" }));
    await userEvent.type(canvas.getByLabelText("Cardholder name"), "Alex Doe");
    await userEvent.type(canvas.getByLabelText("Card number"), "5555555555554444");
    await userEvent.type(canvas.getByLabelText("Expiration date"), "1230");
    await userEvent.type(canvas.getByLabelText("Security code"), "123");
    await expect(canvas.getByRole("checkbox", { name: "Use default shipping address as billing address" })).toBeChecked();
    await userEvent.click(canvas.getByRole("checkbox", { name: "Set as default payment method" }));
    await userEvent.click(canvas.getByRole("button", { name: "Save card" }));
    const card = (await canvas.findByText("Mastercard ····4444")).closest("article")!;
    await expect(within(card).getByText("123 Main Street, Apt 4B")).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Bag, 1 item" }));
    await userEvent.click(await body.findByRole("button", { name: "Saved addresses" }));
    await userEvent.click(await canvas.findByRole("button", { name: "Options for Work" }));
    await userEvent.click(await body.findByRole("menuitem", { name: "Set as default" }));
    await userEvent.click(canvas.getByRole("button", { name: "Bag, 1 item" }));
    await userEvent.click(await body.findByRole("button", { name: "Review bag" }));
    await userEvent.click(await canvas.findByRole("button", { name: "Go to checkout" }));
    const payment = within((await canvas.findByRole("heading", { name: "Payment method" })).closest("section")!);
    await expect(await payment.findByText("Mastercard ····4444")).toBeVisible();
    await expect(payment.getByText("123 Main Street, Apt 4B")).toBeVisible();
    const shipping = within(canvas.getByRole("heading", { name: "Shipping address" }).closest("section")!);
    await expect(shipping.getByText("456 Main Street, Apt 8C")).toBeVisible();
  },
};

export const OurPhilosophyRoute: Story = {
  parameters: { route: "/about/our-philosophy" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(await canvas.findByRole("heading", { level: 1, name: "Made for the moments that move you." })).toBeVisible();
    await expect(canvas.getByRole("link", { name: "Explore products" })).toHaveAttribute("href", "/#products");
    await expect(within(canvas.getByRole("navigation", { name: "Footer" })).getByRole("link", { name: "Our philosophy" })).toHaveAttribute("href", "/about/our-philosophy");
  },
};

export const BehindTheDesignRoute: Story = {
  parameters: { route: "/discover/behind-the-design" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(await canvas.findByRole("heading", { level: 1, name: "Designed to bring ideas to life." })).toBeVisible();
    await expect(canvas.getByRole("link", { name: "Read our philosophy" })).toHaveAttribute("href", "/about/our-philosophy");
    await userEvent.hover(canvas.getByRole("button", { name: "Discover" }));
    await expect(await within(document.body).findByRole("link", { name: "Behind the design" })).toHaveAttribute("href", "/discover/behind-the-design");
  },
};

export const CreativeWorkflowsRoute: Story = {
  parameters: { route: "/discover/creative-workflows" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(await canvas.findByRole("heading", { level: 1, name: "Follow the sound." })).toBeVisible();
    await expect(canvas.getByRole("link", { name: "Explore products" })).toHaveAttribute("href", "/#products");
    await userEvent.hover(canvas.getByRole("button", { name: "Discover" }));
    await expect(await within(document.body).findByRole("link", { name: "Creative workflows" })).toHaveAttribute("href", "/discover/creative-workflows");
  },
};

export const GettingStartedRoute: Story = {
  parameters: { route: "/learn/getting-started" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(await canvas.findByRole("heading", { level: 1, name: "Getting started." })).toBeVisible();
    await expect(canvas.getByRole("link", { name: "Discover creative workflows" })).toHaveAttribute("href", "/discover/creative-workflows");
    await expect(within(canvas.getByRole("navigation", { name: "Footer" })).getByRole("link", { name: "Getting started" })).toHaveAttribute("href", "/learn/getting-started");
    await userEvent.hover(canvas.getByRole("button", { name: "Learn" }));
    await waitFor(() => {
      const links = within(document.body).getAllByRole("link", { name: "Getting started" });
      expect(links.length).toBeGreaterThanOrEqual(2);
      for (const link of links) expect(link).toHaveAttribute("href", "/learn/getting-started");
    });
  },
};

export const CareMaintenanceRoute: Story = {
  parameters: { route: "/learn/care-maintenance" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(await canvas.findByRole("heading", { level: 1, name: "Care & maintenance." })).toBeVisible();
    const tip = canvas.getByRole("button", { name: "Cleaning your product" });
    await expect(tip).toHaveAttribute("aria-expanded", "false");
    await userEvent.click(tip);
    await expect(tip).toHaveAttribute("aria-expanded", "true");
    await waitFor(() => expect(canvas.getByText(/Turn the device off/)).toBeVisible());
    await userEvent.click(tip);
    await expect(tip).toHaveAttribute("aria-expanded", "false");
    await expect(within(canvas.getByRole("navigation", { name: "Footer" })).getByRole("link", { name: "Care & maintenance" })).toHaveAttribute("href", "/learn/care-maintenance");
  },
};

export const FaqsRoute: Story = {
  parameters: { route: "/support/faqs" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(await canvas.findByRole("heading", { level: 1, name: "Frequently asked questions." })).toBeVisible();
    const question = canvas.getByRole("button", { name: "How should I care for my product?" });
    await expect(question).toHaveAttribute("aria-expanded", "false");
    await userEvent.click(question);
    await expect(question).toHaveAttribute("aria-expanded", "true");
    const panel = document.getElementById(question.getAttribute("aria-controls")!)!;
    await expect(within(panel).getByRole("link", { name: "Care & maintenance" })).toHaveAttribute("href", "/learn/care-maintenance");
    await userEvent.click(question);
    await expect(question).toHaveAttribute("aria-expanded", "false");
    await expect(within(canvas.getByRole("navigation", { name: "Footer" })).getByRole("link", { name: "FAQs" })).toHaveAttribute("href", "/support/faqs");
  },
};

export const OurStoryRoute: Story = {
  parameters: { route: "/about/our-story" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(await canvas.findByRole("heading", { level: 1, name: "Our story." })).toBeVisible();
    await expect(canvas.getByText("2022", { selector: "span" })).toBeVisible();
    await expect(within(canvas.getByRole("main")).getByRole("link", { name: "Our philosophy" })).toHaveAttribute("href", "/about/our-philosophy");
    await expect(within(canvas.getByRole("navigation", { name: "Footer" })).getByRole("link", { name: "Our story" })).toHaveAttribute("href", "/about/our-story");
  },
};

export const ProductSetupRoute: Story = {
  parameters: { route: "/learn/product-setup" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(await canvas.findByRole("heading", { level: 1, name: "Product setup." })).toBeVisible();
    await expect(canvas.getByRole("heading", { name: "Get connected." })).toBeVisible();
    await expect(within(canvas.getByRole("main")).getByRole("link", { name: "Care & maintenance" })).toHaveAttribute("href", "/learn/care-maintenance");
    await expect(within(canvas.getByRole("navigation", { name: "Footer" })).getByRole("link", { name: "Product setup" })).toHaveAttribute("href", "/learn/product-setup");
  },
};

export const ShippingDeliveryRoute: Story = {
  parameters: { route: "/support/shipping-delivery" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(await canvas.findByRole("heading", { level: 1, name: "Shipping & delivery." })).toBeVisible();
    await expect(canvas.getByText(/Orders and deliveries are simulated/)).toBeVisible();
    await expect(canvas.getByText(/Standard shipping is free on all orders/)).toBeVisible();
    await expect(within(canvas.getByRole("main")).getByRole("link", { name: "Frequently asked questions" })).toHaveAttribute("href", "/support/faqs");
    await expect(within(canvas.getByRole("navigation", { name: "Footer" })).getByRole("link", { name: "Shipping & delivery" })).toHaveAttribute("href", "/support/shipping-delivery");
  },
};

export const ReturnsRefundsRoute: Story = {
  parameters: { route: "/support/returns-refunds" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(await canvas.findByRole("heading", { level: 1, name: "Returns & refunds." })).toBeVisible();
    await expect(canvas.getByText(/No payments, returns or refunds are processed/)).toBeVisible();
    await expect(canvas.getByText(/14 calendar days/)).toBeVisible();
    await expect(within(canvas.getByRole("main")).getByRole("link", { name: "Frequently asked questions" })).toHaveAttribute("href", "/support/faqs");
    await expect(within(canvas.getByRole("navigation", { name: "Footer" })).getByRole("link", { name: "Returns & refunds" })).toHaveAttribute("href", "/support/returns-refunds");
  },
};

export const WarrantyRoute: Story = {
  parameters: { route: "/support/warranty" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(await canvas.findByRole("heading", { level: 1, name: "Warranty." })).toBeVisible();
    await expect(canvas.getByText(/warranty requests cannot be submitted/)).toBeVisible();
    await expect(canvas.getByText(/one year from the original purchase date/)).toBeVisible();
    await expect(within(canvas.getByRole("main")).getByRole("link", { name: "Frequently asked questions" })).toHaveAttribute("href", "/support/faqs");
    await expect(within(canvas.getByRole("navigation", { name: "Footer" })).getByRole("link", { name: "Warranty" })).toHaveAttribute("href", "/support/warranty");
  },
};

export const ContactUsRoute: Story = {
  parameters: { route: "/support/contact-us" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(await canvas.findByRole("heading", { level: 1, name: "Contact us." })).toBeVisible();
    await expect(canvas.getByText("This form is a demo. Messages are not sent or stored.")).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Send message" }));
    await expect(canvas.getByText("Enter your name.")).toBeVisible();
    await userEvent.type(canvas.getByRole("textbox", { name: "Name" }), "Alex");
    await expect(canvas.queryByText("Enter your name.")).not.toBeInTheDocument();
    await userEvent.type(canvas.getByRole("textbox", { name: "Email" }), "alex@example.com");
    await userEvent.click(canvas.getByRole("combobox", { name: "Topic" }));
    await userEvent.click(await within(document.body).findByRole("option", { name: "Products" }));
    await userEvent.type(canvas.getByRole("textbox", { name: "Message" }), "A sample question.");
    await userEvent.click(canvas.getByRole("button", { name: "Send message" }));
    await expect(await canvas.findByText("Your message was not sent or stored. This form is part of the mood demo.")).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Try again" }));
    await expect(canvas.getByRole("textbox", { name: "Name" })).toHaveValue("");
    await expect(within(canvas.getByRole("navigation", { name: "Footer" })).getByRole("link", { name: "Contact us" })).toHaveAttribute("href", "/support/contact-us");
  },
};
