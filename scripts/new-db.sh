#!/bin/bash
set -o allexport; source .env; set +o allexport
clientid=$CLIENT_ID
db_name=$DB_DATABASE;
#query="INSERT INTO roles(createdBy, updatedBy, createdOn, updatedOn, id, name, isActive) VALUES('1', '1', '2023-05-08 16:53:49.000', '2023-05-08 16:53:49.000', 
#1, 'user', 1);"
#npm run typeorm query "${query}";
#for filename in sql/seed/*.seed.sql; do
# query=${query}"$(< ${filename})";
#done




#query_dselect_db="USE erp_customer_demo_db;";
#npm run typeorm query "${query_dselect_db}";


query_disable_UNIQUE_CHECKS="SET UNIQUE_CHECKS=0;";
npm run typeorm query "${query_disable_UNIQUE_CHECKS}";
query_disable_FOREIGN_KEY_CHECKS="SET FOREIGN_KEY_CHECKS=0;";
npm run typeorm query "${query_disable_FOREIGN_KEY_CHECKS}";
sleep 5

#SET foreign_key_checks = 0;
#DROP TABLE IF EXISTS a,b,c;
#SET foreign_key_checks = 1;
#FOREIGN_KEY_CHECKS=0

# query_drop_tables="DROP TABLE IF EXISTS ${db_name}.roles, ${db_name}.users, ${db_name}.user_roles, ${db_name}.activity_group, ${db_name}.activity_group_permission, ${db_name}.permissions"
#query_drop_tables="DROP TABLE IF EXISTS erp_customer_demo_db.oles"
#query_drop_table_user_roles="drop table if exists user_roles;"
# npm run typeorm query "${query_drop_tables}";
# sleep 2

#query3="INSERT INTO roles(createdBy, updatedBy, createdOn, updatedOn, id, name, isActive) VALUES('1', '1', '2023-05-08 16:53:49.000', '2023-05-08 16:53:49.000', 
#1, 'admin', 1);"
# TABLE ROLES START
#query_drop_roles="DROP TABLE IF EXISTS roles;"
#npm run typeorm query "${query_drop_roles}";
query_create_my_subscription="CREATE TABLE my_subscription (
  id int(11) NOT NULL,
  subId int(11) NOT NULL DEFAULT 10001,
  planStartDate timestamp NOT NULL DEFAULT current_timestamp(),
  planEndDate timestamp NOT NULL DEFAULT current_timestamp(),
  planName varchar(255) NOT NULL DEFAULT 'Silver',
  clientId int(11) NOT NULL DEFAULT 2001
) ENGINE=InnoDB DEFAULT CHARSET=latin1";
npm run typeorm query "${query_create_my_subscription}";

query_insert_my_subscription="INSERT INTO my_subscription (id, subId, planStartDate, planEndDate, planName, clientid) VALUES
(1, 10001, '2023-08-12 15:46:52', '2023-08-12 15:46:52', 'Silver',${clientid});";

npm run typeorm query "${query_insert_my_subscription}";

query_create_roles="CREATE TABLE roles (
  createdBy varchar(255) NOT NULL DEFAULT '1',
  updatedBy varchar(255) NOT NULL DEFAULT '1',
  createdOn timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updatedOn timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  id int(11) NOT NULL,
  name varchar(255) NOT NULL,
  isActive tinyint(4) NOT NULL DEFAULT '1'
) ENGINE=InnoDB DEFAULT CHARSET=latin1;";
npm run typeorm query "${query_create_roles}";

query_insert_roles="INSERT INTO roles (createdBy, updatedBy, createdOn, updatedOn, id, name, isActive) VALUES
('1', '1', '2023-08-02 05:46:34', '2023-08-02 05:46:34', 1, 'user', 1),
('1', '1', '2023-08-02 05:52:41', '2023-08-02 05:52:41', 2, 'Admin', 1),
('87', '87', '2023-09-25 18:30:12', '2023-09-25 18:30:12', 3, 'Attendance Manage', 1),
('87', '87', '2023-09-25 18:30:57', '2023-09-25 18:30:57', 4, 'Customer Manage', 1),
('87', '87', '2023-09-25 18:31:22', '2023-09-25 18:31:22', 5, 'User Manage', 1),
('87', '87', '2023-09-25 18:31:43', '2023-09-25 18:31:43', 6, 'Material Manage', 1),
('87', '87', '2023-09-25 18:32:03', '2023-09-25 18:32:03', 7, 'Po Manage', 1),
('87', '87', '2023-09-25 18:32:24', '2023-09-25 18:32:24', 8, 'So Manage', 1),
('87', '87', '2023-09-25 18:32:42', '2023-09-25 18:32:42', 9, 'Role Manage', 1),
('87', '87', '2023-09-25 18:33:03', '2023-09-25 18:33:03', 10, 'GRN Manage', 1),
('87', '87', '2023-09-25 18:33:31', '2023-09-25 18:33:31', 11, 'Store Manage', 1),
('87', '87', '2023-09-25 18:33:51', '2023-09-25 18:33:51', 12, 'Dc Manage', 1);";
";
npm run typeorm query "${query_insert_roles}";
# TABLE ROLES END


