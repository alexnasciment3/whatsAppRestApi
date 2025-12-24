import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsDateString, IsNotEmpty, IsString, MaxLength } from 'class-validator';
import {
  ResponsesType,
  type Interactive,
} from 'src/interface/webhook.interface';

export class SendMessageDto {
  @ApiProperty({ example: '5516981029951' })
  to: number;

  @ApiPropertyOptional({ example: 'Hello! This is a standard text message.' })
  message?: string;
}

export class SendTemplateMessageDto {
  @ApiProperty({ example: '5516981029951' })
  to: number;

  @ApiProperty({ example: 'template', required: true })
  type: string;

  @ApiPropertyOptional({ example: 'accept_terms' })
  templateName: string;

  @ApiPropertyOptional({ required: false, example: 'en_US' })
  templateLanguage?: string;

  @ApiPropertyOptional({
    required: false,
    example:
      'https://81bc2a99d3ab8a5305791ccdd51d0ee3.cdn.bubble.io/f1753453171524x561972107194815170/feedback.jpg?_gl=1*156hzd4*_gcl_au*MTY4NDk0NjUzMC4xNzUzNDUzMTQy*_ga*OTExODU1OTg1LjE2OTI2MjgwMTU.*_ga_BFPVR2DEE2*czE3NTM0NTMxMzckbzI0JGcxJHQxNzUzNDUzMTYxJGozNiRsMCRoMA',
    description:
      'Image URL for the template header. If used, it overrides image-type `headerParameters`.',
  })
  imgLink?: string;

  @ApiPropertyOptional({
    description: 'Configuration for a Flow button within the template.',
    type: 'object',
    properties: {
      sub_day: { type: 'string', example: 'flow', default: 'flow' },
      flowToken: { type: 'string', example: '1.0', default: '1.0' },
      index: { type: 'string', example: '0', default: '0' },
    },
  })
  flowButton?: {
    sub_day: string;
    flowToken: string;
    index: string;
  };
}

class TemplateParameter {
  @ApiProperty({ example: 'text' })
  type: string;

  @ApiProperty({ example: 'Hello, [Name]' })
  text: string;
}

class TemplateComponent {
  @ApiProperty({ example: 'body' })
  type: string;

  @ApiPropertyOptional({ type: [TemplateParameter] })
  parameters?: TemplateParameter[];
}

export class SendTemplateMessageToListOfNumbersDto {
  @ApiProperty({
    example: ['5516981029951', '5511973068694'],
    isArray: true,
    description: 'List of phone numbers to send the template to.',
  })
  to: string[];

  @ApiProperty({
    example: 'accept_terms',
    description: 'Template name in WhatsApp Business Manager.',
  })
  templateName: string;

  @ApiPropertyOptional({
    example: 'en_US',
    description: 'Template language code (e.g., "en_US", "pt_BR").',
  })
  templateLanguage?: string;

  @ApiPropertyOptional({
    example:
      'https://81bc2a99d3ab8a5305791ccdd51d0ee3.cdn.bubble.io/f1753453171524x561972107194815170/feedback.jpg?_gl=1*156hzd4*_gcl_au*MTY4NDk0NjUzMC4xNzUzNDUzMTQy*_ga*OTExODU1OTg1LjE2OTI2MjgwMTU.*_ga_BFPVR2DEE2*czE3NTM0NTMxMzckbzI0JGcxJHQxNzUzNDUzMTYxJGozNiRsMCRoMA',
    description: 'Image link for the template header, if applicable.',
  })
  imageLink?: string;

  @ApiPropertyOptional({
    type: [TemplateComponent],
    description: 'Template components (parameters for body, header, buttons).',
  })
  components?: TemplateComponent[];
}

export class SaveUserFeelingDto {
  @ApiProperty({ example: '5516981029951' })
  phoneNumber: number;

  @ApiProperty({
    example:
      'wamid.HBgNNTUxNjk4MTAyOTk1MRUCABIYFjNFQjBCQTMzNjg0NUZGNDlEMEMyNEEA',
  })
  id: string;

  @ApiProperty({ example: '1747432038' })
  timestamp: number;

  @ApiProperty({ enum: ResponsesType })
  type: string;

  @ApiProperty({
    example: {
      type: ResponsesType.INTERACTIVE,
      list_reply: { id: 'DIET', title: 'Diet' },
    },
  })
  interactive: Interactive;

