export const DISTRICT_DIVISION: Record<string, string> = {
  Dhaka: "Dhaka", Gazipur: "Dhaka", Narayanganj: "Dhaka", Savar: "Dhaka", Tangail: "Dhaka", Narsingdi: "Dhaka",
  Chattogram: "Chattogram", Cumilla: "Chattogram", "Cox's Bazar": "Chattogram",
  Khulna: "Khulna", Jashore: "Khulna", Rajshahi: "Rajshahi", Bogura: "Rajshahi",
  Rangpur: "Rangpur", Dinajpur: "Rangpur", Sylhet: "Sylhet", Barishal: "Barishal", Mymensingh: "Mymensingh",
};
export const DISTRICTS = Object.keys(DISTRICT_DIVISION);
export const DIVISIONS = Array.from(new Set(Object.values(DISTRICT_DIVISION)));

/** Approximate district centre points [lat, lng] for the demo map. Not survey-grade. */
export const DISTRICT_COORDS: Record<string, [number, number]> = {
  Dhaka: [23.81, 90.41], Gazipur: [24.0, 90.42], Narayanganj: [23.62, 90.5], Savar: [23.86, 90.26], Tangail: [24.25, 89.92],
  Narsingdi: [23.92, 90.72], Chattogram: [22.34, 91.83], Cumilla: [23.46, 91.18], "Cox's Bazar": [21.45, 91.98], Khulna: [22.82, 89.55],
  Jashore: [23.17, 89.21], Rajshahi: [24.37, 88.6], Bogura: [24.85, 89.37], Rangpur: [25.75, 89.25], Dinajpur: [25.63, 88.64],
  Sylhet: [24.9, 91.87], Barishal: [22.7, 90.37], Mymensingh: [24.75, 90.41],
};
