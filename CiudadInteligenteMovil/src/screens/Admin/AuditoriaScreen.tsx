// Auditoría (Pages/Admin/Auditoria.razor)
// Registro de los cambios importantes: quién los hizo, cuándo y qué valor había antes.
import { ScrollView } from "react-native";
import { Stack } from "expo-router";
import { RequiereRol } from "../../components/Reutilizables";
import { EntidadesAuditadas } from "../../constants/catalogos";
import { Aviso, Button, Card, Cargando, Encabezado, opciones, Paginador, Select, styles, Vacio } from "../../components/ui";
import { useAuditoria } from "../../hooks/useAuditoria";
import { AuditoriaItem } from "./AuditoriaItem";

export default function AuditoriaScreen() {
  const a = useAuditoria();
  const pagina = a.datos;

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
          <Select label="Entidad" items={opciones(EntidadesAuditadas)} value={a.cosa} onChange={a.setCosa} vacio="Todas" />
          <Button title="Buscar" onPress={() => a.buscar(1)} />
        </Card>

        {a.cargando ? (
          <Cargando />
        ) : a.error ? (
          <Aviso texto={a.error} onReintentar={() => void a.recargar()} />
        ) : a.items.length === 0 ? (
          <Vacio titulo="Sin registros" texto="No hay registros de auditoría." />
        ) : (
          <>
            {a.items.map((r) => (
              <AuditoriaItem key={r.id} registro={r} />
            ))}

            {pagina ? <Paginador pagina={pagina.pagina} totalPaginas={pagina.totalPaginas} onCambiar={a.buscar} /> : null}
          </>
        )}
      </ScrollView>
    </RequiereRol>
  );
}
