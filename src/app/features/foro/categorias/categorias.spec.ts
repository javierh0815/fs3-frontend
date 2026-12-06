import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';
import { vi } from 'vitest';
import { CategoriasComponent } from './categorias';
import { ForoService } from '../../../core/services/foro';

describe('CategoriasComponent', () => {
  let foroServiceMock: { getCategorias: ReturnType<typeof vi.fn> };

  beforeEach(async () => {
    foroServiceMock = {
      getCategorias: vi.fn()
    };

    await TestBed.configureTestingModule({
      imports: [CategoriasComponent],
      providers: [
        provideRouter([]),
        { provide: ForoService, useValue: foroServiceMock }
      ]
    }).compileComponents();
  });

  it('debe cargar las categorías al iniciar y actualizar el estado', () => {
    const categoriasMock = [
      { idCategoria: 1, nombreCategoria: 'Angular' },
      { idCategoria: 2, nombreCategoria: 'Spring Boot' }
    ];
    foroServiceMock.getCategorias.mockReturnValue(of(categoriasMock));

    const fixture = TestBed.createComponent(CategoriasComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component.cargando()).toBe(false);
    expect(component.categorias().length).toBe(2);
    expect(component.errorMsg()).toBe('');
  });

  it('debe manejar error al cargar categorías y mostrar errorMsg', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    foroServiceMock.getCategorias.mockReturnValue(throwError(() => new Error('Error de red')));

    const fixture = TestBed.createComponent(CategoriasComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component.cargando()).toBe(false);
    expect(component.errorMsg()).toContain('No se pudieron cargar las categorías');
  });
});