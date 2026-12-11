import type { Meta, StoryObj } from "@storybook/react-vite";
import { OurPhilosophy } from "./our-philosophy";

const meta = { title: "Views/Our philosophy", component: OurPhilosophy, parameters: { layout: "fullscreen" } } satisfies Meta<typeof OurPhilosophy>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Desktop: Story = {};
export const Mobile: Story = { globals: { viewport: { value: "mobile1", isRotated: false } } };
