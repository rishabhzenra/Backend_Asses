import { Controller, Get, ServiceUnavailableException } from '@nestjs/common';
import { ApiExcludeEndpoint } from '@nestjs/swagger';
import { AppService, HealthStatus } from './app.service';
import { Public } from './common/decorators/public.decorator';

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Public()
  @Get('health')
  @ApiExcludeEndpoint()
  async getHealth(): Promise<HealthStatus> {
    const health = await this.appService.getHealth();
    if (health.status === 'error') {
      throw new ServiceUnavailableException(health);
    }
    return health;
  }
}
