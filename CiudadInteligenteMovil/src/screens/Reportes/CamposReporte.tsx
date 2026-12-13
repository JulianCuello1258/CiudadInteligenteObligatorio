import { Text } from "react-native";
import { AltaFotos, SelectorUbicacion } from "../../components/Reutilizables";
import { Field, Select, styles } from "../../components/ui";
import { useNuevoReporte } from "../../hooks/useNuevoReporte";
import { MaxFotos, MaxTamanioFoto } from "./nuevoReporte.logica";

export function CamposReporte({ n }: { n: ReturnType<typeof useNuevoReporte> }) {
  const { reporte, errores, cambiar } = n;
  return (
    <>
      <Text style={styles.h2}>Datos del reporte</Text>

      <Text style={styles.kicker}>1 · ¿Cual es el problema?</Text>
      <Select
        label="Categoría"
        vacio="Elige una categoría"
        items={n.categorias.map((c) => ({ value: c.id, label: c.nombre }))}
        value={reporte.categoriaId || null}
        onChange={(v) => n.cambiarCategoria(v ?? 0)}
        error={errores.categoriaId}
      />
      <Select
        label="Tipo de problema"
        vacio="Elige un tipo de problema"
        items={(n.categoriaSeleccionada?.tipos ?? []).map((t) => ({ value: t.id, label: t.nombre }))}
        value={reporte.tipoProblemaId || null}
        onChange={(v) => cambiar({ tipoProblemaId: v ?? 0 })}
        error={errores.tipoProblemaId}
      />
      <Field
        label="Descripción"
        multiline
        placeholder="Cuenta qué pasa, desde cuándo y cualquier detalle útil"
        value={reporte.descripcion}
        onChangeText={(t) => cambiar({ descripcion: t })}
        error={errores.descripcion}
      />
      <Field label="Razón (opcional)" placeholder="Ej: Raíces" value={reporte.razon} onChangeText={(t) => cambiar({ razon: t })} error={errores.razon} />

      <Text style={styles.kicker}>2 · ¿Dónde está?</Text>
      <Text style={styles.small}>Usamos la ubicación de tu dispositivo. Si no es el lugar exacto, toca el mapa para cambiarla.</Text>
      <SelectorUbicacion latitud={reporte.latitud} longitud={reporte.longitud} onCambio={n.ubicacionElegida} error={errores.latitud} />
      <Field
        label="Dirección"
        placeholder="Ej: Calle Artigas 245, esquina Sarandí"
        value={reporte.direccion}
        onChangeText={(t) => cambiar({ direccion: t })}
        error={errores.direccion}
      />

      <Text style={styles.kicker}>3 · Fotos (opcional)</Text>
      <AltaFotos fotos={n.fotos} onCambio={n.setFotos} maxFotos={MaxFotos} maxTamanio={MaxTamanioFoto} />
      {n.fotoIA ? (
        <Text style={styles.small}>
          {n.fotos.length >= MaxFotos
            ? `Ya elegiste ${MaxFotos} fotos, así que la foto que analizó la IA no se agrega al reporte.`
            : `📎 La foto que analizó la IA (${n.fotoIA.nombre}) también se guarda en el reporte.`}
        </Text>
      ) : null}
    </>
  );
}
