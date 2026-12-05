"use client";
import {useEffect,useState} from "react";
import {useRouter} from "next/navigation";
import {METAS} from "../../config/experimento";
import type {Datos} from "../../lib/db";
import {metricas,numero,pct} from "../../lib/metricas";
import {TablaMetricas} from "../tablametricas";

export function Comparativo({datos}:{datos:Datos|null}){
  const router=useRouter();
  const [id,setId]=useState("");
  useEffect(()=>{
    const timer=setInterval(()=>{if(document.visibilityState==="visible")router.refresh();},5000);
    return ()=>clearInterval(timer);
  },[router]);
  if(!datos)return <main><h1>Comparativo</h1><p>No se pudieron cargar los datos de Supabase. Reintentando automáticamente.</p></main>;
  const sesion=datos.sessions.find(s=>s.id===id);
  const otras=sesion?datos.sessions.filter(s=>s.id!==id):datos.sessions;
  const seleccion=metricas(datos.results.filter(r=>r.session_id===id),1);
  const agregado=(grupo:typeof otras)=>{
    const completos=new Set(grupo.filter(s=>s.estado==="completa").map(s=>s.id));
    const ids=new Set(grupo.map(s=>s.id));
    const m=metricas(datos.results.filter(r=>completos.has(r.session_id)),completos.size);
    return {...m,completadas:metricas(datos.results.filter(r=>ids.has(r.session_id)),ids.size).completadas};
  };
  const todos=agregado(datos.sessions);
  const metas=[
    ["H1 · Acierto en B",pct(todos.B.acierto),"≥ "+pct(METAS.acierto),todos.B.acierto===null?null:todos.B.acierto>=METAS.acierto],
    ["H2 · Ahorro de tiempo",pct(todos.ahorro),"≥ "+pct(METAS.ahorro),todos.ahorro===null?null:todos.ahorro>=METAS.ahorro],
    ["H3 · Mediana de interacciones en B",numero(todos.B.interacciones),"≤ "+METAS.interacciones,todos.B.interacciones===null?null:todos.B.interacciones<=METAS.interacciones],
    ["H4 · Tareas completadas",pct(todos.completadas),"≥ "+pct(METAS.completadas),todos.completadas===null?null:todos.completadas>=METAS.completadas],
  ];
  return <main className="space-y-5">
    <h1>Comparativo del catálogo</h1>
    <section className="panel space-y-3"><h2>Metas del experimento</h2>
      <p>H1–H3 usan sesiones completas. H4 divide las tareas respondidas sin saltar entre las 12 previstas por cada sesión iniciada. Las saltadas cuentan como incorrectas.</p>
      <div className="overflow-x-auto"><table className="w-full"><thead><tr><th>Indicador</th><th>Resultado</th><th>Meta</th><th>Evaluación</th></tr></thead>
        <tbody>{metas.map(([titulo,valor,meta,ok])=><tr key={String(titulo)}><th>{titulo}</th><td>{valor}</td><td>{meta}</td><td>{ok===null?"Sin datos":ok?"Cumple":"Pendiente de cumplir"}</td></tr>)}</tbody>
      </table></div>
    </section>
    <section className="panel space-y-4"><h2>Comparar sesiones</h2>
      <label>Sesión individual<select value={sesion?.id??""} onChange={e=>setId(e.target.value)}><option value="">Ver conjunto</option>
        {datos.sessions.map(s=><option value={s.id} key={s.id}>{s.alias} · {s.id.slice(0,8)} · {s.estado}</option>)}
      </select></label>
      {sesion&&<><h2>{sesion.alias} · {sesion.estado}</h2><TablaMetricas m={seleccion}/></>}
      <h2>{sesion?"Demás sesiones":"Todas las sesiones"} ({otras.length})</h2><TablaMetricas m={agregado(otras)}/>
    </section>
    <section className="panel space-y-2"><h2>Sesiones registradas</h2>
      {!datos.sessions.length?<p>Aún no hay sesiones.</p>:<ul className="space-y-2">{datos.sessions.map(s=><li key={s.id}><a className="link" href={"/reporte/"+s.id}>{s.alias} · {s.id.slice(0,8)}</a> · {s.orden_bloques} · {s.estado}</li>)}</ul>}
    </section>
  </main>;
}
