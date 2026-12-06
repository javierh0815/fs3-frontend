import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';
import { vi } from 'vitest';
import { LoginComponent } from './login';
import { AuthService } from '../../../core/services/auth';

describe('LoginComponent', () => {
  let authServiceMock: { login: ReturnType<typeof vi.fn> };
  let router: Router;

  beforeEach(async () => {
    authServiceMock = {
      login: vi.fn()
    };

    await TestBed.configureTestingModule({
      imports: [LoginComponent],
      providers: [
        provideRouter([]),
        { provide: AuthService, useValue: authServiceMock }
      ]
    }).compileComponents();

    router = TestBed.inject(Router);
  });

  it('no debe llamar a AuthService.login si el formulario es inválido', () => {
    const fixture = TestBed.createComponent(LoginComponent);
    const component = fixture.componentInstance;

    component.onSubmit();

    expect(component.loginForm.invalid).toBe(true);
    expect(authServiceMock.login).not.toHaveBeenCalled();
  });

  it('debe iniciar sesión y navegar a /categorias cuando las credenciales son válidas', () => {
    const navigateSpy = vi.spyOn(router, 'navigate').mockResolvedValue(true);
    authServiceMock.login.mockReturnValue(
      of({ mensaje: 'OK', usuario: { idUsuario: 1, nombreUsuario: 'Ana', correoUsuario: 'ana@foro.cl', rolUsuario: 'USUARIO' } })
    );

    const fixture = TestBed.createComponent(LoginComponent);
    const component = fixture.componentInstance;

    component.loginForm.setValue({
      correoUsuario: 'ana@foro.cl',
      passwordUsuario: 'Abcd1234!'
    });

    component.onSubmit();

    expect(authServiceMock.login).toHaveBeenCalledWith({
      correoUsuario: 'ana@foro.cl',
      passwordUsuario: 'Abcd1234!'
    });
    expect(component.cargando()).toBe(false);
    expect(navigateSpy).toHaveBeenCalledWith(['/categorias']);
  });

  it('debe mostrar errorMsg cuando AuthService.login falla', () => {
    authServiceMock.login.mockReturnValue(
      throwError(() => ({ error: { mensaje: 'Contraseña incorrecta' } }))
    );

    const fixture = TestBed.createComponent(LoginComponent);
    const component = fixture.componentInstance;

    component.loginForm.setValue({
      correoUsuario: 'ana@foro.cl',
      passwordUsuario: 'Wrong123!'
    });

    component.onSubmit();

    expect(component.cargando()).toBe(false);
    expect(component.errorMsg()).toBe('Contraseña incorrecta');
  });
});