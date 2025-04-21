import { Body, Controller, Post } from '@nestjs/common';
import { CsvuploadService } from './csvupload.service';
import { CsvUploadItemDto } from './dto/upload-csv.dto';
@Controller('csvupload')
export class CsvuploadController {
  constructor(private readonly csvuploadService: CsvuploadService) {}

  @Post()
  importCSV(@Body() body: CsvUploadItemDto[]): { rows: number } {
    console.log('Empfangene CSV-Daten:', body);
    return { rows: body.length };
  }
}