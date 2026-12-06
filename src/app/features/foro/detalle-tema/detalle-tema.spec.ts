import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';
import { vi } from 'vitest';
import { DetalleTemaComponent } from './detalle-tema';
import { ForoService } from '../../../core/services/foro';
import { AuthService } from '../../../core/services/auth';

describe('DetalleTemaComponent', () => {
  let foroServiceMock: {
    getTemaById: ReturnType<typeof vi.fn>;
    getComentariosByTema: ReturnType<typeof vi.fn>;
    crearComentario: ReturnType<typeof vi.fn>;
    eliminarComentario: ReturnType<typeof vi.fn>;
  };
  let authServiceMock: {
    getUsuarioActual: ReturnType<typeof vi.fn>;
    estaAutenticado: ReturnType<typeof vi.fn>;
    esAdminOModerador: ReturnType<typeof vi.fn>;
  };

  beforeEach(async () => {
    foroServiceMock = {
      getTemaById: vi.fn().mockReturnValue(
        of({ idTema: 10, titulo: 'Hilo de prueba', codUsuario: 1001, idCategoria: 1 })
      ),
      getComentariosByTema: vi.fn().mockReturnValue(
        of([{ idComentario: 100, contenido: 'Primer comentario', codUsuario: 1001, idTema: 10 }])
      ),
      crearComentario: vi.fn().mockReturnValue(of({ idComentario: 101 })),
      eliminarComentario: vi.fn().mockReturnValue(of(void 0))
    };

    authServiceMock = {
      getUsuarioActual: vi.fn().mockReturnValue({
        idUsuario: 1,
        codUsuario: 1001,
        nombreUsuario: 'Carlos',
        rolUsuario: 'USUARIO'
      }),
      estaAutenticado: vi.fn().mockReturnValue(true),
      esAdminOModerador: vi.fn().mockReturnValue(false)
    };

    await TestBed.configureTestingModule({
      imports: [DetalleTemaComponent],
      providers: [
        provideRouter([]),
        { provide: ForoService, useValue: foroServiceMock },
        { provide: AuthService, useValue: authServiceMock },
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: {
              paramMap: {
                get: (key: string) => (key === 'idTema' ? '10' : null)
              }
            }
          }
        }
      ]
    }).compileComponents();
  });

  it('debe cargar el tema y sus comentarios al iniciar', () => {
    const fixture = TestBed.createComponent(DetalleTemaComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component.idTema).toBe(10);
    expect(component.tema()?.titulo).toBe('Hilo de prueba');
    expect(component.comentarios().length).toBe(1);
    expect(component.cargando()).toBe(false);
  });

  it('debe publicar un comentario válido y recargar el detalle', () => {
    const fixture = TestBed.createComponent(DetalleTemaComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    component.comentarioForm.setValue({ contenido: 'Nuevo aporte al hilo' });
    component.publicarComentario();

    expect(foroServiceMock.crearComentario).toHaveBeenCalledWith({
      contenido: 'Nuevo aporte al hilo',
      codUsuario: 1001,
      idTema: 10
    });
    expect(component.comentarioForm.controls.contenido.value).toBe('');
  });

  it('debe mostrar error si no hay sesión válida al comentar', () => {
    authServiceMock.getUsuarioActual.mockReturnValue(null);

    const fixture = TestBed.createComponent(DetalleTemaComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    component.comentarioForm.setValue({ contenido: 'Intento sin sesión' });
    component.publicarComentario();

    expect(component.errorMsg()).toBe('Sesión inválida para comentar.');
    expect(foroServiceMock.crearComentario).not.toHaveBeenCalled();
  });

  it('debe eliminar comentario cuando el usuario confirma', () => {
    vi.spyOn(window, 'confirm').mockReturnValue(true);

    const fixture = TestBed.createComponent(DetalleTemaComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    component.eliminarComentario(100);

    expect(foroServiceMock.eliminarComentario).toHaveBeenCalledWith(100);
  });
});
