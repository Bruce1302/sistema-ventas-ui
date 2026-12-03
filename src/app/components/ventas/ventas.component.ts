import { Component } from '@angular/core';
import { SidebarMenuComponent } from '../shared/sidebar-menu/sidebar-menu.component';
import { GrillaVentasComponent } from './grilla-ventas/grilla-ventas.component';

@Component({
  imports: [
    SidebarMenuComponent,
    GrillaVentasComponent
  ],
  selector: 'app-ventas',
  styleUrl: './ventas.component.css',
  templateUrl: './ventas.component.html',
})
export class VentasComponent {

}
