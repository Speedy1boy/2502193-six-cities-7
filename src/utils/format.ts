import { RatingScale } from '../const';

export const capitalize = (value: string) =>
  value.charAt(0).toUpperCase() + value.slice(1);

export const getRatingWidth = (rating: number): string =>
  `${Math.min(Math.round(rating), RatingScale.Max) * RatingScale.PercentPerStar}%`;
