import { Test, TestingModule } from '@nestjs/testing';
import { SavingGoalService } from './saving-goal.service';
import { Repository } from 'typeorm';
import { getRepositoryToken } from '@nestjs/typeorm';
import { SavingGoal } from './entities/saving-goal.entity';
import { User } from '../users/entities/user.entity';

describe('SavingGoalService', () => {
  let service: SavingGoalService;
  let repository: Repository<SavingGoal>;

  const mockSavingGoalRepository = {
    find: jest.fn(),
    save: jest.fn(),
    delete: jest.fn(),
    findOne: jest.fn(),
    create : jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        SavingGoalService,
        {
          provide: getRepositoryToken(SavingGoal),
          useValue: mockSavingGoalRepository,
        },
      ],
    }).compile();

    service = module.get<SavingGoalService>(SavingGoalService);
    repository = module.get<Repository<SavingGoal>>(getRepositoryToken(SavingGoal));
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should find goals by userId', async () => {
    const goals = [{ id: '1', name: 'Test Goal', user: { id: '123' } } as SavingGoal];
    mockSavingGoalRepository.find.mockResolvedValue(goals);

    const result = await service.findByUserId('123');
    expect(result).toEqual(goals);
    expect(mockSavingGoalRepository.find).toHaveBeenCalledWith({ where: { user: { id: '123' } } });
  });

  it('should create a saving goal', async () => {
    const dto = {
      name: 'Goal',
      targetAmount: 1000,
      startDate: 1234567890,
      endDate: 9876543210,
    };

    const savedGoal = {
      ...dto,
      user: { id: '123' } as User,
      id: '1',
    };

    mockSavingGoalRepository.save.mockResolvedValue(savedGoal);

    const result = await service.createSavingGoal('123', dto as any);
    expect(result).toEqual(savedGoal);
    expect(mockSavingGoalRepository.save).toHaveBeenCalledWith(
      expect.objectContaining({
        name: 'Goal',
        user: { id: '123' } as User,
      }),
    );
  });

  it('should delete a saving goal', async () => {
    const goalId = '1';
    mockSavingGoalRepository.delete = jest.fn();

    await service.deleteSavingGoal(goalId);
    expect(mockSavingGoalRepository.delete).toHaveBeenCalledWith(goalId);
  });

  it('should edit a saving goal', async () => {
    const dto = {
      id: '1',
      name: 'Updated Goal',
      targetAmount: 2000,
      startDate: 1234567890,
      endDate: 9876543210,
    };

    const existingGoal = {
      id: '1',
      name: 'Old Goal',
      user: { id: '123' } as User,
      targetAmount: 1000,
      startDateTimeStamp: 1234567890,
      endDateTimeStamp: 9876543210,
    };

    mockSavingGoalRepository.findOne = jest.fn().mockResolvedValue(existingGoal);
    mockSavingGoalRepository.save = jest.fn().mockResolvedValue({
      ...existingGoal,
      ...dto,
    });
    const result = await service.editSavingGoal('123', '1', dto as any);
    expect(result).toEqual(expect.objectContaining({ name: 'Updated Goal' }));
  });
});
