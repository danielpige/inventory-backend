import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { finalize } from 'rxjs/operators';
import { MetricsService } from './metrics.service';

@Injectable()
export class MetricsInterceptor implements NestInterceptor {
  constructor(private readonly metricsService: MetricsService) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const req = context.switchToHttp().getRequest();
    const start = process.hrtime();
    const method = req.method;
    // Normalizar ruta para labels (intenta obtener ruta definida por Nest)
    const route =
      req.route && req.route.path
        ? req.route.path
        : req.originalUrl || req.url || 'unknown';

    // Evitar instrumentar el endpoint /metrics
    if (req.path === '/metrics' || req.url?.startsWith('/metrics')) {
      return next.handle();
    }

    return next.handle().pipe(
      finalize(() => {
        const res = context.switchToHttp().getResponse();
        const statusCode = String(res?.statusCode ?? 500);
        const diff = process.hrtime(start);
        const seconds = diff[0] + diff[1] / 1e9;
        try {
          this.metricsService.incrementRequest(method, route, statusCode);
          this.metricsService.observeRequestDuration(
            method,
            route,
            statusCode,
            seconds,
          );
        } catch (e) {
          console.log(e);

          // no bloquear la respuesta por métricas
          // opcional: loggear el error del metricas
        }
      }),
    );
  }
}
