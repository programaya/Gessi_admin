/** Gestiona la interacción y los mensajes de la pantalla de acceso. */
import { Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { AutenticacionService } from './autenticacion.service';

@Component({
  selector: 'app-acceso',
  templateUrl: './acceso.html',
  styleUrl: './acceso.scss',
})
export class Acceso {
  private readonly autenticacion = inject(AutenticacionService);
  private readonly router = inject(Router);
  protected readonly cargando = signal(false);
  protected readonly error = signal('');

  /** Gestiona el estado de la operación y dirige al panel solo si la cuenta está autorizada. */
  protected async ingresar(): Promise<void> {
    this.cargando.set(true);
    this.error.set('');
    try {
      if (await this.autenticacion.ingresar()) await this.router.navigateByUrl('/');
      else this.error.set('Esta cuenta no tiene permiso para ingresar.');
    } catch (error) {
      this.error.set(error instanceof Error && error.message.startsWith('Falta configurar')
        ? error.message : 'No se pudo iniciar sesión. Intentá nuevamente.');
    } finally {
      this.cargando.set(false);
    }
  }
}
