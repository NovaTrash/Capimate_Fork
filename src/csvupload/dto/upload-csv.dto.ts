import { IsString, IsNumber, IsOptional } from 'class-validator';

export class CsvUploadItemDto {
  @IsNumber()
  amount: number;

  @IsNumber()
  transactionDate: number;

  @IsString()
  description: string;

  @IsString()
  @IsOptional()
  transactionTypeId?: string;
}
