import { Injectable } from '@nestjs/common';
import { CsvUploadItemDto } from './dto/upload-csv.dto';

@Injectable()
export class CsvuploadService { 
  constructor(){}

  saveData(data: CsvUploadItemDto[]) {
    
  }
}
