import type {ReactNode} from "react";
import "./globals.css";
export const metadata = {title:"Vanora | Prueba de catálogo",description:"Experimento escolar de catálogo second hand"};
export default function Layout({children}:{children:ReactNode}) {
  return <html lang="es-MX"><body><header className="brand"><a href="/">vanora<span>.</span></a></header>{children}</body></html>;
}