  @ApiProperty({ example: 'My day was okay' })
  userTextRes: string;

  @ApiProperty({ example: 'SECOND' })
  questionNumber: string;
}

export class VerifyPhoneNumberDto {
  @ApiProperty({ example: '5516981029951' })
  phoneNumber: number;
}

export class SendDailyQuestionsDto {
  @ApiProperty({ example: 32400 })
  time: number;
}

export class SendUserWeekleyReportDto {
  @IsDateString()
  @ApiProperty({
    required: true,
    example: `yyyy-MM-dd`,
  })
  startDate: string;

  @IsDateString()
  @ApiProperty({
    required: true,
    example: `yyyy-MM-dd`,
  })
  endDate: string;

  @IsString()
  @ApiProperty({ required: true, example: 5516981029951 })
  phoneNumber: number;
}

export class SendFlowMessageDto {
  @ApiProperty({
    required: true,
    example: 5516981029951,
    description: "Recipient's phone number.",
  })
  to: number;

  @ApiProperty({
    required: true,
    example: '711704595108492',
    description: 'Flow ID obtained from WhatsApp Business Manager.',
  })
  flowId: string;

  @ApiProperty({
    example: 'Sure, I can!',
    description: 'CTA (Call-to-Action) button text for the Flow.',
  })
  flowCta: string;

  @ApiProperty({
    example:
      "Hi there! Since you've been using Mood for a while, could you help us with some quick feedback?",
  })
  bodyText: string;

  @ApiProperty({
    example: '3',
    description: 'Flow message version (usually "3" or "7").',
  })
  flowMessageVersion: string;

  @ApiProperty({
    example: 'navigate',
    description: 'Flow action type (e.g., "data_exchange").',
  })
  flowAction: string;

  @ApiProperty({
    example:
      'https://81bc2a99d3ab8a5305791ccdd51d0ee3.cdn.bubble.io/f1753453171524x561972107194815170/feedback.jpg?_gl=1*156hzd4*_gcl_au*MTY4NDk0NjUzMC4xNzUzNDUzMTQy*_ga*OTExODU1OTg1LjE2OTI2MjgwMTU.*_ga_BFPVR2DEE2*czE3NTM0NTMxMzckbzI0JGcxJHQxNzUzNDUzMTYxJGozNiRsMCRoMA',
    description: 'Public URL of the header image.',
  })
  headerImageUrl: string;

  @ApiProperty({
    example: 'feedback_01',
    description: 'Template name associated with the Flow.',
  })
  flowTitle: string;
}

export class SendFlowToAllUsersDto {
  @ApiProperty({ example: ['5516981029951'] })
  phoneNumberList: string[];

  @ApiProperty({
    required: true,
    example: '711704595108492',
    description: 'Flow ID obtained from WhatsApp Business Manager.',
  })
  flowId: string;

  @ApiProperty({
    example: 'Sure, I can!',
    description: 'CTA (Call-to-Action) button text for the Flow.',
  })
  flowCta: string;

  @ApiProperty({
    example:
      "Hi there! Since you've been using Mood for a while, could you help us with some quick feedback?",
  })
  bodyText: string;

  @ApiProperty({
    example: '3',
    description: 'Flow message version (usually "3" or "7").',
  })
  flowMessageVersion: string;

  @ApiProperty({
    example: 'feedback_01',
    description: 'Template name associated with the Flow.',
  })
  flowTitle: string;

  @ApiProperty({
    example:
      'https://81bc2a99d3ab8a5305791ccdd51d0ee3.cdn.bubble.io/f1753453171524x561972107194815170/feedback.jpg?_gl=1*156hzd4*_gcl_au*MTY4NDk0NjUzMC4xNzUzNDUzMTQy*_ga*OTExODU1OTg1LjE2OTI2MjgwMTU.*_ga_BFPVR2DEE2*czE3NTM0NTMxMzckbzI0JGcxJHQxNzUzNDUzMTYxJGozNiRsMCRoMA',
    description: 'Public URL of the header image.',
  })
  headerImageUrl: string;
}

export class SendTextToAllUsersDto {
  @IsNotEmpty()
  @IsString()
  @MaxLength(4096)
  @ApiProperty({
    example: 'This is a broadcast message to all users. Have a great night!',
  })
  message: string;
}
