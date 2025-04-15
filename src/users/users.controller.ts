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

  //stub for frontend testing
  // POST /users/login
  @Post('login')
  async login(
    @Body() body: { email: string; password: string },
  ): Promise<{ success: boolean; message: string }> {
    const user = await this.usersService.findByEmail(body.email);
    if (user && user.password === body.password) {
      return { success: true, message: 'Login successful' };
    }
    return { success: false, message: 'Wrong E-Mail or Password' };
  }

  @Post('register')
  async register(
    @Body() user: User,
  ): Promise<{ success: boolean; message: string }> {
    const existingUser = await this.usersService.findByEmail(user.email);
    if (existingUser) {
      return { success: false, message: 'User already exists' };
    }
    await this.usersService.create(user);
    return { success: true, message: 'User registered successfully' };
  }
}
