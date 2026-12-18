# ROOFTOP CRIMINAL — prototipo 0.1

Prototipo 3D para PC y navegador. Incluye ciudad procedural nocturna, movimiento en tercera persona, salto, sprint, coleccionables, misión inicial, torre de mejoras y salas online con códigos (servidor WebSocket).

## Requisitos
- Node.js 20 o superior
- Navegador moderno con WebGL

## Instalar y ejecutar

```bash
npm install
```

En una terminal, inicia el servidor de salas:

```bash
npm run server
```

En otra terminal, inicia el juego:

```bash
npm run dev
```

Abre la dirección que muestre Vite (normalmente http://localhost:5173).

## Controles
- WASD: moverse
- Ratón: mirar (haz clic en la pantalla para capturar el ratón)
- Espacio: saltar
- Shift: correr
- E: interactuar con la torre

## Multijugador
El servidor de salas escucha en el puerto `2567`. Para jugar por internet, despliega el servidor Node en un host accesible, configura HTTPS/WSS y abre el puerto correspondiente. En esta versión los códigos de sala y la sincronización de posiciones funcionan como base técnica; el progreso y las recompensas todavía son locales y no hay matchmaking ni persistencia en base de datos.

## Alcance y siguientes hitos
Esta es una base jugable ampliable, no un juego AAA terminado. La ciudad se genera con geometría procedural y materiales básicos. Para acercarse a una calidad visual de producción se necesitarán modelos 3D, texturas PBR, animaciones, audio, optimización, pruebas y dirección artística. Para una versión comercial, añade validación del servidor, cuentas, guardado persistente, reconexión, seguridad y pruebas de red.

## Estructura
- `src/main.js`: escena Three.js y mecánicas.
- `src/style.css`: interfaz HUD.
- `server/index.js`: servidor WebSocket para salas.
- `index.html`: interfaz y punto de entrada.
