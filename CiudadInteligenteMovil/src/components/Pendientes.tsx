// Lista de cambios guardados en el celular que aún no llegaron a la API (modo sin conexión, clase 07).
// Cada uno muestra cuándo se hizo y, si la API lo rechazó, el motivo, con la opción de descartarlo.
// Como en la clase 07: cada rechazo suma un intento y, al llegar al límite, se deja de reintentar solo.
import { Text, View } from "react-native";
import { useColaSincronizacion } from "../hooks/useColaSincronizacion";
import { fechaHora } from "../constants/catalogos";
import { confirmar } from "./confirmar";
import { Aviso, Button, Card, styles, Tag } from "./ui";
import { local } from "./Pendientes.styles";

export function Pendientes({ soloReportes = false }: { soloReportes?: boolean }) {
  const c = useColaSincronizacion();
  const lista = soloReportes ? c.pendientes.filter((p) => p.tipo === "reporte") : c.pendientes;
  const ultima = c.ultimaSincronizacion ? `Última sincronización: ${fechaHora(c.ultimaSincronizacion)}.` : null;

  if (lista.length === 0) {
    if (soloReportes || (!c.mensaje && !ultima)) return null;
    return <Aviso tipo="success" texto={[c.mensaje, "Todo sincronizado.", ultima].filter(Boolean).join(" ")} />;
  }

  async function quitar(id: string) {
    if (await confirmar("¿Descartar este cambio? Se borra del celular y no se envía a la API.", "Sí, descartar")) {
      await c.descartar(id);
    }
  }

  return (
    <Card>
      <Text style={styles.h2}>Pendientes de enviar</Text>
      <Text style={styles.text}>
        Se guardaron en el celular porque no había conexión. Se envían solos cuando vuelve la conexión.
      </Text>
      {ultima && !soloReportes ? <Text style={styles.sub}>{ultima}</Text> : null}
      {lista.map((p) => (
        <View key={p.id} style={local.item}>
          <Text style={styles.bold}>{c.describir(p)}</Text>
          <Text style={styles.sub}>Guardado el {fechaHora(p.creado)}</Text>
          {p.error ? (
            <>
              <Tag texto="La API lo rechazó" tipo="danger" />
              <Text style={styles.text}>{p.error}</Text>
              {c.agotado(p) ? (
                <>
                  <Text style={styles.sub}>Se dejó de reintentar después de {c.maxIntentos} intentos.</Text>
                  <Button title="Reintentar" variant="outline" onPress={() => c.reintentar(p.id)} />
                </>
              ) : null}
              <Button title="Descartar" variant="outline" onPress={() => quitar(p.id)} />
            </>
          ) : (
            <Tag texto="Pendiente de enviar" tipo="warn" />
          )}
        </View>
      ))}
      {!soloReportes ? <Aviso tipo="info" texto={c.mensaje} /> : null}
      <Button
        title={c.sincronizando ? "Enviando..." : "Sincronizar ahora"}
        disabled={c.sincronizando || !c.conectado}
        onPress={c.sincronizar}
      />
    </Card>
  );
}
