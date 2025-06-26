import { Module } from '@nestjs/common';
import { SeedService } from './seed.service';
import { SeedController } from './seed.controller';
import { UsersModule } from '../users/users.module';
import { AuthModule } from '../auth/auth.module';
import { TransactionTypeModule } from '../transaction/types/transaction-type.module';

@Module({
  providers: [SeedService],
  controllers: [SeedController],
  imports: [UsersModule, AuthModule, TransactionTypeModule],
})
export class SeedModule {}
