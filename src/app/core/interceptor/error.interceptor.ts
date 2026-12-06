import { Injectable } from '@angular/core';
import { HttpRequest, HttpHandler, HttpEvent, HttpInterceptor, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { AuthService } from '../service/auth.service';

/**
 * Cierra la sesión cuando el backend indica que el token expiró o no es válido.
 * Re-lanza el HttpErrorResponse original para que los componentes lean err.error.message.
 */
@Injectable()
export class ErrorInterceptor implements HttpInterceptor {
  constructor(private readonly authService: AuthService) {}

  intercept(request: HttpRequest<unknown>, next: HttpHandler): Observable<HttpEvent<unknown>> {
    return next.handle(request).pipe(
      catchError((err: HttpErrorResponse) => {
        const isLogin = request.url.includes('/auth/login');
        const tokenInvalid =
          err.status === 401 || (err.status === 403 && err.error?.message === 'Token no válido');
        if (tokenInvalid && !isLogin) {
          this.authService.logout();
        }
        return throwError(() => err);
      })
    );
  }
}
