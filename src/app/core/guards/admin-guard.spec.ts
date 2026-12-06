import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, Router, RouterStateSnapshot, UrlTree, provideRouter } from '@angular/router';
import { vi } from 'vitest';
import { adminGuard } from './admin-guard';
import { AuthService } from '../services/auth';

describe('adminGuard', () => {
  let authServiceMock: {
    estaAutenticado: ReturnType<typeof vi.fn>;
    esAdminOModerador: ReturnType<typeof vi.fn>;
  };
  let router: Router;

  const routeMock = {} as ActivatedRouteSnapshot;
  const stateMock = { url: '/admin' } as RouterStateSnapshot;

  beforeEach(() => {
    authServiceMock = {
      estaAutenticado: vi.fn(),
      esAdminOModerador: vi.fn()
    };

    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        { provide: AuthService, useValue: authServiceMock }
      ]
    });

    router = TestBed.inject(Router);
  });

  it('debe permitir el acceso (true) si está autenticado y es ADMIN o MODERADOR', () => {
    authServiceMock.estaAutenticado.mockReturnValue(true);
    authServiceMock.esAdminOModerador.mockReturnValue(true);

    const resultado = TestBed.runInInjectionContext(() => adminGuard(routeMock, stateMock));

    expect(resultado).toBe(true);
  });

  it('debe redirigir a /categorias si está autenticado pero no tiene rol administrativo', () => {
    authServiceMock.estaAutenticado.mockReturnValue(true);
    authServiceMock.esAdminOModerador.mockReturnValue(false);

    const resultado = TestBed.runInInjectionContext(() => adminGuard(routeMock, stateMock));

    expect(resultado instanceof UrlTree).toBe(true);
    expect(router.serializeUrl(resultado as UrlTree)).toBe('/categorias');
  });

  it('debe redirigir a /categorias si no está autenticado', () => {
    authServiceMock.estaAutenticado.mockReturnValue(false);
    authServiceMock.esAdminOModerador.mockReturnValue(false);

    const resultado = TestBed.runInInjectionContext(() => adminGuard(routeMock, stateMock));

    expect(resultado instanceof UrlTree).toBe(true);
    expect(router.serializeUrl(resultado as UrlTree)).toBe('/categorias');
  });
});