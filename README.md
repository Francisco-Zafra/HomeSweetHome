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

## Instalarla como app

Desde la web publicada: en Android, menú de Chrome > **Instalar aplicación**; en iPhone, Compartir > **Añadir a pantalla de inicio**; en el ordenador, el icono de instalar de la barra de direcciones. Después abre sin internet, con las habitaciones y versiones que ya se hayan visto. Al publicar cambios se actualiza sola al abrirla, o avisa si ya estaba abierta.

## Verla con gafas de VR

Botón **Entrar en VR** (en el móvil, **VR**). Solo aparece si el navegador lo admite.

- **Gafas autónomas (Quest y similares):** abre la web publicada en el navegador de las gafas. Con la dirección de la red de casa no funciona: el navegador exige `https`.
- **Móvil Android en un visor tipo Cardboard:** con Chrome y la web publicada. Se señala con la mirada y se toca la pantalla: suelo para ir, armarios para abrirlos, pared o techo para el menú. Solo se nota el giro de la cabeza, no los pasos. En iPhone no funciona.
- **Gafas conectadas al ordenador:** también vale `Abrir casa.bat` con Chrome o Edge.
- **Moverse:** señalar el suelo y gatillo para ir; palanca izquierda para caminar y derecha para girar. Señalar un armario o un cajón y gatillo para abrirlo.
- **Menú (A, B, X o Y):** habitaciones, versiones, tema, suelo, pared de la tele, hora, estación, luces, medir y altura (de pie o sentado).
- **Medir:** igual que en la web (mueble o hueco, y dos puntos), con las cotas a tamaño real en la habitación. El resultado y los botones van en la mano que no señala.
- **Sin mandos:** pellizco con la mano derecha para ir o abrir, con la izquierda para el menú.
- Todo está a tamaño real y a la altura de quien lleva las gafas.
- **Mover muebles:** solo para probar. Se lleva el mueble con el gatillo apretado y se ve el hueco libre por cada lado. No se guarda: al salir de VR o cambiar de versión todo vuelve a su sitio. La luz de las lámparas no se recalcula.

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
