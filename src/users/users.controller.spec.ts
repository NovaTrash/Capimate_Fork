import { Test, TestingModule } from '@nestjs/testing';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';
import { User } from './entities/user.entity';

describe('UserController', () => {
  let controller: UsersController;
  let service: UsersService;

  const mockUsers: User[] = [
    {
      id: 'unique1',
      email: 'hw@gmail.com',
      name: 'wirth',
      firstName: 'hw',
      birthdate: '2002-11-19',
      password: 'hashedpassword123',
      isAdminRole: false,
      refreshToken: '12345',
    },
    {
      id: 'unique2',
      email: 'dennis@gmail.com',
      name: 'leister',
      firstName: 'dennis',
      birthdate: '1997-10-12',
      password: 'securepassword456',
      isAdminRole: true,
      refreshToken: '12345',
    },
  ];

  const mockUsersService = {
    findAll: jest.fn().mockResolvedValue(mockUsers),
    findById: jest
      .fn()
      .mockImplementation((id: string) =>
        Promise.resolve(mockUsers.find((user) => user.id === id || null)),
      ),
    findByEmail: jest
      .fn()
      .mockImplementation((email: string) =>
        Promise.resolve(mockUsers.find((user) => user.email === email)),
      ),
    create: jest
      .fn()
      .mockImplementation((user: User) =>
        Promise.resolve({ ...user, id: 'unique3' }),
      ),
    delete: jest
      .fn()
      .mockImplementation((id: string) =>
        Promise.resolve(mockUsers.find((user) => user.id === id)),
      ),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [UsersController],
      providers: [{ provide: UsersService, useValue: mockUsersService }],
    }).compile();

    controller = module.get<UsersController>(UsersController);
    service = module.get<UsersService>(UsersService);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('should return all users', async () => {
    const result = await controller.findAll();
    expect(result).toEqual(mockUsers);
    // eslint-disable-next-line @typescript-eslint/unbound-method
    expect(service.findAll).toHaveBeenCalled();
  });

  it('should return a user by id', async () => {
    const id = 'unique1';
    const result = await controller.findById(id);
    expect(result).toEqual(mockUsers[0]);
    // eslint-disable-next-line @typescript-eslint/unbound-method
    expect(service.findById).toHaveBeenCalledWith(id);
  });

  it('should return a user by email', async () => {
    const email = 'hw@gmail.com';
    const result = await controller.findByEmail(email);
    expect(result).toEqual(mockUsers[0]);
    // eslint-disable-next-line @typescript-eslint/unbound-method
    expect(service.findByEmail).toHaveBeenCalledWith(email);
  });

  it('should create a new user', async () => {
    const newUser = {
      email: 'timo@gmail.com',
      name: 'schmitz',
      firstName: 'timo',
      birthdate: '1999-12-16',
      password: 'anothersupersecurepassword18',
      isAdminRole: true,
      refreshToken: '12345',
    } as User;
    const result = await controller.create(newUser);
    expect(result).toEqual({ ...newUser, id: 'unique3' });
  });

  it('should delete a user by id', async () => {
    const id = 'unique1';
    const deletedUser = await controller.delete(id);
    expect(deletedUser).toEqual(mockUsers[0]);
    // eslint-disable-next-line @typescript-eslint/unbound-method
    expect(service.delete).toHaveBeenCalledWith(id);
  });
});
