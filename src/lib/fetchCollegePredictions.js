// src/lib/fetchCollegePredictions.js
import { getJosaaPredictions } from './dataService';
import { JOSAA_PREDICTION_YEAR, JOSAA_PREDICTION_ROUND } from '../config/constants';

export async function fetchCollegePredictions(
  params,
  { year = JOSAA_PREDICTION_YEAR, round = JOSAA_PREDICTION_ROUND } = {}
) {
  const { rows } = await getJosaaPredictions(params, { year, round });
  return rows;
}
