// Contesta por privado, al minuto, los comentarios con palabra clave. Corre en Supabase (itera-admin) llamada por pg_cron cada minuto.
// Las palabras y los mensajes salen de comentarios.json (rama main): para cambiarlos no hace falta tocar esta función.
// Límites de Instagram: una respuesta por comentario y hasta 7 días después.
import postgres from "npm:postgres@3.4.5";

const IG = "17841446735165840";
const CONFIG = "https://raw.githubusercontent.com/LucasCein/itera-instagram/main/comentarios.json";
const TOKEN = Deno.env.get("IG_ACCESS_TOKEN");
const sql = postgres(Deno.env.get("SUPABASE_DB_URL")!, { max: 1, prepare: false, idle_timeout: 20 });

type Palabra = { palabra: string; activo: boolean; dias?: string[]; mensaje: string };

async function api(path: string, params: Record<string, string> = {}, cuerpo?: unknown) {
  const r = await fetch(`https://graph.facebook.com/v25.0/${path}?${new URLSearchParams(params)}`, {
    method: cuerpo ? "POST" : "GET",
    signal: AbortSignal.timeout(15000),
    headers: { Authorization: `Bearer ${TOKEN}`, ...(cuerpo ? { "Content-Type": "application/json" } : {}) },
    body: cuerpo ? JSON.stringify(cuerpo) : undefined,
  }).then((x) => x.json());
  if (r.error) throw new Error(`${r.error.code ?? ""}/${r.error.error_subcode ?? ""} ${r.error.message}`);
  return r;
}
const limpiar = (t?: string) =>
  ` ${(t ?? "").normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim()} `;

async function autorizado(req: Request) {
  const dada = req.headers.get("x-clave") ?? "";
  const [fila] = await sql`select decrypted_secret as clave from vault.decrypted_secrets where name = 'responder_comentarios'`;
  if (!fila || dada.length !== fila.clave.length) return false;
  let dif = 0;
  for (let i = 0; i < dada.length; i++) dif |= dada.charCodeAt(i) ^ fila.clave.charCodeAt(i);
  return dif === 0;
}

async function responder() {
  if (!TOKEN) return { estado: "falta la clave IG_ACCESS_TOKEN" };
  const config = await fetch(CONFIG, { signal: AbortSignal.timeout(10000) });
  if (!config.ok) throw new Error(`comentarios.json: ${config.status}`);
  const palabras = ((await config.json()).palabras as Palabra[]).filter((p) => p.activo);
  const cuenta = { leidos: 0, mandados: 0, fallidos: 0 };
  if (!palabras.length) return cuenta;

  const desde = Date.now() - 7 * 864e5;
  const medios = (await api(`${IG}/media`, { fields: "id,timestamp,comments_count", limit: "30" })).data;
  for (const m of medios) {
    if (!m.comments_count) continue;
    const dia = new Date(Date.parse(m.timestamp) - 3 * 36e5).toISOString().slice(0, 10); // fecha de Argentina
    const valen = palabras.filter((p) => !p.dias || p.dias.includes(dia));
    if (!valen.length) continue;
    const { data } = await api(`${m.id}/comments`, { fields: "id,text,timestamp,from", limit: "50" });
    for (const c of data) {
      cuenta.leidos++;
      if (Date.parse(c.timestamp) < desde || c.from?.id === IG) continue;
      const texto = limpiar(c.text);
      const p = texto.trim().split(" ").length <= 5 && valen.find((x) => texto.includes(limpiar(x.palabra)));
      if (!p) continue;
      // Se reserva el comentario antes de mandar, así dos corridas a la vez no contestan dos veces. Hasta tres intentos.
      const [turno] = await sql`
        insert into instagram.respuestas (comentario, palabra) values (${c.id}, ${p.palabra})
        on conflict (comentario) do update set intentos = instagram.respuestas.intentos + 1, intentado = now()
          where instagram.respuestas.estado = 'fallo' and instagram.respuestas.intentos < 3
            and instagram.respuestas.intentado < now() - interval '5 minutes'
        returning comentario`;
      if (!turno) continue;
      try {
        await api(`${IG}/messages`, {}, { recipient: { comment_id: c.id }, message: { text: p.mensaje } });
        await sql`update instagram.respuestas set estado = 'mandado', error = null where comentario = ${c.id}`;
        cuenta.mandados++;
      } catch (e) {
        await sql`update instagram.respuestas set estado = 'fallo', error = ${String((e as Error).message).slice(0, 300)} where comentario = ${c.id}`;
        cuenta.fallidos++;
      }
    }
  }
  return cuenta;
}

Deno.serve(async (req) => {
  try {
    if (req.method !== "POST" || !(await autorizado(req))) return new Response("No autorizado", { status: 401 });
    return Response.json(await responder());
  } catch (e) {
    console.error((e as Error).message);
    return Response.json({ error: "No se pudo completar" }, { status: 500 });
  }
});
