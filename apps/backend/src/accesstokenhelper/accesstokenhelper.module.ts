import { Module } from '@nestjs/common';
import { AccestokenhelperService } from './accesstokenhelper.service';

@Module({
  providers: [AccestokenhelperService],
})
export class AccestokenhelperModule {}
