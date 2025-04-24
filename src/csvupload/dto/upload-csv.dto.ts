import {
  IsString,
  IsNumber,
  IsArray,
  IsDateString,
  IsOptional,
} from 'class-validator';

export class CsvUploadItemDto {
  @IsNumber()
  amount: number;

  @IsDateString()
  transactionDate: string;

  @IsString()
  description: string;

  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  transactionTypes?: string[];
}
