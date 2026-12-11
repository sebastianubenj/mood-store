import type { Meta, StoryObj } from "@storybook/react-vite";
import { OurStory } from "./our-story";

const meta = { title: "Views/Our story", component: OurStory, parameters: { layout: "fullscreen" } } satisfies Meta<typeof OurStory>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Desktop: Story = {};
export const Mobile: Story = { globals: { viewport: { value: "mobile1", isRotated: false } } };
