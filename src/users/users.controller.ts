import { Controller, Get, Param, Post, Body } from '@nestjs/common';
import { UsersService } from './users.service';
import { User } from './users.service';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  // GET /users
  @Get()
  findAll(): User[] {
    return this.usersService.findAll();
  }

  // GET /users/id/1
  @Get('id/:id')
  findById(@Param('id') id: string): User | undefined {
    return this.usersService.findById(Number(id));
  }

  // GET /users/email/dennis@gmail.com
  @Get('email/:email')
  findByEmail(@Param('email') email: string): User | undefined {
    return this.usersService.findByEmail(email);
  }

  // POST /users
  @Post()
  create(@Body() user: User): User | undefined {
    return this.usersService.create(user);
  }
}
