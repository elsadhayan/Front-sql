import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { Router, RouterModule } from '@angular/router';
import { InscripcionService, Inscripcion } from '../../../services/inscripcion.service';

@Component({
  standalone: true,
  selector: 'app-estatus-reinscripciones',
  imports: [CommonModule, MatIconModule, MatButtonModule, RouterModule],
  templateUrl: './estatus-reinscripciones.component.html',
  styleUrls: ['./estatus-reinscripciones.component.css']
})
export class EstatusReinscripcionesComponent implements OnInit {
  loading = false;
  reinscripciones: Inscripcion[] = [];

  constructor(private router: Router, private insSrv: InscripcionService) {}

  ngOnInit(): void {
    this.cargar();
  }

  cargar(): void {
    this.loading = true;

    this.insSrv.misInscripciones().subscribe({
      next: (data) => {
        const list = (data || []) as Inscripcion[];

        // Solo "reinscripcion" (tolerante a acentos / espacios / null)
        this.reinscripciones = list
          .filter(i => this.esReinscripcion(i.tipo_pago ?? ''))
          .sort((a, b) => {
            const da = a.fecha_inscripcion ? new Date(a.fecha_inscripcion).getTime() : 0;
            const db = b.fecha_inscripcion ? new Date(b.fecha_inscripcion).getTime() : 0;
            return db - da; // más recientes primero
          });

        this.loading = false;
      },
      error: () => { this.loading = false; }
    });
  }

  // ===== Helpers de estado/etiquetas =====
  estadoClase(e?: string) {
    switch ((e || '').toLowerCase()) {
      case 'aceptada':  return 'estado aceptada';
      case 'rechazada': return 'estado rechazada';
      default:          return 'estado pendiente';
    }
  }
  estadoTexto(e?: string) {
    switch ((e || '').toLowerCase()) {
      case 'aceptada':  return 'ACEPTADA';
      case 'rechazada': return 'RECHAZADA';
      default:          return 'PENDIENTE POR REVISAR';
    }
  }

  // normalizador y verificador de tipo_pago
  private norm(v?: string): string {
    return (v || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')  // quita acentos
      .trim()
      .toLowerCase();
  }
  private esReinscripcion(value: string): boolean {
    return this.norm(value) === 'reinscripcion';
  }

  // La más reciente (si la necesitas en el template)
  get ultima(): Inscripcion | null {
    return this.reinscripciones.length ? this.reinscripciones[0] : null;
  }

  irPagos(): void {
    this.router.navigate(['/mis-pagos']);
  }
}
