import type { Meta, StoryObj } from "@storybook/react-vite";
import { ProductSetup } from "./product-setup";

const meta = { title: "Views/Product setup", component: ProductSetup, parameters: { layout: "fullscreen" } } satisfies Meta<typeof ProductSetup>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Desktop: Story = {};
export const Mobile: Story = { globals: { viewport: { value: "mobile1", isRotated: false } } };
