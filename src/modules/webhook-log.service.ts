import { Injectable, Logger } from '@nestjs/common';

@Injectable()
export class WebhookLogService {
  private readonly logger = new Logger(WebhookLogService.name);

  constructor() {}

  async createLog(
    messageId: string,
    status: string,
    errorDetails?: Record<string, unknown> | null,
  ) {
    try {
      const details = errorDetails
        ? ` - Details: ${JSON.stringify(errorDetails)}`
        : '';

      this.logger.log(
        `[webhook-log] Status registered: ${messageId} - ${status}${details}`,
      );
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : String(err);
      this.logger.error(
        `[webhook-log] Error registering status: ${errorMessage}`,
      );
    }
  }
}
