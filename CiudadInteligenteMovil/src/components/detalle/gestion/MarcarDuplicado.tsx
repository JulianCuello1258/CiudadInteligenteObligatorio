import React, { useState } from "react";
import { Text, TextInput, View } from "react-native";
import { reporteApi } from "../../../services";
import { ApiError } from "../../../services/api";
import { ReporteReadDto } from "../../../types";
import { Rechazado } from "../../../constants/catalogos";
import { Aviso, Button, styles } from "../../ui";
import { confirmar } from "../../Reutilizables";
import { Seccion } from "../Seccion";
import { ReporteElegido } from "./ReporteElegido";
import { GestionProps } from "./tipos";
import { local } from "./gestion.styles";

// ----- Duplicado: se vincula a un reporte principal, no se borra -----
export function MarcarDuplicado({ reporte, onListo }: GestionProps) {
  const [buscadoId, setBuscadoId] = useState("");
  const [elegido, setElegido] = useState<ReporteReadDto | null>(null);
  const [buscando, setBuscando] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function buscar() {
    setError(null);
    setElegido(null);
    const id = parseInt(buscadoId, 10);
    if (!Number.isFinite(id) || id <= 0) {
      setError("Ingresa el número del reporte principal.");
      return;
    }
    if (id === reporte.id) {
      setError("Un reporte no puede ser duplicado de sí mismo.");
      return;
    }
    setBuscando(true);
    try {
      const encontrado = await reporteApi.getById(id);
      if (encontrado.reportePrincipalId != null || encontrado.estado === Rechazado) {
        setError(`El reporte #${encontrado.id} es un duplicado o está rechazado, y no puede ser principal.`);
        return;
      }
      setElegido(encontrado);
    } catch (ex: any) {
      setError(ex instanceof ApiError && ex.codigo === 404 ? "No existe un reporte con ese número." : ex.message);
    } finally {
      setBuscando(false);
    }
  }

  async function vincular() {
    if (!elegido) return;
    if (
      !(await confirmar(
        `¿Marcar el reporte #${reporte.id} como duplicado del #${elegido.id}? Queda vinculado y sigue el avance del principal.`,
        "Sí, vincular",
      ))
    )
      return;
    setGuardando(true);
    try {
      await reporteApi.marcarDuplicado(reporte.id, { reportePrincipalId: elegido.id });
      setElegido(null);
      setBuscadoId("");
      await onListo();
    } catch (ex: any) {
      setError(ex.message);
    } finally {
      setGuardando(false);
    }
  }

  return (
    <Seccion titulo="Marcar como duplicado">
      <Text style={styles.small}>Si otro reporte ya describe este mismo problema, elígelo como principal.</Text>
      <Aviso texto={error} />
      <View style={[styles.row, local.sinWrap]}>
        <TextInput
          accessibilityLabel="Número del reporte principal"
          keyboardType="number-pad"
          value={buscadoId}
          onChangeText={setBuscadoId}
          placeholder="N° del reporte principal"
          placeholderTextColor="#98a2b3"
          style={[styles.input, local.campo]}
        />
        <Button title={buscando ? "Buscando..." : "Buscar"} variant="outline" disabled={buscando} onPress={buscar} />
      </View>

      {/* Antes de confirmar se muestra el reporte elegido, para no vincular uno equivocado */}
      {elegido ? <ReporteElegido reporte={elegido} guardando={guardando} onVincular={vincular} /> : null}
    </Seccion>
  );
}
