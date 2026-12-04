import { MigrationInterface, QueryRunner } from "typeorm"

export class SeedNew1690056857237 implements MigrationInterface {

    public async up(queryRunner: QueryRunner): Promise<void> {
        const insertRole = "INSERT INTO roles(createdBy, updatedBy, createdOn, updatedOn, id, name, isActive) VALUES('1', '1', '2023-05-08 16:53:49.000', '2023-05-08 16:53:49.000', 1, 'user', 1);"
        await queryRunner.manager.query(insertRole);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
    }

}
