import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import * as nodemailer from 'nodemailer';

@Processor('email')
export class EmailWorker extends WorkerHost {
  async process(job: Job): Promise<any> {
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT),
      service: 'gmail',
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });

    const { to, title, content } = job.data;
    const info = await transporter.sendMail({
      from: '"NestJS Mailer"',
      to,
      subject: title,
      text: content,
    });

    console.log('Message sent: ', info.messageId);
    // return info;
  }
}
