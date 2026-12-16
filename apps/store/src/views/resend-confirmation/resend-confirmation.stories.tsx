import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, within } from "storybook/test";
import { ResendConfirmation } from "./resend-confirmation";

const meta = { title: "Views/Resend confirmation", component: ResendConfirmation, parameters: { layout: "fullscreen" }, args: { onSend: fn(async () => "sent" as const) } } satisfies Meta<typeof ResendConfirmation>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Preview: Story = {};

export const Default: Story = {
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Send confirmation email" }));
    await expect(canvas.getByText("Enter your email address.")).toBeVisible();
    await userEvent.type(canvas.getByLabelText("Email"), "person@example.com");
    await userEvent.click(canvas.getByRole("button", { name: "Send confirmation email" }));
    await expect(args.onSend).toHaveBeenCalledWith("person@example.com");
    await expect(canvas.getByText(/If an unconfirmed account exists/)).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Resend confirmation email" }));
    await expect(args.onSend).toHaveBeenCalledTimes(2);
    await userEvent.click(canvas.getByRole("button", { name: "Use a different email" }));
    const email = canvas.getByLabelText("Email");
    await expect(email).toHaveValue("person@example.com");
    await userEvent.clear(email);
    await userEvent.type(email, "another@example.com");
    await userEvent.click(canvas.getByRole("button", { name: "Send confirmation email" }));
    await expect(args.onSend).toHaveBeenLastCalledWith("another@example.com");
  },
};
