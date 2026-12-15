/** Estimate delivery after 3–5 weekdays. Public holidays are not modeled. */
export function estimatedDelivery(date = new Date()): string {
  const start = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const addWeekdays = (amount: number) => {
    const result = new Date(start);
    for (let count = 0; count < amount;) {
      result.setDate(result.getDate() + 1);
      if (result.getDay() !== 0 && result.getDay() !== 6) count++;
    }
    return result;
  };
  const first = addWeekdays(3);
  const last = addWeekdays(5);
  const month = (value: Date) => value.toLocaleDateString("en-US", { month: "short" });
  const startLabel = first.getFullYear() !== last.getFullYear()
    ? `${month(first)} ${first.getDate()}, ${first.getFullYear()}`
    : `${month(first)} ${first.getDate()}`;
  const endLabel = first.getMonth() === last.getMonth() && first.getFullYear() === last.getFullYear()
    ? `${last.getDate()}, ${last.getFullYear()}` : `${month(last)} ${last.getDate()}, ${last.getFullYear()}`;
  return `${startLabel}–${endLabel}`;
}
