import { describe, expect, it } from "@jest/globals";
import { ApiError } from "../../../services/api";
import { ordenarAvances, permisosEnTarea, puedeCorregirInforme, sinConexion, textoError, urlMapa } from "../tareaLogica";
import { AvanceReadDto, ReporteReadDto } from "../../../types";

const reporte = (extra: Partial<ReporteReadDto> = {}) =>
  ({
    id: 1,
    estado: "En proceso",
    empleados: [
      { empleadoId: 10, esLider: true },
      { empleadoId: 11, esLider: false },
    ],
    avances: [],
    ...extra,
  }) as unknown as ReporteReadDto;

describe("textoError y sinConexion", () => {
  it("usa el mensaje de los Error y un texto genérico para lo demás", () => {
    expect(textoError(new Error("Falló"))).toBe("Falló");
    expect(textoError("raro")).toBe("Ocurrió un error. Intenta de nuevo.");
  });

  it("sinConexion es true solo para ApiError con código 0", () => {
    expect(sinConexion(new ApiError(0, "Sin conexión"))).toBe(true);
    expect(sinConexion(new ApiError(500, "Error"))).toBe(false);
    expect(sinConexion(new Error("x"))).toBe(false);
  });
});

describe("permisosEnTarea", () => {
  it("el líder está asignado, es líder y el reporte está en curso", () => {
    expect(permisosEnTarea(reporte(), 10)).toEqual({ estaAsignado: true, esLider: true, enCurso: true });
  });

  it("un empleado asignado no es líder", () => {
    expect(permisosEnTarea(reporte(), 11)).toEqual({ estaAsignado: true, esLider: false, enCurso: true });
  });

  it("alguien ajeno no tiene permisos y sin reporte todo es falso", () => {
    expect(permisosEnTarea(reporte(), 99)).toEqual({ estaAsignado: false, esLider: false, enCurso: true });
    expect(permisosEnTarea(null, 10)).toEqual({ estaAsignado: false, esLider: false, enCurso: false });
  });

  it("un reporte solucionado ya no está en curso", () => {
    expect(permisosEnTarea(reporte({ estado: "Solucionado" }), 10).enCurso).toBe(false);
  });
});

describe("puedeCorregirInforme", () => {
  const informe = { tipo: "Informe", reemplazadoPorId: null, usuarioId: 10 } as unknown as AvanceReadDto;

  it("el autor de un informe vigente puede corregirlo mientras el reporte está en curso", () => {
    expect(puedeCorregirInforme(informe, 10, true, true)).toBe(true);
  });

  it("no aplica si el informe ya fue reemplazado, es de otro tipo, es de otro autor o el reporte terminó", () => {
    expect(puedeCorregirInforme({ ...informe, reemplazadoPorId: 5 } as AvanceReadDto, 10, true, true)).toBe(false);
    expect(puedeCorregirInforme({ ...informe, tipo: "Avance" } as AvanceReadDto, 10, true, true)).toBe(false);
    expect(puedeCorregirInforme(informe, 11, true, true)).toBe(false);
    expect(puedeCorregirInforme(informe, 10, true, false)).toBe(false);
  });
});

describe("ordenarAvances y urlMapa", () => {
  it("ordena los avances de más viejo a más nuevo sin cambiar el reporte", () => {
    const avances = [
      { id: 2, fechaRegistro: "2026-03-02T10:00:00Z" },
      { id: 1, fechaRegistro: "2026-03-01T10:00:00Z" },
    ] as AvanceReadDto[];
    const r = reporte({ avances });
    expect(ordenarAvances(r).map((a) => a.id)).toEqual([1, 2]);
    expect(r.avances.map((a) => a.id)).toEqual([2, 1]);
    expect(ordenarAvances(null)).toEqual([]);
  });

  it("arma el link a OpenStreetMap con latitud y longitud", () => {
    expect(urlMapa(-34.9, -56.16)).toBe("https://www.openstreetmap.org/?mlat=-34.9&mlon=-56.16#map=18/-34.9/-56.16");
  });
});
