import type { Meta, StoryObj } from "@storybook/react-vite";
import { CreativeWorkflows } from "./creative-workflows";

const meta = { title: "Views/Creative workflows", component: CreativeWorkflows, parameters: { layout: "fullscreen" } } satisfies Meta<typeof CreativeWorkflows>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Desktop: Story = {};
export const Mobile: Story = { globals: { viewport: { value: "mobile1", isRotated: false } } };
