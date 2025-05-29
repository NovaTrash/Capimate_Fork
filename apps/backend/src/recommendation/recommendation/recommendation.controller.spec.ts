import { Test, TestingModule } from '@nestjs/testing';
import { RecommendationController } from './recommendation.controller';
import { RecommendationService } from './recommendation.service';
import * as tokenHelper from '../../helper/accesstokenhelper';

describe('RecommendationController', () => {
  let controller: RecommendationController;
  let recommendationService: RecommendationService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [RecommendationController],
      providers: [
        {
          provide: RecommendationService,
          useValue: {
            getRecommendation: jest.fn(),
          },
        },
      ],
    }).compile();

    controller = module.get<RecommendationController>(RecommendationController);
    recommendationService = module.get<RecommendationService>(RecommendationService);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('should return a recommendation based on valid token', async () => {
    const mockAccessToken = 'Bearer mockAccessToken';
    const mockUserId = 'user-123';
    const expectedRecommendation = 'Spare mehr, gib weniger aus.';

    jest.spyOn(tokenHelper, 'extractUserIdFromToken').mockReturnValue(mockUserId);

    (recommendationService.getRecommendation as jest.Mock).mockResolvedValue(expectedRecommendation);

    const result = await controller.getRecommendation(mockAccessToken);

    expect(tokenHelper.extractUserIdFromToken).toHaveBeenCalledWith(mockAccessToken);
    expect(recommendationService.getRecommendation).toHaveBeenCalledWith(mockUserId);
    expect(result).toEqual({ recommendation: expectedRecommendation });
  });

  it('should throw UnauthorizedException for invalid token', async () => {
    const mockAccessToken = 'Bearer invalidToken';

    jest.spyOn(tokenHelper, 'extractUserIdFromToken').mockImplementation(() => {
      throw new Error('Invalid access token');
    });

    await expect(controller.getRecommendation(mockAccessToken)).rejects.toThrow('Invalid access token');
  });
});
