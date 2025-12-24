import { BadRequestException, Injectable, Logger } from '@nestjs/common';
import axios, { AxiosError } from 'axios';
import {
  ResponsesType,
  WhatsappMessagePayload,
  WhatsappTemplateComponent,
  WhatsappTemplateParameter,
} from './interface/webhook.interface';
import {
  SendFlowMessageDto,
  SendFlowToAllUsersDto,
  SendMessageDto,
  SendTemplateMessageDto,
  SendTemplateMessageToListOfNumbersDto,
  SendTextToAllUsersDto,
} from './modules/dtos/send-message.dto';
import { WebhookLogService } from './modules/webhook-log.service';
import { AnimalMessage, GreetingTemplates } from './template/messagens';

@Injectable()
export class AppService {
  private pendingMessagePromises: Map<
    string,
    { resolve: Function; reject: Function; timeoutId: NodeJS.Timeout }
  >;
  constructor(private readonly webhookLogService: WebhookLogService) {
    this.pendingMessagePromises = new Map();
  }
  private readonly token =
    process.env.WHATSAPP_TOKEN_DEV || process.env.WHATSAPP_TOKEN_PROD;
  private readonly phoneId =
    process.env.PHONE_NUMBER_ID_DEV || process.env.PHONE_NUMBER_ID_PROD;
  private readonly baseURL = 'https://graph.facebook.com/v18.0';
  private readonly logger = new Logger('System');
  private readonly DELIVERY_TIMEOUT_MS = 60000;

  private async callMetaApi(
    payload: any,
    endpoint: string,
    method: 'GET' | 'POST' = 'POST',
  ): Promise<any> {
    let url = `${this.baseURL}/${this.phoneId}/${endpoint}`;
    const headers = {
      Authorization: `Bearer ${this.token}`,
      'Content-Type': 'application/json',
    };

    try {
      let responseData: any;
      switch (method) {
        case 'GET':
          url = `${this.baseURL}/$${endpoint}`;
          const getResponse = await axios.get(url, { headers });
          responseData = getResponse.data;
          break;
        case 'POST':
          const postResponse = await axios.post(url, payload, { headers });
          responseData = postResponse.data;
          break;
        default:
          this.logger.warn(`[${method}] Unknown method.`);
          break;
      }
      if (
        endpoint === 'messages' &&
        responseData.messages &&
        responseData.messages.length > 0
      ) {
        return responseData.messages[0].id;
      }
      return null;
    } catch (error: any) {
      this.logger.error(`[${method}] Error calling Meta API: ${url}`, error);
      if (error.isAxiosError) {
        const axiosError = error as AxiosError;
        this.logger.error(
          `[${method}] Meta API Response: ${axiosError.response?.status} - ${JSON.stringify(
            axiosError.response?.data,
          )}`,
        );
      }
      throw error;
    }
  }

  async sendMessage(sendMessageDto: SendMessageDto): Promise<any> {
    try {
      const payload = {
        messaging_product: 'whatsapp',
        recipient_type: 'individual',
        to: sendMessageDto.to,
        type: 'text',
        text: {
          preview_url: true,
          body: sendMessageDto.message,
        },
      };
      return this.callMetaApi(payload, 'messages');
    } catch (err) {
      console.error(err);
      throw new BadRequestException(err);
    }
  }

  async sendTemplateMessage(
    sendTemplateMessageDto: SendTemplateMessageDto,
  ): Promise<any> {
    const components: any[] = [];

    if (sendTemplateMessageDto.imgLink) {
      components.push({
        type: 'header',
        parameters: [
          {
            type: 'image',
            image: {
              link: sendTemplateMessageDto.imgLink,
            },
          },
        ],
      });
    }

    if (sendTemplateMessageDto.flowButton) {
      components.push({
        type: 'button',
        sub_type: 'flow',
        index: 0,
        parameters: {},
      });
    }

    const payload = {
      messaging_product: 'whatsapp',
      to: sendTemplateMessageDto.to,
      type: sendTemplateMessageDto.type,
      template: {
        name: sendTemplateMessageDto.templateName,
        language: {
          code: sendTemplateMessageDto.templateLanguage || 'pt_BR',
        },
        components,
      },
    };
    return this.callMetaApi(payload, 'messages');
  }

