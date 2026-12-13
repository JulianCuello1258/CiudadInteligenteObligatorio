// Consulta a la API los reportes que le interesan al usuario según su rol.
import { reparacionApi, reporteApi } from "./index";
import { ReporteReadDto } from "../types";
import type { DatosSesion } from "../context/SesionContext";


export async function datosDelRol(s: DatosSesion) {
  const lista = async (f: Promise<{ items: ReporteReadDto[] }>) => (await f).items;
  const pedir = (extra: object) =>
    reporteApi.buscar({ pagina: 1, tamanio: 50, ordenarPor: "fecha", descendente: true, ...extra });

  if (s.rol === "Administrador") return { todos: await lista(pedir({})), tareas: [] as ReporteReadDto[], mios: [] as ReporteReadDto[] };
  const mios = await lista(pedir({ autorId: s.usuarioId }));
  const tareas = s.rol === "Empleado" ? await lista(reparacionApi.tareas(s.usuarioId, 1, 50)) : [];
  return { todos: [] as ReporteReadDto[], tareas, mios };
}
