import { Module } from '@nestjs/common';
import { CsvuploadService } from './csvupload.service';
import { CsvuploadController } from './csvupload.controller';

@Module({
  providers: [CsvuploadService],
  controllers: [CsvuploadController]
})
export class CsvuploadModule {}