query_create_permissions="CREATE TABLE permissions (
  createdBy varchar(255) NOT NULL DEFAULT '1',
  updatedBy varchar(255) NOT NULL DEFAULT '1',
  createdOn timestamp NOT NULL DEFAULT current_timestamp(),
  updatedOn timestamp NOT NULL DEFAULT current_timestamp(),
  action varchar(255) NOT NULL,
  subject varchar(255) NOT NULL,
  displayName varchar(255) NOT NULL,
  inverted tinyint(4) NOT NULL DEFAULT 0,
  fields varchar(255) NOT NULL,
  isActive tinyint(4) NOT NULL DEFAULT 1,
  id int(11) NOT NULL,
  custom_rules text DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=latin1;";
npm run typeorm query "${query_create_permissions}";

query_insert_permissions="INSERT INTO permissions (createdBy, updatedBy, createdOn, updatedOn, id, action, subject, displayName, inverted, fields, custom_rules, isActive) VALUES
('1', '1', '2023-08-02 00:16:34', '2023-08-02 00:16:34', 1, 'read', 'login', 'Login User', 0, '', NULL, 1),
('1', '1', '2023-08-02 00:16:34', '2023-08-02 00:16:34', 2, 'create', 'register', 'Register User', 0, '', NULL, 1),
('1', '1', '2023-08-02 00:22:41', '2023-08-02 00:22:41', 3, 'manage', 'all', 'Admin', 0, '', NULL, 1),
('87', '87', '2023-09-25 18:30:11', '2023-09-25 18:30:11', 4, 'read', 'ViewMonth', 'View Month', 0, '', NULL, 1),
('87', '87', '2023-09-25 18:30:11', '2023-09-25 18:30:11', 5, 'read', 'ViewMonthDetails', 'View Month Details', 0, '', NULL, 1),
('87', '87', '2023-09-25 18:30:11', '2023-09-25 18:30:11', 6, 'create', 'AddMonth', 'Add Month', 0, '', NULL, 1),
('87', '87', '2023-09-25 18:30:11', '2023-09-25 18:30:11', 7, 'read', 'ViewAttendance', 'View Attendence', 0, '', NULL, 1),
('87', '87', '2023-09-25 18:30:11', '2023-09-25 18:30:11', 8, 'update', 'UpdateAttendance', 'Mark Attendence', 0, '', NULL, 1),
('87', '87', '2023-09-25 18:30:12', '2023-09-25 18:30:12', 9, 'create', 'SubmitAttendance', 'Submit Attendence', 0, '', NULL, 1),
('87', '87', '2023-09-25 18:30:12', '2023-09-25 18:30:12', 10, 'read', 'fileAttendance', 'File Attendence', 0, '', NULL, 1),
('87', '87', '2023-09-25 18:30:12', '2023-09-25 18:30:12', 11, 'read', 'daystatus', 'View Attendence Day Status', 0, '', NULL, 1),
('87', '87', '2023-09-25 18:30:12', '2023-09-25 18:30:12', 12, 'read', 'monthlyAttendance', 'View Monthly Attendance', 0, '', NULL, 1),
('87', '87', '2023-09-25 18:30:57', '2023-09-25 18:30:57', 13, 'create', 'createCustomer', 'Add Customer', 0, '', NULL, 1),
('87', '87', '2023-09-25 18:30:57', '2023-09-25 18:30:57', 14, 'read', 'getAllcustomer', 'View Customers', 0, '', NULL, 1),
('87', '87', '2023-09-25 18:30:57', '2023-09-25 18:30:57', 15, 'read', 'getCustomerById', 'View Customers with id', 0, '', NULL, 1),
('87', '87', '2023-09-25 18:30:57', '2023-09-25 18:30:57', 16, 'update', 'updateCustomer', 'Update Customer Detail', 0, '', NULL, 1),
('87', '87', '2023-09-25 18:30:57', '2023-09-25 18:30:57', 17, 'read', 'searchCustomer', 'Search Customer', 0, '', NULL, 1),
('87', '87', '2023-09-25 18:31:22', '2023-09-25 18:31:22', 18, 'read', 'getAllUser', 'View All User', 0, '', NULL, 1),
('87', '87', '2023-09-25 18:31:22', '2023-09-25 18:31:22', 19, 'read', 'getUserById', 'View User By Id', 0, '', NULL, 1),
('87', '87', '2023-09-25 18:31:22', '2023-09-25 18:31:22', 20, 'update', 'updateUser', 'Update User', 0, '', NULL, 1),
('87', '87', '2023-09-25 18:31:22', '2023-09-25 18:31:22', 21, 'create', 'addUser', 'Add New User', 0, '', NULL, 1),
('87', '87', '2023-09-25 18:31:42', '2023-09-25 18:31:42', 22, 'create', 'createMaterial', 'Add Material', 0, '', NULL, 1),
('87', '87', '2023-09-25 18:31:42', '2023-09-25 18:31:42', 23, 'read', 'getAllMaterial', 'View All Material', 0, '', NULL, 1),
('87', '87', '2023-09-25 18:31:42', '2023-09-25 18:31:42', 24, 'read', 'getMaterialById', 'View Material by Id', 0, '', NULL, 1),
('87', '87', '2023-09-25 18:31:43', '2023-09-25 18:31:43', 25, 'update', 'updateMaterial', 'Update Material', 0, '', NULL, 1),
('87', '87', '2023-09-25 18:31:43', '2023-09-25 18:31:43', 26, 'read', 'searchMaterial', 'Search Material', 0, '', NULL, 1),
('87', '87', '2023-09-25 18:31:43', '2023-09-25 18:31:43', 27, 'read', 'validateMat', 'Validate Material', 0, '', NULL, 1),
('87', '87', '2023-09-25 18:32:03', '2023-09-25 18:32:03', 28, 'create', 'createPo', 'Add PO', 0, '', NULL, 1),
('87', '87', '2023-09-25 18:32:03', '2023-09-25 18:32:03', 29, 'read', 'getPoById', 'View PO By Id', 0, '', NULL, 1),
('87', '87', '2023-09-25 18:32:03', '2023-09-25 18:32:03', 30, 'read', 'getPoForGrn', 'view PO for Grn', 0, '', NULL, 1),
('87', '87', '2023-09-25 18:32:03', '2023-09-25 18:32:03', 31, 'read', 'getAllPo', 'View All PO', 0, '', NULL, 1),
('87', '87', '2023-09-25 18:32:03', '2023-09-25 18:32:03', 32, 'read', 'searchPoByOrder', 'Search PO By Order', 0, '', NULL, 1),
('87', '87', '2023-09-25 18:32:03', '2023-09-25 18:32:03', 33, 'read', 'searchPoByItem', 'Search PO by Item', 0, '', NULL, 1),
('87', '87', '2023-09-25 18:32:03', '2023-09-25 18:32:03', 34, 'read', 'getPoInvoice', 'View Po Invoice', 0, '', NULL, 1),
('87', '87', '2023-09-25 18:32:03', '2023-09-25 18:32:03', 35, 'read', 'poRecentPurchase', 'Po Recent Purchase', 0, '', NULL, 1),
('87', '87', '2023-09-25 18:32:03', '2023-09-25 18:32:03', 36, 'read', 'poPendingPurchase', 'Po Pending Purchase', 0, '', NULL, 1),
('87', '87', '2023-09-25 18:32:24', '2023-09-25 18:32:24', 37, 'create', 'createSo', 'Create SO', 0, '', NULL, 1),
('87', '87', '2023-09-25 18:32:24', '2023-09-25 18:32:24', 38, 'read', 'getSoById', 'View So By Id', 0, '', NULL, 1),
('87', '87', '2023-09-25 18:32:24', '2023-09-25 18:32:24', 39, 'update', 'soReserved', 'Material Allcation & Create Di', 0, '', NULL, 1),
('87', '87', '2023-09-25 18:32:24', '2023-09-25 18:32:24', 40, 'read', 'getAllSo', 'View All SO', 0, '', NULL, 1),
('87', '87', '2023-09-25 18:32:24', '2023-09-25 18:32:24', 41, 'read', 'searchSoByOrder', 'Search SO By Order', 0, '', NULL, 1),
('87', '87', '2023-09-25 18:32:24', '2023-09-25 18:32:24', 42, 'read', 'searchSoByItem', 'Search SO By Item', 0, '', NULL, 1),
('87', '87', '2023-09-25 18:32:24', '2023-09-25 18:32:24', 43, 'read', 'getSoInvoice', 'View So Invoice', 0, '', NULL, 1),
('87', '87', '2023-09-25 18:32:24', '2023-09-25 18:32:24', 44, 'read', 'soRecentPurchase', 'So Recent Purchase', 0, '', NULL, 1),
('87', '87', '2023-09-25 18:32:24', '2023-09-25 18:32:24', 45, 'read', 'soPendingPurchase', 'So Pending Purchase', 0, '', NULL, 1),
('87', '87', '2023-09-25 18:32:24', '2023-09-25 18:32:24', 46, 'read', 'checkReservation', 'Check Reservation', 0, '', NULL, 1),
('87', '87', '2023-09-25 18:32:42', '2023-09-25 18:32:42', 47, 'create', 'createRole', 'Create Role', 0, '', NULL, 1),
('87', '87', '2023-09-25 18:32:42', '2023-09-25 18:32:42', 48, 'read', 'findAllRole', 'View All Role', 0, '', NULL, 1),
('87', '87', '2023-09-25 18:32:42', '2023-09-25 18:32:42', 49, 'read', 'findRoleById', 'View Role By Id', 0, '', NULL, 1),
('87', '87', '2023-09-25 18:32:42', '2023-09-25 18:32:42', 50, 'update', 'updateRole', 'Update Role', 0, '', NULL, 1),
('87', '87', '2023-09-25 18:32:42', '2023-09-25 18:32:42', 51, 'create', 'assignRole', 'Assign Role', 0, '', NULL, 1),
('87', '87', '2023-09-25 18:32:42', '2023-09-25 18:32:42', 52, 'delete', 'deleteRole', 'Delete Role', 0, '', NULL, 1),
('87', '87', '2023-09-25 18:33:03', '2023-09-25 18:33:03', 53, 'create', 'createGrn', 'Create Grn', 0, '', NULL, 1),
('87', '87', '2023-09-25 18:33:03', '2023-09-25 18:33:03', 54, 'read', 'getAllPendingGrn', 'View All Pending Grn', 0, '', NULL, 1),
('87', '87', '2023-09-25 18:33:03', '2023-09-25 18:33:03', 55, 'read', 'getPendingGrnById', 'View Pending Grn By Id', 0, '', NULL, 1),
('87', '87', '2023-09-25 18:33:03', '2023-09-25 18:33:03', 56, 'update', 'updateSrNo', 'update Serial No', 0, '', NULL, 1),
('87', '87', '2023-09-25 18:33:03', '2023-09-25 18:33:03', 57, 'read', 'getAllGrn', 'View All Grn', 0, '', NULL, 1),
('87', '87', '2023-09-25 18:33:03', '2023-09-25 18:33:03', 58, 'read', 'getGrnById', 'View Grn By Id', 0, '', NULL, 1),
('87', '87', '2023-09-25 18:33:03', '2023-09-25 18:33:03', 59, 'delete', 'deletePendingGrn', 'Delete PendingGrn', 0, '', NULL, 1),
('87', '87', '2023-09-25 18:33:31', '2023-09-25 18:33:31', 60, 'read', 'checkStockByMatId', 'Check stock By MatId', 0, '', NULL, 1),
('87', '87', '2023-09-25 18:33:31', '2023-09-25 18:33:31', 61, 'read', 'checkStockByTypeNo', 'Check stock By TypeNo', 0, '', NULL, 1),
('87', '87', '2023-09-25 18:33:31', '2023-09-25 18:33:31', 62, 'read', 'stockReport', 'Stock Report', 0, '', NULL, 1),
('87', '87', '2023-09-25 18:33:31', '2023-09-25 18:33:31', 63, 'create', 'materialIn', 'Material In & close grn', 0, '', NULL, 1),
('87', '87', '2023-09-25 18:33:31', '2023-09-25 18:33:31', 64, 'create', 'materalOutAuto', 'Material Out using Auto Dc', 0, '', NULL, 1),
('87', '87', '2023-09-25 18:33:31', '2023-09-25 18:33:31', 65, 'create', 'materalOutManually', 'Material Out using Manually Dc', 0, '', NULL, 1),
('87', '87', '2023-09-25 18:33:51', '2023-09-25 18:33:51', 66, 'read', 'getAllDc', 'View All Dc', 0, '', NULL, 1),
('87', '87', '2023-09-25 18:33:51', '2023-09-25 18:33:51', 67, 'read', 'getDcById', 'View Dc By Id', 0, '', NULL, 1),
('87', '87', '2023-09-25 18:33:51', '2023-09-25 18:33:51', 68, 'read', 'pendingDc', 'View All pending Dc', 0, '', NULL, 1),
('87', '87', '2023-09-25 18:33:51', '2023-09-25 18:33:51', 69, 'delete', 'deleteDi', 'Delete Di', 0, '', NULL, 1);";
";
npm run typeorm query "${query_insert_permissions}";

