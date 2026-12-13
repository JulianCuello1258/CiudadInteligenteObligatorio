// Auditoría (Pages/Admin/Auditoria.razor)
// Registro de los cambios importantes: quién los hizo, cuándo y qué valor había antes.
import { useEffect, useState } from "react";
import { ScrollView, Text, View } from "react-native";
import { Stack } from "expo-router";
import { auditoriaApi } from "../../src/services";
import { PaginaAuditoria } from "../../src/types";
import { EntidadesAuditadas, fechaHora } from "../../src/constants/catalogos";
import { RequiereRol } from "../../src/components/Reutilizables";
import { Aviso, Button, Card, Cargando, colors, Dato, Encabezado, opciones, Paginador, Select, styles, Tag, Vacio } from "../../src/components/ui";

const Tamanio = 20;

export default function Auditoria() {
  const [pagina, setPagina] = useState<PaginaAuditoria>({ items: [], total: 0, pagina: 1, tamanio: Tamanio, totalPaginas: 0 });
  const [cosa, setCosa] = useState<string | null>(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    void cargar(1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function cargar(numeroPagina: number) {
    setCargando(true);
    setError(null);
    try {
      setPagina(await auditoriaApi.buscar(numeroPagina, Tamanio, cosa));
    } catch (e: any) {
      setError(e.message);
    } finally {
      setCargando(false);
    }
  }

  return (
    <RequiereRol roles={["Administrador"]}>
      <Stack.Screen options={{ title: "Auditoría" }} />
      <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
        <Encabezado
          kicker="Administración"
          titulo="Auditoría"
          descripcion="Registro de los cambios importantes: quién los hizo, cuándo y qué valor había antes."
        />

        <Card>
          <Select label="Entidad" items={opciones(EntidadesAuditadas)} value={cosa} onChange={setCosa} vacio="Todas" />
          <Button title="Buscar" onPress={() => cargar(1)} />
        </Card>

        {cargando ? (
          <Cargando />
        ) : error ? (
          <Aviso texto={error} onReintentar={() => void cargar(pagina.pagina || 1)} />
        ) : pagina.items.length === 0 ? (
          <Vacio titulo="Sin registros" texto="No hay registros de auditoría." />
        ) : (
          <>
            {pagina.items.map((r) => (
              <Card key={r.id}>
                <View style={[styles.row, { justifyContent: "space-between" }]}>
                  <View style={[styles.row, { gap: 6 }]}>
                    <Tag texto={r.cosa} />
                    <Text style={styles.small}>N° {r.cosaId}</Text>
                  </View>
                  <Text style={styles.small}>{fechaHora(r.fechaRegistro)}</Text>
                </View>
                <Text style={styles.h2}>{r.accion}</Text>
                <View style={{ gap: 2 }}>
                  <Dato label="Usuario" valor={r.usuario} />
                  <Text style={[styles.small, { color: colors.muted }]}>
                    <Text style={{ fontWeight: "700" }}>Valor anterior: </Text>
                    {r.valorAnterior || "-"}
                  </Text>
                  <Text style={[styles.small, { color: colors.text }]}>
                    <Text style={{ fontWeight: "700" }}>Valor nuevo: </Text>
                    {r.valorNuevo || "-"}
                  </Text>
                </View>
              </Card>
            ))}

            <Paginador pagina={pagina.pagina} totalPaginas={pagina.totalPaginas} onCambiar={cargar} />
          </>
        )}
      </ScrollView>
    </RequiereRol>
  );
}
