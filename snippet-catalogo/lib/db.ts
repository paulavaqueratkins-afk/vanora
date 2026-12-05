export async function rpc<T>(name:string, args:object):Promise<T> {
  const url=process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key=process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if(!url || !key) throw Error("Supabase requiere configuración");
  const res=await fetch(url+"/rest/v1/rpc/"+name,{
    method:"POST", headers:{apikey:key,Authorization:"Bearer "+key,"Content-Type":"application/json"},
    body:JSON.stringify(args),cache:"no-store",
  });
  if(!res.ok) throw Error("Supabase respondió "+res.status+" "+await res.text());
  return res.json();
}
export type Sesion={id:string;alias:string;orden_bloques:string;estado:string;started_at:string;finished_at:string|null};
export type Resultado={session_id:string;condicion:"A"|"B";tiempo_ms:number;interacciones:number;es_correcta:boolean;saltada:boolean};
export type Datos={sessions:Sesion[];results:Resultado[]};