# TABLE role_permission START
#query_drop_users="DROP TABLE IF EXISTS users;"
#npm run typeorm query "${query_drop_users}";
query_create_role_permissions="CREATE TABLE role_permissions (
  roleId int(11) NOT NULL,
  permissionId int(11) NOT NULL,
  createdBy varchar(255) NOT NULL DEFAULT '1',
  updatedBy varchar(255) NOT NULL DEFAULT '1',
  createdOn timestamp NOT NULL DEFAULT current_timestamp(),
  updatedOn timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=latin1;";
npm run typeorm query "${query_create_role_permissions}";
query_insert_role_permissions="INSERT INTO role_permissions (roleId, permissionId, createdBy, updatedBy, createdOn, updatedOn) VALUES
(1, 1, '1', '1', '2023-08-02 06:29:01', '2023-08-02 06:29:01'),
(1, 2, '1', '1', '2023-08-02 06:29:01', '2023-08-02 06:29:01'),
(2, 3, '1', '1', '2023-08-02 06:29:01', '2023-08-02 06:29:01'),
(3, 4, '1', '1', '2023-09-25 18:30:12', '2023-09-25 18:30:12'),
(3, 5, '1', '1', '2023-09-25 18:30:12', '2023-09-25 18:30:12'),
(3, 6, '1', '1', '2023-09-25 18:30:12', '2023-09-25 18:30:12'),
(3, 7, '1', '1', '2023-09-25 18:30:12', '2023-09-25 18:30:12'),
(3, 8, '1', '1', '2023-09-25 18:30:12', '2023-09-25 18:30:12'),
(3, 9, '1', '1', '2023-09-25 18:30:12', '2023-09-25 18:30:12'),
(3, 10, '1', '1', '2023-09-25 18:30:12', '2023-09-25 18:30:12'),
(3, 11, '1', '1', '2023-09-25 18:30:12', '2023-09-25 18:30:12'),
(3, 12, '1', '1', '2023-09-25 18:30:12', '2023-09-25 18:30:12'),
(4, 13, '1', '1', '2023-09-25 18:30:57', '2023-09-25 18:30:57'),
(4, 14, '1', '1', '2023-09-25 18:30:57', '2023-09-25 18:30:57'),
(4, 15, '1', '1', '2023-09-25 18:30:57', '2023-09-25 18:30:57'),
(4, 16, '1', '1', '2023-09-25 18:30:57', '2023-09-25 18:30:57'),
(4, 17, '1', '1', '2023-09-25 18:30:57', '2023-09-25 18:30:57'),
(5, 18, '1', '1', '2023-09-25 18:31:22', '2023-09-25 18:31:22'),
(5, 19, '1', '1', '2023-09-25 18:31:22', '2023-09-25 18:31:22'),
(5, 20, '1', '1', '2023-09-25 18:31:22', '2023-09-25 18:31:22'),
(5, 21, '1', '1', '2023-09-25 18:31:22', '2023-09-25 18:31:22'),
(6, 22, '1', '1', '2023-09-25 18:31:43', '2023-09-25 18:31:43'),
(6, 23, '1', '1', '2023-09-25 18:31:43', '2023-09-25 18:31:43'),
(6, 24, '1', '1', '2023-09-25 18:31:43', '2023-09-25 18:31:43'),
(6, 25, '1', '1', '2023-09-25 18:31:43', '2023-09-25 18:31:43'),
(6, 26, '1', '1', '2023-09-25 18:31:43', '2023-09-25 18:31:43'),
(6, 27, '1', '1', '2023-09-25 18:31:43', '2023-09-25 18:31:43'),
(7, 28, '1', '1', '2023-09-25 18:32:03', '2023-09-25 18:32:03'),
(7, 29, '1', '1', '2023-09-25 18:32:03', '2023-09-25 18:32:03'),
(7, 30, '1', '1', '2023-09-25 18:32:03', '2023-09-25 18:32:03'),
(7, 31, '1', '1', '2023-09-25 18:32:03', '2023-09-25 18:32:03'),
(7, 32, '1', '1', '2023-09-25 18:32:03', '2023-09-25 18:32:03'),
(7, 33, '1', '1', '2023-09-25 18:32:03', '2023-09-25 18:32:03'),
(7, 34, '1', '1', '2023-09-25 18:32:03', '2023-09-25 18:32:03'),
(7, 35, '1', '1', '2023-09-25 18:32:03', '2023-09-25 18:32:03'),
(7, 36, '1', '1', '2023-09-25 18:32:03', '2023-09-25 18:32:03'),
(8, 37, '1', '1', '2023-09-25 18:32:24', '2023-09-25 18:32:24'),
(8, 38, '1', '1', '2023-09-25 18:32:24', '2023-09-25 18:32:24'),
(8, 39, '1', '1', '2023-09-25 18:32:24', '2023-09-25 18:32:24'),
(8, 40, '1', '1', '2023-09-25 18:32:24', '2023-09-25 18:32:24'),
(8, 41, '1', '1', '2023-09-25 18:32:24', '2023-09-25 18:32:24'),
(8, 42, '1', '1', '2023-09-25 18:32:24', '2023-09-25 18:32:24'),
(8, 43, '1', '1', '2023-09-25 18:32:24', '2023-09-25 18:32:24'),
(8, 44, '1', '1', '2023-09-25 18:32:24', '2023-09-25 18:32:24'),
(8, 45, '1', '1', '2023-09-25 18:32:24', '2023-09-25 18:32:24'),
(8, 46, '1', '1', '2023-09-25 18:32:24', '2023-09-25 18:32:24'),
(9, 47, '1', '1', '2023-09-25 18:32:42', '2023-09-25 18:32:42'),
(9, 48, '1', '1', '2023-09-25 18:32:42', '2023-09-25 18:32:42'),
(9, 49, '1', '1', '2023-09-25 18:32:42', '2023-09-25 18:32:42'),
(9, 50, '1', '1', '2023-09-25 18:32:42', '2023-09-25 18:32:42'),
(9, 51, '1', '1', '2023-09-25 18:32:42', '2023-09-25 18:32:42'),
(9, 52, '1', '1', '2023-09-25 18:32:42', '2023-09-25 18:32:42'),
(10, 53, '1', '1', '2023-09-25 18:33:03', '2023-09-25 18:33:03'),
(10, 54, '1', '1', '2023-09-25 18:33:03', '2023-09-25 18:33:03'),
(10, 55, '1', '1', '2023-09-25 18:33:03', '2023-09-25 18:33:03'),
(10, 56, '1', '1', '2023-09-25 18:33:03', '2023-09-25 18:33:03'),
(10, 57, '1', '1', '2023-09-25 18:33:03', '2023-09-25 18:33:03'),
(10, 58, '1', '1', '2023-09-25 18:33:03', '2023-09-25 18:33:03'),
(10, 59, '1', '1', '2023-09-25 18:33:03', '2023-09-25 18:33:03'),
(11, 60, '1', '1', '2023-09-25 18:33:31', '2023-09-25 18:33:31'),
(11, 61, '1', '1', '2023-09-25 18:33:31', '2023-09-25 18:33:31'),
(11, 62, '1', '1', '2023-09-25 18:33:31', '2023-09-25 18:33:31'),
(11, 63, '1', '1', '2023-09-25 18:33:31', '2023-09-25 18:33:31'),
(11, 64, '1', '1', '2023-09-25 18:33:31', '2023-09-25 18:33:31'),
(11, 65, '1', '1', '2023-09-25 18:33:31', '2023-09-25 18:33:31'),
(12, 66, '1', '1', '2023-09-25 18:33:51', '2023-09-25 18:33:51'),
(12, 67, '1', '1', '2023-09-25 18:33:51', '2023-09-25 18:33:51'),
(12, 68, '1', '1', '2023-09-25 18:33:51', '2023-09-25 18:33:51'),
(12, 69, '1', '1', '2023-09-25 18:33:51', '2023-09-25 18:33:51');"
npm run typeorm query "${query_insert_role_permissions}";



