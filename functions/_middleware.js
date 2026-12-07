/**
 * Sólo se ejecuta en rutas que NO existen (ver `_routes.json`).
 *
 * Por qué existe este fichero en un sitio por lo demás estático: Cloudflare
 * inyecta en el borde el beacon de Web Analytics en todo HTML que sirve el
 * dominio, y la CSP del sitio lo bloquea, dejando dos violaciones en consola
 * por carga. En las páginas normales eso se resuelve con `no-transform` en
 * `_headers` (RFC 9111: "no reescribas el cuerpo"), pero en la respuesta 404
 * Pages impone sus propias cabeceras y no lee `_headers` en absoluto —medido—,
 * así que la única forma de ponerle la directiva es envolver esa respuesta.
 *
 * `_routes.json` excluye las 8 páginas y los prefijos de estáticos, de modo que
 * esto no se ejecuta en el tráfico real y no le añade latencia: sólo corre
 * cuando alguien pide una ruta que no existe.
 */
export async function onRequest(context) {
  const response = await context.next();

  // Cualquier otra cosa se devuelve intacta, tal cual la produjo Pages.
  if (response.status !== 404) {
    return response;
  }

  const headers = new Headers(response.headers);
  // Se conserva el `no-store` que Pages ya ponía; sólo se añade la directiva.
  headers.set("Cache-Control", "no-store, no-transform");

  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}
