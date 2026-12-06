import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { of, throwError } from 'rxjs';
import { vi } from 'vitest';
import { RegistroComponent } from './registro';
import { UsuarioService } from '../../../core/services/usuario';

describe('RegistroComponent', () => {
  let usuarioServiceMock: { create: ReturnType<typeof vi.fn> };
  let router: Router;

  beforeEach(async () => {
    usuarioServiceMock = {
      create: vi.fn()
    };

    await TestBed.configureTestingModule({
      imports: [RegistroComponent],
      providers: [
        provideRouter([]),
        { provide: UsuarioService, useValue: usuarioServiceMock }
      ]
    }).compileComponents();

    router = TestBed.inject(Router);
  });

  it('debe validar correctamente los indicadores de fortaleza de contraseña', () => {
    const fixture = TestBed.createComponent(RegistroComponent);
    const component = fixture.componentInstance;

    component.registroForm.controls.passwordUsuario.setValue('abc');
    expect(component.tieneMinimo).toBe(false);
    expect(component.tieneLetrasYNumeros).toBe(false);
    expect(component.tieneEspecial).toBe(false);

    component.registroForm.controls.passwordUsuario.setValue('Segura123!');
    expect(component.tieneMinimo).toBe(true);
    expect(component.tieneMaximo).toBe(true);
    expect(component.tieneLetrasYNumeros).toBe(true);
    expect(component.tieneEspecial).toBe(true);
  });

  it('debe registrar usuario con flagActivo true y redirigir a /login tras el timeout', () => {
    vi.useFakeTimers();
    const navigateSpy = vi.spyOn(router, 'navigate').mockResolvedValue(true);
    usuarioServiceMock.create.mockReturnValue(of({ idUsuario: 1 }));

    const fixture = TestBed.createComponent(RegistroComponent);
    const component = fixture.componentInstance;

    component.registroForm.setValue({
      nombreUsuario: 'NuevoUser',
      correoUsuario: 'nuevo@foro.cl',
      passwordUsuario: 'Segura123!',
      rolUsuario: 'USUARIO'
    });

    component.onSubmit();

    expect(usuarioServiceMock.create).toHaveBeenCalledWith({
      nombreUsuario: 'NuevoUser',
      correoUsuario: 'nuevo@foro.cl',
      passwordUsuario: 'Segura123!',
      rolUsuario: 'USUARIO',
      flagActivo: true
    });
    expect(component.exitoMsg()).toContain('Cuenta creada con éxito');

    vi.advanceTimersByTime(1500);
    expect(navigateSpy).toHaveBeenCalledWith(['/login']);
    vi.useRealTimers();
  });

  it('debe capturar error del servidor en errorMsg', () => {
    usuarioServiceMock.create.mockReturnValue(
      throwError(() => new HttpErrorResponse({ error: { mensaje: 'El correo ya existe' }, status: 409 }))
    );

    const fixture = TestBed.createComponent(RegistroComponent);
    const component = fixture.componentInstance;

    component.registroForm.setValue({
      nombreUsuario: 'NuevoUser',
      correoUsuario: 'nuevo@foro.cl',
      passwordUsuario: 'Segura123!',
      rolUsuario: 'USUARIO'
    });

    component.onSubmit();

    expect(component.errorMsg()).toBe('El correo ya existe');
  });
});