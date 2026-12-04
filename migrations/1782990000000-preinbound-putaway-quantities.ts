import { MigrationInterface, QueryRunner } from 'typeorm';

export class PreinboundPutawayQuantities1782990000000 implements MigrationInterface {
  name = 'PreinboundPutawayQuantities1782990000000';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      'ALTER TABLE `preinbound_details` CHANGE `quantity` `received_quantity` decimal(12,3) NOT NULL DEFAULT 0',
    );
    await queryRunner.query(
      'ALTER TABLE `preinbound_details` ADD `qty_to_asrs` decimal(12,3) NOT NULL DEFAULT 0, ADD `qty_in_asrs` decimal(12,3) NOT NULL DEFAULT 0, DROP COLUMN `storage_location`',
    );
    await queryRunner.query(
      'ALTER TABLE `inbound_details` DROP COLUMN `storage_location`',
    );
    await queryRunner.query(
      'ALTER TABLE `inbound` ADD `location_id` int NULL, ADD `pallet_fk_id` int NULL',
    );
    await queryRunner.query(
      'UPDATE `inbound` i INNER JOIN `pallets` p ON p.`palletCode` = i.`pallet_id` SET i.`pallet_fk_id` = p.`id`',
    );
    await queryRunner.query(
      'ALTER TABLE `inbound` DROP COLUMN `pallet_id`, CHANGE `pallet_fk_id` `pallet_id` int NOT NULL',
    );
    await queryRunner.query(
      'ALTER TABLE `inbound` ADD CONSTRAINT `FK_inbound_pallet` FOREIGN KEY (`pallet_id`) REFERENCES `pallets`(`id`) ON DELETE RESTRICT ON UPDATE NO ACTION',
    );
    await queryRunner.query(
      'ALTER TABLE `inbound` ADD CONSTRAINT `FK_inbound_location` FOREIGN KEY (`location_id`) REFERENCES `locations`(`locationId`) ON DELETE SET NULL ON UPDATE NO ACTION',
    );
    await queryRunner.query(
      'CREATE INDEX `IDX_inbound_pallet_id` ON `inbound` (`pallet_id`)',
    );
    await queryRunner.query(
      'CREATE INDEX `IDX_inbound_location_id` ON `inbound` (`location_id`)',
    );
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('DROP INDEX `IDX_inbound_pallet_id` ON `inbound`');
    await queryRunner.query('DROP INDEX `IDX_inbound_location_id` ON `inbound`');
    await queryRunner.query('ALTER TABLE `inbound` DROP FOREIGN KEY `FK_inbound_pallet`');
    await queryRunner.query('ALTER TABLE `inbound` DROP FOREIGN KEY `FK_inbound_location`');
    await queryRunner.query('ALTER TABLE `inbound` ADD `pallet_code_tmp` varchar(255) NULL');
    await queryRunner.query(
      'UPDATE `inbound` i INNER JOIN `pallets` p ON p.`id` = i.`pallet_id` SET i.`pallet_code_tmp` = p.`palletCode`',
    );
    await queryRunner.query(
      'ALTER TABLE `inbound` DROP COLUMN `pallet_id`, CHANGE `pallet_code_tmp` `pallet_id` varchar(255) NOT NULL, DROP COLUMN `location_id`',
    );
    await queryRunner.query(
      'ALTER TABLE `inbound_details` ADD `storage_location` varchar(255) NULL',
    );
    await queryRunner.query(
      'ALTER TABLE `preinbound_details` ADD `storage_location` varchar(255) NULL, DROP COLUMN `qty_to_asrs`, DROP COLUMN `qty_in_asrs`, CHANGE `received_quantity` `quantity` decimal(12,3) NOT NULL DEFAULT 0',
    );
  }
}
