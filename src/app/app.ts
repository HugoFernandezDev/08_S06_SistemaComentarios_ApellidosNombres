import { Component } from '@angular/core';
import { ComentariosComponent } from './comentarios/comentarios.component';

@Component({
  selector: 'app-root',
  imports: [ComentariosComponent],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
}
