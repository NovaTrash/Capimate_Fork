import { Controller, Get, Headers, HttpException, HttpStatus } from '@nestjs/common';
import { RecommendationService } from './recommendation.service';
import { AccessTokenHelperService } from '../../accesstokenhelper/access-token-helper.service';
import { ApiResponse } from '@nestjs/swagger';
import { RecommendationResponseDto } from './dto/recommendation-response.dto';

@Controller('recommendation')
export class RecommendationController {
  constructor(
    private readonly recommendationService: RecommendationService,
    private readonly accessTokenHelperService: AccessTokenHelperService,
  ) {}

  @Get()
  @ApiResponse({ status: 200, description: 'Recommendation retrieved successfully.', type: RecommendationResponseDto })
  @ApiResponse({ status: 404, description: 'Unauthorized access.' })
  @ApiResponse({ status: 500, description: 'Internal server error.' })
  async getRecommendation(@Headers('Authorization') accessToken: string): Promise<{ recommendation: string }> {
    {
      const userId = await this.accessTokenHelperService.extractUserIdFromToken(accessToken);

      try {
        const recommendation = await this.recommendationService.getRecommendation(userId);
        return { recommendation };
      } catch (error) {
        console.error('Error retrieving recommendation:', error);
        throw new HttpException(
          (error as Error).message ?? 'An error occurred while retrieving the recommendation',
          HttpStatus.INTERNAL_SERVER_ERROR,
        );
      }
    }
  }
}
