const WEBAPP_URL = "https://slivkibe-jpg.github.io/Love-/";

async function telegram(method, token, body) {
  const response = await fetch(`https://api.telegram.org/bot${token}/${method}`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
  return response.json();
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (request.method === "GET" && url.pathname === "/") {
      return new Response("Infinity Love bot is running ❤️", { status: 200 });
    }

    if (request.method === "GET" && url.pathname === "/setup") {
      if (!env.BOT_TOKEN || !env.TELEGRAM_WEBHOOK_SECRET) {
        return new Response("Worker secrets are not configured", { status: 500 });
      }
      const webhookUrl = `${url.origin}/telegram`;
      const result = await telegram("setWebhook", env.BOT_TOKEN, {
        url: webhookUrl,
        secret_token: env.TELEGRAM_WEBHOOK_SECRET,
        allowed_updates: ["message"]
      });
      return Response.json({ webhook: webhookUrl, telegram: result });
    }

    if (request.method !== "POST" || url.pathname !== "/telegram") {
      return new Response("Not found", { status: 404 });
    }

    if (!env.BOT_TOKEN || !env.TELEGRAM_WEBHOOK_SECRET) {
      return new Response("Worker secrets are not configured", { status: 500 });
    }

    const suppliedSecret = request.headers.get("X-Telegram-Bot-Api-Secret-Token");
    if (suppliedSecret !== env.TELEGRAM_WEBHOOK_SECRET) {
      return new Response("Unauthorized", { status: 401 });
    }

    let update;
    try {
      update = await request.json();
    } catch {
      return new Response("Invalid JSON", { status: 400 });
    }

    const message = update.message;
    const chatId = message?.chat?.id;
    const text = message?.text || "";

    if (chatId && text.startsWith("/start")) {
      await telegram("sendMessage", env.BOT_TOKEN, {
        chat_id: chatId,
        text: "Привет! 💗\n\nДля тебя приготовлено одно особенное послание. Нажми на кнопку ниже…",
        reply_markup: {
          inline_keyboard: [[{
            text: "Открыть наше сердце ❤️",
            web_app: { url: WEBAPP_URL }
          }]]
        }
      });
    }

    return new Response("ok", { status: 200 });
  }
};
