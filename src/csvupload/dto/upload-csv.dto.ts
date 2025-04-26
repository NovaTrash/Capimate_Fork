import {
  IsString,
  IsNumber,
  IsArray,
  IsOptional,
} from 'class-validator';

export class CsvUploadItemDto {
  @IsNumber()
  amount: number;

  @IsNumber()
  transactionDate: number;

  @IsString()
  description: string;

  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  transactionTypes?: string[];
}
