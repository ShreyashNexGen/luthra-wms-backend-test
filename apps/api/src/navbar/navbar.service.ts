import { Injectable } from '@nestjs/common';
import { parentNav } from './dto/create-parentNav.dto';
import { UpdateNavbarDto } from './dto/update-navbar.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Navbar } from './entities/navbar.entity';
import { UsersService } from '../users/users.service';

@Injectable()
export class NavbarService {
// let me check
  constructor(@InjectRepository(Navbar) private navbarRepository: Repository<Navbar>,
    private usersService: UsersService) { }

  async create(createNavbarDto: parentNav) {
    return await this.navbarRepository.save(this.navbarRepository.create({ ...createNavbarDto }))
  }

  async findAll(): Promise<any[]> {
    const items = await this.navbarRepository
      .createQueryBuilder('parent')
      .leftJoin(Navbar, 'child', 'parent.id=child.paraId')
      .select([
        'parent.routeLink AS routeLink',
        'parent.icon AS icon',
        'parent.label AS label',
        // 'CASE WHEN parent.paraId = 0 THEN NULL ELSE parent.paraId END AS parentId',
        'GROUP_CONCAT(JSON_OBJECT("routeLink", child.routeLink, "label", child.label) ORDER BY child.id) AS items',
      ])
      .where('parent.paraId =0')
      .groupBy('parent.id')
      .orderBy('parent.paraId, parent.id')
      .getRawMany();

    return items.map(item => {
      return {
        routeLink: item.routeLink,
        icon: item.icon,
        label: item.label,
        parentId: item.parentId,
        items: item.items ? JSON.parse(`[${item.items}]`) : [],
      };
    });
  }

  async getUserNav(userId: number) {
    const [role, navbar] = await Promise.all([this.usersService.searchRole(userId), this.findAll()])

    for (let i of navbar) {
      if (i.routeLink == "purchase") {
        for (let pur in i.items) {
          const { routeLink } = i.items[pur]

        }
      }

    }

  }

  // work in progress

  purchaseRoleCheck(permission, rLink) {
    var poOverviewPerm = ["getPoForEdit", "updatePoCustomerDetails", "updatePoMatDetails", "addMatInPo", "deleteMatInPo", "searchPoByOrder", "searchPoByItem", "getPoInvoice"];

    if (rLink == "poOverview") {return poOverviewPerm.some((per) => { return permission.includes(per) })}

    else if (rLink == "") { }

    else if (rLink == "") { }

    else if (rLink == "") { }
  }

  update(id: number, updateNavbarDto: UpdateNavbarDto) {
    return `This action updates a #${id} navbar`;
  }

  remove(id: number) {
    return `This action removes a #${id} navbar`;
  }
}
