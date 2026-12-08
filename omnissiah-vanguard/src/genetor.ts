import { actOf } from './floorFlow';
import { GENETOR_GREETING_ACT1, GENETOR_GREETING_ACT2, GENETOR_GREETING_ACT3 } from './narrative';

export function genetorGreeting(floorNumber: number): string {
  if (floorNumber <= 3) return GENETOR_GREETING_ACT1;
  if (actOf(floorNumber) === 2) return GENETOR_GREETING_ACT2;
  return GENETOR_GREETING_ACT3;
}
