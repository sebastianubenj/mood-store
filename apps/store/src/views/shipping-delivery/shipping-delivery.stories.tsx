import type { Meta, StoryObj } from "@storybook/react-vite";
import { ShippingDelivery } from "./shipping-delivery";

const meta = { title: "Views/Shipping & delivery", component: ShippingDelivery, parameters: { layout: "fullscreen" } } satisfies Meta<typeof ShippingDelivery>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Desktop: Story = {};
export const Mobile: Story = { globals: { viewport: { value: "mobile1", isRotated: false } } };
