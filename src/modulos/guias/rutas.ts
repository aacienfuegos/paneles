export const PATRON_ID = "[a-z0-9-]{3,64}";

// Lo que la página guarda para sin red y el worker sirve: el índice y cada guía (/guias/sw.js no cumple por el punto).
export const RUTA_GUIA = new RegExp(`^/guias(/${PATRON_ID})?$`);
