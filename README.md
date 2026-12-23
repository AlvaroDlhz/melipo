# Melipo

Un mapa de Colombia que muestra cómo está cada departamento en nueve temas, con datos oficiales: energía, agua, educación, salud, economía, pobreza, seguridad, medio ambiente y conectividad.

El nombre viene de *Melipona*, un género de abejas nativas sin aguijón.

Es un primer ejemplo. La idea a largo plazo es que cualquiera pueda ver los datos, proponer soluciones y ayudar a organizar un país más sostenible.

## Usarlo

Necesitas [Bun](https://bun.sh).

```bash
bun install
bun run dev      # http://localhost:5190
bun run test
bun run build    # comprueba tipos y genera dist/
```

## Actualizar los datos

```bash
bun run datos
```

Descarga todo de las fuentes públicas (datos.gov.co, DANE e IDEAM) y reescribe `src/datos/`. Los años y las consultas están en `scripts/datos.ts`; la web enlaza la fuente de cada indicador.

## El panorama usa datos de ejemplo

La primera vista, «Panorama», reúne cifras de todo el país. Por ahora son **inventadas** para probar el diseño y están en `src/ejemplo.ts`. El mapa y los nueve temas sí usan datos oficiales.

## Ramas del poder

Explica en palabras sencillas quién gobierna, quién hace las leyes, quién hace justicia, quién vigila y quién cuida el voto, según la Constitución de 1991. Los cargos y sus relaciones están en `src/poder.datos.ts`. Las personas, sus retratos y su trayectoria son **inventados** y están en `src/personas.ts`; sus procesos, condenas y antecesores, también inventados, en `src/antecedentes.ts`.

## El chat es una simulación

El botón «Pregúntale a Melipo» de la barra lateral abre el chat en todo el espacio de contenido. No usa inteligencia artificial: `src/asistente.ts` busca palabras en la pregunta y responde solo con lo que hay en la web. Si no lo tiene, lo dice. Cada respuesta muestra la ruta del sitio donde está esa información, y al pulsarla te lleva allí.

## Cómo se calcula el puntaje

1. Cada indicador se lleva a una escala de 0 a 100 comparando los departamentos entre sí. Los extremos se recortan en los percentiles 5 y 95.
2. El puntaje general es el promedio de los nueve temas. Todos cuentan igual.

Límites que conviene conocer:

- El puntaje es relativo: 100 significa estar entre los mejores del país, no haber resuelto el problema.
- Cada tema se mide con un solo indicador, así que simplifica mucho.
- Los años no coinciden. Energía y pobreza vienen del censo de 2018.
- Agua y pobreza se publican por municipio; aquí se promedian según la población de 2025.
- Bogotá no tiene dato de medio ambiente, porque la fuente no la separa.

## Banderas, escudos y logos

Vienen de [Wikimedia Commons](https://commons.wikimedia.org) y están en `public/simbolos/`. `scripts/simbolos.py` baja las banderas y los escudos, y guarda el autor y la licencia de cada uno en `creditos.json`; se ven en la sección Fuentes. Los que tienen licencia CC BY-SA la conservan: no pasan a ser MIT.

Los logos de partidos y oficinas llevan su autor y su licencia al lado (`src/secciones/partidos.datos.ts` y `src/logos.ts`). Esa licencia cubre el dibujo, no la marca, que sigue siendo de cada partido u oficina. La lista de partidos no es la oficial y aparecer en ella no significa apoyo. Nunca se ponen junto a personas inventadas.

## Licencia

El código usa la licencia MIT. Los datos pertenecen a las entidades que los publican, y las banderas, escudos y logos, a sus autores.

## El mapa de Mi municipio

Baja por niveles: país, región, departamento, municipio y pueblo. `bun run geografia` genera `src/datos/municipios.json` y `src/datos/geo/`, que se cargan por departamento al abrirlos.

- Límites: [geoBoundaries](https://www.geoboundaries.org/) (CC BY 4.0), a partir del Marco Geoestadístico Nacional del DANE. Están simplificados.
- Nombres, códigos y coordenadas: Divipola del DANE, en datos.gov.co.
- Cada departamento va entero en una sola región natural, aunque algunos tienen partes en varias.
- Nuevo Belén de Bajirá no tiene mapa ni población: es posterior a los límites que se usan. El territorio de Mapiripana se dibuja dentro de Barrancominas.
- Faltan barrios, comunas y veredas.

## Contratos

Se pueden mirar por lugar (departamento y municipio), por quién paga, por quién recibe o solo los que tienen alertas. Cada lugar, entidad, empresa y contrato tiene su página. Los contratos y las empresas son **inventados** y están en `src/secciones/contratos.datos.ts`; las alertas se calculan con las reglas de ese archivo.

## Secciones de ejemplo

Presupuesto, Contratos, Regalías, Elecciones, Promesas y resultados, Reportes y propuestas y los servicios de Mi municipio usan datos **inventados**; la sección Fuentes dice qué es oficial y qué no. Cada una vive en `src/secciones/<nombre>.ts` y sus datos en `<nombre>.datos.ts`. Lo que alguien escribe en Reportes y propuestas se queda en su navegador: no se envía a ninguna parte.
