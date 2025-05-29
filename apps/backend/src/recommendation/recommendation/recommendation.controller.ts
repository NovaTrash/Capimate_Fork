import { Controller, Get, Headers } from '@nestjs/common';
import { RecommendationService } from './recommendation.service';
import { extractUserIdFromToken } from '../../helper/accesstokenhelper';

@Controller('recommendation')
export class RecommendationController {
  constructor(private readonly recommendationService: RecommendationService) {}

  @Get()
  async getRecommendation(@Headers('Authorization') accessToken: string): Promise<{ recommendation: string }> {
    {
      const userId = extractUserIdFromToken(accessToken);
      const recommendation = await this.recommendationService.getRecommendation(userId);
      return { recommendation };
    }
  }
}