  async sendTemplateMessageToList(
    dto: SendTemplateMessageToListOfNumbersDto,
  ): Promise<{ successCount: number; failureCount: number; errors: any[] }> {
    if (!dto.to || dto.to.length === 0)
      return { successCount: 0, failureCount: 0, errors: [] };

    const results: PromiseSettledResult<string>[] = await Promise.allSettled(
      dto.to.map(async (phoneNumber) => {
        const templateComponents: WhatsappTemplateComponent[] = [];

        if (dto.imageLink) {
          templateComponents.push({
            type: 'header',
            parameters: [
              {
                type: 'image',
                image: {
                  link: dto.imageLink,
                },
              } as WhatsappTemplateParameter,
            ],
          });
        }

        if (dto.components && dto.components.length > 0) {
          templateComponents.push(
            ...dto.components.map(
              (comp) =>
                ({
                  type: comp.type,
                  parameters: comp.parameters?.map((param) => ({
                    type: param.type,
                    text: param.text,
                  })),
                }) as WhatsappTemplateComponent,
            ),
          );
        }

        const payload: WhatsappMessagePayload = {
          messaging_product: 'whatsapp',
          recipient_type: 'individual',
          to: phoneNumber,
          type: 'template',
          template: {
            name: dto.templateName,
            language: {
              code: dto.templateLanguage || 'pt_BR',
            },
            components:
              templateComponents.length > 0 ? templateComponents : undefined,
          },
        };

        try {
          const messageId = await this.callMetaApi(payload, 'messages');
          this.logger.log(
            `[sendTemplateMessageToList] Template sent to ${phoneNumber}.`,
          );
          return messageId;
        } catch (error) {
          this.logger.error(
            `[sendTemplateMessageToList] Failed to send template to ${phoneNumber}`,
          );
          throw new Error(`Failed to send to ${phoneNumber}: ${error.message}`);
        }
      }),
    );

    const successCount = results.filter(
      (result) => result.status === 'fulfilled',
    ).length;
    const failureCount = results.filter(
      (result) => result.status === 'rejected',
    ).length;
    const errors = results
      .filter((result) => result.status === 'rejected')
      .map((result) => (result as PromiseRejectedResult).reason);

    this.logger.log(
      `[sendTemplateMessageToList] Template sending process completed. Successes: ${successCount}, Failures: ${failureCount}`,
    );

    if (failureCount > 0) {
      this.logger.error(
        `[sendTemplateMessageToList] Detailed errors: ${JSON.stringify(errors, null, 2)}`,
      );
    }

    return { successCount, failureCount, errors };
  }

  async sendFlowMessage(dto: SendFlowMessageDto): Promise<string> {
    const interactiveContent: any = {
      type: 'flow',
      body: {
        text: dto.bodyText,
      },
      action: {
        name: 'flow',
        parameters: {
          flow_id: dto.flowId,
          flow_cta: dto.flowCta,
          flow_action: 'navigate',
          flow_message_version: dto.flowMessageVersion,
          flow_token: dto.flowTitle,
        },
      },
    };

    if (dto.headerImageUrl) {
      interactiveContent.header = {
        type: 'image',
        image: {
          link: dto.headerImageUrl,
        },
      };
    }

    const payload: any = {
      messaging_product: 'whatsapp',
      recipient_type: 'individual',
      to: dto.to,
      type: 'interactive',
      interactive: interactiveContent,
    };

    try {
      const messageId = await this.callMetaApi(payload, 'messages');
      const delivered = await this.waitForStatus(messageId, 'delivered');
      if (!delivered) {
        this.sendTemplateMessage({
          to: dto.to,
          templateName: dto.flowTitle,
          type: 'template',
          imgLink:
            'https://81bc2a99d3ab8a5305791ccdd51d0ee3.cdn.bubble.io/f1753453171524x561972107194815170/feedback.jpg?_gl=1*156hzd4*_gcl_au*MTY4NDk0NjUzMC4xNzUzNDUzMTQy*_ga*OTExODU1OTg1LjE2OTI2MjgwMTU.*_ga_BFPVR2DEE2*czE3NTM0NTMxMzckbzI0JGcxJHQxNzUzNDUzMTYxJGozNiRsMCRoMA',
        });
      } else {
        this.logger.log(
          `[System] Flow sent to ${dto.to}. Message ID: ${messageId}`,
        );
        this.pendingMessagePromises.delete(messageId);
      }

      return messageId;
    } catch (error) {
      this.logger.error(
        `[System] Error sending Flow to ${dto.to}: ${error.message}`,
        error.stack,
      );

      throw new BadRequestException(
        'Failed to send Flow message. Check the logs for more details.',
      );
    }
  }

