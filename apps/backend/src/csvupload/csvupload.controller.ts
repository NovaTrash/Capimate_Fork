import { Body, Controller, Post, Headers } from '@nestjs/common';
import { ApiBody, ApiResponse, ApiTags } from '@nestjs/swagger';
import { CsvuploadService } from './csvupload.service';
import { CsvUploadItemDto } from './dto/upload-csv.dto';
import { extractUserIdFromToken } from '../helper/accesstokenhelper';

@ApiTags('csvupload')
@Controller('csvupload')
export class CsvuploadController {
  constructor(private readonly csvuploadService: CsvuploadService) {}

  @Post()
  @ApiBody({ type: CsvUploadItemDto, isArray: true })
  @ApiResponse({ status: 201, description: 'CSV Items successfully imported.' })
  @ApiResponse({ status: 400, description: 'Validation failed.' })
  importCSV(@Headers('Authorization') accessToken: string, @Body() body: CsvUploadItemDto[]): { rows: number } {
    const userId = extractUserIdFromToken(accessToken);
    this.csvuploadService.saveData(userId, body);
    return { rows: body.length };
  }
}
