# Sales Command Center

Reporte ejecutivo de métricas B2B SaaS. El Jefe de Ventas lo abre en la mañana y en 30 segundos sabe dónde poner el foco hoy.

**Correr localmente:**

```bash
git clone https://github.com/TU_USUARIO/saas-dashboard.git
cd saas-dashboard
npm install
cp tu-archivo.json public/metrics.json
npm run dev
# → http://localhost:5173
```

Requisito: Node.js 18+ (https://nodejs.org)

---

## Decisiones técnicas

| Decisión | Por qué |
|---|---|
| **Vite** como build tool | HMR instantáneo, zero-config, estándar actual. CRA está deprecado. |
| **Recharts** para gráficos | API declarativa en JSX, ResponsiveContainer built-in, integración nativa con React sin wrappers. |
| **CSS Variables** sin Tailwind | Sistema de tokens da dark mode gratis con data-theme. Tailwind agregaría abstracción sin beneficio real para este scope. |
| **useState + useMemo** sin Redux | El estado es un dataset activo y un tema. Redux sería sobreingeniería para dos variables. |
| **Funciones puras en utils/metrics.ts** | Toda la lógica de cálculo vive separada de los componentes. Más fácil de leer, modificar y testear. |
| **Motor de insights automático** | Compara 7 días vs 7 anteriores y surfea solo lo que cambió significativamente. El usuario recibe una conclusión, no datos crudos. |

---

## Segunda iteración

**Tests unitarios para utils/metrics.ts** — Es la función más crítica (genera los insights que el usuario ve primero) y no tiene ningún test. Con Vitest se cubrirían los casos borde en media hora: días con todos nulls, datasets con menos de 14 días, win rate con cero deals. Lo dejé fuera por tiempo, pero es la deuda técnica más importante.

**Rango de fechas seleccionable** — Hoy los KPIs siempre miran los últimos 7 días. Un selector de período (7d / 30d / 90d) haría la comparación más útil dependiendo del ciclo de ventas de cada empresa. Lo dejé fuera porque habría requerido rediseñar la API de todos los componentes sin validar primero que el caso base funcionara.
