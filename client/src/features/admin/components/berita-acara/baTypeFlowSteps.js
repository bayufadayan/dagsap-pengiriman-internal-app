export function getVerifierOrdinal(steps, index) {
  if (steps[index]?.role !== "verificator") return null;

  let number = steps.slice(0, index + 1).filter((step) => step.role === "verificator").length;
  const numerals = [[1000, "M"], [900, "CM"], [500, "D"], [400, "CD"], [100, "C"], [90, "XC"], [50, "L"], [40, "XL"], [10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"]];
  let result = "";
  for (const [value, symbol] of numerals) {
    while (number >= value) {
      result += symbol;
      number -= value;
    }
  }
  return result;
}
