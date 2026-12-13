// Tarjeta "Datos del reporte" del detalle. El autor solo lo ve el administrador (privacidad).
import React from "react";
import { Text, View } from "react-native";
import { ReporteReadDto } from "../../types";
import { duracion, fechaHora, tiempoResolucion } from "../../constants/catalogos";
import { Dato, EstadoPill, PrioridadTag, styles } from "../ui";
import { Seccion } from "./Seccion";

export function DatosReporte({ reporte, esAdministrador }: { reporte: ReporteReadDto; esAdministrador: boolean }) {
  const tiempo = tiempoResolucion(reporte);
  return (
    <Seccion
      titulo="Datos del reporte"
      acento
      extra={<EstadoPill estado={`${reporte.estado}${reporte.reabierto ? " (reabierto)" : ""}`} />}
    >
      <Dato label="Categoría y Tipo" valor={`${reporte.categoria} · ${reporte.tipoProblema}`} />
      <View style={styles.row}>
        <Text style={styles.bold}>Prioridad: </Text>
        {reporte.prioridad ? <PrioridadTag prioridad={reporte.prioridad} /> : <Text style={styles.small}>Sin asignar</Text>}
      </View>
      <Dato label="Ubicación" valor={reporte.direccion} />
      {esAdministrador && !!reporte.autor ? <Dato label="Autor" valor={reporte.autor} /> : null}
      <Dato label="Fecha de registro" valor={fechaHora(reporte.fechaRegistro)} />
      {tiempo != null ? <Dato label="Tiempo de resolución" valor={duracion(tiempo)} /> : null}
      {reporte.resultadoEsperado != null ? (
        <Dato label="Resultado" valor={reporte.resultadoEsperado ? "El esperado" : "No fue el esperado"} />
      ) : null}
      {reporte.razon ? <Dato label="Razón" valor={reporte.razon} /> : null}
      {reporte.obra ? <Dato label="Obra vinculada" valor={reporte.obra} /> : null}

      <Text style={styles.bold}>Descripción</Text>
      <Text style={styles.text}>{reporte.descripcion}</Text>
    </Seccion>
  );
}
