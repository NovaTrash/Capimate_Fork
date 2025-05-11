import * as jwt from 'jsonwebtoken';
import { UnauthorizedException } from '@nestjs/common';

export interface DecodedToken {
  sub: string;
  email: string;
  iat: number;
  exp: number;
}

export function decodeToken(token: string): DecodedToken {
  try {
    return jwt.verify(token, 'access_secret') as DecodedToken;
  } catch (error: unknown) {
    if (error instanceof jwt.TokenExpiredError) {
      throw new UnauthorizedException('Access token is expired');
    }
    throw new UnauthorizedException('Invalid access token');
  }
}

export function extractUserIdFromToken(token: string): string {
  const cleanedToken = token.replace('Bearer ', '').trim();
  const decodedToken: DecodedToken = decodeToken(cleanedToken);

  return decodedToken.sub;
}


