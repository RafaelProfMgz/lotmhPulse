import { timingSafeEqual } from "node:crypto";
export function authorizedAdmin(
  header: string | null,
  username: string | undefined,
  password: string | undefined,
) {
  if (!username || !password || !header) return false;
  const expected = Buffer.from(
    `Basic ${Buffer.from(`${username}:${password}`).toString("base64")}`,
  );
  const supplied = Buffer.from(header);
  return (
    supplied.length === expected.length && timingSafeEqual(supplied, expected)
  );
}
