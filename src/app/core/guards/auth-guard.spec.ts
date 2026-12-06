import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, Router, RouterStateSnapshot, UrlTree, provideRouter } from '@angular/router';
import { vi } from 'vitest';
import { authGuard } from './auth-guard';
import { AuthService } from '../services/auth';

describe('authGuard', () => {
  let authServiceMock: { estaAutenticado: ReturnType<typeof vi.fn> };
  let router: Router;

  const routeMock = {} as ActivatedRouteSnapshot;
  const stateMock = { url: '/perfil' } as RouterStateSnapshot;

  beforeEach(() => {
    authServiceMock = {
      estaAutenticado: vi.fn()
    };

    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        { provide: AuthService, useValue: authServiceMock }
      ]
    });

    router = TestBed.inject(Router);
  });

  it('debe permitir el acceso (true) cuando el usuario está autenticado', () => {
    authServiceMock.estaAutenticado.mockReturnValue(true);

    const resultado = TestBed.runInInjectionContext(() => authGuard(routeMock, stateMock));

    expect(resultado).toBe(true);
  });

  it('debe redirigir a /login (UrlTree) cuando el usuario no está autenticado', () => {
    authServiceMock.estaAutenticado.mockReturnValue(false);

    const resultado = TestBed.runInInjectionContext(() => authGuard(routeMock, stateMock));

    expect(resultado instanceof UrlTree).toBe(true);
    expect(router.serializeUrl(resultado as UrlTree)).toBe('/login');
  });
});