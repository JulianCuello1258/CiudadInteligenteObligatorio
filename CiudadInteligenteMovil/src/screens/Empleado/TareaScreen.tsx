// Detalle de una tarea (Pages/Empleado/DetalleTarea.razor). Lo que ve el empleado en un reporte asignado:
//  - "Iniciar trabajo": Reportado -> En proceso (solo si tiene al menos un empleado asignado).
//  - Registrar avances con texto y fotos.
//  - Cargar el informe de jornada (y corregir los suyos con una versión nueva).
//  - El líder marca el reporte como solucionado.
// Solo puede modificar los reportes en los que está asignado.
import { ComponentRef, useRef } from "react";
import { ScrollView, Text } from "react-native";
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { useTarea } from "../../hooks/useTarea";
import { EnProceso } from "../../constants/catalogos";
import { Aviso, Card, Cargando, styles } from "../../components/ui";
import { GaleriaFotos, RequiereRol } from "../../components/Reutilizables";
import { AvanceItem, CabeceraCard, EquipoCard, HistorialCard } from "../../components/empleado/TareaPartes";
import { SolucionForm } from "../../components/empleado/SolucionForm";
import { AvanceForm } from "./AvanceForm";
import { DatosProblemaCard } from "./DatosProblemaCard";
import { TareaEncabezado } from "./TareaEncabezado";

export default function TareaScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return (
    <>
      <Stack.Screen options={{ title: `Tarea ${id}` }} />
      <RequiereRol roles={["Empleado"]}>
        <Contenido id={Number(id)} />
      </RequiereRol>
    </>
  );
}

function Contenido({ id }: { id: number }) {
  const router = useRouter();
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const t = useTarea(id, scroll);
  const { reporte } = t;

  return (
    <ScrollView ref={scroll} style={styles.screen} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <TareaEncabezado id={id} reporte={reporte} esLider={t.esLider} estaAsignado={t.estaAsignado} trabajando={t.trabajando} onIniciar={t.iniciarTrabajo} />

      {/* Al recargar (después de guardar o al volver) se sigue mostrando lo anterior, así no se pierde lo escrito */}
      {t.cargando && !reporte ? (
        <Cargando />
      ) : t.error != null ? (
        <Aviso texto={t.error} onReintentar={() => void t.recargar()} />
      ) : reporte ? (
        <>
          {!t.estaAsignado ? <Aviso tipo="warn" texto="No estás asignado a este reporte: puedes verlo pero no modificarlo." /> : null}
          <Aviso tipo={t.mensajeOk ? "success" : "danger"} texto={t.mensaje} />
          {reporte.reabierto && t.enCurso ? (
            <Aviso tipo="warn" texto="El reporte fue reabierto: el problema seguía. Revisa el motivo en el historial." />
          ) : null}

          <DatosProblemaCard reporte={reporte} />

          <Card>
            <CabeceraCard titulo="Fotos del reporte" derecha={reporte.fotos.length} />
            <GaleriaFotos fotos={reporte.fotos} reporteId={reporte.id} mostrarAutor textoVacio="El reporte no tiene fotos." />
          </Card>

          {/* El líder cierra el trabajo */}
          {t.esLider && reporte.estado === EnProceso ? <SolucionForm reporteId={reporte.id} onSolucionado={t.solucionado} /> : null}

          {t.estaAsignado && t.enCurso ? (
            <AvanceForm avance={t.avance} setAvance={t.setAvance} errores={t.erroresAvance} fotos={t.fotos} setFotos={t.setFotos} trabajando={t.trabajando} onGuardar={t.guardarAvance} />
          ) : null}

          {/* Avances e informes. Los informes no se borran: si uno tenía un error, su autor carga una versión nueva */}
          <Card>
            <CabeceraCard titulo="Avances e informes" derecha={reporte.avances.length} />
            {t.avances.length === 0 ? <Text style={styles.sub}>Aún no hay avances registrados.</Text> : null}
            {t.avances.map((item) => (
              <AvanceItem
                key={item.id}
                item={item}
                reporteId={reporte.id}
                puedeCorregir={t.puedeCorregir(item)}
                onCorregir={() =>
                  router.push({ pathname: "/tarea/[id]/informe", params: { id: String(reporte.id), reemplaza: String(item.id) } })
                }
              />
            ))}
          </Card>

          <EquipoCard reporte={reporte} />
          <HistorialCard reporte={reporte} />
        </>
      ) : null}
    </ScrollView>
  );
}
