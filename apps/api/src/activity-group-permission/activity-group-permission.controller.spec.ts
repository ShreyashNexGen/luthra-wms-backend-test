import { Test, TestingModule } from '@nestjs/testing';
import { ActivityGroupPermissionController } from './activity-group-permission.controller';
import { ActivityGroupPermissionService } from './activity-group-permission.service';

describe('ActivityGroupPermissionController', () => {
  let controller: ActivityGroupPermissionController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ActivityGroupPermissionController],
      providers: [ActivityGroupPermissionService],
    }).compile();

    controller = module.get<ActivityGroupPermissionController>(ActivityGroupPermissionController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
