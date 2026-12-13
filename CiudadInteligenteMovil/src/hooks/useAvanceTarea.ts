// Formulario "Registrar avance" de una tarea. Si no hay conexión con la API, el avance queda
// en la cola del celular (modo sin conexión, clase 07) con la misma clave de idempotencia.
import { useState } from "react";
import { nuevoUuid } from "../utils/uuid";
import { reparacionApi } from "../services";
import { FotoLocal } from "../services/api";
import { encolarAvance } from "../services/cola";
import { AvanceCreateDto } from "../types";
import { avanceVacio, ErroresAvance, hayErrores, validarAvance } from "../components/empleado/validacion";
import { sinConexion, textoError } from "../screens/Empleado/tareaLogica";

type Opciones = {
  id: number;
  recargar: () => Promise<void>;
  mostrarMensaje: (texto: string, ok: boolean) => void;
  setTrabajando: (v: boolean) => void;
  limpiarMensaje: () => void;
};

export function useAvanceTarea({ id, recargar, mostrarMensaje, setTrabajando, limpiarMensaje }: Opciones) {
  const [avance, setAvance] = useState<AvanceCreateDto>(avanceVacio());
  const [erroresAvance, setErroresAvance] = useState<ErroresAvance>({});
  const [fotos, setFotos] = useState<FotoLocal[]>([]);

  async function guardarAvance() {
    const e = validarAvance(avance);
    setErroresAvance(e);
    if (hayErrores(e)) return;
    setTrabajando(true);
    limpiarMensaje();
    const clave = nuevoUuid();
    try {
      await reparacionApi.agregarAvance(id, { ...avance, tipo: "Avance" }, fotos, clave);
      setAvance(avanceVacio());
      setFotos([]);
      mostrarMensaje("Avance registrado.", true);
      await recargar();
    } catch (err: unknown) {
      if (sinConexion(err)) {
        try {
          await encolarAvance(id, { ...avance, tipo: "Avance" }, fotos, clave);
        } catch {
          mostrarMensaje("No hay conexión con la API y no se pudo guardar en el celular. Prueba de nuevo.", false);
          return;
        }
        setAvance(avanceVacio());
        setFotos([]);
        mostrarMensaje("Sin conexión: el avance quedó guardado en el celular y se envía solo cuando vuelva la conexión.", true);
      } else {
        mostrarMensaje(textoError(err), false);
      }
    } finally {
      setTrabajando(false);
    }
  }

  return { avance, setAvance, erroresAvance, fotos, setFotos, guardarAvance };
}
