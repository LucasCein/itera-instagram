// Cada tanda de historias es un archivo; se agrega acá. Clave: DIA/hN, la misma que en historias/DIA.json.
import type {Historias, HistoriasVideo} from './base';
import {historias as semana52} from './semana-52';
import {historias as semana53, videos as videos53} from './semana-53';

export const HISTORIAS: Historias = {...semana52, ...semana53};
export const VIDEOS: HistoriasVideo = {...videos53};
