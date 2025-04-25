import { TransactionTypeController } from './transaction-type.controller';
import { TransactionTypeService } from './transaction-type.service';
import { TransactionType } from '../entities/transaction-type.entity';
import { Test, TestingModule } from '@nestjs/testing';

describe('TransactionTypeController', () => {
  let controller: TransactionTypeController;
  let service: TransactionTypeService;

  const mokedTransactionTypes: TransactionType[] = [
    {
      id: '1',
      name: 'Income',
    },
    {
      id: '2',
      name: 'Expense',
    },
  ];

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [TransactionTypeController],
      providers: [
        {
          provide: TransactionTypeService,
          useValue: {
            findAll: jest.fn().mockResolvedValue(mokedTransactionTypes),
            findOne: jest
              .fn()
              .mockImplementation((transactionType: TransactionType) =>
                Promise.resolve(transactionType),
              ),
          },
        },
      ],
    }).compile();

    controller = module.get<TransactionTypeController>(
      TransactionTypeController,
    );
    service = module.get<TransactionTypeService>(TransactionTypeService);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('should return all transaction types', async () => {
    const result = await service.findAll();
    expect(result).toEqual(mokedTransactionTypes);
  });
});
