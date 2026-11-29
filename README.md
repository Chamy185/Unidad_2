# NetLab · Laboratorio interactivo de transmisión de datos

Aplicación web educativa que simula, con animaciones y cálculos en vivo, tres contenidos de la
**Unidad 2 — Medios de transmisión y sus características**:

1. **Sentidos de transmisión** — simplex, half-duplex y full-duplex.
2. **Modos de transmisión** — serie y paralelo.
3. **Tipos de sincronización** — asíncrona, síncrona e isócrona.

Cada experimento es repetible: se ajustan parámetros, se ejecuta la simulación y se obtienen
resultados, una interpretación técnica y una comparación con las demás configuraciones.

---

## Requisitos

- Node.js 20 o superior (recomendado 22).
- npm 10 o superior.

## Instalación y ejecución

```bash
# 1. Instalar dependencias
npm install

# 2. Servidor de desarrollo con recarga en caliente
npm run dev

# 3. Compilar para producción
npm run build

# 4. Previsualizar la compilación
npm run preview
```

El servidor de desarrollo publica la aplicación en `http://localhost:5173/`.

Comprobación de tipos sin compilar:

```bash
npm run typecheck
```

---

## Módulos

### 01 · Sentidos de transmisión

Simula el intercambio de mensajes entre dos estaciones (A y B) en tres modos:

| Modo        | Sentido                                                        |
| ----------- | -------------------------------------------------------------- |
| Simplex     | Un solo sentido, fijo (A → B).                                 |
| Half-duplex | Un sentido a la vez, alternando el turno de transmisión.       |
| Full-duplex | Ambos sentidos simultáneamente, con un canal por dirección.    |

Se configura el mensaje de cada estación, la tasa nominal y la velocidad de animación. El módulo
registra por separado lo enviado en cada sentido, marca los intentos bloqueados cuando el canal está
ocupado (half-duplex) y mide la **simultaneidad** del full-duplex a partir de los ticks de la
animación. Cada modo conserva su propio registro para poder comparar los tres.

### 02 · Modos de transmisión

Envía un mensaje carácter a carácter, codificado en **8 bits (ISO-8859-1)**, transmitiendo primero
**D0 (LSB)**.

- **Serie:** una sola línea; avanza un bit por unidad de tiempo.
- **Paralelo:** ocho líneas (D0…D7); avanza un carácter completo por unidad de tiempo.

Se muestran la matriz de tramas, la forma de onda de la línea serie, el buffer del receptor y los
tiempos teóricos:

```
serie:     t = n_bits / R
paralelo:  t = n_caracteres / R
```

La proporción 8:1 entre ambos tiempos se hace visible en la animación y en las barras comparativas.

### 03 · Tipos de sincronización

Tres experimentos independientes:

- **Asíncrona:** cada carácter viaja en su propia trama de `1 inicio + 8 datos + 1–2 parada`, con
  una separación configurable de bits de reposo. Se calcula la sobrecarga de trama y el tiempo en
  línea.
- **Síncrona:** un preámbulo de 1–2 bytes (`0xAA`, patrón `1010…`) permite al receptor recuperar el
  reloj; después los datos fluyen en bloques continuos de 4, 8 o 16 bytes, con relleno en el último.
- **Isócrona:** paquetes enviados en ranuras separadas por un intervalo fijo. Se puede inyectar una
  perturbación temporal determinista para observar cómo cae la regularidad del flujo.

El panel inferior compara las tres modalidades: mecanismo de sincronización, sobrecarga calculada y
tiempo de la configuración activa.

---

## Cómo leer los resultados

- **Tiempos teóricos.** Todos los tiempos se calculan como `bits ÷ tasa nominal` (o
  `caracteres ÷ tasa nominal` en paralelo). No incluyen latencia de propagación, bits de control de
  protocolos superiores ni errores de transmisión.
- **Animación.** La animación corre en una escala visual propia y acelerada. La velocidad de
  animación cambia la duración del recorrido, nunca el resultado numérico.
- **Perturbación isócrona.** El jitter se genera con una semilla fija para que el experimento sea
  reproducible; es una perturbación inyectada, no una medición de una red real.
- **Mediciones de la animación.** Solo la simultaneidad del full-duplex se obtiene de los ticks
  reales de la animación, y así se indica en la interfaz.

---

## Estructura del proyecto

```
src/
├─ App.tsx                  Composición general y navegación entre módulos
├─ main.tsx                 Punto de entrada
├─ components/
│  ├─ layout/               Barra lateral, cabecera y navegación
│  ├─ labs/                 Cabecera de experimento, controles de ejecución, receptor
│  ├─ ui/                   Panel, botones, campos, sliders, estadísticas, tablas, avisos
│  └─ viz/                  Diagramas de sentido, línea de tiempo, matriz de bits, onda
├─ hooks/                   Bucle de animación y motor bit a bit
├─ lib/                     Bits, formato numérico, PRNG y utilidades
├─ modules/
│  ├─ directions/           Experimento de sentidos de transmisión
│  ├─ modes/                Experimento de modos serie/paralelo
│  └─ sync/                 Experimentos asíncrono, síncrono e isócrono
└─ styles/                  Tokens, base, componentes y estilos de laboratorio
```

## Tecnologías

- React 19 + TypeScript (modo estricto)
- Vite
- CSS moderno con variables de diseño y diseño adaptable
- `lucide-react` para iconografía
- Animaciones con SVG y `requestAnimationFrame`

## Alcance

La aplicación cubre exclusivamente los contenidos de la Unidad 2 trabajados en clase: sentidos,
modos y sincronización de la transmisión de datos. No incluye módulos de otras unidades ni
contenidos fuera de ese alcance.

## Accesibilidad y adaptación

- Navegación por teclado y estados de foco visibles.
- Etiquetas `aria-label` en controles e indicadores de progreso.
- Diseño adaptable: la barra lateral se convierte en un panel deslizante en pantallas pequeñas.
- Ningún color es el único portador de información: los estados se acompañan de texto.
