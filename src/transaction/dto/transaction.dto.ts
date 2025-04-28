import { IsNumber, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class TransactionDto {
  @IsString()
  @ApiProperty()
  id: string;

  @IsString()
  @ApiProperty()
  userId: string;

  @IsNumber()
  @ApiProperty()
  amount: number;

  @IsNumber()
  @ApiProperty()
  transactionDate: number;

  @IsString()
  @ApiProperty()
  transactionTypeId: string;

  @IsString()
  @ApiProperty()
  description: string;
}
