import { Body, Controller, Post, Headers } from '@nestjs/common';
import { CsvuploadService } from './csvupload.service';
import { CsvUploadItemDto } from './dto/upload-csv.dto';
import { extractUserIdFromToken } from '../helper/accesstokenhelper';
@Controller('csvupload')
export class CsvuploadController {
  constructor(private readonly csvuploadService: CsvuploadService) {}

  @Post()
  importCSV(
    @Headers('Authorization') accessToken: string,
    @Body() body: CsvUploadItemDto[],
  ): { rows: number } {
    const userId = extractUserIdFromToken(accessToken);
    this.csvuploadService.saveData(userId, body);
    return { rows: body.length };
  }
}
