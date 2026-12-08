// Contador de visitas propio. GET /api/visitas?op=get lee; op=hit suma una visita.
// Guarda el total y el conteo diario en Netlify Blobs. Sin cookies ni datos personales.
import { getStore } from "@netlify/blobs";

const json = (body, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
  });

export default async (req) => {
  if (req.method !== "GET") return json({ error: "método no permitido" }, 405);
  const store = getStore("visitas");
  const url = new URL(req.url);
  // Solo suma si la petición viene de la propia página (evita que un enlace externo infle el número).
  const mismaOrigen = req.headers.get("sec-fetch-site") === "same-origin";
  const sumar = url.searchParams.get("op") === "hit" && mismaOrigen;

  const hoy = new Date().toLocaleDateString("sv-SE", { timeZone: "America/Mexico_City" });
  let total = Number(await store.get("total")) || 0;
  let delDia = Number(await store.get("dia:" + hoy)) || 0;

  if (sumar) {
    total += 1;
    delDia += 1;
    await Promise.all([store.set("total", String(total)), store.set("dia:" + hoy, String(delDia))]);
  }
  return json({ value: total, hoy: delDia });
};
