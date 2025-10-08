import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
  ConflictException,
} from '@nestjs/common';
import { Observable, from } from 'rxjs';
import { tap, switchMap } from 'rxjs/operators';
import { RedisService } from 'src/redis/redis.provider';

@Injectable()
export class IdempotencyInterceptor implements NestInterceptor {
  constructor(private readonly redisService: RedisService) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const req = context.switchToHttp().getRequest();
    const key = req.headers['idempotency-key'];

    if (!key) return next.handle();

    const redis = this.redisService.getClient();
    const redisKey = `idempotency:${key}`;

    return from(redis.get(redisKey)).pipe(
      switchMap((cached) => {
        if (cached) {
          throw new ConflictException('Duplicate idempotent request');
        }

        return next.handle().pipe(
          tap(async (response) => {
            await redis.set(redisKey, JSON.stringify(response), 'EX', 60 * 5); // TTL 5 min
          }),
        );
      }),
    );
  }
}
