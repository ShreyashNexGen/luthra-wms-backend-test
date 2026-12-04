import { CallHandler, ExecutionContext, Injectable, NestInterceptor } from '@nestjs/common';
import { Observable, tap } from 'rxjs';
import { EventLogService } from './event-log.service';

@Injectable()
export class EventLogInterceptor implements NestInterceptor {

  constructor(private readonly eventLogService: EventLogService) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const req = context.switchToHttp().getRequest();

    const userId = req.user?.id ?? 0;
    const method = req.method;
    const url = req.originalUrl || req.url;

    return next.handle().pipe(
      tap(() => {
        this.eventLogService.log({
          userId,
          action: method,
          api: url,
          description: `API ${method} ${url} called`,
          payload: this.cleanPayload(req.body),
          query:   this.sanitizeJson(req.query),   // ✅ was raw {}
          params:  this.sanitizeJson(req.params),  // ✅ was raw {}
          timeStamp: new Date(),
        });
      }),
    );
  }

  private sanitizeJson(value: any): any {
    if (value === undefined || value === null) return null;
    // Empty object {} → store as null (no point logging it)
    if (typeof value === 'object' && Object.keys(value).length === 0) return null;
    return value;
  }

  private cleanPayload(body: any): any {
    if (!body) return null;
    if (typeof body !== 'object') return null;
    if (Object.keys(body).length === 0) return null;  // ✅ treat {} as null too

    const cloned = { ...body };
    delete cloned.password;
    delete cloned.token;

    const stringified = JSON.stringify(cloned);
    if (stringified.length > 1000) {
      return { message: 'Payload too large' };
    }

    return cloned;
  }
}