# TABLE USERS START
# query_drop_users="DROP TABLE IF EXISTS users;";
# npm run typeorm query "${query_drop_users}";

query_create_users="CREATE TABLE users (
  createdBy varchar(255) NOT NULL DEFAULT '1',
  updatedBy varchar(255) NOT NULL DEFAULT '1',
  createdOn timestamp NOT NULL DEFAULT current_timestamp(),
  updatedOn timestamp NOT NULL DEFAULT current_timestamp(),
  username varchar(255) NOT NULL,
  name varchar(255) NOT NULL,
  email varchar(255) NOT NULL,
  profileImage varchar(255) NOT NULL,
  password varchar(255) NOT NULL,
  isActive tinyint(4) NOT NULL DEFAULT 1,
  mobile varchar(255) NOT NULL,
  id int(11) NOT NULL,
  clientId int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=latin1;";
npm run typeorm query "${query_create_users}";

query_insert_users="INSERT INTO users (createdBy, updatedBy, createdOn, updatedOn, username, name, email, profileImage, password, isActive, mobile, id, clientId) VALUES
('1', '1', '2023-07-24 04:51:31', '2023-07-24 04:51:31', 'admin', 'Admin', 'admin@ngsmart.in', 'http://www.gravatar.com/avatar/cb5df625556a788922da20a29fd225c0?s=200&r=pg&d=404', 'e56a207acd1e6714735487c199c6f095844b7cc8e5971d86c003a7b6f36ef51e', 1, '9999999999', 1, ${clientid});";
npm run typeorm query "${query_insert_users}";
# TABLE USER END

