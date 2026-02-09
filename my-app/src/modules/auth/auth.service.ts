import { InjectQueue } from '@nestjs/bullmq';
import {
  BadRequestException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { Queue } from 'bullmq';
import { PrismaService } from 'src/prisma/prisma.service';
import { SseService } from '../sse/sse.service';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';

@Injectable()
export class AuthService {
  constructor(
    private readonly prismaService: PrismaService,
    private readonly jwtService: JwtService,
    private readonly sse: SseService,
    @InjectQueue('email') readonly emailQueue: Queue,
    private readonly config: ConfigService<
      {
        JWT_SECRET: string;
        JWT_EXPIRES_IN: string;
        JWT_REFRESH_SECRET: string;
        JWT_REFRESH_EXPIRES_IN: string;
      },
      true
    >
  ) {}

  async sendEmail(to: string, title: string, content: string) {
    await this.emailQueue.add('email', {
      to,
      title,
      content,
    });
  }

  /**
   * @summary Register a new user
   * @param registerDto - Data Transfer Object containing user registration details
   * @returns - Generated access and refresh tokens for the new user
   */
  async register(registerDto: RegisterDto) {
    const user = await this.prismaService.user.findUnique({
      where: { email: registerDto.email },
    });
    if (user) {
      throw new BadRequestException('User already exists');
    }

    registerDto.password = bcrypt.hashSync(registerDto.password, 10);
    const newUser = await this.prismaService.user.create({
      data: { ...registerDto },
    });

    const tokens = await this.generateTokens({
      sub: newUser.id,
      email: newUser.email,
    });

    this.sse.broadcast('register', {
      event: 'NEW_REGISTER',
      userId: newUser.id,
    });

    await this.saveRefreshToken(newUser.id, tokens.refresh);
  }

  /**
   * @summary Login an existing user
   * @param loginDto - Data Transfer Object containing user login details
   * @returns - Generated access and refresh tokens for the user
   */
  async login(loginDto: LoginDto) {
    const user = await this.prismaService.user.findUnique({
      where: { email: loginDto.email },
    });
    if (!user) {
      throw new BadRequestException('Invalid credentials');
    }
    const isPasswordValid = bcrypt.compareSync(
      loginDto.password,
      user.password
    );
    if (!isPasswordValid) {
      throw new BadRequestException('Invalid credentials');
    }

    const tokens = await this.generateTokens({
      sub: user.id,
      email: user.email,
    });

    await this.saveRefreshToken(user.id, tokens.refresh);
    this.sendEmail('ahmadouda1211@gmail.com', 'Email', 'Content');
    return tokens;
  }

  /**
   * @summary Generate JWT access and refresh tokens
   * @param payload - Payload to be included in the tokens
   * @returns - An object containing the access and refresh tokens
   */
  async generateTokens(payload: any) {
    const access = await this.jwtService.signAsync(payload, {
      secret: this.config.get('JWT_SECRET'),
      expiresIn: this.config.get('JWT_EXPIRES_IN'),
    });
    const refresh = await this.jwtService.signAsync(payload, {
      secret: this.config.get('JWT_REFRESH_SECRET'),
      expiresIn: this.config.get('JWT_REFRESH_EXPIRES_IN'),
    });
    return { access, refresh };
  }

  /**
   * @summary Save the hashed refresh token for a user
   * @param userId - ID of the user
   * @param refreshToken - The refresh token to be saved
   */
  async saveRefreshToken(userId: number, refreshToken: string) {
    refreshToken = bcrypt.hashSync(refreshToken, 10);
    return this.prismaService.user.update({
      where: { id: userId },
      data: { refreshToken },
    });
  }

  /**
   * @summary Refresh JWT tokens for a user
   * @param userId - ID of the user
   * @param refreshToken - The refresh token to be used
   */
  async refreshTokens(userId: number, refreshToken: string) {
    const user = await this.prismaService.user.findUnique({
      where: { id: userId },
    });
    if (!user || !user.refreshToken) {
      throw new UnauthorizedException('Access denied');
    }

    const isValid = await bcrypt.compare(refreshToken, user.refreshToken);
    if (!isValid) {
      throw new UnauthorizedException('Access denied');
    }
    const tokens = await this.generateTokens({
      sub: user.id,
      email: user.email,
    });

    await this.saveRefreshToken(user.id, tokens.refresh);
    return tokens;
  }
}
