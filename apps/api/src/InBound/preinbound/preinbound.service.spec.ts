import { Test, TestingModule } from '@nestjs/testing';
import { PreinboundService } from './preinbound.service';

describe('PreinboundService', () => {
  let service: PreinboundService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [PreinboundService],
    }).compile();

    service = module.get<PreinboundService>(PreinboundService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
