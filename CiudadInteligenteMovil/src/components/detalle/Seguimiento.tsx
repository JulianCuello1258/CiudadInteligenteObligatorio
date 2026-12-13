// Secciones de solo lectura del detalle: respuestas de la administración, avances e informes,
// duplicados vinculados, equipo asignado e historial.
import React from "react";
import { Pressable, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { ReporteReadDto } from "../../types";
import { fecha, fechaHora, iniciales } from "../../constants/catalogos";
import { colors, EstadoPill, styles, Tag } from "../ui";
import { GaleriaFotos } from "../Reutilizables";
import { Item, Seccion } from "./Seccion";

const porFecha = <T extends { fechaRegistro: string }>(lista: T[]) =>
  [...lista].sort((a, b) => new Date(a.fechaRegistro).getTime() - new Date(b.fechaRegistro).getTime());

// Respuestas del administrador: el ciudadano las ve aquí
export function Respuestas({ reporte }: { reporte: ReporteReadDto }) {
  return (
    <Seccion titulo="Respuestas de la administración" contador={reporte.respuestas.length}>
      {reporte.respuestas.length === 0 ? <Text style={styles.sub}>No hay respuestas Aún.</Text> : null}
      {porFecha(reporte.respuestas).map((r) => (
        <Item key={r.id}>
          <Text style={styles.small}>
            {fechaHora(r.fechaRegistro)}
            {r.usuario ? ` · ${r.usuario}` : ""}
          </Text>
          <Text style={styles.text}>{r.mensaje}</Text>
        </Item>
      ))}
    </Seccion>
  );
}

// Los informes no se borran: si uno tenía un error, se carga una versión nueva y la anterior queda marcada
export function Avances({ reporte }: { reporte: ReporteReadDto }) {
  return (
    <Seccion titulo="Avances e informes del trabajo" contador={reporte.avances.length}>
      {reporte.avances.length === 0 ? <Text style={styles.sub}>Aún no hay avances registrados.</Text> : null}
      {porFecha(reporte.avances).map((a) => {
        const esInforme = a.tipo === "Informe";
        const esVieja = a.reemplazadoPorId != null;
        return (
          <Item key={a.id} style={{ ...(esInforme ? { borderLeftColor: colors.gold } : {}), ...(esVieja ? { opacity: 0.6 } : {}) }}>
            <View style={styles.row}>
              <Tag texto={esInforme ? "Informe de jornada" : "Avance"} tipo={esInforme ? "gold" : "info"} />
              {esInforme && (a.version > 1 || esVieja) ? <Tag texto={`Versión ${a.version}`} /> : null}
              {esVieja ? <Tag texto="Versión anterior (reemplazada)" tipo="warn" /> : null}
            </View>
            <Text style={styles.small}>
              {fechaHora(a.fechaRegistro)} · {a.usuario}
            </Text>
            <Text style={styles.text}>
              {esInforme ? <Text style={styles.bold}>Trabajo realizado: </Text> : null}
              {a.descripcion}
            </Text>
            {a.dificultades ? (
              <Text style={styles.small}>
                <Text style={{ fontWeight: "700" }}>Dificultades:</Text> {a.dificultades}
              </Text>
            ) : null}
            {a.abordajeDificultades ? (
              <Text style={styles.small}>
                <Text style={{ fontWeight: "700" }}>Cómo se resolvieron:</Text> {a.abordajeDificultades}
              </Text>
            ) : null}
            {a.recursosUsados ? (
              <Text style={styles.small}>
                <Text style={{ fontWeight: "700" }}>Recursos utilizados:</Text> {a.recursosUsados}
              </Text>
            ) : null}
            {a.fotos.length > 0 ? <GaleriaFotos fotos={a.fotos} reporteId={reporte.id} puedeVerificar={false} mostrarAutor /> : null}
          </Item>
        );
      })}
    </Seccion>
  );
}

// Duplicados: sus fotos e información se ven desde el principal como información adicional
export function Duplicados({ duplicados, esAdministrador }: { duplicados: ReporteReadDto[]; esAdministrador: boolean }) {
  const router = useRouter();
  if (duplicados.length === 0) return null;
  return (
    <Seccion titulo="Reportes duplicados vinculados" contador={duplicados.length}>
      {duplicados.map((d) => (
        <Item key={d.id}>
          <View style={styles.row}>
            <Pressable onPress={() => router.push(`/reporte/${d.id}`)}>
              <Text style={{ color: colors.blue, fontWeight: "700", textDecorationLine: "underline" }}>#{d.id}</Text>
            </Pressable>
            <Text style={[styles.small, { flexShrink: 1 }]}>
              {fecha(d.fechaRegistro)} · {d.direccion}
            </Text>
          </View>
          <Text style={styles.text}>{d.descripcion}</Text>
          {d.fotos.length > 0 ? (
            <GaleriaFotos fotos={d.fotos} reporteId={d.id} puedeVerificar={false} mostrarAutor={esAdministrador} />
          ) : null}
        </Item>
      ))}
    </Seccion>
  );
}

export function Equipo({ reporte }: { reporte: ReporteReadDto }) {
  return (
    <Seccion titulo="Equipo asignado">
      {reporte.empleados.length === 0 && reporte.recursos.length === 0 ? (
        <Text style={styles.sub}>Aún no se asignó un equipo.</Text>
      ) : (
        <>
          <View style={{ gap: 8 }}>
            {reporte.empleados.map((e) => (
              <View key={e.empleadoId} style={styles.row}>
                <View
                  style={{
                    width: 28,
                    height: 28,
                    borderRadius: 14,
                    backgroundColor: colors.navy,
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Text style={{ color: "white", fontSize: 11, fontWeight: "700" }}>{iniciales(e.nombre)}</Text>
                </View>
                <Text style={styles.text}>{e.nombre}</Text>
                {e.esLider ? <Tag texto="Líder" tipo="gold" /> : null}
              </View>
            ))}
          </View>
          {reporte.recursos.length > 0 ? (
            <View style={{ gap: 2 }}>
              <Text style={styles.bold}>Recursos</Text>
              {reporte.recursos.map((r) => (
                <Text key={r.recursoId} style={styles.text}>
                  • {r.nombre} <Text style={styles.small}>({r.tipo})</Text>
                </Text>
              ))}
            </View>
          ) : null}
        </>
      )}
    </Seccion>
  );
}

// Los registros no se editan ni se borran: al reabrir se agrega una entrada nueva
export function Historial({ reporte }: { reporte: ReporteReadDto }) {
  return (
    <Seccion titulo="Historial">
      {reporte.historial.length === 0 ? <Text style={styles.sub}>Sin movimientos Aún.</Text> : null}
      {porFecha(reporte.historial).map((h, i) => (
        <View key={`${h.fechaRegistro}-${i}`} style={{ borderLeftWidth: 2, borderLeftColor: colors.sky, paddingLeft: 10, gap: 4 }}>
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
                  <Text style={styles.small}>→</Text>
                </>
              ) : null}
              <EstadoPill estado={h.estadoNuevo} />
            </View>
          ) : null}
          {h.descripcion ? <Text style={styles.small}>{h.descripcion}</Text> : null}
        </View>
      ))}
    </Seccion>
  );
}
