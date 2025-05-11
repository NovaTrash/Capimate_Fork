import { Module } from '@nestjs/common';
import { CsvuploadService } from './csvupload.service';
import { CsvuploadController } from './csvupload.controller';
import { TransactionModule } from '../transaction/transaction.module';

@Module({
  providers: [CsvuploadService],
  controllers: [CsvuploadController],
  imports: [TransactionModule],
})
export class CsvuploadModule {}
