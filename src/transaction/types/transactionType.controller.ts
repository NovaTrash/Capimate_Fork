import {Controller, Get, Post, Param, Body} from '@nestjs/common';
import {TransactionTypeService} from './transactionType.service';

@Controller('transaction-types') 
export class TransactionTypeController{
    constructor (private readonly service: TransactionTypeService) {}

    @Get()
    findAll() {
        return this.service.findAll();
    }

    @Get(':id') 
    findOne(@Param('id') id: string) {
        return this.service.findeOne(id);
    }

    
}