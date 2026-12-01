# DragonFrac — Fracciones 1º ESO · CPI Ponte Carreira

**Versión:** 1.0 (Prototipo jugable completo: Mundos 1 a 3)

Aplicación web educativa interactiva en HTML/CSS/JS vanilla (100% offline, ejecutable con doble clic en `index.html`, sin dependencias externas) inspirada en la filosofía táctil de *DragonBox* y la estética técnica oscura cálida de *App Cálculo Mental (CPI Ponte Carreira)*.

## Características clave
- **Manipulación táctil directa (Pointer Events):** Diseñada para tablets, pizarras digitales táctiles y ratón (`touch-action: none`, objetivos grandes ≥ 48px, arrastrar-y-soltar y gestos intuitivos).
- **Progresión Concreto → Pictórico → Simbólico:**
  1. **Mundo 1 — El Taller de Cortes:** Concepto de fracción, propias, impropias y transformación bidireccional con números mixtos.
  2. **Mundo 2 — Espejos Equivalentes:** Fracciones equivalentes, herramientas de corte/amplificación, emparejamiento visual y términos ocultos.
  3. **Mundo 3 — El Aniquilador:** Simplificación y fracción irreducible mediante desdoblamiento en factores primos y aniquilación táctil de gemelos numerador/denominador.
- **Sin cronómetro estresante:** Evaluación por estrellas (1 a 3 ★) según precisión y número óptimo de movimientos.
- **Criatura Evolutiva:** Un Dragón Geométrico en SVG que evoluciona al completar cada mundo (Huevo Cristalino → Cría de Chispas → Dragón de Espejos → Dragón Aniquilador).
- **Listo para el aula (EDIXGAL / Debian):** Perfiles de alumno/equipo, guardado instantáneo en `localStorage`, copia rápida en 1 clic (`💾 Guardar` / `📂 Cargar` `.json`) y **Modo Docente** con acceso libre.
