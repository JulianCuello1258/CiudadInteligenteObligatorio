// Nuevo Reporte (Pages/Reportes/CrearReporte.razor)
// 1) Opcional: una foto que analiza la IA y completa categoría, tipo y descripción.
// 2) Datos del reporte, ubicación en el mapa (+ dirección) y fotos.
// 3) Se crea el reporte, se suben las fotos de a una y se va al detalle.
import { nuevoUuid } from "../../src/utils/uuid";
import { useEffect, useState } from "react";
import { Alert, ScrollView, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { AltaFotos, RequiereRol, SelectorUbicacion } from "../../src/components/Reutilizables";
import { FotoElegida, FotoParaIA } from "../../src/components/reportes/FotoParaIA";
import { Aviso, Button, Card, Field, Select, styles, Tag } from "../../src/components/ui";
import { reporteApi } from "../../src/services";
import { ApiError, FotoLocal } from "../../src/services/api";
import { claveFoto, encolarReporte } from "../../src/services/cola";
import { Categoria, ReporteCreateDto } from "../../src/types";

const MaxFotos = 5;
const MaxTamanioFoto = 5 * 1024 * 1024; // 5 MB, igual que en la API
const MaxTamanioFotoIA = 2 * 1024 * 1024; // 2 MB, igual que ReporteApiService.AnalizarImagenAsync de la web

const reporteVacio: ReporteCreateDto = {
  categoriaId: 0,
  tipoProblemaId: 0,
  descripcion: "",
  direccion: "",
  latitud: null,
  longitud: null,
  razon: "",
};

type Errores = Partial<Record<keyof ReporteCreateDto, string>>;

// Mismas validaciones (y mensajes) que DTOs/ReporteCreateDto.cs de la web
function validar(r: ReporteCreateDto): Errores {
  const e: Errores = {};
  if (r.categoriaId < 1) e.categoriaId = "Elige una categoría";
  if (r.tipoProblemaId < 1) e.tipoProblemaId = "Elige el tipo de problema";
  if (!r.descripcion.trim()) e.descripcion = "La descripción es obligatoria";
  else if (r.descripcion.length < 10 || r.descripcion.length > 1000) e.descripcion = "La descripción debe tener entre 10 y 1000 caracteres";
  if (!r.direccion.trim()) e.direccion = "La dirección es obligatoria";
  else if (r.direccion.length < 3 || r.direccion.length > 200) e.direccion = "La dirección debe tener entre 3 y 200 caracteres";
  if (r.latitud == null || r.longitud == null) e.latitud = "Elige la ubicación en el mapa";
  else if (r.latitud < -90 || r.latitud > 90) e.latitud = "La latitud debe estar entre -90 y 90";
  else if (r.longitud < -180 || r.longitud > 180) e.latitud = "La longitud debe estar entre -180 y 180";
  if (r.razon.length > 100) e.razon = "Máximo 100 caracteres";
  return e;
}

export default function NuevoReporte() {
  // Al crear un reporte se cambia la key: el formulario queda vacío para el próximo (como entrar de nuevo a la página en la web)
  const [vez, setVez] = useState(0);
  return (
    <RequiereRol roles={["Ciudadano", "Empleado"]}>
      <FormularioReporte key={vez} onCreado={() => setVez((v) => v + 1)} />
    </RequiereRol>
  );
}

function FormularioReporte({ onCreado }: { onCreado: () => void }) {
  const router = useRouter();
  const [reporte, setReporte] = useState<ReporteCreateDto>(reporteVacio);
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [fotos, setFotos] = useState<FotoLocal[]>([]);
  // La foto que se mandó a la IA: también se guarda en el reporte
  const [fotoIA, setFotoIA] = useState<FotoElegida | null>(null);
  const [errorIA, setErrorIA] = useState<string | null>(null);
  const [mensaje, setMensaje] = useState<string | null>(null);
  const [guardando, setGuardando] = useState(false);
  const [analizando, setAnalizando] = useState(false);
  const [sugerenciaAplicada, setSugerenciaAplicada] = useState(false);
  // Los mensajes de validación aparecen después del primer intento de enviar (como el EditForm)
  const [intentoEnviar, setIntentoEnviar] = useState(false);

  useEffect(() => {
    reporteApi
      .categorias()
      .then(setCategorias)
      .catch(() => setMensaje("No se pudieron cargar las categorías."));
  }, []);

  const errores = intentoEnviar ? validar(reporte) : {};
  const categoriaSeleccionada = categorias.find((c) => c.id === reporte.categoriaId) ?? null;

  function cambiar(cambios: Partial<ReporteCreateDto>) {
    setReporte((r) => ({ ...r, ...cambios }));
  }

  // Al cambiar la categoría se cargan sus tipos y se borra el tipo elegido
  function cambiarCategoria(id: number) {
    cambiar({ categoriaId: id, tipoProblemaId: 0 });
  }

  function ubicacionElegida(lat: number, lng: number, direccion: string) {
    const cambios: Partial<ReporteCreateDto> = { latitud: lat, longitud: lng };
    if (direccion.trim()) cambios.direccion = direccion.length > 200 ? direccion.slice(0, 200) : direccion;
    cambiar(cambios);
  }

  async function analizarFoto(foto: FotoElegida) {
    setAnalizando(true);
    setSugerenciaAplicada(false);
    setErrorIA(null);

    // Se guarda para subirla con el reporte (si es una imagen de hasta 5 MB)
    setFotoIA(foto.tipo.startsWith("image/") && (foto.tamanio == null || foto.tamanio <= MaxTamanioFoto) ? foto : null);
    try {
      // Igual que la web: a la IA solo se manda JPG, PNG o WEBP de hasta 2 MB
      // (accept="image/jpeg,image/png,image/webp" y OpenReadStream(2 MB) en ReporteApiService.cs)
      if (!["image/jpeg", "image/png", "image/webp"].includes(foto.tipo) || (foto.tamanio != null && foto.tamanio > MaxTamanioFotoIA)) {
        throw new Error("Foto no válida para la IA");
      }
      const sugerencia = await reporteApi.analizarImagen(foto);
      if (sugerencia) {
        setReporte((r) => {
          const nuevo = { ...r };
          if (sugerencia.categoriaId != null) {
            nuevo.categoriaId = sugerencia.categoriaId;
            nuevo.tipoProblemaId = 0; // carga los tipos de esa categoría
          }
          if (sugerencia.tipoProblemaId != null) nuevo.tipoProblemaId = sugerencia.tipoProblemaId;
          if (sugerencia.descripcion && sugerencia.descripcion.trim()) nuevo.descripcion = sugerencia.descripcion;
          return nuevo;
        });
        setSugerenciaAplicada(true);
      }
    } catch {
      // Si falla la IA, el formulario sigue funcionando a mano
      setErrorIA("No pudimos leer la foto (tiene que pesar hasta 2 MB y ser JPG, PNG o WEBP). Completa el formulario a mano.");
    } finally {
      setAnalizando(false);
    }
  }

  async function guardarReporte() {
    if (guardando) return;
    setIntentoEnviar(true);
    if (Object.keys(validar(reporte)).length > 0) return;

    setGuardando(true);
    setMensaje(null);
    let idCreado: number | null = null;
    let subidas = 0;
    // Clave de idempotencia: la misma se usa si después se reintenta desde la cola sin conexión
    const clave = nuevoUuid();

    // Fotos a subir: las elegidas en el paso 3 y, si entra, la que analizó la IA
    let fotosASubir = [...fotos];
    if (fotoIA && fotosASubir.length < MaxFotos && !fotosASubir.some((f) => f.uri === fotoIA.uri || f.nombre === fotoIA.nombre)) {
      fotosASubir.unshift({ uri: fotoIA.uri, nombre: fotoIA.nombre, tipo: fotoIA.tipo });
    }

    try {
      const nuevo = await reporteApi.crear(reporte, clave);
      idCreado = nuevo.id;

      while (fotosASubir.length > 0) {
        await reporteApi.subirFotos(nuevo.id, [fotosASubir[0]], claveFoto(clave, subidas));
        fotosASubir = fotosASubir.slice(1);
        subidas++;
      }

      router.push(`/reporte/${idCreado}`);
      onCreado();
    } catch (e: any) {
      // Sin conexión con la API: el reporte (o las fotos que faltan) queda en la cola del celular
      // y se envía solo cuando vuelve la conexión (modo sin conexión, clase 07)
      if (e instanceof ApiError && e.codigo === 0) {
        try {
          await encolarReporte(reporte, fotosASubir, idCreado, clave, subidas);
        } catch {
          setMensaje("No hay conexión con la API y no se pudo guardar en el celular. Prueba de nuevo.");
          setGuardando(false);
          return;
        }
        Alert.alert(
          "Guardado sin conexión",
          idCreado != null
            ? `El reporte se creó (N° ${idCreado}). Las fotos que faltan quedaron guardadas en el celular y se suben cuando vuelva la conexión.`
            : "No hay conexión con la API. El reporte quedó guardado en el celular y se envía solo cuando vuelva la conexión.",
        );
        router.push("/mis-reportes");
        onCreado();
        return;
      }
      if (e instanceof ApiError) {
        setMensaje(idCreado != null ? `El reporte se creó (N° ${idCreado}), pero no se pudieron subir las fotos: ${e.message}` : e.message);
      } else {
        setMensaje(idCreado != null ? `El reporte se creó (N° ${idCreado}), pero no se pudieron subir las fotos.` : "No se pudo crear el reporte. Prueba de nuevo.");
      }
      setGuardando(false);
    }
  }

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <View style={{ gap: 4 }}>
        <Text style={styles.kicker}>Nuevo reporte</Text>
        <Text style={styles.title}>Crear Reporte</Text>
        <Text style={styles.sub}>Cuéntanos qué problema hay y dónde está.</Text>
      </View>
      <Button title="Volver a mis reportes" variant="secondary" onPress={() => router.push("/mis-reportes")} />

      <Aviso texto={mensaje} />

      <Card>
        <View style={[styles.row, { justifyContent: "space-between" }]}>
          <Text style={styles.h2}>Completar con una foto (opcional)</Text>
          <Tag texto="IA" tipo="gold" />
        </View>
        <Text style={styles.label}>Foto del problema</Text>
        <FotoParaIA onElegida={analizarFoto} disabled={analizando} />
        <Text style={styles.small}>
          Sube una foto (hasta 2 MB) y la IA completa el formulario por ti. Después puedes cambiar lo que quieras.
        </Text>
        {analizando ? <Aviso tipo="info" texto="Analizando imagen..." /> : null}
        {sugerenciaAplicada ? <Aviso tipo="success" texto="La IA completó el formulario. Revisa los datos antes de enviar." /> : null}
        {errorIA ? <Aviso tipo="warn" texto={errorIA} /> : null}
      </Card>

      <Card>
        <Text style={styles.h2}>Datos del reporte</Text>

        <Text style={styles.kicker}>1 · ¿Cual es el problema?</Text>
        <Select
          label="Categoría"
          vacio="Elige una categoría"
          items={categorias.map((c) => ({ value: c.id, label: c.nombre }))}
          value={reporte.categoriaId || null}
          onChange={(v) => cambiarCategoria(v ?? 0)}
          error={errores.categoriaId}
        />
        <Select
          label="Tipo de problema"
          vacio="Elige un tipo de problema"
          items={(categoriaSeleccionada?.tipos ?? []).map((t) => ({ value: t.id, label: t.nombre }))}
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
        <SelectorUbicacion latitud={reporte.latitud} longitud={reporte.longitud} onCambio={ubicacionElegida} error={errores.latitud} />
        <Field
          label="Dirección"
          placeholder="Ej: Calle Artigas 245, esquina Sarandí"
          value={reporte.direccion}
          onChangeText={(t) => cambiar({ direccion: t })}
          error={errores.direccion}
        />

        <Text style={styles.kicker}>3 · Fotos (opcional)</Text>
        <AltaFotos fotos={fotos} onCambio={setFotos} maxFotos={MaxFotos} maxTamanio={MaxTamanioFoto} />
        {fotoIA ? (
          <Text style={styles.small}>
            {fotos.length >= MaxFotos
              ? `Ya elegiste ${MaxFotos} fotos, así que la foto que analizó la IA no se agrega al reporte.`
              : `📎 La foto que analizó la IA (${fotoIA.nombre}) también se guarda en el reporte.`}
          </Text>
        ) : null}

        <View style={[styles.row, { justifyContent: "flex-end" }]}>
          <Button title="Cancelar" variant="secondary" onPress={() => router.push("/mis-reportes")} />
          <Button title={guardando ? "Enviando..." : "Enviar reporte"} disabled={guardando} onPress={guardarReporte} />
        </View>
      </Card>
    </ScrollView>
  );
}
