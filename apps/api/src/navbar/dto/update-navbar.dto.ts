import { PartialType } from '@nestjs/mapped-types';
import { parentNav } from './create-parentNav.dto';

export class UpdateNavbarDto extends PartialType(parentNav) {}
