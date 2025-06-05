import { Module } from '@nestjs/common';
import { CsvuploadService } from './csvupload.service';
import { CsvuploadController } from './csvupload.controller';
import { TransactionModule } from '../transaction/transaction.module';
import { AccestokenhelperModule } from '../accesstokenhelper/access-token-helper.module';

@Module({
  providers: [CsvuploadService],
  controllers: [CsvuploadController],
  imports: [TransactionModule, AccestokenhelperModule],
})
export class CsvuploadModule {}
