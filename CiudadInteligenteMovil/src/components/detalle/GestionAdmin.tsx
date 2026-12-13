// "Gestión del reporte": acciones del administrador según el estado del reporte
// (verificar, asignar, marcar solucionado, responder al ciudadano, rechazar y marcar duplicado).
// Cada acción pide confirmación y, si sale bien, llama a onListo para recargar el reporte.
import React, { useEffect, useState } from "react";
import { Text, TextInput, View } from "react-native";
import { useRouter } from "expo-router";
import { Categoria, ReporteReadDto } from "../../types";
import { reporteApi } from "../../services";
import { FotoLocal } from "../../services/api";
import { ApiError } from "../../services/api";
import { EnProceso, esFinal, fecha, Prioridades, Rechazado, Reportado } from "../../constants/catalogos";
import { Aviso, Button, Card, colors, EstadoPill, Field, opciones, Select, styles, Tag } from "../ui";
import { AltaFotos, confirmar } from "../Reutilizables";
import { Item, Seccion } from "./Seccion";

type Props = { reporte: ReporteReadDto; onListo: () => Promise<void> };

// Verificar no cambia el estado: un reporte está verificado cuando ya tiene prioridad
export const estaVerificado = (r: ReporteReadDto) => !!r.prioridad;
export const esDuplicado = (r: ReporteReadDto) => r.reportePrincipalId != null;
export const sinVerificar = (r: ReporteReadDto) => r.estado === Reportado && !estaVerificado(r) && !esDuplicado(r);

export function GestionAdmin({ reporte, categorias, onListo }: Props & { categorias: Categoria[] }) {
  const router = useRouter();
  return (
    <View style={{ gap: 14 }}>
      <Text style={[styles.kicker, { marginTop: 8 }]}>Gestión del reporte</Text>

      {sinVerificar(reporte) ? <VerificarReporte reporte={reporte} categorias={categorias} onListo={onListo} /> : null}

      {estaVerificado(reporte) && reporte.estado === Reportado && reporte.empleados.length === 0 && !esDuplicado(reporte) ? (
        <Card style={{ backgroundColor: "#eef3f9", borderColor: "#c6d7eb" }}>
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
        <Card style={{ alignItems: "center" }}>
          <Text style={[styles.sub, { textAlign: "center" }]}>
            Un reporte {reporte.estado.toLowerCase()} no se puede editar.
            {reporte.estado === "Solucionado" ? " Solo se puede confirmar o reabrir." : ""}
          </Text>
        </Card>
      ) : null}
    </View>
  );
}

// ----- Verificar: confirma o corrige categoría y tipo, define la prioridad.
//       Antes hay que marcar todas las fotos como verificadas. -----
function VerificarReporte({ reporte, categorias, onListo }: Props & { categorias: Categoria[] }) {
  const [categoriaId, setCategoriaId] = useState(reporte.categoriaId);
  const [tipoProblemaId, setTipoProblemaId] = useState(reporte.tipoProblemaId);
  const [prioridad, setPrioridad] = useState(reporte.prioridad ?? "");
  const [errores, setErrores] = useState<Record<string, string>>({});
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // El formulario arranca con lo que ya tiene el reporte (y se reinicia al recargarlo)
  useEffect(() => {
    setCategoriaId(reporte.categoriaId);
    setTipoProblemaId(reporte.tipoProblemaId);
    setPrioridad(reporte.prioridad ?? "");
  }, [reporte]);

  const fotosSinVerificar = reporte.fotos.filter((f) => !f.verificada).length;
  const tipos = categorias.find((c) => c.id === categoriaId)?.tipos ?? [];

  async function pedirConfirmacion() {
    const e: Record<string, string> = {};
    if (!categoriaId || categoriaId < 1) e.categoria = "Elige la categoría";
    if (!tipoProblemaId || tipoProblemaId < 1) e.tipo = "Elige el tipo de problema";
    if (!prioridad) e.prioridad = "Elige la prioridad";
    else if (!Prioridades.includes(prioridad)) e.prioridad = "La prioridad debe ser Alta, Media o Baja";
    setErrores(e);
    if (Object.keys(e).length > 0) return;

    setError(null);
    if (fotosSinVerificar > 0) {
      setError("Primero verifica todas las fotos del reporte.");
      return;
    }
    if (!(await confirmar("¿Verificar el reporte? Queda listo para asignar empleados.", "Sí, verificar"))) return;

    setGuardando(true);
    try {
      await reporteApi.verificar(reporte.id, { categoriaId, tipoProblemaId, prioridad });
      await onListo();
    } catch (ex: any) {
      setError(ex.message);
    } finally {
      setGuardando(false);
    }
  }

  return (
    <Seccion titulo="Verificar reporte" acento extra={<EstadoPill estado={reporte.estado} />}>
      <Aviso texto={error} />
      {fotosSinVerificar > 0 ? (
        <Aviso
          tipo="warn"
          texto={`Hay ${fotosSinVerificar} ${fotosSinVerificar === 1 ? "foto sin verificar" : "fotos sin verificar"}. Revisalas en la sección Fotos antes de aceptar el reporte.`}
        />
      ) : null}

      <Select
        label="Categoría"
        vacio="Seleccione..."
        items={categorias.map((c) => ({ value: c.id, label: c.nombre }))}
        value={categoriaId || null}
        onChange={(v) => {
          setCategoriaId(v ?? 0);
          setTipoProblemaId(0);
        }}
        error={errores.categoria}
      />
      <Select
        label="Tipo de problema"
        vacio="Seleccione..."
        items={tipos.map((t) => ({ value: t.id, label: t.nombre }))}
        value={tipoProblemaId || null}
        onChange={(v) => setTipoProblemaId(v ?? 0)}
        error={errores.tipo}
      />
      <Select
        label="Prioridad"
        vacio="Seleccione..."
        items={opciones(Prioridades)}
        value={prioridad || null}
        onChange={(v) => setPrioridad(v ?? "")}
        error={errores.prioridad}
      />

      <Button
        title={guardando ? "Guardando..." : "Verificar reporte"}
        disabled={guardando || fotosSinVerificar > 0}
        onPress={pedirConfirmacion}
      />
    </Seccion>
  );
}

