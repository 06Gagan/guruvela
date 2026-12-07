// src/config/constants.js
// Default prediction year, round, and official 5-year JoSAA archive metadata (2021-2025).
export const JOSAA_ARCHIVE_YEARS = [
  { year: 2025, round: 6, label: '2025 (Round 6 — Final)' },
  { year: 2024, round: 5, label: '2024 (Round 5 — Final)' },
  { year: 2023, round: 6, label: '2023 (Round 6 — Final)' },
  { year: 2022, round: 6, label: '2022 (Round 6 — Final)' },
  { year: 2021, round: 6, label: '2021 (Round 6 — Final)' },
];

export const JOSAA_FINAL_ROUND_BY_YEAR = Object.fromEntries(
  JOSAA_ARCHIVE_YEARS.map((item) => [item.year, item.round])
);

export const JOSAA_PREDICTION_YEAR = 2025;
export const JOSAA_PREDICTION_ROUND = 6;
export const CSAB_PREDICTION_YEAR = 2024;
export const CSAB_PREDICTION_ROUND = 2;

// Gemini API configuration
export const GEMINI_MAX_OUTPUT_TOKENS = 200;
