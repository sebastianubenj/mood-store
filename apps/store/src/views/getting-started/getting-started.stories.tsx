import type { Meta, StoryObj } from "@storybook/react-vite";
import { GettingStarted } from "./getting-started";

const meta = { title: "Views/Getting started", component: GettingStarted, parameters: { layout: "fullscreen" } } satisfies Meta<typeof GettingStarted>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Desktop: Story = {};
export const Mobile: Story = { globals: { viewport: { value: "mobile1", isRotated: false } } };
