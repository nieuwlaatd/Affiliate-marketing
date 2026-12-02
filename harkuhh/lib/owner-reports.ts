/**
 * Owner Reports: gedeelde constanten voor formulier en API.
 *
 * REWARD: zet hier de vergoeding neer zodra die is besloten (bijvoorbeeld
 * "$20 Amazon gift card"). null = geen vergoeding noemen. De vergoeding hangt
 * nooit af van wat iemand schrijft (FTC-regel tegen nepreviews, 2024); de
 * paginatekst zegt dat ook.
 */
export const OWNER_REPORT_REWARD: string | null = null;

export const TERRAIN = [
  { id: 'flat', label: 'Mostly flat' },
  { id: 'mixed', label: 'Some hills' },
  { id: 'hilly', label: 'Hilly' },
] as const;

export const ASSIST = [
  { id: 'low', label: 'Low assist (1 or 2)' },
  { id: 'medium', label: 'Medium assist' },
  { id: 'high', label: 'High assist' },
  { id: 'throttle', label: 'Mostly throttle' },
] as const;

export const BUY_AGAIN = [
  { id: 'yes', label: 'Yes' },
  { id: 'no', label: 'No' },
  { id: 'unsure', label: 'Not sure' },
] as const;

export type TerrainId = (typeof TERRAIN)[number]['id'];
export type AssistId = (typeof ASSIST)[number]['id'];
export type BuyAgainId = (typeof BUY_AGAIN)[number]['id'];

export const LIMITS = {
  weightMin: 80,
  weightMax: 500,
  rangeMin: 1,
  rangeMax: 200,
  adviceMin: 20,
  adviceMax: 1000,
  problemsMax: 1000,
  nameMax: 40,
};
