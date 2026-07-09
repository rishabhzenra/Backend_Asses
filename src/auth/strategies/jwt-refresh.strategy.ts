import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { Request } from 'express';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { AppConfig } from '../../config/configuration';
import { JwtPayload } from '../interfaces/jwt-payload.interface';

export interface AuthenticatedUserWithRefreshToken {
  id: string;
  email: string;
  refreshToken: string;
}

@Injectable()
export class JwtRefreshStrategy extends PassportStrategy(
  Strategy,
  'jwt-refresh',
) {
  constructor(configService: ConfigService) {
    const jwt = configService.get<AppConfig['jwt']>('jwt')!;
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: jwt.refreshSecret,
      passReqToCallback: true,
    });
  }

  validate(
    req: Request,
    payload: JwtPayload,
  ): AuthenticatedUserWithRefreshToken {
    const refreshToken = ExtractJwt.fromAuthHeaderAsBearerToken()(
      req,
    ) as string;
    return { id: payload.sub, email: payload.email, refreshToken };
  }
}
