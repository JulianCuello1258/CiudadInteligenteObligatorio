import React from "react";
import { Text, View } from "react-native";
import { ReporteReadDto } from "../../types";
import { duracion, fecha, tiempoResolucion } from "../../constants/catalogos";
import { styles } from "../../styles/globalStyles";
import { Button } from "../ui/Button";
import { Card } from "../ui/Card";
import { EstadoPill, PrioridadTag, Tag } from "../ui/Pills";
import { local } from "./ReporteCard.styles";

// ---------------- ReporteCard ----------------
// Tarjeta de un reporte en los listados. El autor solo se ve si mostrarAutor (administrador).
export function ReporteCard({
  reporte,
  onVerDetalle,
  textoBoton = "Ver detalle",
  mostrarAutor = false,
  empleadoId,
}: {
  reporte: ReporteReadDto;
  onVerDetalle: (id: number) => void;
  textoBoton?: string;
  mostrarAutor?: boolean;
  empleadoId?: number;
}) {
  const esLider = empleadoId != null && reporte.empleados?.some((e) => e.empleadoId === empleadoId && e.esLider);
  const tiempo = tiempoResolucion(reporte);
  return (
    <Card>
      <View style={styles.row}>
        <Text style={[styles.small, local.numero]}>#{reporte.id}</Text>
        {esLider ? <Tag texto="Eres el líder" tipo="gold" /> : null}
        {reporte.reabierto ? <Tag texto="Reabierto" tipo="warn" /> : null}
      </View>
      <Text style={styles.h2}>
        {reporte.categoria} · {reporte.tipoProblema}
      </Text>
      <View style={[styles.row, local.estados]}>
        {reporte.prioridad ? <PrioridadTag prioridad={reporte.prioridad} /> : null}
        <EstadoPill estado={reporte.estado} />
      </View>
      <View style={local.datos}>
        <Text style={styles.text}>
          <Text style={styles.bold}>Ubicación: </Text>
          {reporte.direccion || "-"}
        </Text>
        <Text style={styles.text}>
          <Text style={styles.bold}>Fecha: </Text>
          {fecha(reporte.fechaRegistro)}
        </Text>
        {tiempo != null ? (
          <Text style={styles.text}>
            <Text style={styles.bold}>Resuelto en: </Text>
            {duracion(tiempo)}
          </Text>
        ) : null}
        {reporte.reportePrincipalId ? (
          <Text style={styles.text}>
            <Text style={styles.bold}>Duplicado de: </Text>#{reporte.reportePrincipalId}
          </Text>
        ) : null}
        {reporte.recursos?.length > 0 ? (
          <Text style={styles.text}>
            <Text style={styles.bold}>Recursos: </Text>
            {reporte.recursos.map((r) => r.nombre).join(", ")}
          </Text>
        ) : null}
        {mostrarAutor && reporte.autor ? (
          <Text style={styles.text}>
            <Text style={styles.bold}>Autor: </Text>
            {reporte.autor}
          </Text>
        ) : null}
      </View>
      <Button title={textoBoton} variant="outline" onPress={() => onVerDetalle(reporte.id)} />
    </Card>
  );
}
