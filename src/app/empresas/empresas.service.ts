/** Encapsula las lecturas y escrituras de empresas en Firestore. */
import { Injectable } from '@angular/core';
import { collection, deleteField, doc, FieldPath, getDocFromServer, getDocsFromServer, getFirestore, runTransaction } from 'firebase/firestore';
import { colecciones } from '../colecciones';
import { firebaseApp } from '../autenticacion/firebase-app';

/** Valor serializado internamente y copia original para detectar cambios concurrentes. */
export interface CampoEmpresa { nombre: string; valor: string; original?: string; editable: boolean; tipo: 'texto' | 'numero' | 'booleano' | 'otro'; eliminado?: boolean; }

/** Rechaza tipos especiales de Firestore para no alterarlos mediante una conversión a JSON. */
function esJson(valor: unknown): boolean {
  if (valor === null || typeof valor === 'string' || typeof valor === 'boolean') return true;
  if (typeof valor === 'number') return Number.isFinite(valor);
  if (Array.isArray(valor)) return valor.every(esJson);
  return typeof valor === 'object' && Object.getPrototypeOf(valor) === Object.prototype && Object.values(valor as Record<string, unknown>).every(esJson);
}

@Injectable({ providedIn: 'root' })
export class EmpresasService {
  private readonly db = getFirestore(firebaseApp);

  /** Consulta el servidor y devuelve identificadores y nombres para el listado. */
  async listar() {
    const resultado = await getDocsFromServer(collection(this.db, colecciones.empresas));
    return resultado.docs.map(documento => ({ id: documento.id, nombre: typeof documento.data()['nombre'] === 'string' ? documento.data()['nombre'] as string : '' }));
  }

  /** Prepara controles para valores simples y conserva sin cambios los tipos que no tienen editor. */
  async cargar(id: string): Promise<CampoEmpresa[]> {
    const registro = await getDocFromServer(doc(this.db, colecciones.empresas, id));
    if (!registro.exists()) throw new Error('no-existe');
    return Object.entries(registro.data()).map(([nombre, valor]) => {
      const tipo = typeof valor === 'string' ? 'texto' : typeof valor === 'number' && Number.isFinite(valor) ? 'numero' : typeof valor === 'boolean' ? 'booleano' : 'otro';
      const editable = tipo !== 'otro';
      const original = editable ? JSON.stringify(valor, null, 2) : undefined;
      return { nombre, original, valor: original ?? '', editable, tipo };
    });
  }

  /** Crea sin sobrescribir o actualiza solo campos modificados, comprobando sus valores originales. */
  async guardar(id: string, campos: CampoEmpresa[], nuevo: boolean): Promise<void> {
    const cambios = campos.filter(campo => campo.editable && (nuevo || campo.eliminado || campo.original !== campo.valor));
    const valores = cambios.map(campo => ({ ...campo, dato: campo.eliminado ? undefined : JSON.parse(campo.valor) as unknown }));
    const referencia = doc(this.db, colecciones.empresas, id);
    await runTransaction(this.db, async transaccion => {
      const registro = await transaccion.get(referencia);
      if (nuevo && registro.exists()) throw new Error('ya-existe');
      if (!nuevo && !registro.exists()) throw new Error('no-existe');
      if (nuevo) {
        const datos: Record<string, unknown> = Object.create(null);
        for (const campo of valores) if (!campo.eliminado) datos[campo.nombre] = campo.dato;
        transaccion.set(referencia, datos);
      } else {
        // Compara dentro de la transacción para evitar sobrescribir cambios de otra sesión.
        for (const campo of valores) {
          const actual = registro.data()?.[campo.nombre];
          if ((actual !== undefined && !esJson(actual)) || (actual === undefined ? undefined : JSON.stringify(actual, null, 2)) !== campo.original) throw new Error('conflicto');
        }
        // FieldPath trata el nombre como un único segmento aunque contenga puntos.
        for (const campo of valores) transaccion.update(referencia, new FieldPath(campo.nombre), campo.eliminado ? deleteField() : campo.dato);
      }
    });
  }

  /** Elimina el documento existente; Firestore no elimina subcolecciones ni archivos asociados. */
  async eliminar(id: string): Promise<void> {
    const referencia = doc(this.db, colecciones.empresas, id);
    await runTransaction(this.db, async transaccion => {
      const registro = await transaccion.get(referencia);
      if (!registro.exists()) throw new Error('no-existe');
      transaccion.delete(referencia);
    });
  }
}