// ----- Marcar solucionado (administrador) -----
function MarcarSolucionado({ reporte, onListo }: Props) {
  const [resultado, setResultado] = useState<"si" | "no" | null>(null);
  const [comentario, setComentario] = useState("");
  const [fotos, setFotos] = useState<FotoLocal[]>([]);
  const [errores, setErrores] = useState<Record<string, string>>({});
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const resultadoEsperado = resultado === null ? null : resultado === "si";

  async function pedirConfirmacion() {
    const e: Record<string, string> = {};
    if (resultadoEsperado === null) e.resultado = "Indica si el resultado fue el esperado";
    if (comentario.length > 1000) e.comentario = "Máximo 1000 caracteres";
    setErrores(e);
    if (Object.keys(e).length > 0) return;

    setError(null);
    if (fotos.length === 0) {
      setError("Adjunta al menos una foto del resultado.");
      return;
    }
    if (resultadoEsperado === false && !comentario.trim()) {
      setError("Si el resultado no fue el esperado, cuenta qué faltó en el comentario.");
      return;
    }
    if (
      !(await confirmar(
        "¿Marcar el reporte como Solucionado? Después ya no se puede editar, solo reabrir.",
        "Sí, solucionado",
      ))
    )
      return;

    setGuardando(true);
    try {
      await reporteApi.marcarSolucionado(reporte.id, { resultadoEsperado, comentario }, fotos);
      setResultado(null);
      setComentario("");
      setFotos([]);
      await onListo();
    } catch (ex: any) {
      setError(ex.message);
    } finally {
      setGuardando(false);
    }
  }

  return (
    <Seccion titulo="Marcar como solucionado" acento extra={<Tag texto="Administrador" tipo="gold" />}>
      <Aviso texto={error} />
      <Select
        label="¿El resultado fue el esperado?"
        items={[
          { value: "si", label: "Sí" },
          { value: "no", label: "No" },
        ]}
        value={resultado}
        onChange={(v) => setResultado(v as "si" | "no" | null)}
        error={errores.resultado}
      />
      <Field
        label={`Comentario ${resultadoEsperado === false ? "(cuenta qué faltó)" : "(opcional)"}`}
        multiline
        value={comentario}
        onChangeText={setComentario}
        error={errores.comentario}
      />
      <Text style={styles.label}>Fotos del resultado (al menos una)</Text>
      <AltaFotos fotos={fotos} onCambio={setFotos} maxFotos={null} />
      <Button title={guardando ? "Guardando..." : "Marcar solucionado"} disabled={guardando} onPress={pedirConfirmacion} />
    </Seccion>
  );
}

