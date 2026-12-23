export type TemaId =
  | 'energia' | 'agua' | 'educacion' | 'salud' | 'economia'
  | 'pobreza' | 'seguridad' | 'ambiente' | 'conectividad';

export interface Tema {
  id: TemaId;
  nombre: string;
  indicador: string;
  explicacion: string;
  /** Sufijo que se escribe después del número. */
  unidad: string;
  decimales: number;
  /** true: cuanto más alto, mejor. */
  masEsMejor: boolean;
  anio: number;
  fuente: string;
  url: string;
}

export interface Departamento {
  codigo: string;
  nombre: string;
  poblacion: number;
  valores: Record<TemaId, number | null>;
}

export interface Datos {
  generado: string;
  temas: Tema[];
  departamentos: Departamento[];
}
