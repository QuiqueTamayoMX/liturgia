# Liturgiapp

Liturgiapp es una aplicación web para rezar la Liturgia de las Horas y seguir la Misa del día en español, con el latín y, en el Nuevo Testamento, el griego. Funciona en el navegador, se instala como aplicación en el teléfono y abre sin conexión lo que ya se ha leído.

**Página pública:** se publica en Netlify (ver «Despliegue»).

**Autor:** Padre Roberto Funes ([@elpadreroberto](https://github.com/elpadreroberto)).

**Colaboración:** [QTMX](https://github.com/QuiqueTamayoMX).

**Versión:** 1.0.0. El número se muestra en «Acerca de», dentro de Herramientas; al publicar una versión nueva hay que actualizarlo en `extras.js` y `package.json`.

## Contenido

| Sección | Cobertura | Notas |
| --- | --- | --- |
| Laudes, Vísperas y Oficio | 3 de octubre a 31 de diciembre de 2026 | Himno, antífonas, lectura, responsorio, preces y oración. Latín en las Horas de noviembre y diciembre. Tercia, Sexta, Nona y Completas por día solo desde el 1 de diciembre. El Oficio de lectura no está en los días 20 y 22 a 31 de octubre. |
| Misa | Octubre de 2026 a diciembre de 2027 | Lecturas, oraciones, prefacios, plegarias eucarísticas, preces y acción de gracias. Latín de las lecturas del 28 de noviembre de 2026 al 31 de diciembre de 2027 y de las oraciones hasta el 31 de diciembre de 2026. |
| Catena Aurea | Bajo cada evangelio de la Misa | Comentarios de los Padres, plegados por defecto. |
| Otros | Rosario, Completas, criterios litúrgicos y normas | Se descargan la primera vez que se abren. |

Un botón alterna entre español, español y latín, solo latín y, donde corresponde, griego (Nestle 1904). Las preces y la oración de los fieles de la Misa siguen solo en español.

## Uso en el teléfono

- **Instalar:** en Android, Chrome ofrece instalar la aplicación al abrir la página. En iPhone, desde Safari: Compartir y Añadir a pantalla de inicio.
- **Sin conexión:** al abrir la aplicación se guardan en segundo plano el día de hoy y los tres siguientes. Lo ya leído se conserva.
- **Herramientas:** botón con tres opciones. Buscar en antífonas, salmos, cánticos y citas bíblicas de la Misa; leer en voz alta el texto en español de la pestaña abierta (con el motor de voz del navegador, sin servidor); y descargar recordatorios diarios de Laudes, Vísperas y Completas como archivo de calendario (`.ics`).
- **Lectura:** barra superior que se oculta al bajar, tamaño y tipo de letra ajustables, tema claro tipo pergamino y tema oscuro, y botones táctiles de 44 px.

## Estructura

```
index.html        Interfaz, estilos y calendario.
extras.js/.css    Herramientas: búsqueda, lectura en voz alta y recordatorios.
app.js            Lógica de la aplicación (archivo minificado).
pwa.js            Instalación en Android, barra autoocultable y precarga de días.
sw.js             Service worker: caché y funcionamiento sin conexión.
manifest.webmanifest
fonts/            Literata, Alegreya, Lora y Noto Serif alojadas en el repositorio.
icons/            Icono de la aplicación y favicon.
scripts/          build-search.py: genera el índice de búsqueda.
netlify/functions/visitas.mjs   Contador de visitas propio (Netlify Blobs).
data/
  office/         Laudes, Vísperas y Oficio, un archivo por día (AAAA-MM-DD.json).
  misa/           Lecturas de la Misa, un archivo por mes, con las misas de más.
  misa-latin/     Latín de las lecturas, por mes.
  catena/         Catena Aurea, un archivo por día.
  search/         Índice de búsqueda generado (index.json).
  shared/         Himnos, criterios, oraciones, prefacios, plegarias, preces, Rosario y Completas.
```

No hay paso de compilación ni dependencias: es HTML, CSS y JavaScript estáticos, y los textos viven en archivos JSON.

## Cómo carga

`index.html` y `app.js` traen solo el calendario y la interfaz. Cada día se pide al abrirlo, y cada bloque compartido se descarga la primera vez que hace falta. Mientras llega el archivo se lee «Cargando…». El contador de visitas no se consulta al entrar, solo al abrir «Visitas» en la Misa.

## Ejecutar en local

Hace falta un servidor estático, porque los textos se piden con `fetch` y no cargan desde `file://`:

```bash
python3 -m http.server 8000
```

Después se abre `http://localhost:8000`.

## Actualizar el contenido

1. Añadir o editar el JSON del día o del mes en la carpeta correspondiente de `data/`, y regenerar el índice de búsqueda con `python3 scripts/build-search.py`.
2. Si cambia `index.html`, `app.js`, `pwa.js` o los iconos, subir el número de `CACHE` en `sw.js` para que las aplicaciones instaladas reciban la versión nueva.
3. Subir los cambios a la rama `main`; Netlify publica de forma automática.

## Despliegue

El sitio es estático y se publica desde la raíz del repositorio en Netlify, sin comando de compilación (`netlify.toml`). Ese archivo fija:

- **Seguridad:** política de contenido (`Content-Security-Policy`) que solo permite recursos propios y el reproductor de YouTube del Rosario, además de `nosniff`, `Referrer-Policy` y `Permissions-Policy`.
- **Caché:** `sw.js`, `index.html`, `app.js`, `pwa.js` y el manifest se revalidan siempre; las fuentes se guardan un año; los textos de `data/` se revalidan cada 5 minutos.

Contador: `netlify/functions/visitas.mjs` guarda el total y el conteo diario en Netlify Blobs, sin cookies. Se llama en `/api/visitas`. Solo suma si la petición viene de la propia página. El número arranca en cero; para conservar el anterior, fije el valor inicial en el almacén `visitas`, clave `total`.

Pasos: en Netlify, «Add new site», importar el repositorio, dejar vacíos el comando de compilación y publicar el directorio `.`. El contador de visitas cuenta en cualquier dominio que no sea `localhost` ni una vista previa de despliegue (nombres con `--`).

### Vista previa al compartir

Al compartir el enlace en WhatsApp u otras apps se muestra una ficha pequeña con el icono de la app (`icons/icon-512.png`, 512 × 512, cuadrado), título y descripción. Se eligió el icono, y no una tarjeta apaisada, porque WhatsApp a veces degrada las tarjetas grandes a una miniatura recortada; con una imagen cuadrada el resultado es siempre el mismo. Las etiquetas Open Graph de `index.html` usan `__SITE_URL__`, que el comando de compilación de Netlify sustituye por la dirección real del sitio (`$URL`), porque WhatsApp exige una URL absoluta. WhatsApp guarda la ficha en caché por enlace: para ver un cambio, comparte el enlace con un parámetro nuevo (por ejemplo `?v=2`) en un chat contigo mismo.

## Textos y derechos

Los textos litúrgicos proceden de las ediciones indicadas en «Fuentes y notas de la edición» dentro de la propia aplicación. Este repositorio no incluye una licencia: antes de reutilizar o redistribuir los textos conviene confirmar los derechos de cada edición con el autor.
