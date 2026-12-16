# mago_roberto
El mago rdito

## Reglas

Cada respuesta es definitiva; una respuesta incorrecta cuesta una vida. Al quedarse
sin vidas o terminar las preguntas se muestra un resumen. Cambiar de dificultad
durante una partida reinicia el progreso tras pedir confirmación.
El pixelado de la imagen aumenta con cada pregunta.
La música comienza con una canción aleatoria y recorre las cuatro en bucle; puede
silenciarse con el botón de música. Algunos navegadores requieren una interacción
antes de reproducirla.
El botón «Reiniciar partida» conserva la dificultad y reinicia preguntas, vidas y cartas.
Cada final muestra su propio mensaje e imagen; en el true-ending, el cofre abre
un video ampliado. La música se pausa mientras el video está abierto.

La partida comienza con una mano aleatoria de un mazo de 11 cartas. Se puede usar
una carta por pregunta, antes de responder, salvo las cartas que permiten jugar otra.
La mano solo se repone mediante efectos de cartas y nunca supera el límite de la dificultad.
El mazo y la mano se reinician con la partida.
El mazo, las preguntas y sus opciones se barajan con Fisher-Yates y
`crypto.getRandomValues`, sin sesgo al seleccionar los índices. Recargar conserva
el orden de la partida guardada; reiniciar genera un nuevo barajeo.
Las preguntas mezclan Pokémon y Pixar. Los distractores pertenecen siempre a la
misma categoría y no reutilizan respuestas correctas anteriores.
Para abrir el juego directamente como archivo local, cada topic tiene una versión
JavaScript registrada en `topicFiles`; `topics/pixar.js` refleja `topics/pixar.json`.
Haz clic en el mazo o los descartes para consultar sus cartas. Usa clic derecho
sobre una carta para ampliarla; también puedes pulsar una carta en los visores.

| Dificultad | Vidas | Preguntas | Cartas en mano |
| --- | ---: | ---: | ---: |
| Normie | 3 | 15 | 5 |
| Empleado de Appix | 2 | 20 | 4 |
| Robert | 1 | 30 | 3 |