  async sendFlowToAllUsers(dto: SendFlowToAllUsersDto): Promise<any> {
    if (!dto.phoneNumberList || dto.phoneNumberList.length === 0)
      return { successCount: 0, failureCount: 0, errors: [] };

    const interactiveContent: any = {
      type: 'flow',
      body: {
        text: dto.bodyText,
      },
      action: {
        name: 'flow',
        parameters: {
          flow_id: dto.flowId,
          flow_cta: dto.flowCta,
          flow_action: 'navigate',
          flow_message_version: dto.flowMessageVersion,
          flow_token: `${dto.flowTitle}`,
        },
      },
    };

    if (dto.headerImageUrl) {
      interactiveContent.header = {
        type: 'image',
        image: {
          link: dto.headerImageUrl,
        },
      };
    }

    const results: PromiseSettledResult<string>[] = await Promise.allSettled(
      dto.phoneNumberList.map(async (phoneNumber) => {
        const templateComponents: WhatsappTemplateComponent[] = [];

        if (dto.headerImageUrl) {
          templateComponents.push({
            type: 'header',
            parameters: [
              {
                type: 'image',
                image: {
                  link: dto.headerImageUrl,
                },
              } as WhatsappTemplateParameter,
            ],
          });
        }

        const payload: any = {
          messaging_product: 'whatsapp',
          recipient_type: 'individual',
          to: phoneNumber,
          type: 'interactive',
          interactive: interactiveContent,
        };

        try {
          let messageId = await this.callMetaApi(payload, 'messages');
          const delivered = await this.waitForStatus(messageId, 'delivered');
          if (delivered) console.log('FLOW - FLOW', phoneNumber);
          if (!delivered) {
            this.pendingMessagePromises.delete(messageId);

            console.log('TRYING SEND FLOW - TEMPLATE', phoneNumber);
            const templateId = await this.sendTemplateMessage({
              to: Number(phoneNumber),
              templateName: dto.flowTitle,
              type: 'template',
              imgLink: dto.headerImageUrl ? dto.headerImageUrl : undefined,
              templateLanguage: 'pt_BR',
              flowButton: {
                flowToken: `${dto.flowTitle}`,
                index: '0',
                sub_day: 'flow',
              },
            });
            console.log('SENDED FLOW - TEMPLATE', phoneNumber);

            return templateId;
          } else {
            this.logger.log(
              `[sendTemplateMessageToList] Template enviado para ${phoneNumber}.`,
            );
            this.pendingMessagePromises.delete(messageId);
            return messageId;
          }
        } catch (error) {
          this.logger.error(
            `[sendTemplateMessageToList] Falha ao enviar template para ${phoneNumber}`,
          );
          throw new Error(
            `Falha ao enviar para ${phoneNumber}: ${error.message}`,
          );
        }
      }),
    );

    const successCount = results.filter(
      (result) => result.status === 'fulfilled',
    ).length;
    const failureCount = results.filter(
      (result) => result.status === 'rejected',
    ).length;
    const errors = results
      .filter((result) => result.status === 'rejected')
      .map((result) => (result as PromiseRejectedResult).reason);

    this.logger.log(
      `[sendTemplateMessageToList] Processo de envio de template concluído. Sucessos: ${successCount}, Falhas: ${failureCount}`,
    );
    if (failureCount > 0) {
      this.logger.error(
        `[sendTemplateMessageToList] Erros detalhados: ${JSON.stringify(errors, null, 2)}`,
      );
    }

    return { successCount, failureCount, errors };
  }

