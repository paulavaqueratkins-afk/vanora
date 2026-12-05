import type {Resultado} from "./db";
import {TOTAL} from "../config/experimento";

export function mediana(valores:number[]){
  if(!valores.length)return null;
  const v=[...valores].sort((a,b)=>a-b);
  const m=Math.floor(v.length/2);
  return v.length%2?v[m]:(v[m-1]+v[m])/2;
}
export function metricas(resultados:Resultado[],sesiones:number) {
  function bloque(condicion:"A"|"B"){
    const filas=resultados.filter(f=>f.condicion===condicion);
    return {
      acierto:filas.length?filas.filter(f=>f.es_correcta&&!f.saltada).length/filas.length:null,
      tiempo:mediana(filas.map(f=>f.tiempo_ms)),
      interacciones:mediana(filas.map(f=>f.interacciones)),
      saltadas:filas.filter(f=>f.saltada).length,
    };
  }
  const A=bloque("A"),B=bloque("B");
  return {A,B,ahorro:A.tiempo&&B.tiempo!==null?1-B.tiempo/A.tiempo:null,
    completadas:sesiones?resultados.filter(f=>!f.saltada).length/(sesiones*TOTAL):null};
}
export const numero=(n:number|null)=>n===null?"—":n.toLocaleString("es-MX",{maximumFractionDigits:1});
export const pct=(n:number|null)=>n===null?"—":numero(n*100)+"%";
export const segundos=(ms:number|null)=>ms===null?"—":numero(ms/1000)+" s";
