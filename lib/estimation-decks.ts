export const ESTIMATION_METHODS = [
  "fibonacci",
  "modified_fibonacci",
  "tshirt",
  "powers_of_two",
  "linear",
] as const;

export type EstimationMethod = (typeof ESTIMATION_METHODS)[number];

export type EstimationDeck = {
  key: EstimationMethod;
  values: readonly string[];
  numeric: boolean;
};

export const SPECIAL_CARDS = ["?", "coffee"] as const;

export const ESTIMATION_DECKS: Record<EstimationMethod, EstimationDeck> = {
  fibonacci: {
    key: "fibonacci",
    values: ["0", "1", "2", "3", "5", "8", "13", "21", ...SPECIAL_CARDS],
    numeric: true,
  },
  modified_fibonacci: {
    key: "modified_fibonacci",
    values: ["0", "0.5", "1", "2", "3", "5", "8", "13", "20", "40", "100", ...SPECIAL_CARDS],
    numeric: true,
  },
  tshirt: {
    key: "tshirt",
    values: ["XS", "S", "M", "L", "XL", "XXL", ...SPECIAL_CARDS],
    numeric: false,
  },
  powers_of_two: {
    key: "powers_of_two",
    values: ["1", "2", "4", "8", "16", "32", "64", ...SPECIAL_CARDS],
    numeric: true,
  },
  linear: {
    key: "linear",
    values: ["1", "2", "3", "4", "5", "6", "7", "8", "9", "10", ...SPECIAL_CARDS],
    numeric: true,
  },
};

export function isEstimationMethod(value: string): value is EstimationMethod {
  return ESTIMATION_METHODS.includes(value as EstimationMethod);
}

export function getDeck(method: EstimationMethod) {
  return ESTIMATION_DECKS[method];
}

export function isSpecialCard(value: string) {
  return (SPECIAL_CARDS as readonly string[]).includes(value);
}