# TABLE USER_ROLES START
#query_drop_user_roles="DROP TABLE IF EXISTS user_roles;"
#npm run typeorm query "${query_drop_user_roles}";
query_create_user_roles="CREATE TABLE user_roles(
  createdBy varchar(255) NOT NULL DEFAULT '1',
  updatedBy varchar(255) NOT NULL DEFAULT '1',
  createdOn timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updatedOn timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  id int(11) NOT NULL,
  role varchar(255) NOT NULL DEFAULT 'user',
  userId int(11) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=latin1;";
npm run typeorm query "${query_create_user_roles}";

query_insert_user_roles="INSERT INTO user_roles (createdBy, updatedBy, createdOn, updatedOn, id, role, userId) VALUES
('1', '1', '2023-07-26 14:34:48', '2023-07-26 14:34:48', 1, 'user', 1),
('1', '1', '2023-07-26 14:34:50', '2023-07-26 14:34:50', 2, 'Admin', 1);";

npm run typeorm query "${query_insert_user_roles}";
# TABLE USER_ROLES END

#TABLE activity_group:START
#query_drop_activity_group="DROP TABLE IF EXISTS activity_group;"
#npm run typeorm query "${query_drop_activity_group}";
query_create_activity_group="CREATE TABLE activity_group (
  id int(11) NOT NULL,
  name varchar(255) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=latin1;";
