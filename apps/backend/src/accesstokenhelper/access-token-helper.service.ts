import { Injectable } from '@nestjs/common';
import * as jwt from 'jsonwebtoken';
import { UnauthorizedException, NotFoundException } from '@nestjs/common';
import { UsersService } from '../users/users.service';
@Injectable()
export class AccessTokenHelperService {
  constructor(private readonly userService: UsersService) {}

  decodeToken(token: string): DecodedToken {
    try {
      return jwt.verify(token, 'access_secret') as DecodedToken;
    } catch (error: unknown) {
      if (error instanceof jwt.TokenExpiredError) {
        throw new UnauthorizedException('Access token is expired');
      }
      throw new UnauthorizedException('Invalid access token');
    }
  }

  async extractUserIdFromToken(token: string): Promise<string> {
    const cleanedToken = token.replace('Bearer ', '').trim();
    const decodedToken: DecodedToken = this.decodeToken(cleanedToken);
    const userId = decodedToken.sub;

    if (!(await this.userService.findById(userId))) {
      throw new NotFoundException(`userId ${userId} not found in database`);
    }

    return decodedToken.sub;
  }
}

export interface DecodedToken {
  sub: string;
  email: string;
  iat: number;
  exp: number;
}
