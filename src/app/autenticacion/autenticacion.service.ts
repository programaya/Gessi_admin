/** Gestiona la sesión de Firebase y limita el acceso a la cuenta autorizada. */
import { Injectable } from '@angular/core';
import { Auth, GoogleAuthProvider, getAuth, onAuthStateChanged, signInWithPopup, signOut } from 'firebase/auth';
import { firebaseApp } from './firebase-app';

const CUENTA_AUTORIZADA = 'programaya@gmail.com';

@Injectable({ providedIn: 'root' })
export class AutenticacionService {
  private readonly auth: Auth = getAuth(firebaseApp);

  /** Comprueba la sesión restaurada y cierra cualquier sesión no autorizada o sin correo verificado. */
  async autorizada(): Promise<boolean> {
    const auth = this.auth;
    const usuario = await new Promise<typeof auth.currentUser>((resolve, reject) => {
      const cancelar = onAuthStateChanged(auth, user => { cancelar(); resolve(user); }, reject);
    });
    if (usuario && (usuario.email?.toLowerCase() !== CUENTA_AUTORIZADA || !usuario.emailVerified)) {
      await signOut(auth);
      return false;
    }
    return !!usuario;
  }

  /** Abre Google y valida la cuenta efectivamente elegida, independientemente de la sugerencia de correo. */
  async ingresar(): Promise<boolean> {
    const proveedor = new GoogleAuthProvider();
    proveedor.setCustomParameters({ login_hint: CUENTA_AUTORIZADA });
    const credencial = await signInWithPopup(this.auth, proveedor);
    if (credencial.user.email?.toLowerCase() !== CUENTA_AUTORIZADA || !credencial.user.emailVerified) {
      await signOut(this.auth);
      return false;
    }
    return true;
  }

  /** Finaliza la sesión local de Firebase. */
  async salir(): Promise<void> {
    await signOut(this.auth);
  }
}
