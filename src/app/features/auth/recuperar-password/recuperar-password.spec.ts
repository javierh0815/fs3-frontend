import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { vi } from 'vitest';
import { RecuperarPasswordComponent } from './recuperar-password';
import { UsuarioService } from '../../../core/services/usuario';

describe('RecuperarPasswordComponent', () => {
  let usuarioServiceMock: {
    getAll: ReturnType<typeof vi.fn>;
    update: ReturnType<typeof vi.fn>;
  };
  let router: Router;

  beforeEach(async () => {
    usuarioServiceMock = {
      getAll: vi.fn(),
      update: vi.fn()
    };

    await TestBed.configureTestingModule({
      imports: [RecuperarPasswordComponent],
      providers: [
        provideRouter([]),
        { provide: UsuarioService, useValue: usuarioServiceMock }
      ]
    }).compileComponents();

    router = TestBed.inject(Router);
  });

  it('debe mostrar error si nuevaPassword y confirmarPassword no coinciden', () => {
    const fixture = TestBed.createComponent(RecuperarPasswordComponent);
    const component = fixture.componentInstance;

    component.recuperarForm.setValue({
      correoUsuario: 'ana@foro.cl',
      nuevaPassword: 'Password1!',
      confirmarPassword: 'OtraPassword1!'
    });

    component.onSubmit();

    expect(component.errorMsg()).toBe('Las contraseñas no coinciden.');
    expect(usuarioServiceMock.getAll).not.toHaveBeenCalled();
  });

  it('debe mostrar error si el correo no existe en el sistema', () => {
    usuarioServiceMock.getAll.mockReturnValue(of([]));

    const fixture = TestBed.createComponent(RecuperarPasswordComponent);
    const component = fixture.componentInstance;

    component.recuperarForm.setValue({
      correoUsuario: 'noexiste@foro.cl',
      nuevaPassword: 'Password1!',
      confirmarPassword: 'Password1!'
    });

    component.onSubmit();

    expect(component.errorMsg()).toBe('No existe una cuenta registrada con ese correo electrónico.');
    expect(usuarioServiceMock.update).not.toHaveBeenCalled();
  });

  it('debe actualizar la contraseña del usuario encontrado y redirigir a /login', () => {
    vi.useFakeTimers();
    const navigateSpy = vi.spyOn(router, 'navigate').mockResolvedValue(true);
    const usuarioExistente = {
      idUsuario: 7,
      nombreUsuario: 'Ana',
      correoUsuario: 'ana@foro.cl',
      rolUsuario: 'USUARIO'
    };

    usuarioServiceMock.getAll.mockReturnValue(of([usuarioExistente]));
    usuarioServiceMock.update.mockReturnValue(of(usuarioExistente));

    const fixture = TestBed.createComponent(RecuperarPasswordComponent);
    const component = fixture.componentInstance;

    component.recuperarForm.setValue({
      correoUsuario: 'ana@foro.cl',
      nuevaPassword: 'Password1!',
      confirmarPassword: 'Password1!'
    });

    component.onSubmit();

    expect(usuarioServiceMock.update).toHaveBeenCalledWith(7, {
      ...usuarioExistente,
      passwordUsuario: 'Password1!'
    });
    expect(component.exitoMsg()).toContain('Contraseña actualizada correctamente');

    vi.advanceTimersByTime(1500);
    expect(navigateSpy).toHaveBeenCalledWith(['/login']);
    vi.useRealTimers();
  });
});