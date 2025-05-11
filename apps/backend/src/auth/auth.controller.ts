import { Body, Controller, Post, Req, UnauthorizedException, UseGuards } from '@nestjs/common';
import { AuthService } from './auth.service';
import { Request } from 'express';
import { JwtAuthGuard } from './jwt-auth.guard';
import { RefreshTokenGuard } from './refresh-token.strategy';
import { User } from '../users/entities/user.entity';
import { UserRegisterDto } from './dto/user-register.dto';
import { ApiBody, ApiResponse } from '@nestjs/swagger';
import { UserLoginDto } from './dto/user-login.dto';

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
  @ApiBody({ type: UserRegisterDto, isArray: true })
  @ApiResponse({ status: 201, description: 'User successfully created.' })
  @ApiResponse({ status: 500, description: 'Creation failed.' })
  register(@Body() user: UserRegisterDto) {
    const userToRegister = new User();
    userToRegister.email = user.email;
    userToRegister.password = user.password;
    userToRegister.name = user.name;
    userToRegister.firstName = user.firstName;
    userToRegister.birthdate = user.birthdate;

    return this.authService.register(userToRegister);
  }

  @ApiBody({ type: UserLoginDto, isArray: true })
  @ApiResponse({
    status: 200,
    description: 'Login successful.',
    schema: {
      example: {
        accessToken: 'your-jwt-token',
        refreshToken: 'your-refresh-token',
      },
    },
  })
  @ApiResponse({ status: 401, description: 'Wrong E-Mail or Password' })
  @ApiResponse({ status: 500, description: 'Login failed.' })
  @Post('login')
  login(@Body() body: UserLoginDto) {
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
  @ApiResponse({
    status: 200,
    description: 'Tokens successfully refreshed.',
    schema: {
      example: {
        accessToken: 'new-jwt-token',
        refreshToken: 'new-refresh-token',
      },
    },
  })
  @ApiResponse({ status: 401, description: 'No user ID found in token' })
  @ApiResponse({ status: 500, description: 'Token refresh failed.' })
  @Post('refresh')
  refresh(@Req() req: RequestWithUser) {
    const userId = req.user?.sub;
    if (!userId) {
      throw new UnauthorizedException('No user ID found in token');
    }

    return this.authService.refreshTokens(userId);
  }
}
