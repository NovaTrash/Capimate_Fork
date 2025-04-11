import { Controller, Get, Param } from '@nestjs/common';
import { CatService } from './cat.service';

@Controller('cat')
export class CatController {
  constructor(private readonly catService: CatService) {}

  @Get()
  getAllCats() {
    return this.catService.getAll();
  }
  @Get(':id')
  getCat(@Param('id') id:string) {
    return this.catService.getOne(+id);
  }

  @Get()
  getTestingInfo(){
    return "this is for checking if the walking skeleton is working with render";
  }
}
