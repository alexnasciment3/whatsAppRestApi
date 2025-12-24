import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { WebhookLogModule } from './modules/webhook-log.module';

@Module({
  imports: [WebhookLogModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
