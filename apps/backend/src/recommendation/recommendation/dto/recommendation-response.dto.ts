import { IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class RecommendationResponseDto {
  @IsString()
  @ApiProperty()
  recommendation: string;
}
