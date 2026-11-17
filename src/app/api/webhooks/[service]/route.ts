import { services } from "@/lib/services";
import { authorized, parseWebhook } from "@/lib/webhook";
import { recordIncident, recordSnapshot } from "@/lib/store";

export const runtime = "nodejs";
const MAX_BODY_BYTES = 16384;

export async function POST(
  request: Request,
  context: { params: Promise<{ service: string }> },
) {
  if (!process.env.WEBHOOK_SECRET) {
    return Response.json(
      { error: "Configure WEBHOOK_SECRET no servidor." },
      { status: 503 },
    );
  }
  if (
    !authorized(
      request.headers.get("authorization"),
      process.env.WEBHOOK_SECRET,
    )
  ) {
    return Response.json({ error: "Não autorizado." }, { status: 401 });
  }
  const { service } = await context.params;
  if (!services.some((item) => item.id === service)) {
    return Response.json({ error: "Serviço não cadastrado." }, { status: 404 });
  }
  const reader = request.body?.getReader();
  if (!reader)
    return Response.json({ error: "Corpo JSON obrigatório." }, { status: 400 });
  const chunks: Uint8Array[] = [];
  let size = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > MAX_BODY_BYTES) {
        await reader.cancel();
        return Response.json(
          { error: "Payload muito grande." },
          { status: 413 },
        );
      }
      chunks.push(value);
    }
  } catch {
    return Response.json(
      { error: "Não foi possível ler o corpo da requisição." },
      { status: 400 },
    );
  } finally {
    reader.releaseLock();
  }
  let event: ReturnType<typeof parseWebhook>;
  try {
    event = parseWebhook(JSON.parse(Buffer.concat(chunks).toString("utf8")));
  } catch (error) {
    return Response.json(
      {
        error:
          error instanceof SyntaxError
            ? "JSON inválido."
            : error instanceof Error
              ? error.message
              : "Evento inválido.",
      },
      { status: 400 },
    );
  }
  try {
    recordIncident({ ...event, service });
    recordSnapshot(service, event.status, "webhook");
    return Response.json({ received: true, id: event.id });
  } catch (error) {
    console.error("Falha ao persistir webhook:", error);
    return Response.json(
      { error: "Não foi possível salvar o evento." },
      { status: 500 },
    );
  }
}
