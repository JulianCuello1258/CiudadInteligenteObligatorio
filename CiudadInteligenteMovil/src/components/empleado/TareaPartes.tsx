// Partes de la pantalla de una tarea (Pages/Empleado/DetalleTarea.razor):
// encabezado de tarjeta, avances e informes, equipo e historial.
import React from "react";
import { Pressable, Text, View } from "react-native";
import { AvanceReadDto, ReporteReadDto } from "../../types";
import { fechaHora, iniciales } from "../../constants/catalogos";
import { Card, colors, EstadoPill, styles, Tag } from "../ui";
import { GaleriaFotos } from "../Reutilizables";

// Cabecera de una tarjeta (inst-card-header): título a la izquierda y algo a la derecha
export function CabeceraCard({ titulo, derecha }: { titulo: string; derecha?: React.ReactNode }) {
  return (
    <View style={[styles.row, { justifyContent: "space-between", flexWrap: "nowrap" }]}>
      <Text style={[styles.h2, { flexShrink: 1 }]}>{titulo}</Text>
      {typeof derecha === "string" || typeof derecha === "number" ? <Text style={styles.small}>{derecha}</Text> : derecha}
    </View>
  );
}

// Un avance o informe de jornada. Los informes no se borran: las versiones viejas se muestran atenuadas.
export function AvanceItem({
  item,
  reporteId,
  puedeCorregir,
  onCorregir,
}: {
  item: AvanceReadDto;
  reporteId: number;
  puedeCorregir: boolean;
  onCorregir: () => void;
}) {
  const esInforme = item.tipo === "Informe";
  const esVieja = item.reemplazadoPorId != null;
  return (
    <View
      style={{
        gap: 4,
        paddingVertical: 10,
        paddingLeft: 10,
        borderLeftWidth: 3,
        borderLeftColor: esInforme ? colors.gold : colors.border,
        opacity: esVieja ? 0.6 : 1,
      }}
    >
      <View style={styles.row}>
        <Tag texto={esInforme ? "Informe de jornada" : "Avance"} tipo={esInforme ? "gold" : "info"} />
        {esInforme && (item.version > 1 || esVieja) ? <Tag texto={`Versión ${item.version}`} /> : null}
        {esVieja ? <Tag texto="Versión anterior (reemplazada)" tipo="warn" /> : null}
        <Text style={styles.small}>
          {fechaHora(item.fechaRegistro)} · {item.usuario}
        </Text>
      </View>
      {puedeCorregir ? (
        <Pressable onPress={onCorregir} accessibilityRole="link">
          <Text style={{ color: colors.blue, fontWeight: "600" }}>Corregir informe</Text>
        </Pressable>
      ) : null}
      <Text style={styles.text}>
        <Text style={styles.bold}>{esInforme ? "Trabajo realizado: " : ""}</Text>
        {item.descripcion}
      </Text>
      {item.dificultades ? (
        <Text style={styles.small}>
          <Text style={{ fontWeight: "700" }}>Dificultades:</Text> {item.dificultades}
        </Text>
      ) : null}
      {item.abordajeDificultades ? (
        <Text style={styles.small}>
          <Text style={{ fontWeight: "700" }}>Cómo se resolvieron:</Text> {item.abordajeDificultades}
        </Text>
      ) : null}
      {item.recursosUsados ? (
        <Text style={styles.small}>
          <Text style={{ fontWeight: "700" }}>Recursos utilizados:</Text> {item.recursosUsados}
        </Text>
      ) : null}
      {item.fotos.length > 0 ? (
        <View style={{ marginTop: 6 }}>
          <GaleriaFotos fotos={item.fotos} reporteId={reporteId} puedeVerificar={false} mostrarAutor />
        </View>
      ) : null}
    </View>
  );
}

// Equipo asignado (con el líder marcado) y recursos asignados
export function EquipoCard({ reporte }: { reporte: ReporteReadDto }) {
  return (
    <Card>
      <CabeceraCard titulo="Equipo" />
      {reporte.empleados.length === 0 ? <Text style={styles.sub}>Sin datos del equipo.</Text> : null}
      {reporte.empleados.map((e) => (
        <View key={e.empleadoId} style={styles.row}>
          <View
            style={{
              width: 30,
              height: 30,
              borderRadius: 15,
              backgroundColor: colors.navy,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Text style={{ color: "white", fontSize: 12, fontWeight: "700" }}>{iniciales(e.nombre)}</Text>
          </View>
          <Text style={styles.text}>{e.nombre}</Text>
          {e.esLider ? <Tag texto="Líder" tipo="gold" /> : null}
        </View>
      ))}
      {reporte.recursos.length > 0 ? (
        <View style={{ gap: 4 }}>
          <Text style={styles.label}>Recursos asignados</Text>
          {reporte.recursos.map((r) => (
            <Text key={r.recursoId} style={styles.text}>
              • {r.nombre} <Text style={styles.small}>({r.tipo})</Text>
            </Text>
          ))}
        </View>
      ) : null}
    </Card>
  );
}

// Historial de movimientos del reporte (más viejo primero)
export function HistorialCard({ reporte }: { reporte: ReporteReadDto }) {
  const historial = [...reporte.historial].sort(
    (a, b) => new Date(a.fechaRegistro).getTime() - new Date(b.fechaRegistro).getTime(),
  );
  return (
    <Card>
      <CabeceraCard titulo="Historial" />
      {historial.length === 0 ? <Text style={styles.sub}>Sin registros Aún.</Text> : null}
      {historial.map((h, i) => (
        <View key={`${h.fechaRegistro}-${i}`} style={{ gap: 4, borderLeftWidth: 2, borderLeftColor: colors.border, paddingLeft: 10 }}>
          <View style={styles.row}>
            <Text style={styles.bold}>{fechaHora(h.fechaRegistro)}</Text>
            {h.tipo ? <Tag texto={h.tipo} /> : null}
            {h.usuario ? <Text style={styles.small}>· {h.usuario}</Text> : null}
          </View>
          {h.estadoNuevo && h.estadoNuevo !== h.estadoAnterior ? (
            <View style={styles.row}>
              {h.estadoAnterior ? (
                <>
                  <EstadoPill estado={h.estadoAnterior} />
                  <Text style={styles.text}>→</Text>
                </>
              ) : null}
              <EstadoPill estado={h.estadoNuevo} />
            </View>
          ) : null}
          {h.descripcion ? <Text style={styles.small}>{h.descripcion}</Text> : null}
        </View>
      ))}
    </Card>
  );
}
