"use client";
import {useEffect,useRef,useState,type FormEvent} from "react";
import {catalogo,opciones,type Prenda} from "../data/catalogo";
import {practica,tareas} from "../data/tasks";
import {MIN_SECONDS,TOTAL} from "../config/experimento";

type Session={id:string;token:string;orden_bloques:string;started_at:string};
type Evento={tipo:string;valor?:string};
type Respuesta={elegida:string|null;ms:number;eventos:Evento[]};
const colores:Record<string,string>={Negro:"#ddd9d3",Crema:"#efe4d4",Azul:"#d6e0ec",Verde:"#dce3d0",Rosa:"#efdadf",Café:"#e0d1c2"};
const etiquetas={categoria:"Categoría",talla:"Talla",color:"Color",estado:"Estado"};
const normalizar=(t:string)=>t.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
async function enviar<T>(data:object):Promise<T>{
  const res=await fetch("/api/experimento",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(data)});
  const body=await res.json();
  if(!res.ok) throw Error(body.error||"No se pudo guardar.");
  return body;
}
export default function Home(){
  const [alias,setAlias]=useState("");
  const [sesion,setSesion]=useState<Session>();
  const [paso,setPaso]=useState(-1);
  const [fase,setFase]=useState<"bienvenida"|"tarea"|"bloque"|"espera"|"fin">("bienvenida");
  const [seg,setSeg]=useState(0);
  const [error,setError]=useState("");
  const [cargando,setCargando]=useState(false);
  const [filtros,setFiltros]=useState<Record<string,string>>({});
  const [busqueda,setBusqueda]=useState("");
  const [elegida,setElegida]=useState<Prenda>();
  const [pendiente,setPendiente]=useState<Respuesta>();
  const inicio=useRef(0);
  const eventos=useRef<Evento[]>([]);
  const credenciales=useRef<{id:string;token:string}>(null);
  const lista=sesion?tareas(sesion.orden_bloques):[];
  const tarea=paso<0?practica:lista[paso];
  const condicion=paso<0?"A":lista[paso]?.condicion;
  const registrar=(tipo:string,valor?:string)=>eventos.current.push({tipo,valor});
  useEffect(()=>{
    if(!sesion || fase==="fin")return;
    const actualizar=()=>setSeg(Math.max(0,Math.floor((Date.now()-Date.parse(sesion.started_at))/1000)));
    actualizar();
    const id=setInterval(actualizar,500);
    return ()=>clearInterval(id);
  },[sesion,fase]);
  function abrir(){
    eventos.current=[]; inicio.current=performance.now(); setFiltros({}); setBusqueda("");
    setElegida(undefined); setPendiente(undefined); setFase("tarea"); window.scrollTo(0,0);
  }
  async function comenzar(e:FormEvent){
    e.preventDefault(); setError(""); setCargando(true);
    credenciales.current??={id:crypto.randomUUID(),token:crypto.randomUUID()};
    try{
      const data=await enviar<Omit<Session,"token">>({accion:"iniciar",alias:alias.trim().toUpperCase(),...credenciales.current});
      setSesion({...data,token:credenciales.current.token}); abrir();
    }catch(err){setError((err as Error).message);}
    finally{setCargando(false);}
  }
  async function guardar(respuesta:Respuesta){
    if(!sesion || cargando)return;
    setCargando(true);setError("");
    try{
      await enviar({accion:"guardar",id:sesion.id,token:sesion.token,indice:paso,...respuesta});
      if(paso===TOTAL-1){setFase("fin");return;}
      setPaso(paso+1);
      if(paso===-1 || paso===5){setFase("bloque");window.scrollTo(0,0);}
      else abrir();
    }catch(err){setError((err as Error).message);}
    finally{setCargando(false);}
  }
  function responder(saltar:boolean){
    registrar(saltar?"saltar":"confirmar",saltar?undefined:elegida?.id);
    const respuesta={elegida:saltar?null:elegida?.id??null,ms:Math.round(performance.now()-inicio.current),eventos:[...eventos.current]};
    setPendiente(respuesta);
    if(paso===TOTAL-1 && seg<MIN_SECONDS){setFase("espera");window.scrollTo(0,0);return;}
    void guardar(respuesta);
  }
  const reloj=String(Math.floor(seg/60)).padStart(2,"0")+":"+String(seg%60).padStart(2,"0");
  const visibles=condicion==="B"?catalogo.filter(p=>
    Object.entries(filtros).every(([clave,v])=>!v || (clave==="precio"?p.precio<Number(v):p[clave as keyof Prenda]===v)) &&
    normalizar(busqueda).trim().split(/\s+/).every(q=>normalizar(Object.values(p).join(" ")).includes(q))
  ):catalogo;
  return <main>
    {fase==="bienvenida"&&<section className="intro panel space-y-4">
      <h1>Prueba de catálogo</h1>
      <p>Busca prendas que cumplan los requisitos de cada tarea. Selecciona una y confirma tu respuesta. Si no la encuentras, puedes saltar la tarea.</p>
      <p>Harás una práctica y 12 tareas en dos bloques. Reserva al menos 10 minutos.</p>
      <p>Se registrarán tus respuestas, tiempos y clics de forma anónima. No pedimos nombre ni correo.</p>
      <form onSubmit={comenzar} className="space-y-4"><label>Tu alias<input required pattern="[Pp][1-9][0-9]{0,5}" maxLength={7} value={alias} onChange={e=>setAlias(e.target.value)} placeholder="P1" autoComplete="off"/></label>
        <button disabled={cargando}>{cargando?"Guardando…":"Acepto y comenzar"}</button>
      </form>
    </section>}
    {fase==="bloque"&&<section className="intro panel space-y-4"><small>Bloque {paso===0?1:2} de 2 · {reloj}</small>
      <h1>Bloque {condicion}</h1><p>{condicion==="A"?"Explora el catálogo recorriendo las tarjetas. Este bloque no tiene filtros ni búsqueda.":"Puedes buscar por texto y combinar los filtros para encontrar la prenda."}</p>
      <p>El bloque tiene seis tareas. Usa solo los controles de esta página.</p><button disabled={cargando} onClick={abrir}>Empezar bloque</button>
    </section>}
    {fase==="tarea"&&tarea&&<>
      <section className="panel mb-5"><div className="flex justify-between gap-4"><small>{paso<0?"Práctica · sin registro de resultados":`Bloque ${condicion} · Tarea ${paso+1} de ${TOTAL}`}</small><small aria-label="Tiempo transcurrido">{reloj}</small></div>
        <h1>Encuentra la prenda</h1><p>{tarea.texto}</p>
      </section>
      {condicion==="B"&&<section aria-label="Filtros del catálogo" className="panel mb-5 space-y-3">
        <label>Buscar por texto<input type="search" maxLength={100} value={busqueda} onChange={e=>{if(!busqueda||!e.target.value)registrar("buscar");setBusqueda(e.target.value);}} placeholder="Ej. chamarra negra"/></label>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
          {(Object.keys(opciones) as (keyof typeof opciones)[]).map(clave=><label key={clave}>{etiquetas[clave]}
            <select value={filtros[clave]||""} onChange={e=>{registrar("filtro",clave+":"+e.target.value);setFiltros({...filtros,[clave]:e.target.value});}}><option value="">Todas</option>{opciones[clave].map(v=><option key={v}>{v}</option>)}</select>
          </label>)}
          <label>Precio menor de<input type="number" min="1" max="10000" placeholder="$ MXN" value={filtros.precio||""} onFocus={()=>registrar("filtro","precio")} onChange={e=>setFiltros({...filtros,precio:e.target.value})}/></label>
        </div>
        <button className="secondary" onClick={()=>{registrar("limpiar");setFiltros({});setBusqueda("");}}>Limpiar filtros</button>
      </section>}
      <p className="mb-3" aria-live="polite">{visibles.length} prendas</p>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">{visibles.map(p=>
        <button className="card" key={p.id} disabled={!!pendiente} aria-pressed={elegida?.id===p.id} onClick={()=>{registrar("seleccionar",p.id);setElegida(p);}}>
          <span className="swatch" style={{background:colores[p.color]}} aria-hidden>{p.categoria}</span>
          <span className="block p-3"><strong className="block">{p.nombre}</strong><small className="block">{p.id} · Talla {p.talla}</small><small className="block">{p.color} · {p.estado}</small><strong>${p.precio} MXN</strong></span>
        </button>)}</div>
      <div className="stickybar mt-5 flex flex-wrap items-center gap-2">
        <span className="mr-auto">{elegida?elegida.id+" · "+elegida.nombre:"Selecciona una prenda"}</span>
        {pendiente?<button disabled={cargando} onClick={()=>guardar(pendiente)}>{cargando?"Guardando…":"Reintentar guardado"}</button>:<>
          <button className="secondary" disabled={cargando} onClick={()=>responder(true)}>No encontré / Saltar</button>
          <button disabled={!elegida||cargando} onClick={()=>responder(false)}>Confirmar prenda</button></>}
      </div>
    </>}
    {fase==="espera"&&pendiente&&<section className="intro panel space-y-4">
      <small>{reloj}</small><h1>Ya respondiste las tareas</h1><p>Podrás finalizar cuando hayan pasado 10 minutos desde que aceptaste participar.</p>
      <button disabled={seg<MIN_SECONDS||cargando} onClick={()=>guardar(pendiente)}>Finalizar sesión</button>
    </section>}
    {fase==="fin"&&sesion&&<section className="intro panel space-y-4">
      <h1>Gracias por participar</h1><p>ID de sesión</p><p className="break-all font-mono">{sesion.id}</p>
      <a className="action" href={"/reporte/"+sesion.id}>Ver mi reporte</a>
    </section>}
    {error&&<p role="alert" className="my-4 rounded border border-red-700 p-3 text-red-900">{error}</p>}
  </main>;
}
