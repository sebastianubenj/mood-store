import type { Meta, StoryObj } from "@storybook/react-vite";
import { ContactUs } from "./contact-us";

const meta = { title: "Views/Contact us", component: ContactUs, parameters: { layout: "fullscreen" } } satisfies Meta<typeof ContactUs>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Desktop: Story = {};
export const Mobile: Story = { globals: { viewport: { value: "mobile1", isRotated: false } } };
