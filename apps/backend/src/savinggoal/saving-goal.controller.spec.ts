import { Test, TestingModule } from '@nestjs/testing';
import { SavingGoalController } from './saving-goal.controller';
import { SavingGoalService } from './saving-goal.service';
import { AccessTokenHelperService } from '../accesstokenhelper/access-token-helper.service';
import { SavingGoal } from './entities/saving-goal.entity';

describe('SavingGoalController', () => {
  let controller: SavingGoalController;
  let service: SavingGoalService;

  const mockedSavingGoals: SavingGoal[] = [
    {
      id: '1',
      name: 'Test Goal',
      user: {
        id: '1',
        name: 'Test User',
        firstName: 'Test',
        email: '',
        birthdate: new Date().getTime(),
        password: '4711',
        isAdminRole: false,
        refreshToken: '',
      },
      userId: '1',
      targetAmount: 500,
      startDateTimeStamp: new Date('2023-01-01').getTime(),
      endDateTimeStamp: new Date('2023-12-31').getTime(),
    },
  ];

  const mockSavingGoalService = {
    findByUserId: jest.fn().mockResolvedValue(mockedSavingGoals),
    createSavingGoal: jest.fn().mockResolvedValue(mockedSavingGoals[0]),
    deleteSavingGoal: jest.fn(),
    editSavingGoal: jest.fn().mockResolvedValue(mockedSavingGoals[0]),
  };

  const mockAccessHelperService = {
    extractUserIdFromToken: jest.fn().mockResolvedValue('1'),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [SavingGoalController],
      providers: [
        {
          provide: SavingGoalService,
          useValue: mockSavingGoalService,
        },
        {
          provide: AccessTokenHelperService,
          useValue: mockAccessHelperService,
        },
      ],
    }).compile();

    controller = module.get<SavingGoalController>(SavingGoalController);
    service = module.get<SavingGoalService>(SavingGoalService);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('should return saving goals for a user', async () => {
    const result = await controller.findSavingGoalByAccessToken('Bearer mocktoken');
    expect(result).toEqual(expect.any(Array));
    expect(service.findByUserId).toHaveBeenCalledWith('1');
  });

  it('should create a saving goal', async () => {
    const body = {
      name: 'Test Goal',
      targetAmount: 500,
      startDateTimeStamp: new Date('2023-01-01').getTime(),
      endDateTimeStamp: new Date('2023-12-31').getTime(),
    };

    const result = await controller.createSavingGoal('Bearer mocktoken', body as any);
    expect(result).toEqual(expect.objectContaining({ name: 'Test Goal' }));
    expect(service.createSavingGoal).toHaveBeenCalledWith('1', body);
  });

  it('should delete a saving goal', async () => {
    const savingGoalId = '1';

    await controller.deleteSavingGoal('Bearer mocktoken', savingGoalId);
    expect(service.findByUserId).toHaveBeenCalledWith('1');
    expect(service.deleteSavingGoal).toHaveBeenCalledWith(savingGoalId);
  });

  it('should edit a saving goal', async () => {
    const savingGoalId = '1';
    const body = {
      name: 'Updated Goal',
      targetAmount: 600,
      startDateTimeStamp: new Date('2023-01-01').getTime(),
      endDateTimeStamp: new Date('2023-12-31').getTime(),
    };

    const result = await controller.editSavingGoal('Bearer mocktoken', savingGoalId, body as any);
    expect(result).toEqual(expect.anything());
    expect(service.editSavingGoal).toHaveBeenCalledWith('1', savingGoalId, body);
  });
});
