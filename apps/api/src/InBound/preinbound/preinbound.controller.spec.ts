import { Test, TestingModule } from '@nestjs/testing';
import { PreinboundController } from './preinbound.controller';
import { PreinboundService } from './preinbound.service';

describe('PreinboundController', () => {
  let controller: PreinboundController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [PreinboundController],
      providers: [PreinboundService],
    }).compile();

    controller = module.get<PreinboundController>(PreinboundController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
