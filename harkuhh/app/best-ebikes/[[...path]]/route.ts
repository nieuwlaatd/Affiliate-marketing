import { goneResponse } from '@/lib/gone';

// Verwijderd op 2026-11-30, zie lib/gone.ts.
export function GET() {
  return goneResponse();
}

export function HEAD() {
  return goneResponse();
}
