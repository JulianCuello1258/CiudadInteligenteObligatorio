// Nuevo Reporte (Pages/Reportes/CrearReporte.razor)
// 1) Opcional: una foto que analiza la IA y completa categoría, tipo y descripción.
// 2) Datos del reporte, ubicación en el mapa (+ dirección) y fotos.
// 3) Se crea el reporte, se suben las fotos de a una y se va al detalle.
import { useState } from "react";
import { RequiereRol } from "../../components/Reutilizables";
import { FormularioReporte } from "./FormularioReporte";

export default function NuevoReporteScreen() {
  // Al crear un reporte se cambia la key: el formulario queda vacío para el próximo (como entrar de nuevo a la página en la web)
  const [vez, setVez] = useState(0);
  return (
    <RequiereRol roles={["Ciudadano", "Empleado"]}>
      <FormularioReporte key={vez} onCreado={() => setVez((v) => v + 1)} />
    </RequiereRol>
  );
}
