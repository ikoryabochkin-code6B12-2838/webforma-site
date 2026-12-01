import asyncio
import logging
import os

from aiogram import Bot, Dispatcher, F
from aiogram.filters import Command, CommandStart
from aiogram.types import (
    BotCommand,
    InlineKeyboardButton,
    InlineKeyboardMarkup,
    MenuButtonWebApp,
    Message,
    WebAppInfo,
)

WEB_APP_URL = os.getenv(
    "WEB_APP_URL",
    "https://webforma-site.ikoryabochkin.workers.dev",
).rstrip("/")
BOT_TOKEN = os.getenv("BOT_TOKEN")

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s | %(levelname)s | %(name)s | %(message)s",
)
logger = logging.getLogger("webforma-bot")

dp = Dispatcher()


def app_keyboard() -> InlineKeyboardMarkup:
    return InlineKeyboardMarkup(
        inline_keyboard=[
            [
                InlineKeyboardButton(
                    text="🚀 Открыть ВЕБ/ФОРМА.",
                    web_app=WebAppInfo(url=WEB_APP_URL),
                )
            ]
        ]
    )


@dp.message(CommandStart())
async def start(message: Message) -> None:
    first_name = message.from_user.first_name if message.from_user else "друг"
    await message.answer(
        f"Привет, {first_name}! 👋\n\n"
        "Добро пожаловать в <b>ВЕБ/ФОРМА.</b>\n"
        "Открой сайт прямо здесь, в Telegram: портфолио, услуги, "
        "ответы на вопросы и отправка заявки — всё в одном месте.",
        reply_markup=app_keyboard(),
    )


@dp.message(Command("app"))
async def open_app(message: Message) -> None:
    await message.answer(
        "Запускай ВЕБ/ФОРМА. прямо в Telegram 👇",
        reply_markup=app_keyboard(),
    )


@dp.message(Command("help"))
async def help_command(message: Message) -> None:
    await message.answer(
        "<b>ВЕБ/ФОРМА. — помощь</b>\n\n"
        "/start — главное меню\n"
        "/app — открыть Mini App\n"
        "/help — эта подсказка",
        reply_markup=app_keyboard(),
    )


async def main() -> None:
    if not BOT_TOKEN:
        raise RuntimeError(
            "Не задан BOT_TOKEN. Добавь токен бота в переменные окружения."
        )

    bot = Bot(token=BOT_TOKEN)
    await bot.set_my_commands(
        [
            BotCommand(command="start", description="Открыть главное меню"),
            BotCommand(command="app", description="Открыть Mini App"),
            BotCommand(command="help", description="Помощь"),
        ]
    )
    await bot.set_chat_menu_button(
        menu_button=MenuButtonWebApp(
            text="Открыть сайт",
            web_app=WebAppInfo(url=WEB_APP_URL),
        )
    )

    logger.info("ВЕБ/ФОРМА. Telegram bot is starting")
    try:
        await dp.start_polling(bot)
    finally:
        await bot.session.close()


if __name__ == "__main__":
    asyncio.run(main())
