/** Coordina el encabezado, la navegación y las secciones del panel. */
import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { environment } from '../../environments/environment';
import { AutenticacionService } from '../autenticacion/autenticacion.service';
import { TemaService } from './tema.service';
import { Bienvenida } from './bienvenida/bienvenida';
import { Empresas } from '../empresas/empresas';

@Component({
  selector: 'app-estructura',
  imports: [Bienvenida, Empresas],
  templateUrl: './estructura.html',
  styleUrl: './estructura.scss',
})
export class Estructura {
  protected seccion: 'inicio' | 'empresas' = 'inicio';
  protected readonly tema = inject(TemaService);
  protected readonly modoPrueba = !environment.production;
  private readonly autenticacion = inject(AutenticacionService);
  private readonly router = inject(Router);

  /** Cierra la sesión antes de regresar a la pantalla de acceso. */
  protected async salir(): Promise<void> {
    await this.autenticacion.salir();
    await this.router.navigateByUrl('/acceso');
  }
}
