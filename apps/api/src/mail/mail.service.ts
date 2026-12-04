import { Injectable } from '@nestjs/common';
import { MailerService } from '@nestjs-modules/mailer';
import { userEmailDto } from '../users/dto/userEmail.dto';
//import { User } from '../../src/auth/entities/user.entity';

@Injectable()
export class MailService {

    constructor(private mailerService: MailerService) {}
/*
    async sendUserConfirmation(user: User, token: string) {
        
        const url = `example.com/auth/confirm?token=${token}`;

        await this.mailerService.sendMail({
            to: "test@gmail.com",
            subject: 'Welcome to Nice App! Confirm your Email',
            template: '/confirmation', 
            context: { 
                name: user.name,
                url,
            },
        });
    }*/
    async sendUserConfirmation(token: string) {
        
        const url = `https://ngsmart.in/auth/confirm?token=${token}`;

        await this.mailerService.sendMail({
            to: "test@gmail.com",
            subject: 'Welcome to Nice App! Confirm your Email',
            template: '/confirmation', 
            context: { 
                name: 'Admin',
                url,
            },
        });
    }

    async sendEmail(data: any) {
        const url = `https://ngsmart.in/api/v1/auth/confirm?token=${data.token}`;
        await this.mailerService.sendMail({
            to: data.to,
            subject: data.subject,
            template: './confirmation',
            from:'Admin',
            context: { 
                name: 'Admin',
                url
            },
        });
    }

    async emailTest(emailData: userEmailDto, req?:any) {
    return  await this.mailerService.sendMail({
            to: emailData.to,
            subject: emailData.subject,
            template: './email-test',
            from:emailData.from,
            context: { 
                name: 'Admin',
                 body: emailData.body
            },
        });
    }
}
