/** Selecciona los nombres exactos de las colecciones según el entorno de compilación. */
import { environment } from '../environments/environment';

/** Conserva la capitalización exacta de los nombres de Firestore. */
export function coleccionesParaEntorno(production: boolean) {
  return { empresas: production ? 'Empresas' : 'zTest-Empresas' } as const;
}

export const colecciones = coleccionesParaEntorno(environment.production);
