import {metricas,numero,pct,segundos} from "../lib/metricas";
export function TablaMetricas({m}:{m:ReturnType<typeof metricas>}){
  return <div className="overflow-x-auto"><table className="w-full">
    <thead><tr><th>Métrica</th><th>A · Sin filtros</th><th>B · Con filtros</th></tr></thead>
    <tbody><tr><th>Acierto</th><td>{pct(m.A.acierto)}</td><td>{pct(m.B.acierto)}</td></tr>
    <tr><th>Mediana de tiempo</th><td>{segundos(m.A.tiempo)}</td><td>{segundos(m.B.tiempo)}</td></tr>
    <tr><th>Mediana de interacciones</th><td>{numero(m.A.interacciones)}</td><td>{numero(m.B.interacciones)}</td></tr>
    <tr><th>Tareas saltadas</th><td>{m.A.saltadas}</td><td>{m.B.saltadas}</td></tr></tbody>
  </table><p className="mt-4">Ahorro de tiempo <strong>{pct(m.ahorro)}</strong> · Tareas completadas <strong>{pct(m.completadas)}</strong></p></div>;
}
