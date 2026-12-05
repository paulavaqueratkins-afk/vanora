export const opciones = {
  categoria: ["Chamarra", "Blusa", "Jeans", "Vestido", "Falda", "Suéter"],
  talla: ["XS", "S", "M", "L", "XL"],
  color: ["Negro", "Crema", "Azul", "Verde", "Rosa", "Café"],
  estado: ["Excelente", "Muy bueno", "Bueno"],
};
const etiquetas = ["Clásica", "Urbana", "Esencial", "Vintage", "Casual", "Retro", "Ligera", "Original", "Minimal", "Contemporánea"];
export const catalogo = Array.from({length:60}, (_,i) => {
  const grupo = Math.floor(i / 6);
  const categoria = opciones.categoria[i % 6];
  return {
    id: "VN-" + String(i + 1).padStart(2,"0"),
    nombre: categoria + " · " + etiquetas[grupo],
    categoria,
    talla: opciones.talla[grupo === 9 ? 4 : grupo % 4],
    color: opciones.color[(grupo + i % 6) % 6],
    estado: opciones.estado[(grupo + 2 * (i % 6)) % 3],
    precio: 120 + 28 * grupo + 12 * (i % 6),
  };
});
export type Prenda = (typeof catalogo)[number];
export type Condicion = "A" | "B";
