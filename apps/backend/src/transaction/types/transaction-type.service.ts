import { Injectable } from '@nestjs/common';
import { TransactionType } from '../entities/transaction-type.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

@Injectable()
export class TransactionTypeService {
  constructor(
    @InjectRepository(TransactionType)
    private readonly transactionTypeRepository: Repository<TransactionType>,
  ) {}

  findAll() {
    return this.transactionTypeRepository.find();
  }

  findOne(id: string) {
    return this.transactionTypeRepository.find({ where: { id } });
  }

  create(transactionType: TransactionType) {
    return this.transactionTypeRepository.save(transactionType);
  }
}
