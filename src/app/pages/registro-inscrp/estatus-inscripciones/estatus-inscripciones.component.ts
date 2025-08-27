import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { Router, RouterModule } from '@angular/router';
import { InscripcionService, Inscripcion } from '../../../services/inscripcion.service';

@Component({
  standalone: true,
  selector: 'app-estatus-inscripciones',
  imports: [CommonModule, MatIconModule, MatButtonModule, RouterModule],
  templateUrl: './estatus-inscripciones.component.html',
  styleUrls: ['./estatus-inscripciones.component.css']
})
export class EstatusInscripcionesComponent implements OnInit {
  loading = false;
  inscripciones: Inscripcion[] = [];

  constructor(private router: Router, private insSrv: InscripcionService) {}

  ngOnInit(): void { this.cargar(); }

  cargar(): void {
    this.loading = true;

    this.insSrv.misInscripciones().subscribe({
      next: (data) => {
        const list = (data || []) as Inscripcion[];

        // ✅ SOLO inscripciones (no reinscripciones)
        this.inscripciones = list
          .filter(i => this.esInscripcion(i.tipo_pago ?? ''))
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

  // Helpers visuales
  get ultima(): Inscripcion | null {
    return this.inscripciones.length ? this.inscripciones[0] : null;
  }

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

  private norm(v?: string): string {
    return (v || '')
      .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .trim().toLowerCase();
  }
  private esInscripcion(value: string): boolean {
    return this.norm(value) === 'inscripcion';
  }

  irPagos(): void { this.router.navigate(['/mis-pagos']); }
}