  async sendTextToAllUsers(dto: SendTextToAllUsersDto): Promise<{
    successCount: number;
    notSendedUsers: Array<Number>;
    errors: any[];
  }> {
    this.logger.log(
      `[sendTextToAllUsers] Iniciando o envio da mensagem para todos os usuários.`,
    );

    const users = [
      {
        name: 'John Doe',
        phoneNumber: 123456789,
      },
      {
        name: 'Jane Smith',
        phoneNumber: 987654321,
      },
    ];
    const notSendedUsers: Array<Number> = [];

    if (!users || users.length === 0)
      return { successCount: 0, notSendedUsers, errors: [] };

    const results: PromiseSettledResult<string>[] = await Promise.allSettled(
      users.map(async (user) => {
        try {
          const messageId = await this.sendMessage({
            to: user.phoneNumber,
            message: dto.message,
          });
          const sended = await this.waitForStatus(messageId, 'delivered');

          if (!sended) notSendedUsers.push(user.phoneNumber);

          return messageId;
        } catch (error) {
          this.logger.error(
            `[sendTextToAllUsers] Fail sending msg to user: ${user.phoneNumber}: ${error.message}`,
          );
          throw new Error(
            `Fail sending to ${user.phoneNumber}: ${error.message}`,
          );
        }
      }),
    );

    const successCount = results.filter(
      (result) => result.status === 'fulfilled',
    ).length;
    const failureCount = results.filter(
      (result) => result.status === 'rejected',
    ).length;
    const errors = results
      .filter((result) => result.status === 'rejected')
      .map((result) => (result as PromiseRejectedResult).reason);

    this.logger.log(
      `[sendTextToAllUsers] Processo de envio de mensagem concluído. Sucessos: ${successCount}, Falhas: ${failureCount}`,
    );
    if (failureCount > 0) {
      this.logger.error(
        `[sendTextToAllUsers] Erros detalhados: ${JSON.stringify(errors, null, 2)}`,
      );
    }

    return { successCount, notSendedUsers, errors };
  }

  async sendCustomizedMessage(phoneNumber: number, payload: any): Promise<any> {
    const respone = await this.callMetaApi(
      { ...payload, to: phoneNumber },
      'messages',
    );
    console.log(`Mesage Sended to ${phoneNumber}`);
    return respone;
  }

  async textMessageTreatement(body: any) {
    const { from, msg } = body;

    this.sendCustomizedMessage(Number(from), {
      messaging_product: 'whatsapp',
      recipient_type: 'individual',
      to: Number(from),
      type: 'text',
      text: {
        preview_url: true,
        body: `Your message is: ${msg}`,
      },
    });
  }

  async buttonMessageTreatement(body: any) {
    const { from, msg } = body;
    if (msg.button?.payload) {
      if (
        GreetingTemplates.whatsappTemplatesKey.includes(msg.button?.payload)
      ) {
        this.sendCustomizedMessage(Number(from), AnimalMessage.firstQuestion);
      }
    }
  }

  async interactiveMessageTreatement(body: any) {
    const { msg, payload, from } = body;

    if (msg.interactive?.button_reply) {
      this.sendCustomizedMessage(Number(from), payload);
    } else if (msg.interactive?.list_reply) {
      this.sendMessage({
        to: Number(from),
        message: `Treatment to Interactive button_replay one`,
      });
    } else if (msg.interactive?.nfm_reply) {
      // Do Something
    }
  }

