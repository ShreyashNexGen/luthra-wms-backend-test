import { Controller, Get, Post, Body, Patch, Param, Delete, ParseIntPipe } from '@nestjs/common';
import { NavbarService } from './navbar.service';
import {  parentNav } from './dto/create-parentNav.dto';
import { UpdateNavbarDto } from './dto/update-navbar.dto';
import { Public } from '../auth/public.decorator';

@Controller('v1/navbar')
export class NavbarController {
  constructor(private readonly navbarService: NavbarService) {}

  @Post()
  create(@Body() createNavbarDto: parentNav) {
    return this.navbarService.create(createNavbarDto);
  }


  @Get()
  findAll() {
    return this.navbarService.findAll();
  }

  @Public()
  @Get(':userId')
 async  findOne(@Param('userId', ParseIntPipe) userId: number) {
    return await this.navbarService.getUserNav(userId);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateNavbarDto: UpdateNavbarDto) {
    return this.navbarService.update(+id, updateNavbarDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.navbarService.remove(+id);
  }
}
