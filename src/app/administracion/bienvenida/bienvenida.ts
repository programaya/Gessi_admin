/** Presenta el mensaje inicial para el nombre suministrado por el contenedor. */
import { Component, input } from '@angular/core';

@Component({
  selector: 'app-bienvenida',
  templateUrl: './bienvenida.html',
  styleUrl: './bienvenida.scss',
})
export class Bienvenida {
  readonly nombre = input.required<string>();
}
