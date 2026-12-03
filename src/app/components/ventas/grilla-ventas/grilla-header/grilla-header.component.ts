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
  comprobantesSeleccionados: string[] = [];
  usuariosSeleccionados: string[] = [];

  opcionesComprobante = [
    { valor: 'NOTA_VENTA', etiqueta: 'Nota de Venta' },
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
  }

  toggleFiltros() {this.menuAbierto = !this.menuAbierto;}

  seleccionarFecha(rango: string)
  {
    // Si vuelve a hacer clic en el mismo botón, lo desmarca
    this.rangoFecha = this.rangoFecha === rango ? '' : rango;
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
    // Si se marca los 3 comprobantes o todos los usuarios, no hace falta mandar ese filtro
    const tiposFiltro = this.comprobantesSeleccionados.length === 3 ? [] : this.comprobantesSeleccionados;

    const pagosFiltro = this.metodosPagoSeleccionados.length === 3 ? [] : this.metodosPagoSeleccionados;

    const usuariosFiltro = this.listaUsuarios().length > 0 && this.usuariosSeleccionados.length === this.listaUsuarios().length ? [] : this.usuariosSeleccionados;

    const sinFiltros = !this.rangoFecha &&tiposFiltro.length === 0 && pagosFiltro.length === 0 && usuariosFiltro.length === 0;

    if (sinFiltros)
      this.ventaService.obtenerVentas(0);
    else
    {
      const { fechaInicio, fechaFin } = this.calcularFechas(this.rangoFecha);

      this.ventaService.filtrarVentas({
        rangoFecha: this.rangoFecha,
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
    this.comprobantesSeleccionados = [];
    this.metodosPagoSeleccionados = [];
    this.usuariosSeleccionados = [];

    this.ventaService.obtenerVentas(0);
    this.menuAbierto = false;
  }

  private calcularFechas(rango: string): { fechaInicio: Date | null; fechaFin: Date | null }
  {
    if (!rango) return { fechaInicio: null, fechaFin: null };

    const hoy = new Date();
    const fechaInicio = new Date();
    const fechaFin = new Date();
    fechaFin.setHours(23, 59, 59, 999);

    switch (rango) {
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
