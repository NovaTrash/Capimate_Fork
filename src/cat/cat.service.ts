import { Injectable } from '@nestjs/common';

export interface Cat {
  id: number;
  name: string;
  age: number;
}
@Injectable()
export class CatService {
  private readonly cats: Cat[] = [
    {
      id: 1,
      name: 'Tom',
      age: 3,
    },
    {
      id: 2,
      name: 'Jerry',
      age: 2,
    },
  ];

  getAll(): Cat[] {
    return this.cats;
  }

  getOne(id: number): Cat | undefined {
    return this.cats.find((cat) => cat.id === id);
  }
}
