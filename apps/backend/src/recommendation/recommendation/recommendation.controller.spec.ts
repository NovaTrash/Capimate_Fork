import { Test, TestingModule } from '@nestjs/testing';
import { RecommendationController } from './recommendation.controller';
import { RecommendationService } from './recommendation.service';
import { AccessTokenHelperService } from '../../accesstokenhelper/access-token-helper.service';

describe('RecommendationController', () => {
  let controller: RecommendationController;
  let recommendationService: RecommendationService;
  let accessTokenHelperService: AccessTokenHelperService;

  const mockingAccessTokenHelperService = {
    extractUserIdFromToken: jest.fn().mockResolvedValue('1'),
  };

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
        {
          provide: AccessTokenHelperService,
          useValue: mockingAccessTokenHelperService,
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
    const mockUserId = '1';
    const expectedRecommendation = 'Spare mehr, gib weniger aus.';

    (recommendationService.getRecommendation as jest.Mock).mockResolvedValue(expectedRecommendation);

    const result = await controller.getRecommendation(mockAccessToken);

    expect(recommendationService.getRecommendation).toHaveBeenCalledWith(mockUserId);
    expect(result).toEqual({ recommendation: expectedRecommendation });
  });
});
