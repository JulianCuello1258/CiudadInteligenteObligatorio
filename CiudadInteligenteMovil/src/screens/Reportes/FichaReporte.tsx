import { GaleriaFotos } from "../../components/Reutilizables";
import { Solucionado } from "../../constants/catalogos";
import { AvisosReporte, ConfirmarSolucion, estaConfirmado } from "../../components/detalle/Avisos";
import { DatosReporte } from "../../components/detalle/DatosReporte";
import { Avances, Duplicados, Equipo, Historial, Respuestas } from "../../components/detalle/Seguimiento";
import { GestionAdmin } from "../../components/detalle/GestionAdmin";
import { Seccion } from "../../components/detalle/Seccion";
import { useDetalleReporte } from "../../hooks/useDetalleReporte";
import { ReporteReadDto } from "../../types";

export function FichaReporte({ d, reporte }: { d: ReturnType<typeof useDetalleReporte>; reporte: ReporteReadDto }) {
  const { esAdministrador, esAutor, esDelEquipo } = d;
  return (
    <>
      <AvisosReporte reporte={reporte} principal={d.principal} />

      {reporte.estado === Solucionado && !estaConfirmado(reporte) && (esAutor || esAdministrador) ? (
        <ConfirmarSolucion reporte={reporte} esAutor={esAutor} esAdministrador={esAdministrador} onListo={d.cargar} />
      ) : null}

      <DatosReporte reporte={reporte} esAdministrador={esAdministrador} />

      {/* El autor de cada foto solo lo ven el administrador y el equipo asignado */}
      <Seccion titulo="Fotos" contador={reporte.fotos.length}>
        <GaleriaFotos
          fotos={reporte.fotos}
          reporteId={reporte.id}
          puedeVerificar={esAdministrador}
          mostrarAutor={esAdministrador || esDelEquipo}
          textoVacio="El reporte no tiene fotos."
          onVerificada={d.refrescar}
        />
      </Seccion>

      <Respuestas reporte={reporte} />
      <Avances reporte={reporte} />
      <Duplicados duplicados={d.duplicados} esAdministrador={esAdministrador} />
      <Equipo reporte={reporte} />
      <Historial reporte={reporte} />

      {esAdministrador ? <GestionAdmin reporte={reporte} categorias={d.categorias} onListo={d.cargar} /> : null}
    </>
  );
}
