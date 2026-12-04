import { Test, TestingModule } from '@nestjs/testing';
import { ActivityGroupPermissionService } from './activity-group-permission.service';

describe('ActivityGroupPermissionService', () => {
  let service: ActivityGroupPermissionService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [ActivityGroupPermissionService],
    }).compile();

    service = module.get<ActivityGroupPermissionService>(ActivityGroupPermissionService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
