// Prod (Dokploy) and local (docker-compose.yml) must run this Postgres major.
// tests/versions-sync.test.ts ties it to docker-compose.yml; /api/health fails on mismatch.
export const POSTGRES_MAJOR = 19;

export function postgresMajor(serverVersionNum: string | number): number {
  return Math.floor(Number(serverVersionNum) / 10000);
}
