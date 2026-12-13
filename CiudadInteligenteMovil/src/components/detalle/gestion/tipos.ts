import { ReporteReadDto } from "../../../types";

export type GestionProps = { reporte: ReporteReadDto; onListo: () => Promise<void> };
