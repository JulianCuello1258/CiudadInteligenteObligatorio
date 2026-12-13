// Lista de cambios guardados en el celular que Aún no llegaron a la API (modo sin conexión, clase 07).
// Cada uno muestra cuándo se hizo y, si la API lo rechazó, el motivo, con la opción de descartarlo.
import { Text, View } from "react-native";
import { useColaSincronizacion } from "../hooks/useColaSincronizacion";
import { fechaHora } from "../constants/catalogos";
import { confirmar } from "./Reutilizables";
import { Aviso, Button, Card, styles, Tag } from "./ui";
import { local } from "./Pendientes.styles";

export function Pendientes({ soloReportes = false }: { soloReportes?: boolean }) {
  const { conectado, pendientes, sincronizando, mensaje, describir, sincronizar, descartar } = useColaSincronizacion();
  const lista = soloReportes ? pendientes.filter((p) => p.tipo === "reporte") : pendientes;

  if (lista.length === 0) return soloReportes || !mensaje ? null : <Aviso tipo="info" texto={mensaje} />;

  async function quitar(id: string) {
    if (await confirmar("¿Descartar este cambio? Se borra del celular y no se envía a la API.", "Sí, descartar")) {
      await descartar(id);
    }
  }

  return (
    <Card>
      <Text style={styles.h2}>Pendientes de enviar</Text>
      <Text style={styles.text}>
        Se guardaron en el celular porque no había conexión. Se envían solos cuando vuelve la conexión.
      </Text>
      {lista.map((p) => (
        <View key={p.id} style={local.item}>
          <Text style={styles.bold}>{describir(p)}</Text>
          <Text style={styles.sub}>Guardado el {fechaHora(p.creado)}</Text>
          {p.error ? (
            <>
              <Tag texto="La API lo rechazó" tipo="danger" />
              <Text style={styles.text}>{p.error}</Text>
              <Button title="Descartar" variant="outline" onPress={() => quitar(p.id)} />
            </>
          ) : (
            <Tag texto="Pendiente de enviar" tipo="warn" />
          )}
        </View>
      ))}
      {!soloReportes ? <Aviso tipo="info" texto={mensaje} /> : null}
      <Button
        title={sincronizando ? "Enviando..." : "Sincronizar ahora"}
        disabled={sincronizando || !conectado}
        onPress={sincronizar}
      />
    </Card>
  );
}
