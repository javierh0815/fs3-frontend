import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { UsuarioService } from './usuario';
import { environment } from '../../../environments/environment';
import { Usuario } from '../models/usuario.model';

describe('UsuarioService', () => {
  let service: UsuarioService;
  let httpMock: HttpTestingController;
  const apiUrl = `${environment.userApiUrl}/usuarios`;

  const usuarioMock: Usuario = {
    idUsuario: 1,
    codUsuario: 1001,
    nombreUsuario: 'Carlos',
    correoUsuario: 'carlos@foro.cl',
    rolUsuario: 'USUARIO',
    flagActivo: true
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), UsuarioService]
    });

    service = TestBed.inject(UsuarioService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('debe obtener todos los usuarios (GET)', () => {
    service.getAll().subscribe((usuarios) => {
      expect(usuarios.length).toBe(1);
      expect(usuarios[0]).toEqual(usuarioMock);
    });

    const req = httpMock.expectOne(apiUrl);
    expect(req.request.method).toBe('GET');
    req.flush([usuarioMock]);
  });

  it('debe obtener un usuario por ID y por código', () => {
    service.getById(1).subscribe((u) => expect(u).toEqual(usuarioMock));
    const reqId = httpMock.expectOne(`${apiUrl}/1`);
    expect(reqId.request.method).toBe('GET');
    reqId.flush(usuarioMock);

    service.getByCodUsuario(1001).subscribe((u) => expect(u).toEqual(usuarioMock));
    const reqCod = httpMock.expectOne(`${apiUrl}/codigo/1001`);
    expect(reqCod.request.method).toBe('GET');
    reqCod.flush(usuarioMock);
  });

  it('debe crear, actualizar y eliminar un usuario', () => {
    service.create(usuarioMock).subscribe((u) => expect(u).toEqual(usuarioMock));
    const reqPost = httpMock.expectOne(apiUrl);
    expect(reqPost.request.method).toBe('POST');
    reqPost.flush(usuarioMock);

    service.update(1, usuarioMock).subscribe((u) => expect(u).toEqual(usuarioMock));
    const reqPut = httpMock.expectOne(`${apiUrl}/1`);
    expect(reqPut.request.method).toBe('PUT');
    reqPut.flush(usuarioMock);

    service.delete(1).subscribe();
    const reqDel = httpMock.expectOne(`${apiUrl}/1`);
    expect(reqDel.request.method).toBe('DELETE');
    reqDel.flush(null);
  });
});