import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fireEvent, userEvent, waitFor, within } from "storybook/test";
import { Home } from "@/views/home/home";
import { PRODUCTS } from "@/lib/catalog";
import { BAG_STORAGE_KEY } from "@/lib/bag";

const meta = {
  title: "Views/Product detail",
  component: Home,
  args: { product: PRODUCTS.find((product) => product.id === "sp-12")! },
  parameters: { layout: "fullscreen" },
  beforeEach: () => { localStorage.removeItem(BAG_STORAGE_KEY); },
} satisfies Meta<typeof Home>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Desktop: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(await canvas.findByRole("heading", { name: "SP-12 Aluminum" })).toBeVisible();
    await expect(canvas.getByText("$399")).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Next image" }));
    await waitFor(() => expect(canvas.getByRole("group", { name: "2 of 4" })).toBeVisible());
    await userEvent.click(canvas.getByRole("button", { name: "Show image 1" }));
    await waitFor(() => expect(canvas.getByRole("img", { name: "SP-12 aluminum speaker" })).toBeVisible());
    await userEvent.click(canvas.getByRole("button", { name: "Add to bag" }));
    await expect(canvas.getByRole("button", { name: "Bag, 1 item" })).toBeVisible();
  },
};

export const LoopForward: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(await canvas.findByRole("button", { name: "Show image 4" }));
    await waitFor(() => expect(canvas.getByRole("button", { name: "Show image 4" })).toHaveAttribute("aria-current", "true"));
    await userEvent.click(canvas.getByRole("button", { name: "Next image" }));
    await waitFor(() => expect(canvas.getByRole("button", { name: "Show image 1" })).toHaveAttribute("aria-current", "true"));
  },
};

export const RapidNavigation: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const next = await canvas.findByRole("button", { name: "Next image" });
    await userEvent.dblClick(next);
    await waitFor(() => expect(canvas.getByRole("button", { name: "Show image 3" })).toHaveAttribute("aria-current", "true"));
  },
};

export const Mobile: Story = {
  globals: { viewport: { value: "mobile2", isRotated: false } },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(await canvas.findByRole("button", { name: "Show image 3" }));
    await waitFor(() => expect(canvas.getByRole("button", { name: "Show image 3" })).toHaveAttribute("aria-current", "true"));
  },
};

export const MobileSwipe: Story = {
  globals: { viewport: { value: "mobile2", isRotated: false } },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const track = await canvas.findByRole("group", { name: "Product images" });
    const touch = (clientX: number) => new Touch({ identifier: 1, target: track, clientX, clientY: 200 });
    fireEvent.touchStart(track, { touches: [touch(300)], changedTouches: [touch(300)] });
    fireEvent.touchMove(track, { touches: [touch(80)], changedTouches: [touch(80)], cancelable: true });
    fireEvent.touchEnd(track, { changedTouches: [touch(80)] });
    await waitFor(() => expect(canvas.getByRole("button", { name: "Show image 2" })).toHaveAttribute("aria-current", "true"));
  },
};
