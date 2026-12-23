import { conectar } from '../asistente';
import * as contratos from './contratos';
import * as elecciones from './elecciones';
import * as fuentes from './fuentes';
import * as municipio from './municipio';
import * as participa from './participa';
import * as presupuesto from './presupuesto';
import * as promesas from './promesas';
import * as regalias from './regalias';

export const secciones = { municipio, presupuesto, contratos, regalias, elecciones, promesas, participa, fuentes };
export type SeccionId = keyof typeof secciones;

conectar(Object.values(secciones).map((s) => s.chat));
