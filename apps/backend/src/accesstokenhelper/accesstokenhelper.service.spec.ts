import { Test, TestingModule } from '@nestjs/testing';
import { AccestokenhelperService } from './accesstokenhelper.service';
import { UsersService } from '../users/users.service';
import { UnauthorizedException, NotFoundException } from '@nestjs/common';
import * as jwt from 'jsonwebtoken';

describe('AccestokenhelperService', () => {
  let service: AccestokenhelperService;
  let usersService: UsersService;

  const mockUserService = {
    findById: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AccestokenhelperService,
        { provide: UsersService, useValue: mockUserService },
      ],
    }).compile();

    service = module.get<AccestokenhelperService>(AccestokenhelperService);
    usersService = module.get<UsersService>(UsersService);

    jest.clearAllMocks();
  });

  describe('extractUserIdFromToken', () => {
    it('should throw NotFoundException if user not found', async () => {
      mockUserService.findById.mockResolvedValue(null);
      const token = 'Bearer validtoken';

      // Mock decodeToken to return a valid payload with sub
      jest.spyOn(service, 'decodeToken').mockReturnValue({
        sub: 'user123',
        email: 'test@example.com',
        iat: Date.now(),
        exp: Date.now() + 10000,
      });

      await expect(service.extractUserIdFromToken(token)).rejects.toThrow(NotFoundException);
      expect(mockUserService.findById).toHaveBeenCalledWith('user123');
    });

    it('should return userId if user found', async () => {
      mockUserService.findById.mockResolvedValue({ id: 'user123', name: 'Test User' });
      const token = 'Bearer validtoken';

      jest.spyOn(service, 'decodeToken').mockReturnValue({
        sub: 'user123',
        email: 'test@example.com',
        iat: Date.now(),
        exp: Date.now() + 10000,
      });

      const userId = await service.extractUserIdFromToken(token);
      expect(userId).toBe('user123');
      expect(mockUserService.findById).toHaveBeenCalledWith('user123');
    });
  });

  describe('decodeToken', () => {
    it('should throw UnauthorizedException on invalid token', () => {
      jest.spyOn(jwt, 'verify').mockImplementation(() => {
        throw new Error('invalid token');
      });

      expect(() => service.decodeToken('badtoken')).toThrow(UnauthorizedException);
    });

    it('should throw UnauthorizedException on expired token', () => {
      jest.spyOn(jwt, 'verify').mockImplementation(() => {
        const error = new jwt.TokenExpiredError('jwt expired', new Date());
        throw error;
      });

      expect(() => service.decodeToken('expiredtoken')).toThrow(UnauthorizedException);
    });
  });
});