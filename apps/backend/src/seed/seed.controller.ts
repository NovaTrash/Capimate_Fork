import { Controller, Post, Headers } from '@nestjs/common';
import { SeedService } from './seed.service';

@Controller('seed')
export class SeedController {
  constructor(private readonly seedService: SeedService) {}

  @Post()
  async seed(@Headers('x-seed-key') seedKey: string) {
    if (seedKey !== process.env.SEED_KEY) {
      return { error: 'Unauthorized' };
    }

    const result = await this.seedService.runSeed();
    return { message: result };
  }
}
