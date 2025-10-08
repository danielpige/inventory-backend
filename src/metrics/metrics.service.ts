import { Injectable } from '@nestjs/common';
import { InjectMetric } from '@willsoto/nestjs-prometheus';
import { Counter, Histogram } from 'prom-client';

@Injectable()
export class MetricsService {
  constructor(
    @InjectMetric('http_requests_total')
    private readonly httpRequestsTotal: Counter<string>,
    @InjectMetric('http_request_duration_seconds')
    private readonly httpRequestDurationSeconds: Histogram<string>,
  ) {}

  incrementRequest(method: string, route: string, statusCode: string) {
    this.httpRequestsTotal.labels(method, route, statusCode).inc();
  }

  observeRequestDuration(
    method: string,
    route: string,
    statusCode: string,
    seconds: number,
  ) {
    this.httpRequestDurationSeconds
      .labels(method, route, statusCode)
      .observe(seconds);
  }

  // ejemplo: método para incrementar contador personalizado
  incCustom(
    name: Counter<string>,
    labels: Record<string, string | number>,
    value = 1,
  ) {
    (name as any).labels(...Object.values(labels).map(String)).inc(value);
  }
}
