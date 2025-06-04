import { Module } from '@nestjs/common';
import { AccessTokenHelperService } from './access-token-helper.service';
import { UsersModule } from '../users/users.module';

@Module({
  imports: [UsersModule],
  providers: [AccessTokenHelperService],
  exports: [AccessTokenHelperService],
})
export class AccestokenhelperModule {}
