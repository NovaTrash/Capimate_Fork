import { Injectable } from '@nestjs/common';

export interface User {
  id: number;
  name: string;
  email: string;
}

@Injectable()
export class UsersService {
  //mockdata, will be replaced by real code when database is ready
  private readonly users: User[] = [
    {
      id: 1,
      name: 'dennis',
      email: 'dennis@gmail.com',
    },
    {
      id: 2,
      name: 'timo',
      email: 'timo@gmail.com',
    },
    {
      id: 3,
      name: 'hw',
      email: 'hw@gmail.com',
    },
  ];

  findAll(): User[] {
    return this.users;
  }

  findById(id: number): User | undefined {
    return this.users.find((user) => user.id === id);
  }

  findByEmail(email: string): User | undefined {
    return this.users.find((user) => user.email === email);
  }

  create(user: User): User {
    this.users.push(user);
    return user;
  }
}
