import {NextResponse} from "next/server";
import {rpc} from "../../../lib/db";
import {APP_VERSION} from "../../../config/experimento";
import {tareas,practica,fallas} from "../../../data/tasks";
import {catalogo} from "../../../data/catalogo";

export async function POST(req:Request) {
  try {
    const p=await req.json();
    if(p.accion==="iniciar"){
      if(typeof p.alias!=="string" || !/^P[1-9][0-9]{0,5}$/.test(p.alias)) return NextResponse.json({error:"Usa un alias como P1."},{status:400});
      return NextResponse.json(await rpc("iniciar_catalogo",{p_id:p.id,p_token:p.token,p_alias:p.alias,p_version:APP_VERSION,p_agente:req.headers.get("user-agent")?.slice(0,300)??""}));
    }
    const sesion=await rpc<{orden_bloques:string}>("validar_catalogo",{p_id:p.id,p_token:p.token});
    const indice=p.indice;
    const tarea=indice===-1 ? {...practica,condicion:"A"} : tareas(sesion.orden_bloques)[indice];
    const elegida=catalogo.find(prenda=>prenda.id===p.elegida);
    if(!tarea || (!elegida && p.elegida!==null) || !Number.isInteger(p.ms) || p.ms<0 ||
      !Array.isArray(p.eventos) || p.eventos.length>2000) return NextResponse.json({error:"Respuesta inválida."},{status:400});
    const eventos=p.eventos.map((evento:{tipo:string;valor:unknown})=>({
      tipo:["seleccionar","filtro","buscar","limpiar","confirmar","saltar"].includes(evento.tipo)?evento.tipo:"interaccion",
      payload:{valor:evento.tipo==="buscar"?undefined:String(evento.valor??"").slice(0,50)},
    }));
    return NextResponse.json(await rpc("guardar_catalogo",{
      p_id:p.id,p_token:p.token,p_indice:indice,p_tarea:tarea.id,p_condicion:tarea.condicion,
      p_elegida:elegida?.id??null,p_correcta:tarea.correcta,p_ms:p.ms,
      p_fallado:elegida?fallas(tarea,elegida).join(",")||null:null,p_eventos:eventos,
    }));
  } catch(error) {
    console.error(error);
    return NextResponse.json({error:"No se pudo guardar. Intenta otra vez."},{status:503});
  }
}
