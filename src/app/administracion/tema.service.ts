/** Mantiene el tema visual y, cuando es posible, lo conserva entre sesiones. */
import { DOCUMENT } from '@angular/common';
import { Injectable, inject, signal } from '@angular/core';

type Tema = 'light' | 'dark';

@Injectable({ providedIn: 'root' })
export class TemaService {
  private readonly documento = inject(DOCUMENT);
  private readonly ventana = this.documento.defaultView;
  readonly tema = signal<Tema>(this.temaInicial());

  constructor() { this.aplicar(); }

  /** Cambia el tema y lo guarda si el navegador permite usar almacenamiento local. */
  alternar(): void {
    this.tema.update(actual => actual === 'light' ? 'dark' : 'light');
    this.aplicar();
    try { this.ventana?.localStorage.setItem('Gessi-admin-tema', this.tema()); } catch { /* El tema sigue activo durante la sesión. */ }
  }

  /** Prioriza la preferencia guardada y, en su ausencia, la preferencia del sistema. */
  private temaInicial(): Tema {
    try {
      const guardado = this.ventana?.localStorage.getItem('Gessi-admin-tema');
      if (guardado === 'light' || guardado === 'dark') return guardado;
    } catch { /* Usar la preferencia del sistema si no hay almacenamiento. */ }
    return this.ventana?.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }

  /** Bootstrap consulta este atributo para aplicar sus variables de color. */
  private aplicar(): void { this.documento.documentElement.setAttribute('data-bs-theme', this.tema()); }
}
