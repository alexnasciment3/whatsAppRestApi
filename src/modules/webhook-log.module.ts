import { Module } from '@nestjs/common';
import { WebhookLogService } from './webhook-log.service.js';
@Module({
  imports: [],
  providers: [WebhookLogService],
  exports: [WebhookLogService],
})
export class WebhookLogModule {}
