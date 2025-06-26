import { Injectable } from '@nestjs/common';
import { UsersService } from '../users/users.service';
import { AuthService } from '../auth/auth.service';
import { TransactionTypeService } from '../transaction/types/transaction-type.service';
import { User } from '../users/entities/user.entity';
import { TransactionType } from '../transaction/entities/transaction-type.entity';

@Injectable()
export class SeedService {
  constructor(
    private readonly usersService: UsersService,
    private readonly authService: AuthService,
    private readonly transactionTypeService: TransactionTypeService,
  ) {}

  async runSeed(): Promise<string> {
    const adminUser = new User();
    adminUser.firstName = 'adminFirstName';
    adminUser.name = 'adminLastName';
    adminUser.email = 'adminEmail@mail.com';
    adminUser.password = 'adminPassword';
    adminUser.birthdate = new Date().setUTCFullYear(new Date().getUTCFullYear() - 18);
    adminUser.isAdminRole = true;
    await this.usersService.create(adminUser);

    const normalUser = new User();
    normalUser.firstName = 'NonAdminFirstName';
    normalUser.name = 'NonAdminLastName';
    normalUser.email = 'nonAdminEmail@mail.com';
    normalUser.password = 'nonAdminPassword';
    normalUser.birthdate = new Date().setUTCFullYear(new Date().getUTCFullYear() - 20);
    normalUser.isAdminRole = false;
    await this.authService.register(normalUser);

    const types = [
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

    for (const name of types) {
      const type = new TransactionType();
      type.name = name;
      await this.transactionTypeService.create(type);
    }

    return 'Seed completed';
  }
}