npm run typeorm query "${query_create_activity_group}";

query_insert_activity_group="INSERT INTO activity_group (id, name) VALUES
(1, 'Admin Managment'),
(2, 'Attendance Managment'),
(3, 'Customer Management'),
(4, 'User Management'),
(5, 'Material Management'),
(6, 'PO Management'),
(7, 'SO Management'),
(8, 'Auth Management'),
(9, 'Role Management'),
(10, 'Grn Management'),
(11, 'Store Management'),
(12, 'Dc Management');";
npm run typeorm query "${query_insert_activity_group}";
#TABLE activity_group:END

#TABLE activity_group_permission:START
#query_drop_activity_group_permission="DROP TABLE IF EXISTS activity_group_permission;"
#npm run typeorm query "${query_drop_activity_group_permission}";
query_create_activity_group_permission="CREATE TABLE activity_group_permission (
  controllerName varchar(255) NOT NULL,
  actionName varchar(255) NOT NULL,
  serviceName varchar(255) NOT NULL,
  displayName varchar(255) NOT NULL,
  activity_group_id int(11) DEFAULT NULL,
  id int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=latin1;";
npm run typeorm query "${query_create_activity_group_permission}";

query_insert_activity_group_permission="INSERT INTO activity_group_permission (id, controllerName, actionName, serviceName, displayName, activity_group_id) VALUES
(1, 'Admin', 'manage', 'all', 'Admin', 1),
(2, 'AttendanceController', 'read', 'ViewMonth', 'View Month', 2),
(3, 'AttendanceController', 'read', 'ViewMonthDetails', 'View Month Details', 2),
(4, 'AttendanceController', 'create', 'AddMonth', 'Add Month', 2),
(5, 'AttendanceController', 'read', 'ViewAttendance', 'View Attendence', 2),
(6, 'AttendanceController', 'update', 'UpdateAttendance', 'Mark Attendence', 2),
(7, 'AttendanceController', 'create', 'SubmitAttendance', 'Submit Attendence', 2),
(8, 'AttendanceController', 'read', 'fileAttendance', 'File Attendence', 2),
(9, 'AttendanceController', 'read', 'daystatus', 'View Attendence Day Status', 2),
(10, 'AttendanceController', 'read', 'monthlyAttendance', 'View Monthly Attendance', 2),
(11, 'CustomersController', 'create', 'createCustomer', 'Add Customer', 3),
(12, 'CustomersController', 'read', 'getAllcustomer', 'View Customers', 3),
(13, 'CustomersController', 'read', 'getCustomerById', 'View Customers with id', 3),
(14, 'CustomersController', 'update', 'updateCustomer', 'Update Customer Detail', 3),
(15, 'CustomersController', 'read', 'searchCustomer', 'Search Customer', 3),
(16, 'UsersController', 'read', 'getAllUser', 'View All User', 4),
(17, 'UsersController', 'read', 'getUserById', 'View User By Id', 4),
(18, 'UsersController', 'update', 'updateUser', 'Update User', 4),
(19, 'UsersController', 'create', 'addUser', 'Add New User', 4),
(20, 'MaterialsController', 'create', 'createMaterial', 'Add Material', 5),
(21, 'MaterialsController', 'read', 'getAllMaterial', 'View All Material', 5),
(22, 'MaterialsController', 'read', 'getMaterialById', 'View Material by Id', 5),
(23, 'MaterialsController', 'update', 'updateMaterial', 'Update Material', 5),
(24, 'MaterialsController', 'read', 'searchMaterial', 'Search Material', 5),
(25, 'MaterialsController', 'read', 'validateMat', 'Validate Material', 5),
(26, 'PoController', 'create', 'createPo', 'Add PO', 6),
(27, 'PoController', 'read', 'getPoById', 'View PO By Id', 6),
(28, 'PoController', 'read', 'getPoForGrn', 'view PO for Grn', 6),
(29, 'PoController', 'read', 'getAllPo', 'View All PO', 6),
(30, 'PoController', 'read', 'searchPoByOrder', 'Search PO By Order', 6),
(31, 'PoController', 'read', 'searchPoByItem', 'Search PO by Item', 6),
(32, 'PoController', 'read', 'getPoInvoice', 'View Po Invoice', 6),
(33, 'PoController', 'read', 'poRecentPurchase', 'Po Recent Purchase', 6),
(34, 'PoController', 'read', 'poPendingPurchase', 'Po Pending Purchase', 6),
(35, 'SoController', 'create', 'createSo', 'Create SO', 7),
(36, 'SoController', 'read', 'getSoById', 'View So By Id', 7),
(37, 'SoController', 'update', 'soReserved', 'Material Allcation & Create Di', 7),
(38, 'SoController', 'read', 'getAllSo', 'View All SO', 7),
(39, 'SoController', 'read', 'searchSoByOrder', 'Search SO By Order', 7),
(40, 'SoController', 'read', 'searchSoByItem', 'Search SO By Item', 7),
(41, 'SoController', 'read', 'getSoInvoice', 'View So Invoice', 7),
(42, 'SoController', 'read', 'soRecentPurchase', 'So Recent Purchase', 7),
(43, 'SoController', 'read', 'soPendingPurchase', 'So Pending Purchase', 7),
(44, 'SoController', 'read', 'checkReservation', 'Check Reservation', 7),
(45, 'AuthController', 'read', 'login', 'Login User', 8),
(46, 'AuthController', 'create', 'register', 'Register User', 8),
(47, 'RolesController', 'create', 'createRole', 'Create Role', 9),
(48, 'RolesController', 'read', 'findAllRole', 'View All Role', 9),
(49, 'RolesController', 'read', 'findRoleById', 'View Role By Id', 9),
(50, 'RolesController', 'update', 'updateRole', 'Update Role', 9),
(51, 'RolesController', 'create', 'assignRole', 'Assign Role', 9),
(52, 'RolesController', 'delete', 'deleteRole', 'Delete Role', 9),
(53, 'GrnController', 'create', 'createGrn', 'Create Grn', 10),
(54, 'GrnController', 'read', 'getAllPendingGrn', 'View All Pending Grn', 10),
(55, 'GrnController', 'read', 'getPendingGrnById', 'View Pending Grn By Id', 10),
(56, 'GrnController', 'update', 'updateSrNo', 'update Serial No', 10),
(57, 'GrnController', 'read', 'getAllGrn', 'View All Grn', 10),
(58, 'GrnController', 'read', 'getGrnById', 'View Grn By Id', 10),
(59, 'GrnController', 'delete', 'deletePendingGrn', 'Delete PendingGrn', 10),
(60, 'StoreController', 'read', 'checkStockByMatId', 'Check stock By MatId', 11),
(61, 'StoreController', 'read', 'checkStockByTypeNo', 'Check stock By TypeNo', 11),
(62, 'StoreController', 'read', 'stockReport', 'Stock Report', 11),
(63, 'StoreController', 'create', 'materialIn', 'Material In & close grn', 11),
(64, 'StoreController', 'create', 'materalOutAuto', 'Material Out using Auto Dc', 11),
(65, 'StoreController', 'create', 'materalOutManually', 'Material Out using Manually Dc', 11),
(66, 'DcController', 'read', 'getAllDc', 'View All Dc', 12),
(67, 'DcController', 'read', 'getDcById', 'View Dc By Id', 12),
(68, 'DcController', 'read', 'pendingDc', 'View All pending Dc', 12),
(69, 'DcController', 'delete', 'deleteDi', 'Delete Di', 12);";
npm run typeorm query "${query_insert_activity_group_permission}";
#TABLE activity_group_permission:END


#TABLE permissions:START
#query_drop_permissions="DROP TABLE IF EXISTS permissions;"
#npm run typeorm query "${query_drop_permissions}";


sleep 5
query_enable_UNIQUE_CHECKS="SET UNIQUE_CHECKS=1;";
npm run typeorm query "${query_enable_UNIQUE_CHECKS}";
query_enable_FOREIGN_KEY_CHECKS="SET FOREIGN_KEY_CHECKS=1;";
npm run typeorm query "${query_enable_FOREIGN_KEY_CHECKS}";
