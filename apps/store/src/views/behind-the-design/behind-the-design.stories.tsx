import type { Meta, StoryObj } from "@storybook/react-vite";
import { BehindTheDesign } from "./behind-the-design";

const meta = { title: "Views/Behind the design", component: BehindTheDesign, parameters: { layout: "fullscreen" } } satisfies Meta<typeof BehindTheDesign>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Desktop: Story = {};
export const Mobile: Story = { globals: { viewport: { value: "mobile1", isRotated: false } } };
