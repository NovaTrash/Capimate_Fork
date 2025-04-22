import { Injectable } from '@nestjs/common';
import { CsvUploadItemDto } from './dto/upload-csv.dto';
import { TransactionService } from '../transaction/transaction.service';
import { Transaction } from '../transaction/entities/transaction.entity';

@Injectable()
export class CsvuploadService {
  constructor(private readonly transactionService: TransactionService) {}
  /*
  Das hier ist nur ein stub, der zeigen soll, dass das speichern in der datenbank funktioniert.
  hier wird @dennis noch dafür sorgen, dass mit jwt sichergestellt wird, dass die daten nur ƒür den
  jeweiligen nutzer angesprochen werden.
  */

  saveData(data: CsvUploadItemDto[]) {
    for (const entry of data) {
      const transaction = new Transaction();
      transaction.userId = entry.userId;
      transaction.amount = entry.amount;
      transaction.description = entry.description;
      transaction.transactionDate = new Date(entry.transactionDate);
      this.transactionService.createTransaction(transaction);
    }
  }
}
