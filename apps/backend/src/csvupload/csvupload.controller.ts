import { Body, Controller, Post, Headers, HttpException, HttpStatus } from '@nestjs/common';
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
  @ApiResponse({ status: 401, description: 'Unauthorized. Access token is missing or invalid.' })
  @ApiResponse({ status: 500, description: 'Internal server error.' })
  async importCSV(@Headers('Authorization') accessToken: string, @Body() body: CsvUploadItemDto[]): Promise<{ rows: number }> {
    const userId = await this.extractUserIdOrThrow(accessToken);

    try {
      this.csvuploadService.saveData(userId, body);

      return { rows: body.length };
    } catch (error) {
      console.error('CSV import failed:', error);
      throw new HttpException((error as Error).message ?? 'An error occurred while importing CSV data', HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  private async extractUserIdOrThrow(accessToken: string): Promise<string> {
    try {
      return await this.accessHelper.extractUserIdFromToken(accessToken);
    } catch (error) {
      console.error('Error extracting user ID from token:', error);
      throw new HttpException((error as Error).message ?? 'An error occurred while extracting user ID from token', HttpStatus.UNAUTHORIZED);
    }
  }
}
