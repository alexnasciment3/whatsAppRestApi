export interface UserTextRes {
  body: string;
}

export interface Reaction {
  message_id: string;
  emoji: symbol;
}

export interface Button {
  payload: string;
  text: string;
}

export interface Context {
  from: string;
  id: string;
}
export interface Interactive {
  type: string;
  list_reply?: { id: string; title: string };
  button_reply?: { id: string; title: string };
}

export interface WebhookQuery {
  'hub.mode': string;
  'hub.verify_token': string;
  'hub.challenge': string;
}

export enum ResponsesType {
  TEXT = 'text',
  REACTION = 'reaction',
  BUTTON = 'button',
  INTERACTIVE = 'interactive',
  BUTTON_REPLY = 'button_reply',
}

export interface MessageResponse {
  from: string;
  id: string;
  timestamp: string;
  type: ResponsesType;
  text?: UserTextRes;
  reaction?: Reaction;
  button?: Button;
  context?: Context;
  interactive?: Interactive;
}
export interface WebhookPayload {
  object: string;
  entry: Array<{
    id: string;
    changes: Array<{
      value: {
        messaging_product: string;
        metadata: { phone_number_id: string };
        contacts?: Array<{ profile: { name: string }; wa_id: string }>;
        messages?: Array<MessageResponse>;
        statuses?: Array<any>;
      };
      field: string;
    }>;
  }>;
}

export interface WebhookMessage {
  id: string;
  type: string; // 'text', 'image', 'video', 'button', 'interactive', 'reaction', 'status', etc.
  from: string;
  timestamp: string;
  text?: { body: string };
  status?: string; // 'sent', 'delivered', 'read', 'failed' (se type === 'status')
  errors?: any[];
  button?: { payload: string; text: string };
  interactive?: any;
  reaction?: any;
}

export interface WebhookContact {
  wa_id: string; // ID do WhatsApp do usuário
  profile: {
    name: string;
  };
}

export interface WebhookValue {
  messaging_product: string;
  metadata: {
    display_phone_number: string;
    phone_number_id: string;
  };
  messages?: WebhookMessage[];
  statuses?: WebhookMessage[];
  contacts?: WebhookContact[];
}

export interface WebhookChange {
  field: string; // 'messages'
  value: WebhookValue;
}

export interface WebhookEntry {
  id: string;
  changes: WebhookChange[];
}

export interface WebhookPayloadStatus {
  object: string; // 'whatsapp_business_account'
  entry: WebhookEntry[];
}

export interface WhatsappTemplateParameter {
  type: 'text' | 'image' | 'video' | 'document' | 'currency' | 'date_time';
  text?: string;
  image?: { link: string };
  video?: { link: string };
  document?: { link: string };
}

export interface WhatsappTemplateComponent {
  type: 'header' | 'body' | 'button';
  sub_type?: 'url' | 'quick_reply';
  index?: number;
  parameters?: WhatsappTemplateParameter[];
}

export interface WhatsappTemplate {
  name: string;
  language: {
    code: string;
  };
  components?: WhatsappTemplateComponent[];
}

export interface WhatsappMessagePayload {
  messaging_product: 'whatsapp';
  recipient_type: 'individual';
  to: string;
  type:
    | 'text'
    | 'template'
    | 'image'
    | 'audio'
    | 'video'
    | 'document'
    | 'sticker'
    | 'location'
    | 'contacts'; // Adicione outros tipos se usar
  text?: {
    preview_url: boolean;
    body: string;
  };
  template?: WhatsappTemplate;
}
