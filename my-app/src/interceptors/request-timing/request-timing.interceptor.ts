import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { finalize } from 'rxjs/operators';
import { CustomLogger } from 'src/logs/custom.logger';

@Injectable()
export class RequestTimingInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const logger = new CustomLogger();
    const request = context.switchToHttp().getRequest();
    const { method, originalUrl } = request;
    const startTime = Date.now();
    logger.log(
      `[${new Date().toISOString()}] ${method} ${originalUrl} - Request started`
    );
    return next.handle().pipe(
      finalize(() => {
        const duration = Date.now() - startTime;
        logger.log(
          `[${new Date().toISOString()}] ${method} ${originalUrl} - Request completed in ${duration}ms`
        );
        // console.log(context.switchToHttp().getResponse());
      })
    );
  }
}
