import { Controller, Get, Param, Post, Body, Delete } from '@nestjs/common';
import { UsersService } from './users.service';
import { User } from './entities/user.entity';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  // GET /users
  @Get()
  findAll(): Promise<User[]> {
    return this.usersService.findAll();
  }

  // GET /users/id/1
  @Get('id/:id')
  findById(@Param('id') id: string): Promise<User | null> {
    return this.usersService.findById(id);
  }

  // GET /users/email/dennis@gmail.com
  @Get('email/:email')
  findByEmail(@Param('email') email: string): Promise<User | null> {
    return this.usersService.findByEmail(email);
  }

  // POST /users
  @Post()
  create(@Body() user: User): Promise<User> {
    return this.usersService.create(user);
  }

  //DELETE /users/id/1
  @Delete('delete/:id')
  delete(@Param('id') id: string): Promise<User> {
    return this.usersService.delete(id);
  }
}
