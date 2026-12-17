<div align="center">

# 🪄 Reto del Tío Beto

**Preguntas, cartas y vidas: ¿hasta dónde llegarás?**

[Jugar](https://aj-rm.github.io/mago_roberto/)

</div>

---

## 🎮 Cómo se juega

Elige una dificultad y responde las preguntas. Cada respuesta es definitiva: fallar cuesta una vida. La partida termina al quedarte sin vidas o al completar todas las preguntas; al final verás un resumen y un desenlace.

| Dificultad | ❤️ Vidas | ❓ Preguntas | 🃏 Cartas en mano |
|:--|--:|--:|--:|
| Normie | 3 | 15 | 5 |
| Empleado de Appix | 2 | 20 | 4 |
| Robert | 1 | 30 | 3 |

## ✨ La partida

- **Elige tus categorías** al final de la página. Guardar la selección reinicia la partida y la conserva para futuras sesiones.
- **Responde preguntas** de Pokémon, Pixar, Disney, Anime, Videojuegos y Películas. Los distractores son de la misma categoría y no repiten respuestas correctas anteriores.
- **Explora tus cartas:** empiezas con una mano aleatoria de un mazo de 10 cartas, o 11 en la dificultad Robert. Una sorpresa también permite desbloquear la carta adicional en cualquier dificultad y volver a desactivarla. Puedes jugar una carta por pregunta antes de responder, excepto las que permiten jugar otra. La mano se repone mediante efectos de cartas y no supera el límite de la dificultad.
- **Consulta el mazo y los descartes** con un clic. Haz clic derecho en una carta para ampliarla, o selecciónala en los visores.
- La carta 12 muestra su carga en la mano. Empieza dormida y comienza a cargarse después de la pregunta en que se consigue.
- **Descubre cada final:** cada uno tiene su propio mensaje e imagen. En el *true-ending*, el cofre abre un video ampliado; la música se pausa mientras está abierto.

## 🎲 Reglas y detalles

- Cambiar la dificultad reinicia el progreso después de pedir confirmación.
- **Reiniciar partida** conserva la dificultad y reinicia preguntas, vidas y cartas. El mazo y la mano también vuelven a empezar.
- La imagen se pixeliza un poco más con cada pregunta.
- La música comienza con una canción aleatoria y recorre las cuatro en bucle. Puedes ajustar su volumen entre 0 y 100% con el deslizador o silenciarla desde el botón de música sin perder el volumen elegido. Algunos navegadores requieren una interacción antes de reproducir audio.
- Las preguntas se distribuyen lo más equitativamente posible entre las categorías seleccionadas. Los sobrantes se asignan al azar y, si una categoría se agota, las demás completan el total.
- Si las categorías elegidas no alcanzan para la dificultad, se te pedirá seleccionar más sin modificar la partida actual. Cada categoría reserva tres respuestas para usarlas como distractores.
- El mazo, las preguntas y sus opciones se mezclan con Fisher–Yates y `crypto.getRandomValues`, evitando sesgos al seleccionar índices. Recargar conserva el orden de la partida guardada; reiniciar genera una nueva mezcla.

## 💾 Juego sin conexión

Para abrir el juego directamente como archivo local, cada tema tiene una versión JavaScript registrada en `topicFiles`. `topics/pixar.js` refleja `topics/pixar.json`.
