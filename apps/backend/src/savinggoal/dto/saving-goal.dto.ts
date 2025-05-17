import { IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class SavingGoalDto {
  @IsString()
  @ApiProperty()
  name: string;

  @IsString()
  @ApiProperty()
  targetAmount: number;

  @IsString()
  @ApiProperty({ nullable: true })
  startDate: number;

  @IsString()
  @ApiProperty({ nullable: true })
  endDate: number;
}
