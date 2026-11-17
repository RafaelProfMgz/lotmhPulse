import { timingSafeEqual } from "node:crypto";
import type { Status } from "./services.ts";
export function authorized(header: string | null, secret: string | undefined) {
  if (!secret || !header) return false;
  const a = Buffer.from(header);
  const b = Buffer.from(`Bearer ${secret}`);
  return a.length === b.length && timingSafeEqual(a, b);
}
export function parseWebhook(value: unknown) {
  if (!value || typeof value !== "object")
    throw new Error("Corpo JSON inválido.");
  const data = value as Record<string, unknown>;
  const valid: Status[] = ["operational", "degraded", "outage", "maintenance"];
  if (!valid.includes(data.status as Status))
    throw new Error("Status inválido.");
  for (const key of ["id", "title", "message"])
    if (
      typeof data[key] !== "string" ||
      !(data[key] as string).trim() ||
      (data[key] as string).length > (key === "message" ? 5000 : 300)
    )
      throw new Error(`Campo ${key} inválido.`);
  return {
    id: data.id as string,
    title: data.title as string,
    message: data.message as string,
    status: data.status as Status,
  };
}
