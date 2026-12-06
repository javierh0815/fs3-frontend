import { TestBed } from '@angular/core/testing';
import { of, throwError } from 'rxjs';
import { vi } from 'vitest';
import { PanelAdminComponent } from './panel-admin';
import { ForoService } from '../../../core/services/foro';
import { UsuarioService } from '../../../core/services/usuario';

describe('PanelAdminComponent', () => {
  let foroServiceMock: {
    getCategorias: ReturnType<typeof vi.fn>;
    crearCategoria: ReturnType<typeof vi.fn>;
    eliminarCategoria: ReturnType<typeof vi.fn>;
  };
  let usuarioServiceMock: {
    getAll: ReturnType<typeof vi.fn>;
    delete: ReturnType<typeof vi.fn>;
  };

  beforeEach(async () => {
    foroServiceMock = {
      getCategorias: vi.fn().mockReturnValue(of([{ idCategoria: 1, nombreCategoria: 'General' }])),
      crearCategoria: vi.fn().mockReturnValue(of({ idCategoria: 2, nombreCategoria: 'DevOps' })),
      eliminarCategoria: vi.fn().mockReturnValue(of(void 0))
    };

    usuarioServiceMock = {
      getAll: vi.fn().mockReturnValue(
        of([{ idUsuario: 1, nombreUsuario: 'Admin', correoUsuario: 'admin@foro.cl', rolUsuario: 'ADMIN' }])
      ),
      delete: vi.fn().mockReturnValue(of(void 0))
    };

    await TestBed.configureTestingModule({
      imports: [PanelAdminComponent],
      providers: [
        { provide: ForoService, useValue: foroServiceMock },
        { provide: UsuarioService, useValue: usuarioServiceMock }
      ]
    }).compileComponents();
  });

  it('debe cargar categorías y usuarios al iniciar', () => {
    const fixture = TestBed.createComponent(PanelAdminComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component.categorias().length).toBe(1);
    expect(component.usuarios().length).toBe(1);
  });

  it('debe crear una categoría válida y limpiar el formulario', () => {
    const fixture = TestBed.createComponent(PanelAdminComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    component.categoriaForm.setValue({ nombreCategoria: 'DevOps' });
    component.crearCategoria();

    expect(foroServiceMock.crearCategoria).toHaveBeenCalledWith({ nombreCategoria: 'DevOps' });
    expect(component.mensaje()).toBe('Categoría creada correctamente.');
  });

  it('debe eliminar categoría y usuario tras confirmación', () => {
    vi.spyOn(window, 'confirm').mockReturnValue(true);

    const fixture = TestBed.createComponent(PanelAdminComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    component.eliminarCategoria(1);
    expect(foroServiceMock.eliminarCategoria).toHaveBeenCalledWith(1);
    expect(component.mensaje()).toBe('Categoría eliminada.');

    component.eliminarUsuario(1);
    expect(usuarioServiceMock.delete).toHaveBeenCalledWith(1);
    expect(component.mensaje()).toBe('Usuario eliminado.');
  });

  it('debe mostrar errorMsg si falla eliminarCategoria', () => {
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    foroServiceMock.eliminarCategoria.mockReturnValue(throwError(() => new Error('FK constraint')));

    const fixture = TestBed.createComponent(PanelAdminComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    component.eliminarCategoria(1);

    expect(component.errorMsg()).toContain('Error al eliminar categoría');
  });
});