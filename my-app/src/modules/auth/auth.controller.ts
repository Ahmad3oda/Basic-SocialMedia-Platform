import {
  Body,
  Controller,
  HttpCode,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { ApiCreatedResponse, ApiOperation } from '@nestjs/swagger';
import type { Request } from 'express';
import { Public } from 'src/decorators/is-public.decorator';
import { JwtRefreshGuard } from 'src/guards/jwt/jwt-refresh.guard';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';

@Controller({ path: 'auth', version: '1' })
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  /**
   * @summary Register a new user
   * @route POST /auth/register
   * @param registerDto - Data Transfer Object containing user registration details
   * @returns - Generated access and refresh tokens for the new user
   * @description This endpoint registers a new user in the system.
   */
  @ApiOperation({
    summary: 'Register a new user',
    description: 'This endpoint registers a new user in the system.',
  })
  @ApiCreatedResponse({
    description:
      'The access and refresh tokens have been successfully created.',
    schema: {
      properties: {
        access: { type: 'string', example: 'access_token_example' },
        refresh: { type: 'string', example: 'refresh_token_example' },
      },
    },
  })
  @Public()
  @HttpCode(201)
  @Post('register')
  register(@Body() registerDto: RegisterDto) {
    return this.authService.register(registerDto);
  }

  /**
   * @summary Login an existing user
   * @route POST /auth/login
   * @param loginDto - Data Transfer Object containing user login details
   * @returns - Generated access and refresh tokens for the user
   * @description This endpoint logs in an existing user.
   */
  @ApiOperation({
    summary: 'Login an existing user',
    description: 'This endpoint logs in an existing user.',
  })
  @ApiCreatedResponse({
    description:
      'The access and refresh tokens have been successfully created.',
    schema: {
      properties: {
        access: { type: 'string', example: 'access_token_example' },
        refresh: { type: 'string', example: 'refresh_token_example' },
      },
    },
  })
  @Public()
  @Post('login')
  login(@Body() loginDto: LoginDto) {
    return this.authService.login(loginDto);
  }

  /**
   * @summary Refresh tokens for a user
   * @route POST /auth/refresh/:id
   * @param id - The ID of the user to refresh tokens for
   * @param refreshToken - The refresh token provided by the user
   * @returns - New access and refresh tokens for the user
   * @description This endpoint refreshes the access and refresh tokens for a user.
   */
  @ApiOperation({
    summary: 'Refresh tokens for a user',
    description:
      'This endpoint refreshes the access and refresh tokens for a user.',
  })
  @ApiCreatedResponse({
    description:
      'The new access and refresh tokens have been successfully created.',
    schema: {
      properties: {
        access: { type: 'string', example: 'new_access_token_example' },
        refresh: { type: 'string', example: 'new_refresh_token_example' },
      },
    },
  })
  @Post('refresh')
  @UseGuards(JwtRefreshGuard)
  @Public()
  refresh(@Req() req: Request, @Body('refreshToken') refreshToken: string) {
    const userId = req['user']['id'];
    return this.authService.refreshTokens(userId, refreshToken);
  }
}
