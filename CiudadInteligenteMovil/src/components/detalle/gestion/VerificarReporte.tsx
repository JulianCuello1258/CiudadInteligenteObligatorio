import React, { useEffect, useState } from "react";
import { reporteApi } from "../../../services";
import { Categoria } from "../../../types";
import { Prioridades } from "../../../constants/catalogos";
import { Aviso, Button, EstadoPill, opciones, Select } from "../../ui";
import { confirmar } from "../../Reutilizables";
import { Seccion } from "../Seccion";
import { GestionProps } from "./tipos";
import { validarVerificacion } from "./reglas";

// ----- Verificar: confirma o corrige categoría y tipo, define la prioridad.
//       Antes hay que marcar todas las fotos como verificadas. -----
export function VerificarReporte({ reporte, categorias, onListo }: GestionProps & { categorias: Categoria[] }) {
  const [categoriaId, setCategoriaId] = useState(reporte.categoriaId);
  const [tipoProblemaId, setTipoProblemaId] = useState(reporte.tipoProblemaId);
  const [prioridad, setPrioridad] = useState(reporte.prioridad ?? "");
  const [errores, setErrores] = useState<Record<string, string>>({});
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // El formulario arranca con lo que ya tiene el reporte (y se reinicia al recargarlo)
  useEffect(() => {
    setCategoriaId(reporte.categoriaId);
    setTipoProblemaId(reporte.tipoProblemaId);
    setPrioridad(reporte.prioridad ?? "");
  }, [reporte]);

  const fotosSinVerificar = reporte.fotos.filter((f) => !f.verificada).length;
  const tipos = categorias.find((c) => c.id === categoriaId)?.tipos ?? [];

  async function pedirConfirmacion() {
    const e = validarVerificacion(categoriaId, tipoProblemaId, prioridad);
    setErrores(e);
    if (Object.keys(e).length > 0) return;

    setError(null);
    if (fotosSinVerificar > 0) {
      setError("Primero verifica todas las fotos del reporte.");
      return;
    }
    if (!(await confirmar("¿Verificar el reporte? Queda listo para asignar empleados.", "Sí, verificar"))) return;

    setGuardando(true);
    try {
      await reporteApi.verificar(reporte.id, { categoriaId, tipoProblemaId, prioridad });
      await onListo();
    } catch (ex: any) {
      setError(ex.message);
    } finally {
      setGuardando(false);
    }
  }

  return (
    <Seccion titulo="Verificar reporte" acento extra={<EstadoPill estado={reporte.estado} />}>
      <Aviso texto={error} />
      {fotosSinVerificar > 0 ? (
        <Aviso
          tipo="warn"
          texto={`Hay ${fotosSinVerificar} ${fotosSinVerificar === 1 ? "foto sin verificar" : "fotos sin verificar"}. Revisalas en la sección Fotos antes de aceptar el reporte.`}
        />
      ) : null}

      <Select
        label="Categoría"
        vacio="Seleccione..."
        items={categorias.map((c) => ({ value: c.id, label: c.nombre }))}
        value={categoriaId || null}
        onChange={(v) => {
          setCategoriaId(v ?? 0);
          setTipoProblemaId(0);
        }}
        error={errores.categoria}
      />
      <Select
        label="Tipo de problema"
        vacio="Seleccione..."
        items={tipos.map((t) => ({ value: t.id, label: t.nombre }))}
        value={tipoProblemaId || null}
        onChange={(v) => setTipoProblemaId(v ?? 0)}
        error={errores.tipo}
      />
      <Select
        label="Prioridad"
        vacio="Seleccione..."
        items={opciones(Prioridades)}
        value={prioridad || null}
        onChange={(v) => setPrioridad(v ?? "")}
        error={errores.prioridad}
      />

      <Button
        title={guardando ? "Guardando..." : "Verificar reporte"}
        disabled={guardando || fotosSinVerificar > 0}
        onPress={pedirConfirmacion}
      />
    </Seccion>
  );
}
