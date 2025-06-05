import { Body, Controller, Post, Headers } from '@nestjs/common';
import { ApiBody, ApiResponse, ApiTags } from '@nestjs/swagger';
import { CsvuploadService } from './csvupload.service';
import { CsvUploadItemDto } from './dto/upload-csv.dto';
import { AccessTokenHelperService } from '../accesstokenhelper/access-token-helper.service';

@ApiTags('csvupload')
@Controller('csvupload')
export class CsvuploadController {
  constructor(
    private readonly csvuploadService: CsvuploadService,
    private readonly accessHelper: AccessTokenHelperService,
  ) {}

  @Post()
  @ApiBody({ type: CsvUploadItemDto, isArray: true })
  @ApiResponse({ status: 201, description: 'CSV Items successfully imported.' })
  @ApiResponse({ status: 400, description: 'Validation failed.' })
  async importCSV(@Headers('Authorization') accessToken: string, @Body() body: CsvUploadItemDto[]): Promise<{ rows: number }> {
    //const userId = extractUserIdFromToken(accessToken);
    const userId = await this.accessHelper.extractUserIdFromToken(accessToken);
    this.csvuploadService.saveData(userId, body);
    return { rows: body.length };
  }
}
