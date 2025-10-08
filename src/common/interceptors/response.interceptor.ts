import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { Observable, throwError } from 'rxjs';
import { catchError, map } from 'rxjs/operators';

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

@Injectable()
export class ResponseInterceptor<T>
  implements NestInterceptor<T, ApiResponse<T>>
{
  intercept(
    context: ExecutionContext,
    next: CallHandler,
  ): Observable<ApiResponse<T>> {
    return next.handle().pipe(
      map((data) => {
        if (
          data &&
          typeof data === 'object' &&
          'message' in data &&
          'data' in data
        ) {
          return {
            success: true,
            message: data.message || 'Operación exitosa',
            data: data.data,
          };
        }

        return {
          success: true,
          message: 'Operación exitosa',
          data,
        };
      }),

      catchError((error) => {
        if (error instanceof HttpException) {
          const status = error.getStatus();
          const res: any = error.getResponse();

          const message =
            typeof res === 'string'
              ? res
              : res.message || 'Error en la solicitud';

          return throwError(
            () =>
              new HttpException(
                {
                  success: false,
                  message,
                  data: null,
                },
                status,
              ),
          );
        }

        return throwError(
          () =>
            new HttpException(
              {
                success: false,
                message: error?.message || 'Error interno del servidor',
                data: null,
              },
              HttpStatus.INTERNAL_SERVER_ERROR,
            ),
        );
      }),
    );
  }
}
