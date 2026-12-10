# Подключение Telegram

Обработчик готов, но не развёрнут. GitHub Pages исполняет только файлы сайта, поэтому отправка идёт через отдельный Cloudflare Worker.

1. В Cloudflare Workers создайте Worker и вставьте код worker.mjs либо разверните через Wrangler с данным wrangler.toml.
2. В Settings → Variables and Secrets добавьте секреты TELEGRAM_BOT_TOKEN и TELEGRAM_CHAT_ID. Не сохраняйте их в GitHub или js/config.js.
3. Получатель должен открыть существующего бота в Telegram и нажать Start. Для группы добавьте туда бота. В TELEGRAM_CHAT_ID указывается числовой идентификатор нужного чата, не @имя бота.
4. Установите ALLOWED_ORIGIN в https://danil10525.github.io. Для локального HTTP-теста можно использовать отдельный тестовый Worker с соответствующим Origin.
5. Скопируйте публичный HTTPS-адрес Worker в window.ORDER_API_URL в ../js/config.js. Это публичный URL без токена.
6. Отправьте тестовую заявку со своего сайта и убедитесь, что она появилась в нужном чате.

До настройки URL сайт прямо сообщает, что заявка не отправлена. Успех отображается только после подтверждения Telegram API. При ошибке данные формы сохраняются. Оценка стоимости пересчитывается на сервере, произвольный chat_id с сайта не принимается.

Документация: https://core.telegram.org/bots/api#sendmessage и https://developers.cloudflare.com/workers/configuration/secrets/
