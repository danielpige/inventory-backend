import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { requestContext } from '../contexts/request-context';

@Injectable()
export class ContextInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const ctx = context.switchToHttp();
    const req = ctx.getRequest();

    return requestContext.runAndReturn(() => {
      if (req.user?.id || req.user?.sub) {
        requestContext.set('userId', req.user.id ?? req.user.sub);
      }
      return next.handle();
    });
  }
}
