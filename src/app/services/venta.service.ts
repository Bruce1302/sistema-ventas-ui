import { inject, Injectable, Service, signal } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { AuthService } from './auth.service';
import {PageResponse} from '../models/pagination.model';
import { environment } from '../../environments/environment';

export interface DetallesVenta
{
  productoId: string;
  cantidad: number;
}

export interface FiltrosVenta
{
  rangoFecha?: string;
  fechaInicio?: Date | null;
  fechaFin?: Date | null;
  tiposComprobante?: string[]; // ['NOTA_VENTA', 'BOLETA', 'FACTURA']
  metodosPago?: string[]; // ['EFECTIVO', 'YAPE_PLIN', 'TARJETA']
  usuarioIds?: string[];
}

export interface VentaRequest
{
  detalles: DetallesVenta[];
  // el ? significa que es campo opcional
  metodoPago?: 'EFECTIVO' | 'TARJETA' | 'YAPE_PLIN';
  tipoComprobante?: 'NOTA_VENTA' | 'BOLETA' | 'FACTURA';
  clienteTipoDoc?: string;
  clienteNumDoc?: string;
  clienteNombre?: string;
}

export interface VentaResponse
{
  id: string;
  total: number;
  detalles: DetalleVentaResponse[];
  cantidadProductosVendidos: number;
  fechaVenta: Date;
  tipoComprobante: string;
  usuarioId: string;
  usuarioUsername: string;
  metodoPago: string;
  serieNumero: string;
  externalId: string;
  estadoSunat: string;
  clienteNumDoc: string;
  clienteNombre: string;

}

export interface DetalleVentaResponse
{
  id: string;
  productoId: string;
  productoNombre: string;
  cantidad: number;
  precioUnitario: number;
  subTotal: number;

}

@Injectable(
  {
    providedIn: 'root'
  }
)

export class VentaService {

  private apiUrl = `${environment.apiUrl}/ventas`;

  private http = inject(HttpClient)

  ventasRealizadas = signal<PageResponse<VentaResponse> | null>(null);

  ticketParaImprimir = signal<VentaResponse | null>(null);

  filtrosActivos = signal<FiltrosVenta | null>(null);

  paginaActual = signal<number>(0);

  imprimirTicketInterno(venta: VentaResponse) {
    this.ticketParaImprimir.set(venta);

    // Damos 50ms para que Angular dibuje el @if del ticket antes de abrir el diálogo de impresión
    setTimeout(() => {
      window.print();
    }, 50);

    // Limpiamos el Signal al cerrar el cuadro de impresión
    window.onafterprint = () => {
      this.ticketParaImprimir.set(null);
    };
  }


  nuevaVenta(ventaRequest: VentaRequest, idempotencyKey?: string)
  {
    const headers: Record<string, string> = {};

    if (idempotencyKey)
      headers['X-Idempotency-Key'] = idempotencyKey;


    return this.http.post<VentaResponse>(this.apiUrl, ventaRequest, { headers });

  }

  descargarPdf(ventaId: string, formato: 'ticket' | 'a4' = 'ticket')
  {
    return this.http.get(`${this.apiUrl}/${ventaId}/pdf?formato=${formato}`, {
      responseType: 'blob'
    });
  }

  obtenerVentas(page: number)
  {
    this.filtrosActivos.set(null);

    this.http.get<PageResponse<VentaResponse>>(`${this.apiUrl}?page=${page}&size=10`).subscribe({
      next: (response: PageResponse<VentaResponse>) =>
      {
        this.ventasRealizadas.set(response);
        this.paginaActual.set(page);
        console.log("ventas cargadas con exito");
      },
      error: (error) =>
      {
        console.error("Error al obtener ventas:", error);
      }
    });
  }

  eliminarVenta(id: string)
  {
    return this.http.delete(`${this.apiUrl}/${id}`);
  }

  filtrarFecha(fechaInicio: Date, fechaFin: Date, page: number)
  {
    // Convertimos las fechas a formato ISO para Spring Boot
    const url = `${this.apiUrl}/filtrar?fechaInicio=${fechaInicio.toISOString()}&fechaFin=${fechaFin.toISOString()}&page=${page}&size=10`;

    this.http.get<PageResponse<VentaResponse>>(url).subscribe({
      next: (respuesta) =>
      {
        this.ventasRealizadas.set(respuesta);
        console.log(fechaInicio.toISOString());
        console.log(fechaFin.toISOString());
      },
      error: (error) => console.error('Error al filtrar ventas por fecha:', error)
    });

  }

  filtrarVentas(filtros: FiltrosVenta, page: number = 0)
  {
    this.filtrosActivos.set(filtros);

    const aLocalISO = (fecha: Date) => {
      const offset = fecha.getTimezoneOffset() * 60000;
      return new Date(fecha.getTime() - offset).toISOString().slice(0, 19);
    };

    let params = new HttpParams()
      .set('page', page.toString())
      .set('size', '10');

    if (filtros.fechaInicio)
      params = params.set('fechaInicio', aLocalISO(filtros.fechaInicio));

    if (filtros.fechaFin)
      params = params.set('fechaFin', aLocalISO(filtros.fechaFin));

    if (filtros.tiposComprobante?.length)
      params = params.set('tiposComprobante', filtros.tiposComprobante.join(','));

    if (filtros.metodosPago?.length)
      params = params.set('metodosPago', filtros.metodosPago.join(','));

    if (filtros.usuarioIds?.length)
      params = params.set('usuarioIds', filtros.usuarioIds.join(','));

    this.http.get<PageResponse<VentaResponse>>(`${this.apiUrl}/filtrar`, { params }).subscribe({
      next: (respuesta) => {
        this.ventasRealizadas.set(respuesta);
        this.paginaActual.set(page);
      },
      error: (error) => console.error('Error al filtrar ventas:', error)
    });
  }

  cargarPagina(page: number = this.paginaActual())
  {
    const filtros = this.filtrosActivos();

    if (filtros)
      this.filtrarVentas(filtros, page);
    else
      this.obtenerVentas(page);

  }

  reenviarVenta(id: string)
  {
    return this.http.post<VentaResponse>(`${this.apiUrl}/${id}/reenviar`, null);
  }




}
