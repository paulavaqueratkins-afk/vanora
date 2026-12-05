import {connection} from "next/server";
import {notFound} from "next/navigation";
import {APP_VERSION} from "../../../config/experimento";
import {rpc,type Datos} from "../../../lib/db";
import {metricas,segundos} from "../../../lib/metricas";
import {TablaMetricas} from "../../tablametricas";
export default async function Reporte({params}:{params:Promise<{sessionId:string}>}){
  await connection();
  const {sessionId}=await params;
  if(!/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(sessionId))notFound();
  const datos=await rpc<Datos>("reportes_catalogo",{p_version:APP_VERSION,p_id:sessionId}).catch(()=>null);
  if(!datos)return <main><h1>Reporte de sesión</h1><p>Supabase no está disponible en este momento. Recarga la página para volver a intentar.</p></main>;
  const s=datos.sessions[0];
  if(!s)notFound();
  const duracion=s.finished_at?Date.parse(s.finished_at)-Date.parse(s.started_at):null;
  return <main><section className="panel space-y-4">
    <h1>Reporte de {s.alias}</h1><p className="break-all">ID {s.id}</p>
    <p>Sesión {s.estado} · Orden {Array.from(s.orden_bloques).join(" → ")} · Duración {segundos(duracion)}</p>
    <TablaMetricas m={metricas(datos.results,1)}/>
    <a className="link" href="/">Volver al inicio</a>
  </section></main>;
}
