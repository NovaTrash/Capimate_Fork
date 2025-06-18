import { Body, Controller, HttpException, HttpStatus, Post, Req, UnauthorizedException, UseGuards } from '@nestjs/common';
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
  @ApiResponse({ status: 400, description: 'User already exists.' })
  @ApiResponse({ status: 500, description: 'Creation failed.' })
  public async register(@Body() user: UserRegisterDto) {
    try {
      const userToRegister = new User();
      userToRegister.email = user.email;
      userToRegister.password = user.password;
      userToRegister.name = user.name;
      userToRegister.firstName = user.firstName;
      userToRegister.birthdate = user.birthdate;

      return await this.authService.register(userToRegister);
    } catch (error) {
      throw new HttpException((error as Error).message ?? 'An error occurred during registration', HttpStatus.BAD_REQUEST);
    }
  }

  @ApiBody({ type: UserLoginDto, isArray: true })
  @ApiResponse({ status: 200, description: 'Login successful.' })
  @ApiResponse({ status: 401, description: 'Wrong E-Mail or Password' })
  @ApiResponse({ status: 500, description: 'Login failed.' })
  @Post('login')
  public async login(@Body() body: UserLoginDto) {
    try {
      return await this.authService.login(body.email, body.password);
    } catch (error) {
      throw new HttpException((error as Error).message ?? 'An error occurred during login', HttpStatus.UNAUTHORIZED);
    }
  }

  @UseGuards(JwtAuthGuard)
  @Post('logout')
  @ApiResponse({ status: 200, description: 'User successfully logged out.' })
  @ApiResponse({ status: 401, description: 'User ID not found in request' })
  @ApiResponse({ status: 500, description: 'Logout failed.' })
  public async logout(@Req() req: RequestWithUser) {
    const userId = req.user?.sub;

    if (!userId) {
      throw new UnauthorizedException('User ID not found in request');
    }

    return await this.authService.logout(userId);
  }

  @UseGuards(RefreshTokenGuard)
  @Post('refresh')
  @ApiResponse({ status: 200, description: 'Tokens successfully refreshed.' })
  @ApiResponse({ status: 401, description: 'No user ID found in token' })
  @ApiResponse({ status: 500, description: 'Token refresh failed.' })
  @Post('refresh')
  public async refresh(@Req() req: RequestWithUser) {
    const userId = req.user?.sub;

    if (!userId) {
      throw new UnauthorizedException('No user ID found in token');
    }

    try {
      return await this.authService.refreshTokens(userId);
    } catch (error) {
      throw new HttpException((error as Error).message ?? 'An error occurred during token refresh', HttpStatus.UNAUTHORIZED);
    }
  }
}
