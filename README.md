# Liturgia

Aplicación web para rezar la Liturgia de las Horas y seguir la Misa del día en español, con el latín y, en el Nuevo Testamento, el griego. Funciona en el navegador, se instala como aplicación en el teléfono y abre sin conexión lo que ya se ha leído.

**Página pública:** <https://elpadreroberto.github.io/liturgia2/>

**Autor:** Padre Roberto Funes ([@elpadreroberto](https://github.com/elpadreroberto)).

## Contenido

| Sección | Cobertura | Notas |
| --- | --- | --- |
| Laudes, Vísperas y Oficio | 3 de octubre a 31 de diciembre de 2026 | Himno, antífonas, lectura, responsorio, preces y oración. Latín en las Horas de noviembre y diciembre. |
| Misa | Octubre de 2026 a diciembre de 2027 | Lecturas, oraciones, prefacios, plegarias eucarísticas, preces y acción de gracias. Latín de las lecturas del 28 de noviembre de 2026 al 31 de diciembre de 2027 y de las oraciones hasta el 31 de diciembre de 2026. |
| Catena Aurea | Bajo cada evangelio de la Misa | Comentarios de los Padres, plegados por defecto. |
| Otros | Rosario, Completas, criterios litúrgicos y normas | Se descargan la primera vez que se abren. |

Un botón alterna entre español, español y latín, solo latín y, donde corresponde, griego (Nestle 1904). Las preces y la oración de los fieles de la Misa siguen solo en español.

## Uso en el teléfono

- **Instalar:** en Android, Chrome ofrece instalar la aplicación al abrir la página. En iPhone, desde Safari: Compartir y Añadir a pantalla de inicio.
- **Sin conexión:** al abrir la aplicación se guardan en segundo plano el día de hoy y los tres siguientes. Lo ya leído se conserva.
- **Lectura:** barra superior que se oculta al bajar, tamaño y tipo de letra ajustables, tema claro tipo pergamino y tema oscuro, y botones táctiles de 44 px.

## Estructura

```
index.html        Interfaz, estilos y calendario.
app.js            Lógica de la aplicación (archivo minificado).
pwa.js            Instalación en Android, barra autoocultable y precarga de días.
sw.js             Service worker: caché y funcionamiento sin conexión.
manifest.webmanifest
fonts/            Literata, Alegreya, Lora y Noto Serif alojadas en el repositorio.
icons/            Icono de la aplicación y favicon.
data/
  office/         Laudes, Vísperas y Oficio, un archivo por día (AAAA-MM-DD.json).
  misa/           Lecturas de la Misa, un archivo por mes, con las misas de más.
  misa-latin/     Latín de las lecturas, por mes.
  catena/         Catena Aurea, un archivo por día.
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

1. Añadir o editar el JSON del día o del mes en la carpeta correspondiente de `data/`.
2. Si cambia `index.html`, `app.js`, `pwa.js` o los iconos, subir el número de `CACHE` en `sw.js` para que las aplicaciones instaladas reciban la versión nueva.
3. Publicar en la rama `main`, que sirve la página.

## Textos y derechos

Los textos litúrgicos proceden de las ediciones indicadas en «Fuentes y notas de la edición» dentro de la propia aplicación. Este repositorio no incluye una licencia: antes de reutilizar o redistribuir los textos conviene confirmar los derechos de cada edición con el autor.
