import { describe, expect, it } from "vitest";
import { estimatedDelivery } from "./delivery";

describe("estimatedDelivery", () => {
  it("counts only weekdays from the day after the order", () => {
    expect(estimatedDelivery(new Date(2026, 11, 14))).toBe("Dec 17–21, 2026");
    expect(estimatedDelivery(new Date(2026, 11, 18))).toBe("Dec 23–25, 2026");
    expect(estimatedDelivery(new Date(2026, 11, 19))).toBe("Dec 23–25, 2026");
  });
  it("formats month and year boundaries", () => {
    expect(estimatedDelivery(new Date(2026, 0, 27))).toBe("Jan 30–Feb 3, 2026");
    expect(estimatedDelivery(new Date(2026, 11, 28))).toBe("Dec 31, 2026–Jan 4, 2027");
  });
});
