const WEBAPP_URL = "https://slivkibe-jpg.github.io/Love-/";

const POSTCARD_URLS = [
  "https://raw.githubusercontent.com/Slivkibe-jpg/Love-/main/01_graffiti.png",
  "https://raw.githubusercontent.com/Slivkibe-jpg/Love-/main/03_luna.png",
  "https://raw.githubusercontent.com/Slivkibe-jpg/Love-/main/04_neon_heart.png",
  "https://raw.githubusercontent.com/Slivkibe-jpg/Love-/main/05_electric_heart.png",
  "https://raw.githubusercontent.com/Slivkibe-jpg/Love-/main/06_pixel_heart.png"
];

function randomPostcard() {
  return POSTCARD_URLS[Math.floor(Math.random() * POSTCARD_URLS.length)];
}

const LOVE_PHRASES = [
  ["Я тебя люблю", "Русский"], ["I love you", "Английский"],
  ["Te amo", "Испанский"], ["Je t’aime", "Французский"],
  ["Ich liebe dich", "Немецкий"], ["Ti amo", "Итальянский"],
  ["Eu te amo", "Португальский"], ["Ik hou van jou", "Нидерландский"],
  ["Jag älskar dig", "Шведский"], ["Jeg elsker deg", "Норвежский"],
  ["Rakastan sinua", "Финский"], ["Kocham cię", "Польский"],
  ["Miluji tě", "Чешский"], ["Szeretlek", "Венгерский"],
  ["Обичам те", "Болгарский"], ["Волим те", "Сербский"],
  ["Te iubesc", "Румынский"], ["Σ’ αγαπώ", "Греческий"],
  ["Seni seviyorum", "Турецкий"], ["أحبك", "Арабский"],
  ["אני אוהב אותך", "Иврит"], ["愛してる", "Японский"],
  ["사랑해", "Корейский"], ["我爱你", "Китайский"],
  ["ฉันรักคุณ", "Тайский"], ["Tôi yêu bạn", "Вьетнамский"],
  ["Aku cinta kamu", "Индонезийский"], ["Mahal kita", "Филиппинский"],
  ["Nakupenda", "Суахили"], ["Ngiyakuthanda", "Зулу"],
  ["Aroha ahau ki a koe", "Маори"], ["მიყვარხარ", "Грузинский"],
  ["Ես քեզ սիրում եմ", "Армянский"], ["Мен сені сүйемін", "Казахский"],
  ["Ман туро дӯст медорам", "Таджикский"], ["Я тебе кохаю", "Украинский"],
  ["Я цябе кахаю", "Белорусский"], ["Të dua", "Албанский"],
  ["Aš tave myliu", "Литовский"], ["Es tevi mīlu", "Латышский"],
  ["Mən səni sevirəm", "Азербайджанский"]
];

function randomLovePhrase() {
  return LOVE_PHRASES[Math.floor(Math.random() * LOVE_PHRASES.length)];
}

async function telegram(method, token, body) {
  const response = await fetch(`https://api.telegram.org/bot${token}/${method}`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
  return response.json();
}

export default {
  async scheduled(controller, env, ctx) {
    if (!env.BOT_TOKEN || !env.LOVE_CHAT_ID) return;
    const [phrase, language] = randomLovePhrase();
    await telegram("sendMessage", env.BOT_TOKEN, {
      chat_id: env.LOVE_CHAT_ID,
      text: `Полночь — и ещё одно напоминание о моей любви… 💌\n\n«${phrase}»\n\nЯ люблю тебя на ${language} языке. А на любом языке мира — всем сердцем, Катя. ❤️`
    });
  },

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
      await telegram("sendPhoto", env.BOT_TOKEN, {
        chat_id: chatId,
        photo: randomPostcard(),
        caption: "Я тебя люблю, Катя! ❤️💗"
      });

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
      const [phrase, language] = randomLovePhrase();
      await telegram("sendMessage", env.BOT_TOKEN, {
        chat_id: chatId,
        text: `И ещё одно признание только для тебя… 💌\n\n«${phrase}»\nЯ люблю тебя на ${language} языке. ❤️`
      });
    }

    if (chatId && text.startsWith("/id")) {
      await telegram("sendMessage", env.BOT_TOKEN, {
        chat_id: chatId,
        text: `ID этого чата: ${chatId}\n\nСкопируй число и добавь его в Cloudflare Worker → Settings → Variables and Secrets как LOVE_CHAT_ID. Не отправляй его сюда.`
      });
    }

    if (chatId && text.startsWith("/love")) {
      const [phrase, language] = randomLovePhrase();
      await telegram("sendMessage", env.BOT_TOKEN, {
        chat_id: chatId,
        text: `Сегодня я хочу сказать тебе: «${phrase}»\n\nЭто «Я тебя люблю» на ${language} языке. ❤️\n\nИ на любом языке мира смысл один — я люблю тебя, Катя. 💗`
      });
    }

    return new Response("ok", { status: 200 });
  }
};
