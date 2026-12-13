import { describe, expect, it } from "@jest/globals";
import { tareasEnCurso, tareasFinalizadas, textoResultado } from "../filtrosTareas";
import { ReporteReadDto } from "../../../types";

const tarea = (id: number, extra: Record<string, unknown> = {}) =>
  ({ id, estado: "En proceso", empleados: [{ empleadoId: 10 }], fechaSolucion: null, resultadoEsperado: null, ...extra }) as unknown as ReporteReadDto;

describe("tareasEnCurso", () => {
  it("incluye reportados o en proceso donde el empleado sigue asignado", () => {
    const lista = [tarea(1), tarea(2, { estado: "Reportado" }), tarea(3, { estado: "Solucionado" }), tarea(4, { empleados: [{ empleadoId: 99 }] })];
    expect(tareasEnCurso(lista, 10).map((t) => t.id)).toEqual([1, 2]);
  });
});

describe("tareasFinalizadas", () => {
  it("solo solucionadas, de la más reciente a la más antigua", () => {
    const lista = [
      tarea(1, { estado: "Solucionado", fechaSolucion: "2026-01-01T00:00:00Z" }),
      tarea(2, { estado: "Solucionado", fechaSolucion: "2026-03-01T00:00:00Z" }),
      tarea(3, { estado: "En proceso" }),
    ];
    expect(tareasFinalizadas(lista).map((t) => t.id)).toEqual([2, 1]);
  });

  it("una solucionada sin fecha queda al final", () => {
    const lista = [tarea(1, { estado: "Solucionado" }), tarea(2, { estado: "Solucionado", fechaSolucion: "2026-01-01T00:00:00Z" })];
    expect(tareasFinalizadas(lista).map((t) => t.id)).toEqual([2, 1]);
  });
});

describe("textoResultado", () => {
  it("traduce el resultado esperado a texto", () => {
    expect(textoResultado(tarea(1, { resultadoEsperado: null }))).toBe("-");
    expect(textoResultado(tarea(1, { resultadoEsperado: true }))).toBe("El esperado");
    expect(textoResultado(tarea(1, { resultadoEsperado: false }))).toBe("No fue el esperado");
  });
});
