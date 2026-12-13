// Envío de un pendiente a la API, con las claves de idempotencia (X-Idempotency-Key).
import { reparacionApi, reporteApi } from "./index";
import { Pendiente } from "./colaTipos";
import { actualizar } from "./colaAlmacen";
import { borrarFotos } from "./colaArchivos";

// El id de cada pendiente es también su clave de idempotencia (X-Idempotency-Key):
// si un envío llegó a la API pero se perdió la respuesta, el reintento no crea un duplicado.
// Quien intentó enviarlo con conexión pasa la misma clave que ya usó.
export const claveFoto = (clave: string, n: number) => `${clave}-foto-${n}`;

// Manda un pendiente a la API. Si se corta a mitad, lo ya hecho queda guardado y no se repite.
export async function enviar(item: Pendiente) {
  if (item.tipo === "reporte") {
    if (item.reporteId == null) {
      const nuevo = await reporteApi.crear(item.dto, item.id);
      item.reporteId = nuevo.id;
      await actualizar(item);
    }
    // Las fotos se suben de a una, igual que al crear el reporte con conexión
    while (item.fotos.length > 0) {
      const n = item.fotosSubidas ?? 0;
      await reporteApi.subirFotos(item.reporteId, [item.fotos[0]], claveFoto(item.id, n));
      borrarFotos([item.fotos[0]]);
      item.fotos = item.fotos.slice(1);
      item.fotosSubidas = n + 1;
      await actualizar(item);
    }
  } else {
    await reparacionApi.agregarAvance(item.reporteId, item.dto, item.fotos, item.id);
  }
}
