// "Gestión del reporte": acciones del administrador según el estado del reporte
// (verificar, asignar, marcar solucionado, responder al ciudadano, rechazar y marcar duplicado).
// Cada acción pide confirmación y, si sale bien, llama a onListo para recargar el reporte.
import React from "react";
import { Text, View } from "react-native";
import { useRouter } from "expo-router";
import { Categoria } from "../../types";
import { EnProceso, esFinal, Reportado } from "../../constants/catalogos";
import { Button, Card, styles } from "../ui";
import { MarcarDuplicado } from "./gestion/MarcarDuplicado";
import { MarcarSolucionado } from "./gestion/MarcarSolucionado";
import { Rechazar } from "./gestion/Rechazar";
import { Responder } from "./gestion/Responder";
import { VerificarReporte } from "./gestion/VerificarReporte";
import { esDuplicado, estaVerificado, sinVerificar } from "./gestion/reglas";
import { GestionProps } from "./gestion/tipos";
import { local } from "./GestionAdmin.styles";

export { esDuplicado, estaVerificado, sinVerificar };

export function GestionAdmin({ reporte, categorias, onListo }: GestionProps & { categorias: Categoria[] }) {
  const router = useRouter();
  return (
    <View style={local.contenedor}>
      <Text style={[styles.kicker, local.titulo]}>Gestión del reporte</Text>

      {sinVerificar(reporte) ? <VerificarReporte reporte={reporte} categorias={categorias} onListo={onListo} /> : null}

      {estaVerificado(reporte) && reporte.estado === Reportado && reporte.empleados.length === 0 && !esDuplicado(reporte) ? (
        <Card style={local.verificado}>
          <Text style={styles.bold}>Reporte verificado.</Text>
          <Text style={styles.small}>El siguiente paso es asignar empleados (con un líder) y recursos.</Text>
          <Button title="Asignar" onPress={() => router.push(`/admin/asignar/${reporte.id}`)} />
        </Card>
      ) : null}

      {/* El administrador también puede marcarlo solucionado, además del líder */}
      {reporte.estado === EnProceso ? <MarcarSolucionado reporte={reporte} onListo={onListo} /> : null}

      <Responder reporte={reporte} onListo={onListo} />

      {/* Rechazar y unir duplicados solo mientras el reporte está Reportado */}
      {reporte.estado === Reportado && !esDuplicado(reporte) ? (
        <>
          <Rechazar reporte={reporte} onListo={onListo} />
          <MarcarDuplicado reporte={reporte} onListo={onListo} />
        </>
      ) : esFinal(reporte.estado) ? (
        <Card style={local.final}>
          <Text style={[styles.sub, local.centrado]}>
            Un reporte {reporte.estado.toLowerCase()} no se puede editar.
            {reporte.estado === "Solucionado" ? " Solo se puede confirmar o reabrir." : ""}
          </Text>
        </Card>
      ) : null}
    </View>
  );
}
