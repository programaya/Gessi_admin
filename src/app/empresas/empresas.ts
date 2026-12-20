/** Coordina el listado y el formulario de administración de empresas. */
import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CampoEmpresa, EmpresasService } from './empresas.service';

@Component({ selector: 'app-empresas', imports: [FormsModule], templateUrl: './empresas.html', styleUrl: './empresas.scss' })
export class Empresas {
  private readonly servicio = inject(EmpresasService);
  protected readonly empresas = signal<{ id: string; nombre: string }[]>([]);
  protected readonly campos = signal<CampoEmpresa[]>([]);
  protected readonly seleccion = signal<string | null>(null);
  protected readonly nuevo = signal(false);
  protected readonly ocupado = signal(false);
  protected readonly mensaje = signal('');
  protected idNuevo = '';
  protected nombreCampo = '';

  constructor() { void this.actualizarLista(); }

  /** Recarga el listado desde Firestore y comunica fallos de conexión o permisos. */
  protected async actualizarLista(): Promise<void> {
    this.ocupado.set(true); this.mensaje.set('');
    try { this.empresas.set(await this.servicio.listar()); }
    catch { this.mensaje.set('No se pudieron cargar las empresas. Revisá la conexión y los permisos de Firestore.'); }
    finally { this.ocupado.set(false); }
  }

  /** Inicia un documento nuevo con los campos conocidos; se pueden añadir otros. */
  protected crear(): void {
    this.idNuevo = ''; this.nombreCampo = ''; this.seleccion.set(null); this.nuevo.set(true); this.mensaje.set('');
    this.campos.set(['nombre', 'google', 'logo', 'titulo', 'subtitulo', 'direccion', 'whatsapp', 'mensajeWhatsApp'].map(nombre => ({ nombre, valor: '""', editable: true, tipo: 'texto' as const })));
  }

  /** Carga el documento sin modificar su identificador y permite añadir un nombre faltante. */
  protected async editar(id: string): Promise<void> {
    this.ocupado.set(true); this.mensaje.set(''); this.nuevo.set(false); this.seleccion.set(null);
    try {
      const campos = await this.servicio.cargar(id);
      if (!campos.some(campo => campo.nombre === 'nombre')) campos.unshift({ nombre: 'nombre', valor: '""', editable: true, tipo: 'texto' as const });
      this.campos.set(campos); this.seleccion.set(id);
    }
    catch { this.mensaje.set('No se pudieron cargar los datos de la empresa.'); }
    finally { this.ocupado.set(false); }
  }

  /** Convierte el valor interno de un campo de texto para mostrarlo sin comillas. */
  protected textoCampo(campo: CampoEmpresa): string {
    try { const valor: unknown = JSON.parse(campo.valor); return typeof valor === 'string' ? valor : ''; }
    catch { return ''; }
  }

  /** Guarda el texto ingresado sin interpretar su contenido como una expresión. */
  protected actualizarTexto(campo: CampoEmpresa, valor: string): void {
    campo.valor = JSON.stringify(valor);
  }

  /** Los campos numéricos conservan su tipo y se validan antes de guardar. */
  protected actualizarNumero(campo: CampoEmpresa, valor: string): void {
    campo.valor = valor.trim() === '' ? '' : valor;
  }

  /** Genera el ID inicial con letras y dígitos minúsculos, sin tildes ni separadores. */
  protected actualizarNombre(campo: CampoEmpresa, nombre: string): void {
    campo.valor = JSON.stringify(nombre);
    if (this.nuevo()) this.idNuevo = nombre.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '');
  }

  /** Añade un campo único al formulario, inicialmente como cadena vacía. */
  protected agregarCampo(): void {
    const nombre = this.nombreCampo.trim();
    if (!nombre || this.campos().some(campo => campo.nombre === nombre)) { this.mensaje.set('Ingresá un nombre de campo que no esté repetido.'); return; }
    this.campos.update(campos => [...campos, { nombre, valor: '""', editable: true, tipo: 'texto' as const }]);
    this.nombreCampo = ''; this.mensaje.set('');
  }

  /** Retira un campo nuevo o marca uno existente para borrarlo al guardar. */
  protected quitarCampo(campo: CampoEmpresa): void {
    if (campo.original === undefined) this.campos.update(campos => campos.filter(c => c !== campo));
    else campo.eliminado = !campo.eliminado;
  }

  /** Valida nombre e ID antes de delegar la escritura y recargar los datos. */
  protected async guardar(): Promise<void> {
    if (this.campos().some(campo => campo.tipo === 'numero' && !campo.eliminado && (campo.valor.trim() === '' || !Number.isFinite(Number(campo.valor))))) { this.mensaje.set('Ingresá un número válido en los campos numéricos.'); return; }
    // El correo es opcional, pero si se proporciona debe tener un formato válido.
    const google = this.campos().find(campo => campo.nombre === 'google' && campo.tipo === 'texto' && !campo.eliminado);
    const correo = google ? this.textoCampo(google) : '';
    if (correo && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo)) { this.mensaje.set('Ingresá un correo electrónico válido en Google.'); return; }
    const campoNombre = this.campos().find(campo => campo.nombre === 'nombre');
    const nombre = campoNombre && this.textoCampo(campoNombre);
    if (!nombre?.trim() || nombre.length > 10) { this.mensaje.set('Ingresá un nombre de hasta 10 caracteres.'); return; }
    const id = this.nuevo() ? this.idNuevo : this.seleccion();
    if (!id || id.includes('/') || id === '.' || id === '..' || /^__.*__$/.test(id) || new TextEncoder().encode(id).length > 1500) { this.mensaje.set('Ingresá una identificación válida, sin barras.'); return; }
    this.ocupado.set(true); this.mensaje.set('');
    try {
      await this.servicio.guardar(id, this.campos(), this.nuevo());
      this.nuevo.set(false); this.seleccion.set(id);
      this.campos.set(await this.servicio.cargar(id));
      this.empresas.set(await this.servicio.listar());
      this.mensaje.set('La empresa se guardó correctamente.');
    } catch (error) {
      const codigo = error instanceof Error ? error.message : '';
      this.mensaje.set(error instanceof SyntaxError ? 'Revisá los valores ingresados.' : codigo === 'ya-existe' ? 'Ya existe una empresa con esa identificación.' : codigo === 'conflicto' ? 'Los datos cambiaron en otra sesión. Volvé a abrir la empresa antes de guardar.' : 'No se pudo guardar. Revisá la conexión y los permisos de Firestore.');
    } finally { this.ocupado.set(false); }
  }

  /** Solicita confirmación antes de borrar el documento seleccionado. */
  protected async eliminar(): Promise<void> {
    const id = this.seleccion();
    if (!id || !confirm(`¿Eliminar la empresa ${id}? Se borrará su documento; las subcolecciones y archivos asociados no se eliminan automáticamente.`)) return;
    this.ocupado.set(true); this.mensaje.set('');
    try { await this.servicio.eliminar(id); this.seleccion.set(null); this.campos.set([]); this.empresas.set(await this.servicio.listar()); this.mensaje.set('La empresa se eliminó.'); }
    catch { this.mensaje.set('No se pudo eliminar la empresa. Revisá la conexión y los permisos de Firestore.'); }
    finally { this.ocupado.set(false); }
  }
}
