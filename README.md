# paneles

Mini páginas de los agentes del homelab. Cada mini página es un módulo: su ruta (`/compras`), su esquema
y su API de escritura. Los agentes escriben por la API con un token; el navegador solo lee.

- Next.js 16 y TypeScript, datos en SQLite (`/datos/paneles.db`). El esquema se crea al arrancar
  (`src/instrumentation.ts`).
- Un módulo nuevo se registra en `src/modulos/index.ts` con sus migraciones. El núcleo (`src/nucleo/`) se
  toca solo con compatibilidad hacia atrás: lo que ya usan los módulos sigue igual.
- Imagen: `ghcr.io/aacienfuegos/paneles`, escucha en el 3000, corre como `1001:1001` y solo escribe en
  `/datos` y `/tmp`. Se despliega en el LXC 102 por digest; la CI la publica y no despliega.

## API y tokens

El contrato de `compras` está en el documento `contrato-api` de CIE-873, y el de `guias`, en
`contrato-api-guias` de CIE-1682. Todo `/api/` salvo `/api/health` pide `Authorization: Bearer <token>` con
el panel de la ruta, también para leer; las escrituras quedan en la tabla `escrituras` con el
`X-Paperclip-Run-Id`. El cuerpo puede tener 16 KB como mucho en `compras` y 64 KB en `guias`.

Los tokens se gestionan dentro del contenedor y solo se guarda su SHA-256:

```bash
docker compose exec paneles node scripts/tokens.mjs crear --agente investigador --paneles compras
docker compose exec paneles node scripts/tokens.mjs crear --agente investigador --paneles guias
docker compose exec paneles node scripts/tokens.mjs revocar --agente investigador
docker compose exec paneles node scripts/tokens.mjs listar
```

`revocar` revoca todos los tokens del agente, de todos los paneles.

## Guías

`/guias` lista las guías de visita que escribe el Investigador y `/guias/<id>` enseña una, con el modo
visita (un tramo cada vez, vistos y versión corta), cuyo estado se guarda solo en el `localStorage` del
navegador. El texto se pinta siempre como texto y cada enlace se vuelve a comprobar al pintar
(`src/modulos/guias/enlaces.ts`: solo `https:` a hosts públicos; los de mapa, solo Google Maps u
OpenStreetMap).

Sin red: al abrir `/guias` o una guía, la página guarda en la caché del navegador su HTML y los
`/_next/static/` que usa, solo si respondieron 200 desde el mismo origen (`debeGuardar` en
`src/modulos/guias/sin-red.ts`). El service worker (`/guias/sw.js`, con scope `/guias` gracias a la cabecera
`Service-Worker-Allowed`) no escribe nunca en la caché: con red manda la red, también la redirección al
inicio de sesión de Authentik; si la red no responde en 4 s y hay copia, sale la copia. La copia no se borra
al cerrar la sesión de Authentik: las guías no llevan datos personales.

## CI

Los workflows viven en `ci/workflows/` hasta que se copian a `.github/workflows/`: la App de los agentes
no tiene el permiso `workflows`. Un cambio en un workflow se propone en `ci/workflows/` y lo copia Andrés.

- `Type check, tests y build`: el gate de dependencias, `tsc`, Vitest y `next build`, en cada PR a `main` y
  en cada push a `main`. El gate (`scripts/npm-audit.mjs`, el de TripPlanner, que se lleva este cambio en
  CIE-1211) va antes de `npm ci`: exige que cada entrada del lockfile salga del registry de npm con el
  nombre de su clave, `integrity` `sha512-` y sin `link` ni `npm-shrinkwrap.json`, y que sus
  `dependencies`, `optionalDependencies`, `peerDependencies`, `bundleDependencies` y `hasInstallScript`
  sean los del manifiesto publicado de ese nombre y versión (si no puede leerlo, para). La excepción son
  las entradas `inBundle`, que npm escribe sin `resolved` ni `integrity`: el gate descarga el tarball de su
  padre, lo comprueba contra la `integrity` `sha512-` del padre y, con `tar`, exige que el `package.json`
  de cada una esté dentro como un único fichero regular, con su `name`, su `version` y las mismas aristas
  (si no puede descargarlo o leerlo, para). Solo ve los empaquetados que lista el lockfile: lo que trae un
  tarball sin entrada en el lockfile lo instala npm sin que el gate ni `npm audit` lo vean. Después para
  con cualquier advisory high o
  critical que no esté en `scripts/audit-exceptions.json` (por GHSA y paquete, con caducidad de 90 días
  como mucho).
- `Imagen, prueba de humo y Trivy`: construye la imagen y la arranca como en el 102
  (`scripts/humo-imagen.sh`). La imagen lleva la etiqueta `com.acienfuegos.migraciones`, copiada de
  `migraciones.sha256`: el sha256 de la lista de migraciones (id y SQL, en orden). Al añadir o cambiar una
  migración, `src/nucleo/bd.test.ts` falla y dice el valor que hay que poner en el fichero.
- `Publicar en ghcr.io`: solo en push a `main`, sube la imagen que pasó la prueba y firma con
  `actions/attest` el digest que ha dado el `docker push` de `latest`; la atestación queda en GitHub y en
  `ghcr.io`. Es el único job con `packages: write` e `id-token: write`, y no lleva `checkout` ni ejecuta nada
  del repo o de la imagen. Para comprobar un digest antes de desplegarlo:

  ```bash
  gh attestation verify oci://ghcr.io/aacienfuegos/paneles@sha256:<digest> \
    --repo aacienfuegos/paneles \
    --signer-workflow aacienfuegos/paneles/.github/workflows/ci.yml \
    --source-ref refs/heads/main
  ```
