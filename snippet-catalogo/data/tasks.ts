import {catalogo, type Prenda, type Condicion} from "./catalogo";

type Criterio = keyof Pick<Prenda,"categoria"|"talla"|"color"|"estado"|"precio">;
export type Tarea = {id:string; texto:string; correcta:string; criterios:Partial<Record<Criterio,string|number>>};
const nombres = {categoria:"Categoría",talla:"Talla",color:"Color",estado:"Estado",precio:"Precio menor de"};
export function fallas(tarea:Tarea, prenda:Prenda) {
  return (Object.entries(tarea.criterios) as [Criterio,string|number][]).filter(([clave, valor]) =>
    clave === "precio" ? prenda.precio >= Number(valor) : prenda[clave] !== valor
  ).map(([clave]) => clave);
}
function crear(id:string, indice:number, claves:Criterio[]):Tarea {
  const correcta = catalogo[indice];
  const criterios = Object.fromEntries(claves.map(clave => [clave,clave==="precio" ? correcta.precio+1 : correcta[clave]]));
  const texto = claves.map(clave => nombres[clave]+" "+(clave==="precio" ? "$" : "")+criterios[clave]).join(" · ");
  const tarea = {id,texto,correcta:correcta.id,criterios};
  const candidatas = catalogo.filter(prenda => !fallas(tarea,prenda).length);
  if (candidatas.length !== 1 || candidatas[0].id !== correcta.id) throw Error("Tarea sin respuesta única: "+id);
  return tarea;
}
const dificultad:Criterio[][] = [
  ["categoria","talla"],["categoria","talla"],
  ["categoria","talla","color"],["categoria","estado","precio"],
  ["categoria","talla","estado","precio"],["categoria","color","estado","talla"],
];
const grupos = [[54,57,31,9,13,47],[56,59,34,10,17,51]];
export const practica = crear("practica",0,["categoria","color","estado","talla"]);
export function tareas(orden:string) {
  return Array.from(orden).flatMap((condicion,bloque) =>
    grupos[bloque].map((indice,i) => ({...crear(`${condicion}${i+1}`,indice,dificultad[i]),condicion:condicion as Condicion}))
  );
}
