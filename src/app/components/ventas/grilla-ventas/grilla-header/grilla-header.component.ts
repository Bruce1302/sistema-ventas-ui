import { Component, inject } from '@angular/core';
import { VentaService } from '../../../../services/venta.service';
import { FormsModule } from '@angular/forms';
import { UsuarioService } from '../../../../services/usuario.service';
import { NgClass } from '@angular/common';

@Component({
  imports: [
    FormsModule,
    NgClass
  ],
  selector: 'app-grilla-header',
  styleUrl: './grilla-header.component.css',
  templateUrl: './grilla-header.component.html',
})
export class GrillaHeaderComponent {

  private ventaService = inject(VentaService);
  private usuarioService = inject(UsuarioService);

  // Signals enlazados a los servicios
  filtrosActivos = this.ventaService.filtrosActivos;
  listaUsuarios = this.usuarioService.usuarios;

  menuAbierto = false;

  rangoFecha: string = ''; // '', 'hoy', 'ayer', 'semana', 'mes'
  fechaExacta: string = '';    // 'YYYY-MM-DD' del <input type="date">
  fechaMaxima: string = '';    // Bloquea días futuros en el calendario

  comprobantesSeleccionados: string[] = [];
  usuariosSeleccionados: string[] = [];

  opcionesComprobante = [
    { valor: 'NOTA_VENTA', etiqueta: 'Ticket' },
    { valor: 'BOLETA', etiqueta: 'Boleta' },
    { valor: 'FACTURA', etiqueta: 'Factura' }
  ];

  metodosPagoSeleccionados: string[] = [];

  opcionesMetodoPago = [
    { valor: 'EFECTIVO', etiqueta: 'Efectivo' },
    { valor: 'YAPE_PLIN', etiqueta: 'Yape / Plin' },
    { valor: 'TARJETA', etiqueta: 'Tarjeta' }
  ];

  ngOnInit() {
    this.usuarioService.obtenerUsuarios()

    const hoy = new Date();
    const offset = hoy.getTimezoneOffset() * 60000;
    this.fechaMaxima = new Date(hoy.getTime() - offset).toISOString().split('T')[0];
  }

  toggleFiltros() {this.menuAbierto = !this.menuAbierto;}

  seleccionarFecha(rango: string)
  {
    // Si vuelve a hacer clic en el mismo botón, lo desmarca
    this.rangoFecha = this.rangoFecha === rango ? '' : rango;

    if (this.rangoFecha)
      this.fechaExacta = '';
  }

  onFechaExactaChange(event: Event)
  {
    const valor = (event.target as HTMLInputElement).value;
    this.fechaExacta = valor;
    if (valor)
      this.rangoFecha = '';

  }

  toggleComprobante(valor: string)
  {
    if (this.comprobantesSeleccionados.includes(valor))
      this.comprobantesSeleccionados = this.comprobantesSeleccionados.filter(c => c !== valor);
    else
      this.comprobantesSeleccionados = [...this.comprobantesSeleccionados, valor];

  }

  onComprobanteChange(event: Event)
  {
    const checkbox = event.target as HTMLInputElement;
    const valor = checkbox.value;

    if (checkbox.checked) {
      if (!this.comprobantesSeleccionados.includes(valor)) {
        this.comprobantesSeleccionados.push(valor);
      }
    } else {
      this.comprobantesSeleccionados = this.comprobantesSeleccionados.filter(c => c !== valor);
    }
  }

  toggleUsuario(id: string)
  {
    const idStr = String(id);
    if (this.usuariosSeleccionados.includes(idStr)) {
      this.usuariosSeleccionados = this.usuariosSeleccionados.filter(u => u !== idStr);
    } else {
      this.usuariosSeleccionados = [...this.usuariosSeleccionados, idStr];
    }
  }

  estaUsuarioSeleccionado(id: string): boolean
  {
    return this.usuariosSeleccionados.includes(String(id));
  }

  toggleMetodoPago(valor: string)
  {
    if (this.metodosPagoSeleccionados.includes(valor)) {
      this.metodosPagoSeleccionados = this.metodosPagoSeleccionados.filter(m => m !== valor);
    } else {
      this.metodosPagoSeleccionados = [...this.metodosPagoSeleccionados, valor];
    }
  }

  estaMetodoPagoSeleccionado(valor: string): boolean
  {
    return this.metodosPagoSeleccionados.includes(valor);
  }

  aplicarFiltros()
  {
    const tiposFiltro = this.comprobantesSeleccionados.length === 3 ? [] : this.comprobantesSeleccionados;
    const pagosFiltro = this.metodosPagoSeleccionados.length === 3 ? [] : this.metodosPagoSeleccionados;
    const usuariosFiltro =
      this.listaUsuarios().length > 0 && this.usuariosSeleccionados.length === this.listaUsuarios().length
        ? []
        : this.usuariosSeleccionados;

    const tieneFiltroFecha = Boolean(this.rangoFecha || this.fechaExacta);

    const sinFiltros =
      !tieneFiltroFecha &&
      tiposFiltro.length === 0 &&
      pagosFiltro.length === 0 &&
      usuariosFiltro.length === 0;

    if (sinFiltros)
      this.ventaService.obtenerVentas(0);
    else
    {
      const { fechaInicio, fechaFin } = this.calcularFechas();

      this.ventaService.filtrarVentas({
        rangoFecha: this.rangoFecha || this.fechaExacta,
        fechaInicio,
        fechaFin,
        tiposComprobante: tiposFiltro,
        metodosPago: pagosFiltro,
        usuarioIds: usuariosFiltro
      }, 0);
    }

    this.menuAbierto = false;
  }

  limpiarFiltros()
  {
    this.rangoFecha = '';
    this.fechaExacta = '';
    this.comprobantesSeleccionados = [];
    this.metodosPagoSeleccionados = [];
    this.usuariosSeleccionados = [];

    this.ventaService.obtenerVentas(0);
    this.menuAbierto = false;
  }

  private calcularFechas(): { fechaInicio: Date | null; fechaFin: Date | null }
  {
    //  Eligió una fecha exacta en el calendario (00:00:00 a 23:59:59 de ese día)
    if (this.fechaExacta)
    {
      return {
        fechaInicio: new Date(`${this.fechaExacta}T00:00:00`),
        fechaFin: new Date(`${this.fechaExacta}T23:59:59.999`)
      };
    }

    //Eligió un botón rápido
    if (!this.rangoFecha) return { fechaInicio: null, fechaFin: null };

    const hoy = new Date();
    const fechaInicio = new Date();
    const fechaFin = new Date();
    fechaFin.setHours(23, 59, 59, 999);

    switch (this.rangoFecha) {
      case 'hoy':
        fechaInicio.setHours(0, 0, 0, 0);
        break;
      case 'ayer':
        fechaInicio.setDate(hoy.getDate() - 1);
        fechaInicio.setHours(0, 0, 0, 0);
        fechaFin.setDate(hoy.getDate() - 1);
        fechaFin.setHours(23, 59, 59, 999);
        break;
      case 'semana':
        fechaInicio.setDate(hoy.getDate() - 7);
        fechaInicio.setHours(0, 0, 0, 0);
        break;
      case 'mes':
        fechaInicio.setDate(hoy.getDate() - 30);
        fechaInicio.setHours(0, 0, 0, 0);
        break;
    }

    return { fechaInicio, fechaFin };
  }

}
