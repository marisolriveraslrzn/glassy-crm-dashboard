# E-Commerce Intelligence Dashboard — `sun.code.psy`

> Panel interactivo de análisis de ventas y comportamiento de órdenes para E-Commerce, construido con una interfaz **glassmorfismo** moderna y un pipeline de datos optimizado en Python.

---

## 1. Origen de los Datos y Contexto (`Amazon Sale Report`)

* **Dataset:** *E-Commerce Sales Dataset* (publicado en Kaggle por *thedevastator*).
  * Enlace directo: [Unlock Profits with E-Commerce Sales Data — Kaggle](https://www.kaggle.com/datasets/thedevastator/unlock-profits-with-e-commerce-sales-data?resource=download)
* **Alcance:** **`128,975` filas** (líneas de producto vendidas) equivalentes a **`120,378` órdenes únicas**, registradas entre el **31 de marzo y el 29 de junio de 2022**.
* **¿Por qué los valores están en moneda india (`₹` / INR)?**
  * Porque el archivo principal (`Amazon Sale Report.csv`) contiene registros reales de ventas de indumentaria de **Amazon India**, abarcando distintos estados del país (como *Maharashtra*, *Karnataka* y *Telangana*).
  * *Decisión de análisis:* Se decidió mantener la moneda original (**INR / `₹`**) para respetar la integridad de los datos sin introducir distorsiones por tipos de cambio históricos.

---

## 2. ¿Por qué elegí este Stack Tecnológico?

| Herramienta / Código | Rol en el proyecto | ¿Por qué la elegí? |
| :--- | :--- | :--- |
| **Python + Pandas** (`prepare_data.py`) | Limpieza y transformación (ETL) | Excel se vuelve lento con `128,975` filas y el navegador colapsaría intentando leer un CSV tan pesado. Python procesa, limpia nulos (`fillna(0)`), agrupa órdenes únicas y exporta un JSON liviano en segundos. |
| **JSON** (`dashboardData.json`) | Puente de datos | Funciona como una capa de datos estática y ultraliviana que permite que el dashboard cargue al instante en Vercel/Netlify sin depender de un servidor backend ni de subir el CSV original a GitHub. |
| **React + Vite** (`src/App.jsx`) | Frontend interactivo | Vite ofrece un entorno de desarrollo rápido y ligero. React permite manejar el estado de los filtros (categoría, estatus, ordenamiento y buscador) y el modal de detalle sin recargar la página. |
| **Tailwind CSS** (CDN en `index.html`) | Diseño *Glassmorfismo* | Permite construir la estética oscura con transparencias (`backdrop-blur-xl`), bordes sutiles y grillas responsivas de forma directa y ordenada, sin archivos CSS innecesarios. |
| **Recharts** | Visualización de datos | Librería nativa de React ideal para gráficos interactivos (`AreaChart` mensual y `BarChart` de estados y categorías) con *tooltips* dinámicos que se adaptan al diseño oscuro. |
| **Framer Motion** | Animaciones | Aporta fluidez profesional en la entrada de las tarjetas KPI, la barra de progreso del medidor *Gauge* (`85.7%`) y la apertura del modal de detalle por orden. |
| **Lucide React** | Iconografía | Íconos vectoriales minimalistas y consistentes que acompañan la barra lateral (`sun.code.psy`), las tarjetas y los botones de filtro. |

---

## 3. Flujo de Trabajo (De los Datos a la Pantalla)

```text
Amazon Sale Report.csv (128,975 filas)
            │
            ▼
   prepare_data.py  (Limpieza + Agregación + KPIs en Python/Pandas)
            │
            ▼
src/data/dashboardData.json  (Resumen optimizado y liviano)
            │
            ▼
      src/App.jsx  (Dashboard interactivo en React + Recharts + Framer Motion)
```

---

## 4. Lógica de Cálculos y Métricas (`prepare_data.py`)

### A. Limpieza y preparación de datos
* **Conversión de fechas:** La columna `Date` se transforma al formato estándar `YYYY-MM-DD`.
* **Manejo de nulos en montos:** Originalmente existen **`7,795` registros sin valor** en la columna `Amount`. Se convierten a numérico y se rellenan con `0` (`fillna(0)`) para evitar errores matemáticos (`NaN`) en los gráficos.

### B. Regla de negocio: Órdenes válidas vs. canceladas
En un e-commerce, **una misma orden (`Order ID`) puede contener varios productos**. Para no inflar artificialmente las ventas, todas las métricas de pedidos se calculan sobre **`Order ID` únicos** (`.nunique()`).

* **Órdenes totales únicas:** `120,378`
* **Órdenes canceladas:** `17,185` (filas cuyo `Status` contiene `"Cancelled"`)
* **Órdenes válidas:** `103,193` (pedidos que avanzaron en el flujo logístico)

### C. Fórmulas exactas de los KPIs principales
* **Ingresos Totales (`₹71,673,394.00`):** Suma de la columna `Amount` únicamente sobre las órdenes válidas.
* **Ticket Promedio / AOV (`₹694.56`):**
  $$\text{AOV} = \frac{\text{Ingresos Totales}}{\text{Órdenes Válidas}} = \frac{71,673,394}{103,193}$$
* **Tasa de Cancelación (`14.3%`):**
  $$\text{Cancelación (\%)} = \left(\frac{17,185}{120,378}\right) \times 100 = 14.28\%$$
* **Tasa de Éxito / Medidor Gauge (`85.7%`):**
  $$\text{Éxito (\%)} = 100\% - 14.28\% = 85.72\%$$

### D. Agrupaciones para los gráficos y la tabla
* **Evolución Mensual (`AreaChart`):** Suma de `Amount` agrupada por mes (`2022-03` a `2022-06`).
  * *Nota de contexto:* Marzo solo registra el día 31 (`₹94,810`). Entre los meses completos (**abril a junio**), los ingresos descienden levemente (`₹26.2M` → `₹24.0M` → `₹21.4M`), mientras que el valor promedio por línea de producto se mantiene estable entre `₹625` y `₹662`.
* **Top 5 Estados y Top 5 Categorías (`BarChart`):** Agrupación de ingresos de mayor a menor para identificar qué regiones y productos sostienen la facturación.
* **Top 3 Categorías:** *Set* (`₹35.7M`), *Kurta* (`₹19.4M`), *Western Dress* (`₹10.2M`).
* **Top 3 Estados:** *Maharashtra* (`₹12.2M`), *Karnataka* (`₹9.6M`), *Telangana* (`₹6.3M`).
* **Órdenes Recientes (Tabla interactiva):** Se seleccionan las últimas 50 órdenes con sus campos clave (`id`, `date`, `category`, `country`, `status`, `amount`) para que el usuario pueda buscarlas, filtrarlas por estatus o categoría, ordenarlas por monto y abrir un modal con el detalle completo.

---

## 5. Estructura del Repositorio

```text
glassy-crm-dashboard/
├── raw_data/
│   └── Amazon Sale Report.csv      # Dataset original de Kaggle (ignorado en Git)
├── prepare_data.py                 # Pipeline ETL en Python (Pandas)
├── index.html                      # Entrada HTML + Tailwind CSS CDN + Fuente Inter
├── package.json                    # Dependencias y scripts de Vite
├── vite.config.js                  # Configuración de compilación
├── README.md                       # Documentación del proyecto
└── src/
    ├── main.jsx                    # Punto de arranque de React
    ├── App.jsx                     # Dashboard, Sidebar sun.code.psy, Gráficos, Filtros y Modal
    └── data/
        └── dashboardData.json      # Datos procesados listos para producción
```

---

## 6. Cómo ejecutar el proyecto localmente

```bash
# 1. Instalar dependencias de Node
npm install

# 2. (Opcional) Volver a procesar el CSV de Kaggle con Python
python prepare_data.py

# 3. Iniciar el servidor de desarrollo
npm run dev
```

> **Nota para GitHub:** El archivo `.gitignore` debe incluir `raw_data/` y `*.csv` para evitar subir datasets pesados. El archivo `src/data/dashboardData.json` **sí** se sube al repositorio para que el despliegue en Vercel o Netlify funcione de inmediato.

---

## 7. Reflexión Final y Aprendizajes (`sun.code.psy`)

Este proyecto refleja el equilibrio entre **análisis de datos riguroso** y **desarrollo frontend orientado a la experiencia de usuario**:

1. **Los datos limpios son la base de todo:** Detectar los `7,795` nulos y diferenciar entre *líneas de producto* (`128,975`) y *órdenes únicas* (`120,378`) fue clave para entregar métricas confiables y listas para la toma de decisiones.
2. **Arquitectura pensada para el usuario:** Procesar el dataset pesado fuera del navegador con Python y servir un JSON optimizado logra que la interfaz en React responda al instante al aplicar filtros o cambiar de pestaña.
3. **Oportunidad de negocio real:** El dashboard deja en evidencia que una tasa de cancelación del **14.3%** (`17,185` pedidos perdidos) impacta directamente en la facturación. Reducir esa fricción operativa representa la mayor palanca de crecimiento sin necesidad de aumentar el gasto en marketing.
4. **Escalabilidad:** El proyecto está preparado para seguir creciendo incorporando las demás tablas del entorno (`International sale Report.csv` para ventas globales y `Sale Report.csv` para control de stock por SKU).

---

Desarrollado con dedicación por **`sun.code.psy`**.
