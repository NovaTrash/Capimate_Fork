import { Body, Controller, Post, Req, UseGuards } from '@nestjs/common';
import { AuthService } from './auth.service';
import { Request } from 'express';
import { JwtAuthGuard } from './jwt-auth.guard';
import { RefreshTokenGuard } from './refresh-token.strategy';
import { User } from '../users/entities/user.entity';

export interface RequestWithUser extends Request {
  user?: {
    sub: string;
    email: string;
    isAdmin?: boolean;
    [key: string]: any;
  };
}

@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @Post('register')
  register(@Body() user: User) {
    return this.authService.register(user);
  }

  @Post('login')
  login(@Body() body: { email: string; password: string }) {
    return this.authService.login(body.email, body.password);
  }

  @UseGuards(JwtAuthGuard)
  @Post('logout')
  logout(@Req() req: RequestWithUser) {
    const userId = req.user?.sub;
    if (!userId) {
      throw new Error('User ID not found in request');
    }

    return this.authService.logout(userId);
  }

  @UseGuards(RefreshTokenGuard)
  @Post('refresh')
  refresh(@Req() req: RequestWithUser) {
    const userId = req.user?.sub;
    const authHeader = req.headers?.authorization;

    if (!userId) {
      throw new Error('Missing user ID in request');
    }

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new Error('Authorization header missing or malformed');
    }

    const token = authHeader.replace('Bearer ', '');

    return this.authService.refreshTokens(userId, token);
  }
}
