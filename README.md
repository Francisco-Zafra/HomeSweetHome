# Home Sweet Home

Una vivienda en 3D, amueblada y a escala.

## Abrirla

Doble clic en `Abrir casa.bat`. Se abre en el navegador, en `http://localhost:5173`. Funciona sin conexión y solo es accesible desde este ordenador. Necesita [Node.js](https://nodejs.org).

### Desde el móvil u otro dispositivo de casa

Doble clic en `Abrir casa en la red.bat`. La ventana muestra la dirección (del tipo `http://192.168.1.20:5174`) y un PIN, que cambia cada vez que se abre. Sin PIN se puede ver y pasear; con el PIN también se guarda en la carpeta. Si Windows pregunta por el cortafuegos, permitirlo solo en redes privadas. No usar en una wifi pública: la conexión no va cifrada.

## Mover muebles

1. Entra en la habitación y pulsa **Mover**.
2. Arrastra el mueble. Abajo aparece el hueco libre que queda a cada lado, en centímetros. La luz de la habitación se recalcula sola.
3. **Guardar y salir**. La posición queda guardada al momento; la luz definitiva se termina de calcular mientras sigues paseando.

Teclado: flechas para mover 1 cm (con Mayús, 10 cm), `R` para girar, `Supr` para quitar, `Ctrl+Z` para deshacer.

Lo que muevas se guarda en `web/data/versiones.json`. «Volver al original» deja la habitación como estaba en el diseño.

## Medir

Botón **Medir**, también en la versión publicada y en la maqueta. No cambia nada.

- **Mueble o hueco**: toca un mueble, una pared o un armario y salen sus medidas; toca el suelo y sale el hueco libre en los dos sentidos, hasta lo primero que haya o hasta la línea de la puerta.
- **Dos puntos**: distancia entre dos puntos cualesquiera. Cerca de una esquina o un borde se ajusta solo.

En sofás, camas y sillas cuentan los cojines y mantas, así que salen unos centímetros de más.

## Sol, hora y vistas

El botón con el sol y la hora abre el control de la luz:

- **Estación y hora**: el sol se coloca donde está de verdad a esa hora oficial (día 21 de diciembre, marzo, junio o septiembre). Debajo dice en qué habitaciones entra. La orientación sale de la flecha del norte del plano.
- **Luces de casa**: en automático se encienden al anochecer; la entrada y el pasillo, que no tienen ventanas, las llevan siempre encendidas.
- Por las ventanas se ve el barrio modelado a mano, con alturas y colores aproximados. No incluye obras futuras ni nubes o niebla reales.

## Versiones y temas

- **Las fotos con el nombre de la habitación** (en el ordenador, en el panel de la izquierda; en el móvil, en «Estilo»): las versiones de esa habitación. «Nueva versión a partir de esta…» crea una copia para probar otra colocación; la de partida no se toca.
- **«Toda la casa»**, justo debajo: cambia todas las habitaciones a la vez. Vienen dos, *Estándar* y *Cuento de hadas*. Si mezclas habitaciones de uno y otro, puedes guardar esa mezcla con nombre.
- El salón trae además dos versiones con un solo sofá en L, una por tema.
- El baño principal tiene la lavadora y la secadora junto al lavabo, y otra versión con ellas enfrente.
- La cocina tiene otra versión con mesa redonda y cuatro sillas en lugar de la barra.
- Las puertas del armario del baño y todas las puertas y cajones de la cocina se abren al tocarlos y dicen qué se guarda dentro. En la cocina, el botón «Abrir todo» los abre a la vez.
- En *Cuento de hadas* cada habitación tiene su historia, y muchos objetos también: se leen al tocarlos.

## Cambiar el diseño

Muebles nuevos, colores o materiales se cambian en `fuente/casa.mjs` (plano y tema Estándar) y `fuente/cuento.mjs` (Cuento de hadas):

    npm install            (solo la primera vez)
    npm run generar        rehace únicamente las habitaciones que hayan cambiado

`npm run generar -- --borrador` hace lo mismo con luz rápida, para probar.

## Versión publicada

Cada vez que se sube un cambio a `main`, `.github/workflows/publicar.yml` publica `web/` en GitHub Pages. Esa versión es de solo lectura: se pasea, se cambia de versión, tema, suelo, hora y estación para mirar, y al recargar vuelve a empezar. No incluye el editor ni guarda nada. Se ve lo último que se haya guardado y subido desde el ordenador.

`python fuente/miniaturas.py salon` rehace las fotos pequeñas de una habitación después de cambiarla (sin nombre, todas).

## Qué hay

| Carpeta | Contenido |
|---|---|
| `web/` | La página: visor, texturas y datos ya calculados |
| `fuente/` | El código que genera la casa y calcula la luz |
| `docs/` | Planos, dossier de materiales y fotos de referencia. Solo en el ordenador, no se sube |

Las medidas salen de los planos comerciales. Antes de encargar muebles a medida, comprobadlas en obra.

En `copias/` (tampoco se sube) hay una copia de la web y el código tal como se entregaron, por si algo se estropea.
