import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { AuthService, LoginResponse } from './auth';
import { environment } from '../../../environments/environment';
import { LoginRequest, Usuario } from '../models/usuario.model';

describe('AuthService', () => {
  let service: AuthService;
  let httpMock: HttpTestingController;
  const apiUrl = `${environment.userApiUrl}/usuarios`;

  const usuarioMock: Usuario = {
    idUsuario: 1,
    codUsuario: 1001,
    nombreUsuario: 'Ana Admin',
    correoUsuario: 'ana@foro.cl',
    rolUsuario: 'ADMIN',
    flagActivo: true
  };

  beforeEach(() => {
    localStorage.clear();

    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), AuthService]
    });

    service = TestBed.inject(AuthService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
    localStorage.clear();
  });

  it('debe iniciar sesión y guardar el usuario en localStorage', () => {
    const credenciales: LoginRequest = {
      correoUsuario: 'ana@foro.cl',
      passwordUsuario: '123456'
    };
    const respuestaMock: LoginResponse = {
      mensaje: 'Login exitoso',
      usuario: usuarioMock
    };

    service.login(credenciales).subscribe((res) => {
      expect(res).toEqual(respuestaMock);
      expect(service.estaAutenticado()).toBe(true);
      expect(service.getUsuarioActual()?.nombreUsuario).toBe('Ana Admin');
    });

    const req = httpMock.expectOne(`${apiUrl}/login`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(credenciales);
    req.flush(respuestaMock);
  });

  it('debe registrar un nuevo usuario mediante POST', () => {
    service.registrar(usuarioMock).subscribe((res) => {
      expect(res).toEqual(usuarioMock);
    });

    const req = httpMock.expectOne(apiUrl);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(usuarioMock);
    req.flush(usuarioMock);
  });

  it('debe limpiar localStorage y marcar como no autenticado en logout', () => {
    localStorage.setItem('foro_usuario_activo', JSON.stringify(usuarioMock));
    expect(service.estaAutenticado()).toBe(true);

    service.logout();

    expect(service.estaAutenticado()).toBe(false);
    expect(service.getUsuarioActual()).toBeNull();
  });

  it('debe identificar correctamente roles ADMIN y MODERADOR', () => {
    expect(service.esAdminOModerador()).toBe(false);

    localStorage.setItem('foro_usuario_activo', JSON.stringify(usuarioMock));
    expect(service.esAdminOModerador()).toBe(true);

    localStorage.setItem(
      'foro_usuario_activo',
      JSON.stringify({ ...usuarioMock, rolUsuario: 'MODERADOR' })
    );
    expect(service.esAdminOModerador()).toBe(true);

    localStorage.setItem(
      'foro_usuario_activo',
      JSON.stringify({ ...usuarioMock, rolUsuario: 'USUARIO' })
    );
    expect(service.esAdminOModerador()).toBe(false);
  });
});