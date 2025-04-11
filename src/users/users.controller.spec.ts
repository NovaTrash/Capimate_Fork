import { UsersController } from './users.controller';
import { UsersService, User } from './users.service';

describe('UsersController', () => {
  let controller: UsersController;

  const mockUsers: User[] = [
    { id: 1, name: 'dennis', email: 'dennis@gmail.com' },
    { id: 2, name: 'timo', email: 'timo@gmail.com' },
  ];

  const mockUsersService: Partial<UsersService> = {
    findAll: jest.fn(() => mockUsers),
    findById: jest.fn((id: number) => mockUsers.find((user) => user.id === id)),
    findByEmail: jest.fn((email: string) =>
      mockUsers.find((user) => user.email === email),
    ),
    create: jest.fn((user: User) => {
      mockUsers.push(user);
      return user;
    }),
  };

  beforeEach(() => {
    controller = new UsersController(mockUsersService as UsersService);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('should return all users', () => {
    const result = controller.findAll();
    expect(result).toEqual(mockUsers);
    expect(mockUsersService.findAll).toHaveBeenCalled();
  });

  it('should return a user by id', () => {
    const result = controller.findById('1');
    expect(result).toEqual(mockUsers[0]);
    expect(mockUsersService.findById).toHaveBeenCalledWith(1);
  });

  it('should return a user by email', () => {
    const result = controller.findByEmail('dennis@gmail.com');
    expect(result).toEqual(mockUsers[0]);
    expect(mockUsersService.findByEmail).toHaveBeenCalledWith(
      'dennis@gmail.com',
    );
  });

  it('should create a new user', () => {
    const newUser: User = { id: 3, name: 'newUser', email: 'new@mail.com' };
    const result = controller.create(newUser);
    expect(result).toEqual(newUser);
    expect(mockUsersService.create).toHaveBeenCalledWith(newUser);
  });
});
