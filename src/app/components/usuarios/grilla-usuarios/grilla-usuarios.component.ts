import { Component, inject, OnInit } from '@angular/core';
import { Usuario, UsuarioService } from '../../../services/usuario.service';
import { Validators } from '@angular/forms';
import { NgClass } from '@angular/common';
import { AuthService } from '../../../services/auth.service';

@Component({
  imports: [
    NgClass
  ],
  selector: 'app-grilla-usuarios',
  styleUrl: './grilla-usuarios.component.css',
  templateUrl: './grilla-usuarios.component.html',
})
export class GrillaUsuariosComponent implements OnInit {

  private usuarioService = inject(UsuarioService);
  usuarios = this.usuarioService.usuarios; // El signal con la lista de usuarios
  private authService = inject(AuthService);
  usuarioRegistrado: string = ''
  rolUsuario = this.authService.usuarioRol;

  ngOnInit()
  {
    this.usuarioService.obtenerUsuarios();
    this.usuarioRegistrado = this.authService.obtenerUsernameLogueado();
  }

  seleccionarParaEdicion(usuario: Usuario)
  {
    // enviamos el usuario seleccionado para editar
    this.usuarioService.usuarioSeleccionado.set(usuario);
  }

  destruirUsuario(id: string)
  {
    this.usuarioService.destruirUsuario(id);
  }

  suspenderUsuario(id: string)
  {
    this.usuarioService.suspenderUsuario(id);
  }

  activarUsuario(id:string)
  {
    this.usuarioService.activarUsuario(id);
  }


}
