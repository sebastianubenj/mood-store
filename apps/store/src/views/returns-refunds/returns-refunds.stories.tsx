import type { Meta, StoryObj } from "@storybook/react-vite";
import { ReturnsRefunds } from "./returns-refunds";

const meta = { title: "Views/Returns & refunds", component: ReturnsRefunds, parameters: { layout: "fullscreen" } } satisfies Meta<typeof ReturnsRefunds>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Desktop: Story = {};
export const Mobile: Story = { globals: { viewport: { value: "mobile1", isRotated: false } } };
