import { Controller, Get, Headers } from '@nestjs/common';
import { RecommendationService } from './recommendation.service';
import { AccessTokenHelperService } from '../../accesstokenhelper/access-token-helper.service';
import { ApiResponse } from '@nestjs/swagger';

@Controller('recommendation')
export class RecommendationController {
  constructor(
    private readonly recommendationService: RecommendationService,
    private readonly accessTokenHelperService: AccessTokenHelperService,
  ) {}

  @Get()
  @ApiResponse({ status: 200, description: 'Recommendation retrieved successfully.' })
  @ApiResponse({ status: 401, description: 'Unauthorized access.' })
  async getRecommendation(@Headers('Authorization') accessToken: string): Promise<{ recommendation: string }> {
    {
      const userId = await this.accessTokenHelperService.extractUserIdFromToken(accessToken);
      const recommendation = await this.recommendationService.getRecommendation(userId);
      return { recommendation };
    }
  }
}
