/**
 * "Test ride or service near you": US dealers and showrooms from
 * lib/store-data.ts that carry a brand in the rider's state. Answers the
 * biggest reason people don't buy an e-bike: never having tried one.
 */
import { STORES, type Store } from './store-data';

export function dealersFor(brand: string, stateName?: string): Store[] {
  if (!stateName) return [];
  const b = brand.toLowerCase();
  return STORES.filter(
    (s) => s.countryCode === 'US' && s.state === stateName && s.brands.some((x) => x.toLowerCase() === b),
  ).sort((a, c) => Number(c.types.includes('test-ride')) - Number(a.types.includes('test-ride')));
}

export function dealerLine(stores: Store[]): string | undefined {
  if (stores.length === 0) return undefined;
  const first = stores[0];
  const what = first.types.includes('test-ride') ? 'Test ride' : first.types.includes('service') ? 'Service' : 'Sold';
  const more = stores.length > 1 ? ` and ${stores.length - 1} more` : '';
  return `${what} at ${first.name}, ${first.city}${more}`;
}
