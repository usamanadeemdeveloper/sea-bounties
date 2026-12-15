import { NextResponse } from 'next/server';
import type { ZodType } from 'zod';
import {
  AppError,
  RateLimitError,
  UnauthorizedError,
  toAppError,
} from '@/lib/errors/appError';
import { getClientIp, type RateLimitContext, type RateLimitResult } from '@/lib/security/rateLimit';
import { requireAdminSession } from '@/lib/supabase/auth';

export interface ApiHandlerContext<TBody = undefined> {
  req: Request;
  clientIp: string;
  adminEmail?: string;
  body: TBody;
}

export interface ApiHandlerOptions<TBody = undefined> {
  requireAdmin?: boolean;
  rateLimit?: {
    check: (ctx: RateLimitContext) => Promise<RateLimitResult>;
    message?: string;
  };
  bodySchema?: ZodType<TBody>;
  invalidBodyMessage?: string;
  errorContext?: string;
}

export function apiErrorResponse(
  code: string,
  message: string,
  status: number
): NextResponse {
  return NextResponse.json({ ok: false, code, message }, { status });
}

export function withApiHandler<TBody = undefined>(
  options: ApiHandlerOptions<TBody>,
  handler: (
    ctx: ApiHandlerContext<TBody>
  ) => Promise<Response | Record<string, unknown>>
) {
  return async (req: Request): Promise<Response> => {
    const contextName = options.errorContext ?? 'api';

    try {
      const clientIp = getClientIp(req);
      let adminEmail: string | undefined;

      if (options.requireAdmin) {
        const auth = await requireAdminSession();
        if (!auth.authorized) {
          throw new UnauthorizedError('Admin session required.');
        }
        adminEmail = auth.email;
      }

      if (options.rateLimit) {
        const result = await options.rateLimit.check({ ip: clientIp, subject: adminEmail });
        if (!result.allowed) {
          throw new RateLimitError(
            result.message ?? options.rateLimit.message ?? 'Too many requests. Wait a moment.'
          );
        }
      }

      let parsedBody = undefined as TBody;
      if (options.bodySchema) {
        let rawBody: unknown;
        try {
          rawBody = await req.json();
        } catch {
          throw new AppError('VALIDATION_ERROR', 'Invalid JSON request.', 400);
        }

        const parsed = options.bodySchema.safeParse(rawBody);
        if (!parsed.success) {
          const message =
            options.invalidBodyMessage ??
            parsed.error.issues[0]?.message ??
            'Please check the submitted fields.';
          throw new AppError('VALIDATION_ERROR', message, 400);
        }
        parsedBody = parsed.data;
      }

      const result = await handler({
        req,
        clientIp,
        adminEmail,
        body: parsedBody,
      });

      if (result instanceof Response) {
        return result;
      }

      return NextResponse.json(result);
    } catch (error) {
      const appErr = toAppError(error, contextName);
      return apiErrorResponse(appErr.code, appErr.message, appErr.statusCode);
    }
  };
}
