import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { vi } from 'vitest';
import { NavbarComponent } from './navbar';
import { AuthService } from '../../../core/services/auth';

describe('NavbarComponent', () => {
  let authServiceMock: {
    estaAutenticado: ReturnType<typeof vi.fn>;
    esAdminOModerador: ReturnType<typeof vi.fn>;
    getUsuarioActual: ReturnType<typeof vi.fn>;
    logout: ReturnType<typeof vi.fn>;
  };
  let router: Router;

  beforeEach(async () => {
    authServiceMock = {
      estaAutenticado: vi.fn().mockReturnValue(true),
      esAdminOModerador: vi.fn().mockReturnValue(false),
      getUsuarioActual: vi.fn().mockReturnValue({
        nombreUsuario: 'Carlos',
        rolUsuario: 'USUARIO'
      }),
      logout: vi.fn()
    };

    await TestBed.configureTestingModule({
      imports: [NavbarComponent],
      providers: [
        provideRouter([]),
        { provide: AuthService, useValue: authServiceMock }
      ]
    }).compileComponents();

    router = TestBed.inject(Router);
  });

  it('debe crear el navbar y cerrar sesión redirigiendo a /login', () => {
    const navigateSpy = vi.spyOn(router, 'navigate').mockResolvedValue(true);
    const fixture = TestBed.createComponent(NavbarComponent);
    const component = fixture.componentInstance;

    component.cerrarSesion();

    expect(authServiceMock.logout).toHaveBeenCalled();
    expect(navigateSpy).toHaveBeenCalledWith(['/login']);
  });
});