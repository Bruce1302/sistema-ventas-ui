import {Component, inject, OnInit, signal} from '@angular/core';
import { FormControl, FormsModule, ReactiveFormsModule } from '@angular/forms';
import {debounceTime, distinctUntilChanged} from 'rxjs';
import {Producto} from '../../productos/productos.component';
import {ProductoService} from '../../../services/producto.service';
import {PageResponse} from '../../../models/pagination.model';
import { CategoriaService } from '../../../services/categoria.service';
import { NgClass } from '@angular/common';

@Component({
  imports: [
    ReactiveFormsModule,
    FormsModule,
    NgClass
  ],
  selector: 'app-barra-buscar',
  styleUrl: './barra-buscar.component.css',
  templateUrl: './barra-buscar.component.html',
})
export class BarraBuscarComponent implements OnInit {

  buscador = new FormControl('');
  private productoService = inject(ProductoService);
  private categoriaService = inject(CategoriaService);
  listaCategorias = this.categoriaService.categorias;

  menuAbierto: boolean = false;
  categoriasSeleccionadas: string[] = []

  nivelesStockSeleccionados: string[] = [];
  stockMayorA: number | null = null;
  stockMenorA: number | null = null;

  filtrosActivos = this.productoService.filtrosActivos;

  //productosPaginados = this.productoService.productosPaginados;

  onStockCheckboxChange(event: Event) {
    const checkbox = event.target as HTMLInputElement;
    const nivel = checkbox.value; // 'BAJO' | 'MEDIO' | 'ALTO'

    if (checkbox.checked)
    {
      if (!this.nivelesStockSeleccionados.includes(nivel))
        this.nivelesStockSeleccionados.push(nivel);
    }
    else
      this.nivelesStockSeleccionados = this.nivelesStockSeleccionados.filter(n => n !== nivel);


    // Exclusión mutua: si toca checks, se limpian los inputs
    if (this.nivelesStockSeleccionados.length > 0)
    {
      this.stockMayorA = null;
      this.stockMenorA = null;
    }
  }

  estaNivelStockSeleccionado(nivel: string): boolean
  {
    return this.nivelesStockSeleccionados.includes(nivel);
  }

  onRangoStockChange()
  {
    if (this.stockMayorA !== null || this.stockMenorA !== null)
      this.nivelesStockSeleccionados = [];
  }

  ngOnInit()
  {
    this.buscarProductos();

    //Llamamos a las categorias
    this.categoriaService.obtenerCategorias();
  }

  //Abrimos y cerramos el menu de filtros
  toggleFiltros()
  {
    this.menuAbierto = !this.menuAbierto;
  }

  buscarProductos()
  {
    this.buscador.valueChanges.pipe(
    debounceTime(300),
    distinctUntilChanged()
    ).subscribe((texto) => {

    if (!texto || texto.trim() === '')
    {
      this.productoService.obtenerProductosPaginados(0);
      return;
    }

    this.productoService.buscarProductos(texto).subscribe({
      next: (respuesta) => {
        // En el Inventario guardamos la página entera (content + metadata de paginación)
        this.productoService.productosPaginados.set(respuesta);
      },
      error: (error) => console.error('Error en la búsqueda del Inventario:', error)
    });
    });
  }

  onCheckboxChange(event: Event)
  {
    const checkbox = event.target as HTMLInputElement;
    const categoriaId = checkbox.value;

    if (checkbox.checked)
    {
      if (!this.categoriasSeleccionadas.includes(categoriaId))
        this.categoriasSeleccionadas.push(categoriaId);
    }
    else
      this.categoriasSeleccionadas = this.categoriasSeleccionadas.filter(id => id !== categoriaId);

  }

  estaSeleccionada(id: string): boolean
  {
    return this.categoriasSeleccionadas.includes(id);
  }

  /*
  aplicarFiltros()
  {
    // Si la cantidad de seleccionados es igual al total de categorías existentes ya no se filtrara y se usa todos los productos
    if (this.categoriasSeleccionadas.length === this.listaCategorias().length)
    {
      this.productoService.obtenerProductosPaginados(0);
      this.menuAbierto = false;
      return;
    }

    // Si no están todas seleccionadas, pasamos los IDs indicados para filtrar
    this.productoService.filtrarPorCategorias(this.categoriasSeleccionadas);
    this.menuAbierto = false;
  }
*/
  aplicarFiltros()
  {
    // Validación rapida si ambos inputs tienen valor invertido
    if (this.stockMayorA !== null && this.stockMenorA !== null && this.stockMayorA > this.stockMenorA)
    {
      alert('El valor "Mayor a" no puede ser superior al valor "Menor a".');
      return;
    }

    //si marca todas las categorías o todos los niveles, no enviamos ese filtro
    const categoriasFiltro = this.categoriasSeleccionadas.length === this.listaCategorias().length ? [] : this.categoriasSeleccionadas;

    const nivelesFiltro =  this.nivelesStockSeleccionados.length === 3 ? [] : this.nivelesStockSeleccionados;

    const sinFiltros = categoriasFiltro.length === 0 && nivelesFiltro.length === 0 && this.stockMayorA === null && this.stockMenorA === null;

    if (sinFiltros)
      this.productoService.obtenerProductosPaginados(0);
    else
    {
      this.productoService.filtrarProductos({
        categorias: categoriasFiltro,
        nivelesStock: nivelesFiltro,
        stockMin: this.stockMayorA,
        stockMax: this.stockMenorA
      });
    }

    this.menuAbierto = false;
  }

  limpiarFiltros()
  {
    this.categoriasSeleccionadas = [];
    this.nivelesStockSeleccionados = [];
    this.stockMayorA = null;
    this.stockMenorA = null;

    this.productoService.obtenerProductosPaginados(0);
    this.menuAbierto = false;
  }
}
