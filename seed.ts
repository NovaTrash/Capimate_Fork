import { NestFactory } from '@nestjs/core';
import { UsersService } from './src/users/users.service';
import { AppModule } from './src/app.module';
import { User } from './src/users/entities/user.entity';

async function bootstrap() {
  const app = await NestFactory.createApplicationContext(AppModule);
  const userService: UsersService = app.get(UsersService);

  if (!userService) {
    return;
  }

  const newUser: User = new User();

  newUser.firstName = 'adminFirstName';
  newUser.name = 'adminLastName';
  newUser.email = 'adminEmail@mail.com';
  newUser.password = 'adminPassword';
  newUser.birthdate = '2000-01-01';
  newUser.isAdminRole = true;

  await userService.create(newUser);

  const newNonAdminUser: User = new User();

  newNonAdminUser.firstName = 'NonAdminFirstName';
  newNonAdminUser.name = 'NonAdminLastName';
  newNonAdminUser.email = 'nonAdminEmail@mail.com';
  newNonAdminUser.password = 'nonAdminPassword';
  newNonAdminUser.birthdate = '2000-01-01';
  newNonAdminUser.isAdminRole = false;

  await userService.create(newNonAdminUser);

  await app.close();
}
void bootstrap();
