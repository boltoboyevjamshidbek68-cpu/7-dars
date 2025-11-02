import { OnModuleInit } from '@nestjs/common';
export declare class BotService implements OnModuleInit {
    private bot;
    private users;
    onModuleInit(): void;
    private setupBot;
    private generateQuestion;
    private makeQuiz;
    private startQuiz;
}
