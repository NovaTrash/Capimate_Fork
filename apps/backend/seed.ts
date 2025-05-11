import { NestFactory } from '@nestjs/core';
import { UsersService } from './src/users/users.service';
import { AppModule } from './src/app.module';
import { User } from './src/users/entities/user.entity';
import { TransactionTypeService } from './src/transaction/types/transaction-type.service';
import { TransactionType } from './src/transaction/entities/transaction-type.entity';
import { AuthService } from './src/auth/auth.service';

async function bootstrap() {
  const app = await NestFactory.createApplicationContext(AppModule);
  const userService: UsersService = app.get(UsersService);
  const transactionTypeService = app.get(TransactionTypeService);
  if (!userService) {
    return;
  }

  const newUser: User = new User();

  newUser.firstName = 'adminFirstName';
  newUser.name = 'adminLastName';
  newUser.email = 'adminEmail@mail.com';
  newUser.password = 'adminPassword';
  newUser.birthdate = new Date(
    new Date().setUTCFullYear(new Date().getUTCFullYear() - 18),
  ).getTime();
  newUser.isAdminRole = true;

  await userService.create(newUser);

  const newNonAdminUser: User = new User();

  newNonAdminUser.firstName = 'NonAdminFirstName';
  newNonAdminUser.name = 'NonAdminLastName';
  newNonAdminUser.email = 'nonAdminEmail@mail.com';
  newNonAdminUser.password = 'nonAdminPassword';
  newNonAdminUser.birthdate = new Date(new Date().setUTCFullYear(new Date().getUTCFullYear() - 20)).getTime();
  newNonAdminUser.isAdminRole = false;

  await app.get(AuthService).register(newNonAdminUser);

  const transactionTypes: string[] = [
    'shopping',
    'food',
    'rent',
    'utilities',
    'transportation',
    'health',
    'entertainment',
    'education',
    'insurance',
    'savings',
    'gifts',
    'home',
    'pets',
    'miscellaneous',
    'wages',
    'investments',
    'selling',
  ];

  const transactionTypeEntities: TransactionType[] = [];

  transactionTypes.forEach((type) => {
    const transactionType = new TransactionType();
    transactionType.name = type;
    transactionTypeEntities.push(transactionType);
  });

  for (const transactionType of transactionTypeEntities) {
    await transactionTypeService.create(transactionType);
  }

  await app.close();
}
void bootstrap();
