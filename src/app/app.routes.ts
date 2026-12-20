/** Rutas públicas y protección de acceso al panel de administración. */
import { inject } from '@angular/core';
import { CanActivateFn, Router, Routes } from '@angular/router';
import { AutenticacionService } from './autenticacion/autenticacion.service';

// Espera la restauración de la sesión antes de resolver la ruta; ante errores, deniega el acceso.
const requiereAcceso: CanActivateFn = async () => {
  const autenticacion = inject(AutenticacionService);
  const router = inject(Router);
  try {
    return await autenticacion.autorizada() || router.createUrlTree(['/acceso']);
  } catch {
    return router.createUrlTree(['/acceso']);
  }
};

export const routes: Routes = [
  { path: 'acceso', loadComponent: () => import('./autenticacion/acceso').then(m => m.Acceso) },
  { path: '', canActivate: [requiereAcceso], loadComponent: () => import('./administracion/estructura').then(m => m.Estructura) },
  { path: '**', redirectTo: '' },
];
