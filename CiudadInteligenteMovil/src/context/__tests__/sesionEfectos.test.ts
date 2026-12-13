import { beforeEach, describe, expect, it, jest } from "@jest/globals";
import { restaurarSesion } from "../sesionEfectos";
import { borrarSesion, leerSesionGuardada } from "../sesionAlmacen";
import { desactivarAvisos } from "../../services/avisosConfig";

jest.mock("../sesionAlmacen", () => ({ leerSesionGuardada: jest.fn(), borrarSesion: jest.fn() }));
jest.mock("../../services/avisosConfig", () => ({ desactivarAvisos: jest.fn() }));
jest.mock("../../services/api", () => ({ setToken: jest.fn() }));
jest.mock("../../services/copiaLocal", () => ({ setUsuarioCopia: jest.fn() }));
jest.mock("../../services/cola", () => ({ setUsuarioCola: jest.fn() }));

const sesion = (minutos: number) => ({
  token: "t",
  nombre: "Ana",
  rol: "Ciudadano",
  usuarioId: 3,
  expiraUtc: new Date(Date.now() + minutos * 60 * 1000).toISOString(),
});

beforeEach(() => {
  jest.clearAllMocks();
});

describe("restaurarSesion", () => {
  it("con la sesión vigente la recupera y no toca los avisos", async () => {
    jest.mocked(leerSesionGuardada).mockResolvedValue(sesion(30));
    expect(await restaurarSesion()).not.toBeNull();
    expect(desactivarAvisos).not.toHaveBeenCalled();
  });

  it("con la sesión vencida da de baja el token de push y la borra", async () => {
    jest.mocked(leerSesionGuardada).mockResolvedValue(sesion(-5));
    expect(await restaurarSesion()).toBeNull();
    expect(desactivarAvisos).toHaveBeenCalledTimes(1);
    expect(borrarSesion).toHaveBeenCalledTimes(1);
  });
});
