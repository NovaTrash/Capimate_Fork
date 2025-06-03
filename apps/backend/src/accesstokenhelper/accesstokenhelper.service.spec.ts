import { Test, TestingModule } from '@nestjs/testing';
import { AccestokenhelperService } from './accesstokenhelper.service';
import { UsersService } from '../users/users.service';

describe('AccestokenhelperService', () => {
  let service: AccestokenhelperService;
  let usersService: UsersService;

  const mockUserService = { findById: jest.fn() };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [AccestokenhelperService, { provide: UsersService, useValue: mockUserService }],
    }).compile();

    service = module.get<AccestokenhelperService>(AccestokenhelperService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