// ----- Responder al ciudadano: lo ve en el detalle de su reporte -----
function Responder({ reporte, onListo }: Props) {
  const [mensaje, setMensaje] = useState("");
  const [errorCampo, setErrorCampo] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);
  const [enviada, setEnviada] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function enviar() {
    if (!mensaje.trim()) {
      setErrorCampo("Escribe la respuesta");
      return;
    }
    if (mensaje.length < 3 || mensaje.length > 1000) {
      setErrorCampo("La respuesta debe tener entre 3 y 1000 caracteres");
      return;
    }
    setErrorCampo(null);
    setEnviando(true);
    setEnviada(false);
    setError(null);
    try {
      await reporteApi.responder(reporte.id, { mensaje });
      setMensaje("");
      setEnviada(true);
      await onListo();
    } catch (ex: any) {
      setError(ex.message);
    } finally {
      setEnviando(false);
    }
  }

  return (
    <Seccion titulo="Responder al ciudadano">
      <Aviso texto={error} />
      {enviada ? <Aviso tipo="success" texto="Respuesta enviada." /> : null}
      <TextInput
        accessibilityLabel="Respuesta al ciudadano"
        multiline
        value={mensaje}
        onChangeText={setMensaje}
        placeholder="Ej: Recibimos tu reporte, el equipo de alumbrado pasa esta semana."
        placeholderTextColor="#98a2b3"
        style={[styles.input, { minHeight: 100, textAlignVertical: "top" }, !!errorCampo && { borderColor: colors.dangerText }]}
      />
      {errorCampo ? <Text style={styles.error}>{errorCampo}</Text> : null}
      <Button title={enviando ? "Enviando..." : "Enviar respuesta"} disabled={enviando} onPress={enviar} />
    </Seccion>
  );
}

// ----- Rechazar: el motivo es obligatorio. Solo lo ven el autor y los administradores. -----
function Rechazar({ reporte, onListo }: Props) {
  const [motivo, setMotivo] = useState("");
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function pedirConfirmacion() {
    setError(null);
    if (!motivo.trim()) {
      setError("Para rechazar un reporte hay que indicar el motivo.");
      return;
    }
    if (motivo.length > 1000) {
      setError("El motivo puede tener hasta 1000 caracteres.");
      return;
    }
    if (
      !(await confirmar(
        "¿Rechazar el reporte? Ya no se va a poder editar y solo lo verán su autor y los administradores.",
        "Sí, rechazar",
      ))
    )
      return;

    setGuardando(true);
    try {
      await reporteApi.cambiarEstado(reporte.id, { estado: Rechazado, motivo: motivo.trim() });
      setMotivo("");
      await onListo();
    } catch (ex: any) {
      setError(ex.message);
    } finally {
      setGuardando(false);
    }
  }

  return (
    <Seccion titulo="Rechazar reporte">
      <Text style={styles.small}>Úsalo si el reporte no le corresponde a la municipalidad, no es un problema real o es falso.</Text>
      <Aviso texto={error} />
      <Field
        label="Motivo del rechazo (obligatorio)"
        multiline
        value={motivo}
        onChangeText={setMotivo}
        placeholder="El ciudadano va a ver este motivo"
      />
      <Button title={guardando ? "Guardando..." : "Rechazar"} variant="secondary" disabled={guardando} onPress={pedirConfirmacion} />
    </Seccion>
  );
}

// ----- Duplicado: se vincula a un reporte principal, no se borra -----
function MarcarDuplicado({ reporte, onListo }: Props) {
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
      <View style={[styles.row, { flexWrap: "nowrap" }]}>
        <TextInput
          accessibilityLabel="Número del reporte principal"
          keyboardType="number-pad"
          value={buscadoId}
          onChangeText={setBuscadoId}
          placeholder="N° del reporte principal"
          placeholderTextColor="#98a2b3"
          style={[styles.input, { flex: 1 }]}
        />
        <Button title={buscando ? "Buscando..." : "Buscar"} variant="outline" disabled={buscando} onPress={buscar} />
      </View>

      {/* Antes de confirmar se muestra el reporte elegido, para no vincular uno equivocado */}
      {elegido ? (
        <Item>
          <View style={styles.row}>
            <Text style={{ color: colors.blue, fontWeight: "700" }}>#{elegido.id}</Text>
            <EstadoPill estado={elegido.estado} />
            <Text style={styles.small}>{fecha(elegido.fechaRegistro)}</Text>
          </View>
          <Text style={styles.bold}>
            {elegido.categoria} · {elegido.tipoProblema}
          </Text>
          <Text style={styles.small}>{elegido.direccion}</Text>
          <Button title="Vincular a este reporte" variant="secondary" disabled={guardando} onPress={vincular} />
        </Item>
      ) : null}
    </Seccion>
  );
}