  public handleWebhook(payload: any): void {
    if (payload.length === 0) {
      this.logger.warn('Payload de webhook inválido: array vazio');
      return;
    }
    for (const entry of payload.entry) {
      if (!entry.changes) continue;
      for (const change of entry.changes) {
        if (change.field === 'messages') {
          if (change.value.statuses) {
            for (const status of change.value.statuses) {
              this.logger.log('STATUS RECEBIDO: ', status);
              this.handleMessageStatusUpdate(
                status.id,
                status.status,
                status.errors,
              );
            }
          }
          if (change.value?.messages) {
            for (const message of change.value.messages) {
              const contact = change.value.contacts?.[0];
              const from = Number(message.from);
              this.logger.log(
                `[Webhook] Mensagem recebida do usuário: De=${from} (${contact?.profile?.name || 'Desconhecido'}), Tipo=${message.type}, ID=${message.id}`,
              );
              if (message.id)
                this.sendCustomizedMessage(Number(from), {
                  messaging_product: 'whatsapp',
                  status: 'read',
                  message_id: message.id,
                  typing_indicator: {
                    type: 'text',
                  },
                });

              switch (message.type) {
                case ResponsesType.TEXT:
                  this.textMessageTreatement({ from, msg: message });
                  break;
                case ResponsesType.REACTION:
                  this.logger.log(
                    `[Webhook] Reação recebida: ${JSON.stringify(
                      message.reaction,
                    )}`,
                  );
                  // TODO: Adicionar lógica para reações
                  break;
                case ResponsesType.BUTTON:
                  this.buttonMessageTreatement({ from, msg: message });
                  break;
                case ResponsesType.INTERACTIVE:
                  this.interactiveMessageTreatement({
                    from,
                    msg: message,
                    payload,
                  });
                  break;
                // Adicione outros tipos de mensagens recebidas (image, video, location, etc.)
                default:
                  this.logger.warn(
                    `[Webhook] Mensagem recebida de ${from}, mas o tipo '${message.type}' ainda não está tratado.`,
                  );
                  break;
              }
            }
          }
        }
      }
    }
  }

  public handleMessageStatusUpdate(
    messageId: string,
    status: string,
    errorDetails?: any,
  ) {
    this.webhookLogService.createLog(messageId, status, errorDetails);

    const promiseHandlers = this.pendingMessagePromises.get(messageId);
    if (promiseHandlers) {
      clearTimeout(promiseHandlers.timeoutId);

      if (status === 'delivered' || status === 'read' || status === 'sent') {
        this.logger.log(
          `[Status] Mensagem ${messageId} foi entregue/lida. Resolvendo promessa.`,
        );
        promiseHandlers.resolve(true);
      } else if (status === 'failed') {
        this.logger.error(
          `[Status] Mensagem ${messageId} falhou. Rejeitando promessa. Erros: ${JSON.stringify(errorDetails)}`,
        );
      }
      promiseHandlers.resolve(false);
    } else {
      this.logger.warn(
        `[Status] Status da atualização desconhecido: ${messageId} com status: ${status}`,
      );
    }
  }

  private waitForStatus(
    messageId: string,
    targetStatus: string = 'delivered',
  ): Promise<boolean> {
    return new Promise((resolve, reject) => {
      this.logger.log(
        `[WaitForStatus] Configurando espera para Message ID: ${messageId} com status: '${targetStatus}'`,
      );
      const timeoutId = setTimeout(() => {
        this.pendingMessagePromises.delete(messageId);
        const errorMessage = `Timeout: Mensagem ${messageId} não atingiu o status '${targetStatus}' em ${this.DELIVERY_TIMEOUT_MS / 1000} segundos.`;

        this.webhookLogService.createLog(messageId, 'timeout', {
          error: errorMessage,
        });

        this.logger.error(`[WaitForStatus] ${errorMessage}`);
        return;
      }, this.DELIVERY_TIMEOUT_MS);

      this.pendingMessagePromises.set(messageId, {
        resolve,
        reject,
        timeoutId,
      });
    });
  }

  private async generateRandomNumber(): Promise<number> {
    return Math.floor(Math.random() * 6);
  }
  private getIsoWeekNumber(d: Date): number {
    d = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
    d.setUTCDate(d.getUTCDate() + 4 - (d.getUTCDay() || 7));
    const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
    const weekNo = Math.ceil(
      ((d.getTime() - yearStart.getTime()) / 86400000 + 1) / 7,
    );
    return weekNo;
  }
}
