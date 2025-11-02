"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.BotService = void 0;
const common_1 = require("@nestjs/common");
const telegraf_1 = require("telegraf");
const dotenv = require("dotenv");
dotenv.config();
let BotService = class BotService {
    constructor() {
        this.users = new Map();
    }
    onModuleInit() {
        const token = process.env.BOT_TOKEN;
        if (!token)
            throw new Error('BOT_TOKEN topilmadi (.env faylda yozing)');
        this.bot = new telegraf_1.Telegraf(token);
        this.setupBot();
        this.bot.launch();
        console.log('🤖 Bot ishga tushdi!');
    }
    setupBot() {
        this.bot.start((ctx) => {
            ctx.reply(`Salom ${ctx.from.first_name || ''}! 👋\nMen senga 10 ta matematik savol beraman.\nBoshlash uchun Boslash tugmasini bos!`, telegraf_1.Markup.keyboard([['Boshlash']]).resize());
        });
        this.bot.hears(['Boshlash', '/quiz'], async (ctx) => {
            await this.startQuiz(ctx.from.id, ctx);
        });
        this.bot.on('text', async (ctx) => {
            const chatId = ctx.from.id;
            const text = ctx.message.text.trim();
            if (text.toLowerCase().includes('yana')) {
                return this.startQuiz(chatId, ctx);
            }
            const state = this.users.get(chatId);
            if (!state) {
                return ctx.reply('Hech qanday faol quiz yo‘q. Boshlash uchun /quiz yozing.');
            }
            const current = state.questions[state.index];
            const parsed = Number(text);
            if (isNaN(parsed)) {
                return ctx.reply('Iltimos, raqam kiriting.');
            }
            if (parsed === current.answer) {
                state.score++;
                await ctx.reply('✅ To‘g‘ri!');
            }
            else {
                await ctx.reply(`❌ Noto‘g‘ri. To‘g‘ri javob: ${current.answer}`);
            }
            state.index++;
            if (state.index >= state.questions.length) {
                const total = state.questions.length;
                const score = state.score;
                this.users.delete(chatId);
                return ctx.replyWithHTML(`🎉 Yakun! Siz ${total} ta savoldan <b>${score}</b> tasiga to‘g‘ri javob berdingiz.\n\nYana 10 ta savol xohlaysizmi?`, telegraf_1.Markup.inlineKeyboard([
                    telegraf_1.Markup.button.callback('Ha, yana 10 ta', 'again'),
                    telegraf_1.Markup.button.callback('Yo‘q', 'stop'),
                ]));
            }
            const next = state.questions[state.index];
            await ctx.reply(`${state.index + 1}-savol:\n${next.text}`);
        });
        this.bot.on('callback_query', async (ctx) => {
            const data = 'data' in ctx.callbackQuery ? ctx.callbackQuery.data : undefined;
            if (data === 'again') {
                await this.startQuiz(ctx.from.id, ctx);
                await ctx.answerCbQuery();
            }
            else {
                await ctx.reply('OK! /quiz bilan qayta boshlang.');
                await ctx.answerCbQuery();
            }
        });
    }
    generateQuestion() {
        const ops = ['+', '-', '*'];
        const op = ops[Math.floor(Math.random() * ops.length)];
        const a = Math.floor(Math.random() * 13);
        const b = Math.floor(Math.random() * 13);
        let answer;
        switch (op) {
            case '+':
                answer = a + b;
                break;
            case '-':
                answer = a - b;
                break;
            case '*':
                answer = a * b;
                break;
        }
        return { text: `${a} ${op} ${b} = ?`, answer };
    }
    makeQuiz() {
        const qs = [];
        for (let i = 0; i < 10; i++)
            qs.push(this.generateQuestion());
        return qs;
    }
    async startQuiz(chatId, ctx) {
        const quiz = {
            questions: this.makeQuiz(),
            index: 0,
            score: 0,
        };
        this.users.set(chatId, quiz);
        const q = quiz.questions[0];
        await ctx.reply(`Boshladik! 10 ta savol.\n1-savol:\n${q.text}`, {
            reply_markup: { remove_keyboard: true },
        });
    }
};
exports.BotService = BotService;
exports.BotService = BotService = __decorate([
    (0, common_1.Injectable)()
], BotService);
//# sourceMappingURL=bot.service.js.map