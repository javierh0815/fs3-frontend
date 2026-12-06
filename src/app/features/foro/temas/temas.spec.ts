import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';
import { vi } from 'vitest';
import { TemasComponent } from './temas';
import { ForoService } from '../../../core/services/foro';
import { AuthService } from '../../../core/services/auth';

describe('TemasComponent', () => {
  let foroServiceMock: {
    getCategoriaById: ReturnType<typeof vi.fn>;
    getTemasByCategoria: ReturnType<typeof vi.fn>;
    crearTema: ReturnType<typeof vi.fn>;
    eliminarTema: ReturnType<typeof vi.fn>;
  };
  let authServiceMock: {
    getUsuarioActual: ReturnType<typeof vi.fn>;
    estaAutenticado: ReturnType<typeof vi.fn>;
    esAdminOModerador: ReturnType<typeof vi.fn>;
  };

  beforeEach(async () => {
    foroServiceMock = {
      getCategoriaById: vi.fn().mockReturnValue(of({ idCategoria: 3, nombreCategoria: 'Arquitectura' })),
      getTemasByCategoria: vi.fn().mockReturnValue(
        of([{ idTema: 20, titulo: 'Microservicios con Spring', codUsuario: 1001, idCategoria: 3 }])
      ),
      crearTema: vi.fn().mockReturnValue(of({ idTema: 21 })),
      eliminarTema: vi.fn().mockReturnValue(of(void 0))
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
      imports: [TemasComponent],
      providers: [
        provideRouter([]),
        { provide: ForoService, useValue: foroServiceMock },
        { provide: AuthService, useValue: authServiceMock },
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: {
              paramMap: {
                get: (key: string) => (key === 'idCategoria' ? '3' : null)
              }
            }
          }
        }
      ]
    }).compileComponents();
  });

  it('debe cargar la categoría y sus temas al iniciar', () => {
    const fixture = TestBed.createComponent(TemasComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component.idCategoria).toBe(3);
    expect(component.categoria()?.nombreCategoria).toBe('Arquitectura');
    expect(component.temas().length).toBe(1);
    expect(component.cargando()).toBe(false);
  });

  it('debe mostrar errorMsg si falla la carga de temas', () => {
    foroServiceMock.getTemasByCategoria.mockReturnValue(throwError(() => new Error('Error HTTP')));

    const fixture = TestBed.createComponent(TemasComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component.cargando()).toBe(false);
    expect(component.errorMsg()).toBe('Error al cargar los temas de esta categoría.');
  });

  it('debe crear un tema válido y limpiar el formulario', () => {
    const fixture = TestBed.createComponent(TemasComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    component.temaForm.setValue({ titulo: 'Nuevo hilo sobre Vitest' });
    component.crearTema();

    expect(foroServiceMock.crearTema).toHaveBeenCalledWith({
      titulo: 'Nuevo hilo sobre Vitest',
      codUsuario: 1001,
      idCategoria: 3
    });
    expect(component.temaForm.controls.titulo.value).toBe('');
  });

  it('debe mostrar error si no existe codUsuario en la sesión al crear tema', () => {
    authServiceMock.getUsuarioActual.mockReturnValue(null);

    const fixture = TestBed.createComponent(TemasComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    component.temaForm.setValue({ titulo: 'Intento sin sesión' });
    component.crearTema();

    expect(component.errorMsg()).toBe('No se encontró el código de usuario en la sesión.');
    expect(foroServiceMock.crearTema).not.toHaveBeenCalled();
  });

  it('debe eliminar un tema cuando el usuario confirma', () => {
    vi.spyOn(window, 'confirm').mockReturnValue(true);

    const fixture = TestBed.createComponent(TemasComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    component.eliminarTema(20);

    expect(foroServiceMock.eliminarTema).toHaveBeenCalledWith(20);
  });
});