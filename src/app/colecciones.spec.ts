/** Comprueba que cada entorno seleccione la colección de empresas acordada. */
import { coleccionesParaEntorno } from './colecciones';

describe('colecciones por entorno', () => {
  it('usa Empresas en producción', () => {
    expect(coleccionesParaEntorno(true).empresas).toBe('Empresas');
  });

  it('usa zTest-Empresas en modo prueba', () => {
    expect(coleccionesParaEntorno(false).empresas).toBe('zTest-Empresas');
  });
});
