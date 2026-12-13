import { describe, expect, it } from "@jest/globals";
import { aFormulario, obraVacia, validarObra } from "../obraEditarLogica";
import { numeroDeReporte, ordenarHistorial } from "../obraDetalleLogica";
import { ObraDto, RegistroAuditoriaReadDto } from "../../../types";
import { esFechaValida } from "../../../components/admin/catalogos/comunes";

const obraValida = (extra: Partial<ObraDto> = {}): ObraDto => ({ ...obraVacia(), nombre: "Puente", ubicacion: "Centro", responsable: "Ana", ...extra });

describe("obraVacia y aFormulario", () => {
  it("la obra nueva arranca planificada con fechas yyyy-MM-dd de hoy y de dentro de un mes", () => {
    const o = obraVacia();
    expect(o.estado).toBe("Planificada");
    expect(esFechaValida(o.fechaInicio)).toBe(true);
    expect(esFechaValida(o.finEstimado)).toBe(true);
    expect(o.finEstimado > o.fechaInicio).toBe(true);
  });

  it("al formulario las fechas llegan recortadas a yyyy-MM-dd", () => {
    const f = aFormulario({ ...obraValida(), fechaInicio: "2026-01-05T00:00:00", finEstimado: "2026-06-30T00:00:00" });
    expect(f.fechaInicio).toBe("2026-01-05");
    expect(f.finEstimado).toBe("2026-06-30");
  });
});

describe("validarObra", () => {
  it("una obra válida no tiene errores", () => {
    expect(validarObra(obraValida())).toEqual({});
  });

  it("el nombre es obligatorio y tiene máximo 100 caracteres", () => {
    expect(validarObra(obraValida({ nombre: "  " })).nombre).toBe("El nombre es obligatorio");
    expect(validarObra(obraValida({ nombre: "a".repeat(101) })).nombre).toBe("Máximo 100 caracteres");
    expect(validarObra(obraValida({ nombre: "a".repeat(100) })).nombre).toBeUndefined();
  });

  it("el estado tiene que ser uno de los catálogos", () => {
    expect(validarObra(obraValida({ estado: "" })).estado).toBe("El estado es obligatorio");
    expect(validarObra(obraValida({ estado: "Cancelada" })).estado).toBe("Estado no válido");
    expect(validarObra(obraValida({ estado: "En ejecución" })).estado).toBeUndefined();
  });

  it("la ubicación tiene máximo 200 caracteres", () => {
    expect(validarObra(obraValida({ ubicacion: "a".repeat(201) })).ubicacion).toBe("Máximo 200 caracteres");
  });

  it("las fechas tienen que ser válidas", () => {
    expect(validarObra(obraValida({ fechaInicio: "2026-02-30" })).fechaInicio).toBeDefined();
    expect(validarObra(obraValida({ finEstimado: "31/12/2026" })).finEstimado).toBeDefined();
  });

  it("el responsable es obligatorio y tiene máximo 100 caracteres", () => {
    expect(validarObra(obraValida({ responsable: "" })).responsable).toBe("El responsable es obligatorio");
    expect(validarObra(obraValida({ responsable: "a".repeat(101) })).responsable).toBe("Máximo 100 caracteres");
  });
});

describe("numeroDeReporte", () => {
  it("acepta solo enteros positivos escritos", () => {
    expect(numeroDeReporte(" 42 ")).toBe(42);
    expect(numeroDeReporte("4.5")).toBe(0);
    expect(numeroDeReporte("-3")).toBe(0);
    expect(numeroDeReporte("")).toBe(0);
  });
});

describe("ordenarHistorial", () => {
  it("ordena del registro más viejo al más nuevo sin mutar el original", () => {
    const h = [
      { id: 2, fechaRegistro: "2026-02-01T10:00:00Z" },
      { id: 1, fechaRegistro: "2026-01-01T10:00:00Z" },
    ] as RegistroAuditoriaReadDto[];
    expect(ordenarHistorial(h).map((r) => r.id)).toEqual([1, 2]);
    expect(h[0].id).toBe(2);
  });
});
