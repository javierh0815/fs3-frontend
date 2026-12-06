import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';
import { vi } from 'vitest';
import { ModificarPerfilComponent } from './modificar-perfil';
import { AuthService } from '../../../core/services/auth';
import { UsuarioService } from '../../../core/services/usuario';

describe('ModificarPerfilComponent', () => {
  let authServiceMock: { getUsuarioActual: ReturnType<typeof vi.fn> };
  let usuarioServiceMock: { update: ReturnType<typeof vi.fn> };

  beforeEach(async () => {
    localStorage.clear();

    authServiceMock = {
      getUsuarioActual: vi.fn().mockReturnValue({
        idUsuario: 5,
        codUsuario: 2005,
        nombreUsuario: 'Laura',
        correoUsuario: 'laura@foro.cl',
        rolUsuario: 'USUARIO'
      })
    };

    usuarioServiceMock = {
      update: vi.fn()
    };

    await TestBed.configureTestingModule({
      imports: [ModificarPerfilComponent],
      providers: [
        provideRouter([]),
        { provide: AuthService, useValue: authServiceMock },
        { provide: UsuarioService, useValue: usuarioServiceMock }
      ]
    }).compileComponents();
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('debe precargar nombreUsuario y correoUsuario desde AuthService en ngOnInit', () => {
    const fixture = TestBed.createComponent(ModificarPerfilComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component.perfilForm.controls.nombreUsuario.value).toBe('Laura');
    expect(component.perfilForm.controls.correoUsuario.value).toBe('laura@foro.cl');
  });

  it('debe mostrar error si no existe sesión activa al iniciar', () => {
    authServiceMock.getUsuarioActual.mockReturnValue(null);

    const fixture = TestBed.createComponent(ModificarPerfilComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component.errorMsg()).toBe('No se encontró la sesión del usuario.');
  });

  it('debe actualizar el perfil y mostrar exitoMsg cuando el formulario es válido', () => {
    usuarioServiceMock.update.mockReturnValue(
      of({
        idUsuario: 5,
        codUsuario: 2005,
        nombreUsuario: 'Laura Actualizada',
        correoUsuario: 'laura@foro.cl',
        rolUsuario: 'USUARIO'
      })
    );

    const fixture = TestBed.createComponent(ModificarPerfilComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    component.perfilForm.setValue({
      nombreUsuario: 'Laura Actualizada',
      correoUsuario: 'laura@foro.cl',
      passwordUsuario: 'NuevaPass1!'
    });

    component.onSubmit();

    expect(usuarioServiceMock.update).toHaveBeenCalledWith(5, {
      nombreUsuario: 'Laura Actualizada',
      correoUsuario: 'laura@foro.cl',
      passwordUsuario: 'NuevaPass1!',
      rolUsuario: 'USUARIO',
      flagActivo: true
    });
    expect(component.exitoMsg()).toBe('Perfil actualizado correctamente.');
  });

  it('debe manejar error al actualizar el perfil', () => {
    usuarioServiceMock.update.mockReturnValue(
      throwError(() => ({ error: { mensaje: 'Correo duplicado' } }))
    );

    const fixture = TestBed.createComponent(ModificarPerfilComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    component.perfilForm.setValue({
      nombreUsuario: 'Laura',
      correoUsuario: 'otro@foro.cl',
      passwordUsuario: 'NuevaPass1!'
    });

    component.onSubmit();

    expect(component.errorMsg()).toBe('Correo duplicado');
  });
});