import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from "@nestjs/common";
import { Observable, tap } from "rxjs";
import { PrismaService } from "../../prisma/prisma.service";

@Injectable()
export class AuditLogInterceptor implements NestInterceptor {
  constructor(private readonly prisma: PrismaService) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const request = context.switchToHttp().getRequest();
    const method = request.method;
    const path = request.route?.path || request.url;
    const user = request.user;

    // Only audit mutating operations
    if (!["POST", "PUT", "PATCH", "DELETE"].includes(method)) {
      return next.handle();
    }

    const oldBody = request.body ? JSON.stringify(request.body) : null;

    return next.handle().pipe(
      tap(async (response) => {
        try {
          if (!user || !user.companyId) return;

          const action = this.mapMethodToAction(method);
          const entity = this.extractEntityFromPath(path);
          const entityId = response?.id || request.params?.id || null;

          await this.prisma.auditLog.create({
            data: {
              action,
              entity,
              entityId,
              oldValue: oldBody,
              newValue: response ? JSON.stringify(response).slice(0, 4000) : null,
              userId: user.id,
              companyId: user.companyId,
            },
          });
        } catch {
          // Silently fail audit logging to not break the request
        }
      })
    );
  }

  private mapMethodToAction(method: string): string {
    switch (method) {
      case "POST":
        return "CREATE";
      case "PUT":
      case "PATCH":
        return "UPDATE";
      case "DELETE":
        return "DELETE";
      default:
        return method;
    }
  }

  private extractEntityFromPath(path: string): string {
    const parts = path.split("/").filter(Boolean);
    return parts[0] || "unknown";
  }
}
