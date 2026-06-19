export const exchangeRates: Record<string, number> = {
  "AOA": 1.0,
  "USD": 0.0012,  // 1 AOA = 0.0012 USD (~ 833 AOA por USD)
  "EUR": 0.0011,  // 1 AOA = 0.0011 EUR (~ 909 AOA por EUR)
  "GBP": 0.00094  // 1 AOA = 0.00094 GBP (~ 1063 AOA por GBP)
};

export function formatCurrency(valueAOA: number, targetCurrency: string): string {
  const rate = exchangeRates[targetCurrency] || 1.0;
  const converted = valueAOA * rate;

  switch (targetCurrency) {
    case "USD":
      return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(converted);
    case "EUR":
      return new Intl.NumberFormat("de-DE", { style: "currency", currency: "EUR" }).format(converted);
    case "GBP":
      return new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP" }).format(converted);
    case "AOA":
    default:
      return new Intl.NumberFormat("pt-AO", { 
        style: "currency", 
        currency: "AOA",
        minimumFractionDigits: 0,
        maximumFractionDigits: 0
      }).format(converted).replace("AOA", "Kz");
  }
}

// Simulated automated tracker states
export const shippingProvinces = [
  { name: "Luanda", priceAOA: 15000, days: 1 },
  { name: "Benguela", priceAOA: 25000, days: 2 },
  { name: "Huambo", priceAOA: 30000, days: 3 },
  { name: "Lubango", priceAOA: 35000, days: 3 },
  { name: "Cabinda", priceAOA: 45000, days: 2 },
  { name: "Moxico", priceAOA: 40000, days: 4 },
  { name: "Uíge", priceAOA: 30000, days: 3 }
];
