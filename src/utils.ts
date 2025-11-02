function getDate(date: Date = new Date()) {
  const year = date.getFullYear();
  return {
    fullYear: padValue(year),
    shortYear: padValue(year % 100, 2),
    month: padValue(date.getMonth() + 1, 2),
    day: padValue(date.getDate(), 2),
    hours: padValue(date.getHours(), 2),
    minutes: padValue(date.getMinutes(), 2),
    seconds: padValue(date.getSeconds(), 2),
    milliseconds: padValue(date.getMilliseconds(), 3),
  };
}

function padValue(
  value: number | string = 0,
  length: number = 0,
  options?: { position?: "start" | "end"; char?: string },
): string {
  const { position = "start", char = "0" } = options ?? {};
  if (char.length !== 1) throw new Error("padChar must be exactly one character.");
  return String(value)[position === "start" ? "padStart" : "padEnd"](length, char);
}

export { getDate, padValue }
export default { getDate, padValue }
