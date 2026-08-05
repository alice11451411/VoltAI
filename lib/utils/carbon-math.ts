export interface EmissionStandard {
  name: string;
  region: string;
  pricePerTon: number;
  description: string;
  eligible: boolean;
}

export const EMISSION_FACTORS: Record<string, number> = {
  "Saudi Arabia": 0.65,
  UAE: 0.42,
  Qatar: 0.58,
  Kuwait: 0.72,
  Oman: 0.55,
  Bahrain: 0.6,
  Germany: 0.35,
  China: 0.55,
};

export const CARBON_STANDARDS: EmissionStandard[] = [
  {
    name: "EU-ETS",
    region: "European Union",
    pricePerTon: 78.0,
    description:
      "The world's largest carbon market. Highest prices, strictest compliance.",
    eligible: false,
  },
  {
    name: "VCS",
    region: "Global (Voluntary)",
    pricePerTon: 8.2,
    description:
      "Verified Carbon Standard. Most widely used voluntary carbon credit program.",
    eligible: true,
  },
  {
    name: "Gold Standard",
    region: "Global (Voluntary)",
    pricePerTon: 12.5,
    description:
      "Premium voluntary standard with strong SDG co-benefits focus.",
    eligible: true,
  },
  {
    name: "Saudi GEM",
    region: "Saudi Arabia",
    pricePerTon: 15.0,
    description:
      "Saudi Greenhouse Gas Crediting Mechanism. Emerging domestic carbon market aligned with Vision 2030.",
    eligible: true,
  },
];

export function calcCarbonOffset(kWh: number, country: string): number {
  const factor = EMISSION_FACTORS[country] ?? 0.5;
  return (kWh * factor) / 1000;
}

export function calcRevenue(
  co2Tons: number,
  pricePerTon: number
): number {
  return co2Tons * pricePerTon;
}

export function formatCurrency(amount: number, currency = "USD"): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatNumber(n: number): string {
  return new Intl.NumberFormat("en-US").format(n);
}

export function formatCO2(tons: number): string {
  if (tons >= 1000) return `${(tons / 1000).toFixed(1)}k t`;
  return `${tons.toFixed(1)} t`;
}
