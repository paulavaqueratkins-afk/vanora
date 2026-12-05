import {connection} from "next/server";
import {APP_VERSION} from "../../config/experimento";
import {rpc,type Datos} from "../../lib/db";
import {Comparativo} from "./vista";
export default async function Page(){
  await connection();
  const datos=await rpc<Datos>("reportes_catalogo",{p_version:APP_VERSION}).catch(()=>null);
  return <Comparativo datos={datos}/>;
}
