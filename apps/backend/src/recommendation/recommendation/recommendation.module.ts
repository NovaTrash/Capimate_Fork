import { Module } from '@nestjs/common';
import { RecommendationService } from './recommendation.service';
import { RecommendationController } from './recommendation.controller';
import { TransactionModule } from '../../transaction/transaction.module';
import { AccestokenhelperModule } from '../../accesstokenhelper/access-token-helper.module';

@Module({
  imports: [TransactionModule, AccestokenhelperModule],
  providers: [RecommendationService],
  controllers: [RecommendationController],
  exports: [RecommendationService],
})
export class RecommendationModule {}
