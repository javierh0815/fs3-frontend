import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ForoService } from './foro';
import { environment } from '../../../environments/environment';
import { Categoria, Comentario, Tema } from '../models/foro.model';

describe('ForoService', () => {
  let service: ForoService;
  let httpMock: HttpTestingController;
  const apiUrl = environment.threadsApiUrl;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), ForoService]
    });

    service = TestBed.inject(ForoService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('debe ejecutar el CRUD de categorías', () => {
    const cat: Categoria = { idCategoria: 1, nombreCategoria: 'Angular' };

    service.getCategorias().subscribe((res) => expect(res).toEqual([cat]));
    httpMock.expectOne(`${apiUrl}/categorias`).flush([cat]);

    service.getCategoriaById(1).subscribe((res) => expect(res).toEqual(cat));
    httpMock.expectOne(`${apiUrl}/categorias/1`).flush(cat);

    service.crearCategoria(cat).subscribe((res) => expect(res).toEqual(cat));
    const reqPost = httpMock.expectOne(`${apiUrl}/categorias`);
    expect(reqPost.request.method).toBe('POST');
    reqPost.flush(cat);

    service.actualizarCategoria(1, cat).subscribe((res) => expect(res).toEqual(cat));
    const reqPut = httpMock.expectOne(`${apiUrl}/categorias/1`);
    expect(reqPut.request.method).toBe('PUT');
    reqPut.flush(cat);

    service.eliminarCategoria(1).subscribe();
    const reqDel = httpMock.expectOne(`${apiUrl}/categorias/1`);
    expect(reqDel.request.method).toBe('DELETE');
    reqDel.flush(null);
  });

  it('debe ejecutar las operaciones de temas', () => {
    const tema: Tema = { idTema: 10, titulo: 'Vitest en Angular', codUsuario: 1001, idCategoria: 1 };

    service.getTemas().subscribe((res) => expect(res).toEqual([tema]));
    httpMock.expectOne(`${apiUrl}/temas`).flush([tema]);

    service.getTemaById(10).subscribe((res) => expect(res).toEqual(tema));
    httpMock.expectOne(`${apiUrl}/temas/10`).flush(tema);

    service.getTemasByCategoria(1).subscribe((res) => expect(res).toEqual([tema]));
    httpMock.expectOne(`${apiUrl}/temas/categoria/1`).flush([tema]);

    service.crearTema(tema).subscribe((res) => expect(res).toEqual(tema));
    const reqPost = httpMock.expectOne(`${apiUrl}/temas`);
    expect(reqPost.request.method).toBe('POST');
    reqPost.flush(tema);

    service.actualizarTema(10, tema).subscribe((res) => expect(res).toEqual(tema));
    const reqPut = httpMock.expectOne(`${apiUrl}/temas/10`);
    expect(reqPut.request.method).toBe('PUT');
    reqPut.flush(tema);

    service.eliminarTema(10).subscribe();
    const reqDel = httpMock.expectOne(`${apiUrl}/temas/10`);
    expect(reqDel.request.method).toBe('DELETE');
    reqDel.flush(null);
  });

  it('debe ejecutar las operaciones de comentarios', () => {
    const comentario: Comentario = { idComentario: 100, contenido: 'Buen post', codUsuario: 1001, idTema: 10 };

    service.getComentariosByTema(10).subscribe((res) => expect(res).toEqual([comentario]));
    httpMock.expectOne(`${apiUrl}/comentarios/tema/10`).flush([comentario]);

    service.crearComentario(comentario).subscribe((res) => expect(res).toEqual(comentario));
    const reqPost = httpMock.expectOne(`${apiUrl}/comentarios`);
    expect(reqPost.request.method).toBe('POST');
    reqPost.flush(comentario);

    service.eliminarComentario(100).subscribe();
    const reqDel = httpMock.expectOne(`${apiUrl}/comentarios/100`);
    expect(reqDel.request.method).toBe('DELETE');
    reqDel.flush(null);
  });
});