import { UsersService, User } from './users.service';

describe('UsersService', () => {
  let service: UsersService;

  beforeEach(() => {
    service = new UsersService();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should return all users', () => {
    const result = service.findAll();
    expect(result.length).toBeGreaterThan(0);
    expect(result).toEqual(
      expect.arrayContaining([expect.objectContaining({ name: 'dennis' })]),
    );
  });

  it('should find a user by id', () => {
    const user = service.findById(1);
    expect(user).toBeDefined();
    expect(user?.name).toBe('dennis');
  });

  it('should return undefined if user not found by id', () => {
    const user = service.findById(999);
    expect(user).toBeUndefined();
  });

  it('should find a user by email', () => {
    const user = service.findByEmail('dennis@gmail.com');
    expect(user).toBeDefined();
    expect(user?.id).toBe(1);
  });

  it('should return undefined if user not found by email', () => {
    const user = service.findByEmail('not@found.com');
    expect(user).toBeUndefined();
  });

  it('should create a new user', () => {
    const newUser: User = { id: 4, name: 'lena', email: 'lena@mail.com' };
    const result = service.create(newUser);

    expect(result).toEqual(newUser);
    expect(service.findById(4)).toEqual(newUser);
    expect(service.findAll()).toContainEqual(newUser);
  });
});
