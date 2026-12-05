# Vanora · Experimento de catálogo

Proyecto independiente en Next.js, TypeScript y Tailwind. Versión `snippet-catalogo-v1`.

1. Instala las dependencias con `npm install`.
2. Aplica `supabase/schema.sql` en un proyecto nuevo.
3. Agrega `NEXT_PUBLIC_SUPABASE_URL` y `NEXT_PUBLIC_SUPABASE_ANON_KEY` a `.env.local`.
4. Ejecuta `npm run dev`. En Vercel usa `snippet-catalogo` como Root Directory y las mismas variables.

La práctica no registra resultados. Las tareas confirmadas y saltadas miden tiempo desde que se presenta el objetivo hasta que se envía la decisión. Se contabilizan selecciones, cambios de filtro, inicio o limpieza de búsqueda, limpiar filtros y la decisión final. Se omite el texto de búsqueda en los eventos. La espera final para completar diez minutos queda fuera del tiempo de búsqueda.

Los dos conjuntos de tareas se contrabalancean junto con el orden de condiciones. El catálogo y su orden son idénticos. Los enlaces de reporte muestran métricas de sesión, y el comparativo se actualiza cada cinco segundos. El acceso anónimo utiliza funciones SQL con alcance limitado. El agente de usuario y la clave de escritura de sesión quedan fuera de los reportes públicos.
