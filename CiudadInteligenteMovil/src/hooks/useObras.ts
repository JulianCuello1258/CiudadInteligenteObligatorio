// Hook del listado de obras: pantalla -> hook -> servicio.
// Se recarga cada vez que la pantalla recupera el foco (por ejemplo, después de editar una obra).
import { obraApi } from "../services";
import { ObraDto } from "../types";
import { useCarga } from "./useCarga";

export function useObras() {
  return useCarga<ObraDto[]>(() => obraApi.getAll(), [], { alEnfocar: true });
}
