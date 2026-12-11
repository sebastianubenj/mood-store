import type { Meta, StoryObj } from "@storybook/react-vite";
import { Warranty } from "./warranty";

const meta = { title: "Views/Warranty", component: Warranty, parameters: { layout: "fullscreen" } } satisfies Meta<typeof Warranty>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Desktop: Story = {};
export const Mobile: Story = { globals: { viewport: { value: "mobile1", isRotated: false } } };
