const KEY = "jobtree.world.sales.turn-records.v1";
const COLLECTION = "matinal_registros";
const TYPES = new Set(["compromisos_mesa_sur","vespertina_pendiente","turno_analista_resumen"]);
const MAX = 100;
const json = (data, status = 200) => new Response(JSON.stringify(data), {
  status, headers: { "Content-Type": "application/json; charset=utf-8" }
});
const fail = (error,status) => json({error},status);
export async function jobTreeSalesLocalRequest(path, options) {
  if (path !== "actions" || options?.method !== "POST" || typeof options?.body !== "string" || options.body.length > 16384) return fail("Solicitud inválida.",400);
  let body;
  try { body = JSON.parse(options.body); } catch { return fail("Solicitud inválida.",400); }
  const {action,args} = body ?? {};
  if (args?.collection !== COLLECTION) return fail("Registro desconocido.",400);
  if (action !== "records.list" && action !== "records.create") return fail("Acción desconocida.",400);
  const normalizeLimit = n => Number.isInteger(n) ? Math.max(0,Math.min(MAX,n)) : MAX;
  if (action === "records.create") {
    const {idempotency_key:id,value} = args;
    if (typeof id !== "string" || !/^[a-z0-9_-]{1,100}$/i.test(id) ||
        !value || !TYPES.has(value.tipo) || typeof value.fecha !== "string" ||
        !Number.isFinite(Date.parse(value.fecha))) return fail("Registro inválido.",400);
  }
  try {
    const storage = globalThis.localStorage;
    const raw = storage.getItem(KEY);
    const all = raw === null ? [] : JSON.parse(raw);
    if (!Array.isArray(all)) return fail("El registro de este navegador no se pudo leer.",500);
    const records = all.filter(r => typeof r?.id === "string" && TYPES.has(r?.value?.tipo)).slice(-MAX);
    if (action === "records.list") return json({data:{records:records.slice().reverse().slice(0,normalizeLimit(args.limit))}});
    const {idempotency_key:id,value} = args;
    const prior = records.find(r => r.id === id);
    if (prior) return json({data:{record:prior,duplicate:true}});
    const record = {id,value};
    storage.setItem(KEY,JSON.stringify([...records,record].slice(-MAX)));
    return json({data:{record}},201);
  } catch {
    return fail("No se pudo acceder al guardado de este navegador.",503);
  }
}
