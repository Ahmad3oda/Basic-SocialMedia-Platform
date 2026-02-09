import { Injectable, NestMiddleware } from '@nestjs/common';
import { Request, Response } from 'express';
import { CustomLogger } from 'src/logs/custom.logger';

@Injectable()
export class LoggerMiddleware implements NestMiddleware {
  use(req: Request, res: Response, next: () => void) {
    const logger = new CustomLogger();
    const { method, originalUrl, ip } = req;
    const startTime = Date.now();
    logger.log(
      `[${new Date().toISOString()}] ${method} ${originalUrl} - ${ip}`
    );
    res.on('finish', () => {
      const statusCode = res.statusCode;
      logger.log(
        `[${new Date().toISOString()}] ${method} ${originalUrl} - ${ip} - ${statusCode} - ${Date.now() - startTime}ms`
      );
    });
    next();
  }
}
