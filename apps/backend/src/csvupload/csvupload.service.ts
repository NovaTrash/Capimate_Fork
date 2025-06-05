import { Injectable } from '@nestjs/common';
import { CsvUploadItemDto } from './dto/upload-csv.dto';
import { TransactionService } from '../transaction/transaction.service';
import { Transaction } from '../transaction/entities/transaction.entity';

@Injectable()
export class CsvuploadService {
  constructor(private readonly transactionService: TransactionService) {}
  saveData(userId: string, data: CsvUploadItemDto[]): void {
    data.forEach((entry) => {
      const transaction = new Transaction();
      transaction.userId = userId;
      transaction.amount = entry.amount;
      transaction.transactionDate = entry.transactionDate;
      transaction.description = entry.description;
      void this.transactionService.createTransaction(transaction);
    });
  }
}
