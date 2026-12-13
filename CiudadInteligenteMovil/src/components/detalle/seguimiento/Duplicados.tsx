import React from "react";
import { Pressable, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { ReporteReadDto } from "../../../types";
import { fecha } from "../../../constants/catalogos";
import { styles } from "../../ui";
import { GaleriaFotos } from "../../Reutilizables";
import { Item, Seccion } from "../Seccion";
import { local } from "./seguimiento.styles";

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
              <Text style={local.enlace}>#{d.id}</Text>
            </Pressable>
            <Text style={[styles.small, local.encoge]}>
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
