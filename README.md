# 🧠 Whatsapp-service

> Service responsible for **WhatsApp message delivery management and control**, as well as **database read and write operations**.

This project was developed using the **NestJS** framework and integrates with the **WhatsApp Cloud API**. It provides REST endpoints to:

* 📩 Send messages programmatically via WhatsApp
* 📥 Receive and process messages via Webhook
* 🗃️ Register and query messages or related data in the database

---

## 📦 Prerequisites

* [Facebook for Developers](https://developers.facebook.com/) account
* Active phone number on the **WhatsApp Cloud API**
* Node.js 16+
* NestJS CLI (`npm install -g @nestjs/cli`)
* [Ngrok](https://ngrok.com/) (for local Webhook testing)
* Relational database (e.g., PostgreSQL or SQLite)

---

## 🛠 Configuration

Create a `.env` file in the project root:

```env
VERIFY_TOKEN=your_webhook_secret_key
WHATSAPP_TOKEN=your_meta_access_token
PHONE_NUMBER_ID=your_whatsapp_number_id

```

---

## 🚀 Execution

Install dependencies and start the server:

```bash
npm install
npm run start:dev

```

The application will be available at:

📍 `http://localhost:3000`

---

## 🌍 Local Testing with Ngrok

For Meta webhook testing, use:

```bash
ngrok http 3000

```

Copy the generated URL (e.g., `https://abcd-1234.ngrok.io`) and use it in the Meta Webhook settings.

---

## 🔗 Webhook Configuration (Meta)

1. Go to [Facebook Developers](https://developers.facebook.com/)
2. Navigate to **WhatsApp > Configuration > Webhooks**
3. Click on **Edit Webhook URL**
4. Configure:
* URL: `https://<your-ngrok>.ngrok.io/webhook`
* Verify Token: the same value as your `VERIFY_TOKEN` variable



> After this, Meta will send a GET request for validation. The system will respond with the `hub.challenge` if everything is correct.

---

## 📥 Receiving Messages

The `POST /webhook` endpoint processes incoming messages and prints them to the console:

```bash
Message received from 5511999999999: Hello!

```

You can customize the behavior to store data in the database, trigger business rules, etc.

---

## ✉️ Sending Messages

### Endpoint

```http
POST /whatsapp/send

```

### Request Body

```json
{
  "to": "5511999999999",
  "message": "Automated message via nest.js Api-service"
}

```

> The number must be in international format (no + or spaces)

---

## 🧱 Project Structure

```
src/
├── whatsapp.controller.ts     # Webhook (GET/POST) and message sending
├── whatsapp.service.ts        # WhatsApp API integration
├── dto/send-message.dto.ts    # Send payload validation
├── database/                  # (future) Repositories, entities, and persistence services

```

---

## 🧪 Debugging Tips

* Check the Meta console for Webhook failures
* Confirm that your `.env` is correctly filled
* Use `console.log()` to inspect incoming requests

---

## 📌 Final Remarks

This project is still evolving. Database operations are being implemented incrementally as the service's business rules are refined.

---

## 👨‍💻 Author

Developed by **Alexsander Matheus** If you have access to the project and need help, contact me directly through the company's internal network or via GitHub (https://github.com/alexnasciment3).
