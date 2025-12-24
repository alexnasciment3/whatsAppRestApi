import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  Query,
  Req,
  Res,
} from '@nestjs/common';
import { ApiOperation, ApiResponse } from '@nestjs/swagger';
import type { Response } from 'express';
import { AppService } from './app.service';
import type { WebhookQuery } from './interface/webhook.interface';
import {
  SendFlowMessageDto,
  SendFlowToAllUsersDto,
  SendMessageDto,
  SendTemplateMessageDto,
  SendTextToAllUsersDto,
} from './modules/dtos/send-message.dto';

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @ApiOperation({ summary: 'Verify webhook signature' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Webhook verified successfully.',
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'Webhook verification failed.',
  })
  @Get('webhook')
  @HttpCode(HttpStatus.OK)
  verifyWebhook(@Query() query: WebhookQuery, @Res() res: Response) {
    const mode = query['hub.mode'];
    const token = query['hub.verify_token'];
    const challenge = query['hub.challenge'];

    const verifyToken =
      process.env.VERIFY_TOKEN_DEV || process.env.VERIFY_TOKEN_PROD;
    console.log('TOKEN: ', verifyToken);
    if (mode === 'subscribe' && token === verifyToken) {
      console.info('[Webhook] Verification successful.');
      return res.send(challenge);
    }

    console.warn('[Webhook] Verification failed.');
    return res.sendStatus(HttpStatus.FORBIDDEN);
  }

  @ApiOperation({ summary: 'Receive and process webhook messages' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Message received and processed.',
  })
  @Post('webhook')
  @HttpCode(HttpStatus.OK)
  async receiveMessage(@Req() req: Request, @Res() res: Response) {
    const payload: any = req.body;

    if (payload.object === 'whatsapp_business_account') {
      const changes = payload.entry?.[0]?.changes?.[0]?.value;
      this.appService.handleWebhook(payload);
      const message = changes?.messages?.[0];
      const contact = changes?.contacts?.[0];

      if (message && contact) {
        const from = message.from;
        const text = message.text?.body;

        if (text) {
          console.log(
            `Message from: ${from} (${contact?.profile?.name || 'Unknown'})`,
          );
          console.log(`Content: ${text}`);
        }
      }

      return res.sendStatus(HttpStatus.OK);
    }

    return res.sendStatus(HttpStatus.NOT_FOUND);
  }

  @ApiOperation({ summary: 'Send a text message' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Message sent successfully.',
  })
  async sendMessage(@Body() sendMessageDto: SendMessageDto) {
    return this.appService.sendMessage(sendMessageDto);
  }

  @ApiOperation({ summary: 'Send a template message' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Template message sent successfully.',
  })
  @Post('send/template')
  async sendTemplateMessage(
    @Body() sendTemplateMessageDto: SendTemplateMessageDto,
  ) {
    return this.appService.sendTemplateMessage(sendTemplateMessageDto);
  }

  @Post('send-flow')
  @HttpCode(HttpStatus.OK)
  async sendFlow(@Body() sendFlowMessageDto: SendFlowMessageDto): Promise<any> {
    const messageId = await this.appService.sendFlowMessage(sendFlowMessageDto);

    return {
      message: 'Flow message sent successfully.',
      messageId: messageId,
    };
  }

  @HttpCode(HttpStatus.OK)
  async sendFlowToAllUsers(
    @Body() sendFlowToAllUsersDto: SendFlowToAllUsersDto,
  ) {
    try {
      const result = await this.appService.sendFlowToAllUsers(
        sendFlowToAllUsersDto,
      );

      return {
        message: 'Flow sending process initiated.',
        summary: result,
      };
    } catch (error) {
      throw error;
    }
  }

  @Post('send-text-to-all-users')
  @HttpCode(HttpStatus.OK)
  async sendTextToAllUsers(
    @Body() sendTextToAllUsersDto: SendTextToAllUsersDto,
  ) {
    const result = await this.appService.sendTextToAllUsers(
      sendTextToAllUsersDto,
    );

    return {
      message: 'Text message sending process initiated.',
      summary: result,
    };
  }
}
