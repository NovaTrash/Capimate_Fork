import {Injectable} from '@nestjs/common';
import {v4 as uuidv4} from 'uuid';
import { TransactionType } from '../entities/transactiontype.entity';

@Injectable()
export class TransactionTypeService {
    private transactionTypes: TransactionType[] = [];

    findAll() {
        return this.transactionTypes;
    }

    findeOne(id: string) {
        return this.transactionTypes.find(tt => tt.id === id);
    }

}