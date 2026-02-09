/* eslint-disable @typescript-eslint/no-unused-vars */
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy, 'jwt-access') {
  constructor(prisma: PrismaService, config: ConfigService) {
    const jwtSecret = config.get('JWT_SECRET');

    if (!jwtSecret) {
      throw new Error('JWT_SECRET is not defined');
    }

    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      secretOrKey: jwtSecret,
    });
    this.prisma = prisma;
    this.config = config;
  }

  private readonly prisma: PrismaService;
  private readonly config: ConfigService;

  async validate(payload: { sub: number }) {
    console.log(payload);
    const dbUser = await this.prisma.user.findUnique({
      where: { id: payload.sub },
      include: {
        roles: {
          include: {
            rolePermissions: {
              select: {
                name: true,
              },
            },
          },
        },
      },
    });

    if (!dbUser) {
      throw new UnauthorizedException();
    }
    // console.log(JSON.stringify(dbUser));

    const roles = dbUser.roles;
    const permissions = [
      ...new Set(
        roles.flatMap((role) => role.rolePermissions.map((p) => p.name))
      ),
    ];

    // console.log(permissionNames);
    const { password, refreshToken, ...user } = dbUser;
    const finalUser = { ...user, permissions };
    // console.log(finalUser);
    return { ...finalUser };
  }
}
