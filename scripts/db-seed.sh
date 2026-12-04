#!/bin/bash

db_name='demo';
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

query_drop_tables="DROP TABLE IF EXISTS ${db_name}.roles, ${db_name}.users, ${db_name}.user_roles, ${db_name}.activity_group, ${db_name}.activity_group_permission, ${db_name}.permissions"
#query_drop_tables="DROP TABLE IF EXISTS erp_customer_demo_db.oles"
#query_drop_table_user_roles="drop table if exists user_roles;"
npm run typeorm query "${query_drop_tables}";
sleep 2

#query3="INSERT INTO roles(createdBy, updatedBy, createdOn, updatedOn, id, name, isActive) VALUES('1', '1', '2023-05-08 16:53:49.000', '2023-05-08 16:53:49.000', 
#1, 'admin', 1);"
# TABLE ROLES START
#query_drop_roles="DROP TABLE IF EXISTS roles;"
#npm run typeorm query "${query_drop_roles}";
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

query_insert_roles="INSERT INTO roles(createdBy, updatedBy, createdOn, updatedOn, id, name, isActive) VALUES
('1', '1', '2023-07-24 11:01:45', '2023-07-24 11:01:45', 1, 'admin', 1),
('1', '1', '2023-07-24 11:01:45', '2023-07-24 11:01:45', 2, 'user', 1);";
npm run typeorm query "${query_insert_roles}";
# TABLE ROLES END


# TABLE USERS START
#query_drop_users="DROP TABLE IF EXISTS users;"
#npm run typeorm query "${query_drop_users}";
query_create_users="CREATE TABLE users (
  createdBy varchar(255) NOT NULL DEFAULT '1',
  updatedBy varchar(255) NOT NULL DEFAULT '1',
  createdOn timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updatedOn timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  id int(11) NOT NULL,
  username varchar(255) NOT NULL,
  name varchar(255) NOT NULL,
  email varchar(255) NOT NULL,
  profileImage varchar(255) NOT NULL,
  password varchar(255) NOT NULL,
  isActive tinyint(4) NOT NULL DEFAULT '1',
  mobile varchar(255) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=latin1;";
npm run typeorm query "${query_create_users}";

query_insert_users="INSERT INTO users(createdBy, updatedBy, createdOn, updatedOn, id, username, name, email, profileImage, password, isActive, mobile) VALUES
('1', '1', '2023-07-24 10:21:31', '2023-07-24 10:21:31', 1, 'admin', 'Abdul', 'abdul@ngsmart.in', 'http://www.gravatar.com/avatar/cb5df625556a788922da20a29fd225c0?s=200&r=pg&d=404', 'e56a207acd1e6714735487c199c6f095844b7cc8e5971d86c003a7b6f36ef51e', 1, '9999999999')";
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
('1', '1', '2023-07-26 14:34:48', '2023-07-26 14:34:48', 9, 'customer role', 1),
('1', '1', '2023-07-26 14:34:50', '2023-07-26 14:34:50', 10, 'material', 1),
('1', '1', '2023-07-26 14:34:52', '2023-07-26 14:34:52', 11, 'Manage Role', 1)";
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
(1, 'Attendance Managment'),
(2, 'Customer Management'),
(3, 'User Management'),
(4, 'Material Management'),
(5, 'PO Management'),
(6, 'SO Management'),
(7, 'Auth Management'),
(8, 'Role Management'),
(9, 'Grn Management'),
(10, 'Store Management'),
(11, 'Dc Management');";
npm run typeorm query "${query_insert_activity_group}";
#TABLE activity_group:END

#TABLE activity_group_permission:START
#query_drop_activity_group_permission="DROP TABLE IF EXISTS activity_group_permission;"
#npm run typeorm query "${query_drop_activity_group_permission}";
query_create_activity_group_permission="CREATE TABLE activity_group_permission (
  id int(11) NOT NULL,
  controllerName varchar(255) NOT NULL,
  actionName varchar(255) NOT NULL,
  serviceName varchar(255) NOT NULL,
  displayName varchar(255) NOT NULL,
  activity_group_id int(11) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=latin1;";
npm run typeorm query "${query_create_activity_group_permission}";

query_insert_activity_group_permission="INSERT INTO activity_group_permission(id, controllerName, actionName, serviceName, displayName, activity_group_id) VALUES
(1, '', 'read', 'ViewMonth', 'View Month', 1),
(2, '', 'read', 'ViewMonthDetails', 'View Month Details', 1),
(3, '', 'create', 'AddMonth', 'Add Month', 1),
(4, '', 'read', 'ViewAttendance', 'View Attendence', 1),
(5, '', 'update', 'UpdateAttendance', 'Mark Attendence', 1),
(6, '', 'create', 'SubmitAttendance', 'Submit Attendence', 1),
(7, '', 'create', 'createCustomer', 'Add Customer', 2),
(8, '', 'read', 'getAllcustomer', 'View Customers', 2),
(9, '', 'read', 'getCustomerById', 'View Customers with id', 2),
(10, '', 'update', 'updateCustomer', 'Update Customer Detail', 2),
(11, '', 'read', 'searchCustomer', 'Search Customer', 2),
(12, '', 'read', 'getAllUser', 'View All User', 3),
(13, '', 'read', 'getUserById', 'View User By Id', 3),
(14, '', 'update', 'updateUser', 'Update User', 3),
(15, '', 'create', 'addUser', 'Add New User', 3),
(16, '', 'create', 'createMaterial', 'Add Material', 4),
(17, '', 'read', 'getAllMaterial', 'View All Material', 4),
(18, '', 'read', 'getMaterialById', 'View Material by Id', 4),
(19, '', 'update', 'updateMaterial', 'Update Material', 4),
(20, '', 'read', 'searchMaterial', 'Search Material', 4),
(21, '', 'read', 'validateMat', 'Validate Material', 4),
(22, '', 'create', 'createPo', 'Add PO', 5),
(23, '', 'read', 'getPoById', 'View PO By Id', 5),
(24, '', 'read', 'getPoForGrn', 'view PO for Grn', 5),
(25, '', 'read', 'getAllPo', 'View All PO', 5),
(26, '', 'read', 'searchPoByOrder', 'Search PO By Order', 5),
(27, '', 'read', 'searchPoByItem', 'Search PO by Item', 5),
(28, '', 'read', 'getPoInvoice', 'View Po Invoice', 5),
(29, '', 'create', 'createSo', 'Create SO', 6),
(30, '', 'read', 'getSoById', 'View So By Id', 6),
(31, '', 'update', 'soReserved', 'Material Allcation & Create Di', 6),
(32, '', 'read', 'getAllSo', 'View All SO', 6),
(33, '', 'read', 'searchSoByOrder', 'Search SO By Order', 6),
(34, '', 'read', 'searchSoByItem', 'Search SO By Item', 6),
(35, '', 'read', 'getSoInvoice', 'View So Invoice', 6),
(36, '', 'read', 'login', 'Login User', 7),
(37, '', 'create', 'register', 'Register User', 7),
(38, '', 'create', 'createRole', 'Create Role', 8),
(39, '', 'read', 'findAllRole', 'View All Role', 8),
(40, '', 'read', 'findRoleById', 'View Role By Id', 8),
(41, '', 'update', 'updateRole', 'Update Role', 8),
(42, '', 'create', 'assignRole', 'Assign Role', 8),
(43, '', 'delete', 'deleteRole', 'Delete Role', 8),
(44, '', 'create', 'createGrn', 'Create Grn', 9),
(45, '', 'read', 'getAllPendingGrn', 'View All Pending Grn', 9),
(46, '', 'read', 'getPendingGrnById', 'View Pending Grn By Id', 9),
(47, '', 'update', 'updateSrNo', 'update Serial No', 9),
(48, '', 'read', 'getAllGrn', 'View All Grn', 9),
(49, '', 'read', 'getGrnById', 'View Grn By Id', 9),
(50, '', 'read', 'checkStockByMatId', 'Check stock By MatId', 10),
(51, '', 'read', 'checkStockByTypeNo', 'Check stock By TypeNo', 10),
(52, '', 'read', 'stockReport', 'Stock Report', 10),
(53, '', 'create', 'materialIn', 'Material In & close grn', 10),
(54, '', 'create', 'materalOutAuto', 'Material Out using Auto Dc', 10),
(55, '', 'create', 'materalOutManually', 'Material Out using Manually Dc', 10),
(56, '', 'read', 'getAllDc', 'View All Dc', 11),
(57, '', 'read', 'getDcById', 'View Dc By Id', 11),
(58, '', 'read', 'pendingDc', 'View All pending Dc', 11);
";
npm run typeorm query "${query_insert_activity_group_permission}";
#TABLE activity_group_permission:END


#TABLE permissions:START
#query_drop_permissions="DROP TABLE IF EXISTS permissions;"
#npm run typeorm query "${query_drop_permissions}";
query_create_permissions="CREATE TABLE permissions (
  createdBy varchar(255) NOT NULL DEFAULT '1',
  updatedBy varchar(255) NOT NULL DEFAULT '1',
  createdOn timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updatedOn timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  id int(11) NOT NULL,
  action varchar(255) NOT NULL,
  subject varchar(255) NOT NULL,
  displayName varchar(255) NOT NULL,
  inverted tinyint(4) NOT NULL DEFAULT '0',
  fields varchar(255) NOT NULL,
  condition text,
  isActive tinyint(4) NOT NULL DEFAULT '1'
) InnoDB DEFAULT CHARSET=latin1";
npm run typeorm query "${query_create_permissions}";
query_insert_permissions="INSERT INTO permissions (createdBy, updatedBy, createdOn, updatedOn, id, action, subject, displayName, inverted, fields, condition, isActive) VALUES
('1', '1', '2023-05-25 15:21:08', '2023-05-25 15:21:08', 1, 'read', 'ViewMonth', 'View Month', 0, '', NULL, 1),
('1', '1', '2023-05-25 15:21:08', '2023-05-25 15:21:08', 2, 'update', 'UpdateAttendance', 'Mark Attendence', 0, '', NULL, 1),
('1', '1', '2023-05-25 15:21:08', '2023-05-25 15:21:08', 3, 'create', 'SubmitAttendance', 'Submit Attendence', 0, '', NULL, 1),
('1', '1', '2023-05-26 23:21:38', '2023-05-26 23:21:38', 4, 'read', 'getPOById', 'View PO By Id', 0, '', NULL, 1),
('1', '1', '2023-05-26 23:21:38', '2023-05-26 23:21:38', 5, 'read', 'viewAllPo', 'View All PO', 0, '', NULL, 1),
('1', '1', '2023-06-07 13:42:50', '2023-06-07 13:42:50', 6, 'create', 'createCustomer', 'Add Customer', 0, '', NULL, 1),
('1', '1', '2023-06-07 13:42:50', '2023-06-07 13:42:50', 7, 'read', 'getAllcustomer', 'View Customers', 0, '', NULL, 1),
('1', '1', '2023-06-07 13:42:50', '2023-06-07 13:42:50', 8, 'read', 'getCustomerById', 'View Customers with id', 0, '', NULL, 1),
('1', '1', '2023-06-07 13:42:50', '2023-06-07 13:42:50', 9, 'update', 'updateCustomer', 'Update Customer Detail', 0, '', NULL, 1),
('1', '1', '2023-06-07 13:42:50', '2023-06-07 13:42:50', 10, 'read', 'searchCustomer', 'Search Customer', 0, '', NULL, 1),
('1', '1', '2023-06-07 14:43:03', '2023-06-07 14:43:03', 11, 'create', 'createMaterial', 'Add Material', 0, '', NULL, 1),
('1', '1', '2023-06-07 14:43:03', '2023-06-07 14:43:03', 12, 'read', 'getAllMaterial', 'View All Material', 0, '', NULL, 1),
('1', '1', '2023-06-07 14:43:03', '2023-06-07 14:43:03', 13, 'read', 'getMaterialById', 'View Material by Id', 0, '', NULL, 1),
('1', '1', '2023-06-07 14:43:03', '2023-06-07 14:43:03', 14, 'update', 'updateMaterial', 'Update Material', 0, '', NULL, 1),
('1', '1', '2023-06-07 14:43:03', '2023-06-07 14:43:03', 15, 'read', 'searchMaterial', 'Search Material', 0, '', NULL, 1),
('1', '1', '2023-06-07 14:43:03', '2023-06-07 14:43:03', 16, 'read', 'validateMat', 'Validate Material', 0, '', NULL, 1),
('1', '1', '2023-06-07 16:53:59', '2023-06-07 16:53:59', 17, 'create', 'createPo', 'Add PO', 0, '', NULL, 1),
('1', '1', '2023-06-07 16:53:59', '2023-06-07 16:53:59', 18, 'read', 'getPoById', 'View PO By Id', 0, '', NULL, 1),
('1', '1', '2023-06-07 16:53:59', '2023-06-07 16:53:59', 19, 'update', 'updatePoById', 'Update PO By Id', 0, '', NULL, 1),
('1', '1', '2023-06-07 16:53:59', '2023-06-07 16:53:59', 20, 'read', 'viewAllPo', 'View All PO', 0, '', NULL, 1),
('1', '1', '2023-06-07 16:53:59', '2023-06-07 16:53:59', 21, 'read', 'viewAllPoDetails', 'View PO Details', 0, '', NULL, 1),
('1', '1', '2023-06-07 16:53:59', '2023-06-07 16:53:59', 22, 'read', 'searchPoByOrder', 'Search PO By Order', 0, '', NULL, 1),
('1', '1', '2023-06-07 16:53:59', '2023-06-07 16:53:59', 23, 'read', 'searchPoByItem', 'Search PO by Item', 0, '', NULL, 1),
('1', '1', '2023-06-07 16:53:59', '2023-06-07 16:53:59', 24, 'read', 'getPoInvoice', 'View Po Invoice', 0, '', NULL, 1),
('1', '1', '2023-06-07 17:58:41', '2023-06-07 17:58:41', 25, 'create', 'createSo', 'Add SO', 0, '', NULL, 1),
('1', '1', '2023-06-07 17:58:41', '2023-06-07 17:58:41', 26, 'read', 'getSoById', 'View So By Id', 0, '', NULL, 1),
('1', '1', '2023-06-07 17:58:41', '2023-06-07 17:58:41', 27, 'update', 'updateSoById', 'Update SO', 0, '', NULL, 1),
('1', '1', '2023-06-07 17:58:41', '2023-06-07 17:58:41', 28, 'read', 'viewAllSo', 'View SO', 0, '', NULL, 1),
('1', '1', '2023-06-07 17:58:41', '2023-06-07 17:58:41', 29, 'read', 'viewAllSoDetails', 'View SO Details', 0, '', NULL, 1),
('1', '1', '2023-06-07 17:58:41', '2023-06-07 17:58:41', 30, 'read', 'searchSoByOrder', 'Search SO By Order', 0, '', NULL, 1),
('1', '1', '2023-06-07 17:58:41', '2023-06-07 17:58:41', 31, 'read', 'searchSoByItem', 'Search SO By Item', 0, '', NULL, 1),
('1', '1', '2023-06-07 17:58:41', '2023-06-07 17:58:41', 32, 'read', 'getSoInvoice', 'View So Invoice', 0, '', NULL, 1),
('1', '1', '2023-06-10 16:45:54', '2023-06-10 16:45:54', 33, 'create', 'createRole', 'Create Role', 0, '', NULL, 1),
('1', '1', '2023-06-10 16:45:54', '2023-06-10 16:45:54', 34, 'read', 'findAllRole', 'View All Role', 0, '', NULL, 1),
('1', '1', '2023-06-10 16:45:54', '2023-06-10 16:45:54', 35, 'read', 'findRoleById', 'View Role By Id', 0, '', NULL, 1),
('1', '1', '2023-06-10 16:45:54', '2023-06-10 16:45:54', 36, 'update', 'updateRole', 'Update Role', 0, '', NULL, 1),
('1', '1', '2023-06-10 16:45:54', '2023-06-10 16:45:54', 37, 'create', 'assignRole', 'Assign Role', 0, '', NULL, 1),
('1', '1', '2023-06-10 16:45:54', '2023-06-10 16:45:54', 38, 'create', 'createRole', 'Create Role', 0, '', NULL, 1),
('1', '1', '2023-06-10 16:45:54', '2023-06-10 16:45:54', 39, 'read', 'findAllRole', 'View All Role', 0, '', NULL, 1),
('1', '1', '2023-06-10 16:45:54', '2023-06-10 16:45:54', 40, 'read', 'findRoleById', 'View Role By Id', 0, '', NULL, 1),
('1', '1', '2023-06-10 16:45:54', '2023-06-10 16:45:54', 41, 'update', 'updateRole', 'Update Role', 0, '', NULL, 1),
('1', '1', '2023-06-10 16:45:54', '2023-06-10 16:45:54', 42, 'create', 'assignRole', 'Assign Role', 0, '', NULL, 1),
('1', '1', '2023-07-08 12:13:02', '2023-07-08 12:13:02', 43, 'create', 'AddMonth', 'Add Month', 0, '', NULL, 1),
('1', '1', '2023-07-08 12:13:02', '2023-07-08 12:13:02', 44, 'read', 'ViewAttendance', 'View Attendence', 0, '', NULL, 1),
('1', '1', '2023-07-08 12:13:02', '2023-07-08 12:13:02', 45, 'update', 'UpdateAttendance', 'Mark Attendence', 0, '', NULL, 1),
('1', '1', '2023-07-08 12:13:02', '2023-07-08 12:13:02', 46, 'create', 'SubmitAttendance', 'Submit Attendence', 0, '', NULL, 1),
('1', '1', '2023-07-12 16:10:29', '2023-07-12 16:10:29', 47, 'read', 'ViewAttendance', 'View Attendence', 0, '', NULL, 1),
('1', '1', '2023-07-12 16:10:29', '2023-07-12 16:10:29', 48, 'update', 'UpdateAttendance', 'Mark Attendence', 0, '', NULL, 1),
('1', '1', '2023-07-12 16:10:29', '2023-07-12 16:10:29', 49, 'create', 'SubmitAttendance', 'Submit Attendence', 0, '', NULL, 1),
('1', '1', '2023-07-12 16:10:29', '2023-07-12 16:10:29', 50, 'create', 'register', 'Register Users', 0, '', NULL, 1),
('1', '1', '2023-07-17 10:37:48', '2023-07-17 10:37:48', 51, 'read', 'ViewMonthDetails', 'View Month Details', 0, '', NULL, 1),
('1', '1', '2023-07-17 10:37:48', '2023-07-17 10:37:48', 52, 'read', 'getUser', 'View User', 0, '', NULL, 1),
('1', '1', '2023-07-17 10:37:48', '2023-07-17 10:37:48', 53, 'read', 'getUsers', 'View All User', 0, '', NULL, 1),
('1', '1', '2023-07-17 10:37:48', '2023-07-17 10:37:48', 54, 'read', 'getPoById', 'View PO By Id', 0, '', NULL, 1),
('1', '1', '2023-07-17 10:37:48', '2023-07-17 10:37:48', 55, 'update', 'updatePoById', 'Update PO By Id', 0, '', NULL, 1),
('1', '1', '2023-07-17 10:37:48', '2023-07-17 10:37:48', 56, 'read', 'login', 'Login User', 0, '', NULL, 1),
('1', '1', '2023-07-17 10:37:48', '2023-07-17 10:37:48', 57, 'create', 'register', 'Register User', 0, '', NULL, 1),
('1', '1', '2023-07-25 15:07:32', '2023-07-25 15:07:32', 58, 'create', 'createCustomer', 'Add Customer', 0, '', NULL, 1),
('1', '1', '2023-07-25 15:07:33', '2023-07-25 15:07:33', 59, 'read', 'getAllcustomer', 'View Customers', 0, '', NULL, 1),
('1', '1', '2023-07-25 15:07:33', '2023-07-25 15:07:33', 60, 'read', 'getCustomerById', 'View Customers with id', 0, '', NULL, 1),
('1', '1', '2023-07-25 15:07:34', '2023-07-25 15:07:34', 61, 'update', 'updateCustomer', 'Update Customer Detail', 0, '', NULL, 1),
('1', '1', '2023-07-25 15:07:35', '2023-07-25 15:07:35', 62, 'read', 'searchCustomer', 'Search Customer', 0, '', NULL, 1),
('1', '1', '2023-07-25 15:35:34', '2023-07-25 15:35:34', 63, 'create', 'createMaterial', 'Add Material', 0, '', NULL, 1),
('1', '1', '2023-07-25 15:35:35', '2023-07-25 15:35:35', 64, 'read', 'getAllMaterial', 'View All Material', 0, '', NULL, 1),
('1', '1', '2023-07-25 15:35:36', '2023-07-25 15:35:36', 65, 'read', 'getMaterialById', 'View Material by Id', 0, '', NULL, 1),
('1', '1', '2023-07-25 15:35:37', '2023-07-25 15:35:37', 66, 'update', 'updateMaterial', 'Update Material', 0, '', NULL, 1),
('1', '1', '2023-07-25 15:35:37', '2023-07-25 15:35:37', 67, 'read', 'searchMaterial', 'Search Material', 0, '', NULL, 1),
('1', '1', '2023-07-25 15:35:38', '2023-07-25 15:35:38', 68, 'read', 'validateMat', 'Validate Material', 0, '', NULL, 1),
('1', '1', '2023-07-28 20:08:13', '2023-07-28 20:08:13', 121, 'read', 'ViewMonth', 'View Month', 0, '', NULL, 1),
('1', '1', '2023-07-28 20:08:14', '2023-07-28 20:08:14', 122, 'read', 'ViewMonthDetails', 'View Month Details', 0, '', NULL, 1),
('1', '1', '2023-07-28 20:08:15', '2023-07-28 20:08:15', 123, 'create', 'AddMonth', 'Add Month', 0, '', NULL, 1),
('1', '1', '2023-07-28 20:08:16', '2023-07-28 20:08:16', 124, 'read', 'ViewAttendance', 'View Attendence', 0, '', NULL, 1),
('1', '1', '2023-07-28 20:08:17', '2023-07-28 20:08:17', 125, 'update', 'UpdateAttendance', 'Mark Attendence', 0, '', NULL, 1),
('1', '1', '2023-07-28 20:08:17', '2023-07-28 20:08:17', 126, 'create', 'SubmitAttendance', 'Submit Attendence', 0, '', NULL, 1),
('1', '1', '2023-07-28 20:08:18', '2023-07-28 20:08:18', 127, 'create', 'createCustomer', 'Add Customer', 0, '', NULL, 1),
('1', '1', '2023-07-28 20:08:19', '2023-07-28 20:08:19', 128, 'read', 'getAllcustomer', 'View Customers', 0, '', NULL, 1),
('1', '1', '2023-07-28 20:08:20', '2023-07-28 20:08:20', 129, 'read', 'getCustomerById', 'View Customers with id', 0, '', NULL, 1),
('1', '1', '2023-07-28 20:08:20', '2023-07-28 20:08:20', 130, 'update', 'updateCustomer', 'Update Customer Detail', 0, '', NULL, 1),
('1', '1', '2023-07-28 20:08:21', '2023-07-28 20:08:21', 131, 'read', 'searchCustomer', 'Search Customer', 0, '', NULL, 1),
('1', '1', '2023-07-28 20:08:22', '2023-07-28 20:08:22', 132, 'read', 'getAllUser', 'View All User', 0, '', NULL, 1),
('1', '1', '2023-07-28 20:08:23', '2023-07-28 20:08:23', 133, 'read', 'getUserById', 'View User By Id', 0, '', NULL, 1),
('1', '1', '2023-07-28 20:08:23', '2023-07-28 20:08:23', 134, 'update', 'updateUser', 'Update User', 0, '', NULL, 1),
('1', '1', '2023-07-28 20:08:24', '2023-07-28 20:08:24', 135, 'create', 'addUser', 'Add New User', 0, '', NULL, 1),
('1', '1', '2023-07-28 20:08:25', '2023-07-28 20:08:25', 136, 'create', 'createMaterial', 'Add Material', 0, '', NULL, 1),
('1', '1', '2023-07-28 20:08:26', '2023-07-28 20:08:26', 137, 'read', 'getAllMaterial', 'View All Material', 0, '', NULL, 1),
('1', '1', '2023-07-28 20:08:26', '2023-07-28 20:08:26', 138, 'read', 'getMaterialById', 'View Material by Id', 0, '', NULL, 1),
('1', '1', '2023-07-28 20:08:27', '2023-07-28 20:08:27', 139, 'update', 'updateMaterial', 'Update Material', 0, '', NULL, 1),
('1', '1', '2023-07-28 20:08:28', '2023-07-28 20:08:28', 140, 'read', 'searchMaterial', 'Search Material', 0, '', NULL, 1),
('1', '1', '2023-07-28 20:08:29', '2023-07-28 20:08:29', 141, 'read', 'validateMat', 'Validate Material', 0, '', NULL, 1),
('1', '1', '2023-07-28 20:08:30', '2023-07-28 20:08:30', 142, 'create', 'createPo', 'Add PO', 0, '', NULL, 1),
('1', '1', '2023-07-28 20:08:30', '2023-07-28 20:08:30', 143, 'read', 'getPoById', 'View PO By Id', 0, '', NULL, 1),
('1', '1', '2023-07-28 20:08:31', '2023-07-28 20:08:31', 144, 'read', 'getPoForGrn', 'view PO for Grn', 0, '', NULL, 1),
('1', '1', '2023-07-28 20:08:32', '2023-07-28 20:08:32', 145, 'read', 'getAllPo', 'View All PO', 0, '', NULL, 1),
('1', '1', '2023-07-28 20:08:33', '2023-07-28 20:08:33', 146, 'read', 'searchPoByOrder', 'Search PO By Order', 0, '', NULL, 1),
('1', '1', '2023-07-28 20:08:33', '2023-07-28 20:08:33', 147, 'read', 'searchPoByItem', 'Search PO by Item', 0, '', NULL, 1),
('1', '1', '2023-07-28 20:08:34', '2023-07-28 20:08:34', 148, 'read', 'getPoInvoice', 'View Po Invoice', 0, '', NULL, 1),
('1', '1', '2023-07-28 20:08:35', '2023-07-28 20:08:35', 149, 'create', 'createSo', 'Create SO', 0, '', NULL, 1),
('1', '1', '2023-07-28 20:08:36', '2023-07-28 20:08:36', 150, 'read', 'getSoById', 'View So By Id', 0, '', NULL, 1),
('1', '1', '2023-07-28 20:08:36', '2023-07-28 20:08:36', 151, 'update', 'soReserved', 'Material Allcation & Create Di', 0, '', NULL, 1),
('1', '1', '2023-07-28 20:08:37', '2023-07-28 20:08:37', 152, 'read', 'getAllSo', 'View All SO', 0, '', NULL, 1),
('1', '1', '2023-07-28 20:08:38', '2023-07-28 20:08:38', 153, 'read', 'searchSoByOrder', 'Search SO By Order', 0, '', NULL, 1),
('1', '1', '2023-07-28 20:08:39', '2023-07-28 20:08:39', 154, 'read', 'searchSoByItem', 'Search SO By Item', 0, '', NULL, 1),
('1', '1', '2023-07-28 20:08:39', '2023-07-28 20:08:39', 155, 'read', 'getSoInvoice', 'View So Invoice', 0, '', NULL, 1),
('1', '1', '2023-07-28 20:08:40', '2023-07-28 20:08:40', 156, 'create', 'createRole', 'Create Role', 0, '', NULL, 1),
('1', '1', '2023-07-28 20:08:41', '2023-07-28 20:08:41', 157, 'read', 'findAllRole', 'View All Role', 0, '', NULL, 1),
('1', '1', '2023-07-28 20:08:42', '2023-07-28 20:08:42', 158, 'read', 'findRoleById', 'View Role By Id', 0, '', NULL, 1),
('1', '1', '2023-07-28 20:08:43', '2023-07-28 20:08:43', 159, 'update', 'updateRole', 'Update Role', 0, '', NULL, 1),
('1', '1', '2023-07-28 20:08:43', '2023-07-28 20:08:43', 160, 'create', 'assignRole', 'Assign Role', 0, '', NULL, 1),
('1', '1', '2023-07-28 20:08:44', '2023-07-28 20:08:44', 161, 'delete', 'deleteRole', 'Delete Role', 0, '', NULL, 1),
('1', '1', '2023-07-28 20:08:45', '2023-07-28 20:08:45', 162, 'create', 'createGrn', 'Create Grn', 0, '', NULL, 1),
('1', '1', '2023-07-28 20:08:46', '2023-07-28 20:08:46', 163, 'read', 'getAllPendingGrn', 'View All Pending Grn', 0, '', NULL, 1),
('1', '1', '2023-07-28 20:08:46', '2023-07-28 20:08:46', 164, 'read', 'getPendingGrnById', 'View Pending Grn By Id', 0, '', NULL, 1),
('1', '1', '2023-07-28 20:08:47', '2023-07-28 20:08:47', 165, 'update', 'updateSrNo', 'update Serial No', 0, '', NULL, 1),
('1', '1', '2023-07-28 20:08:48', '2023-07-28 20:08:48', 166, 'read', 'getAllGrn', 'View All Grn', 0, '', NULL, 1),
('1', '1', '2023-07-28 20:08:49', '2023-07-28 20:08:49', 167, 'read', 'getGrnById', 'View Grn By Id', 0, '', NULL, 1),
('1', '1', '2023-07-28 20:08:49', '2023-07-28 20:08:49', 168, 'read', 'checkStockByMatId', 'Check stock By MatId', 0, '', NULL, 1),
('1', '1', '2023-07-28 20:08:50', '2023-07-28 20:08:50', 169, 'read', 'checkStockByTypeNo', 'Check stock By TypeNo', 0, '', NULL, 1),
('1', '1', '2023-07-28 20:08:51', '2023-07-28 20:08:51', 170, 'read', 'stockReport', 'Stock Report', 0, '', NULL, 1),
('1', '1', '2023-07-28 20:08:52', '2023-07-28 20:08:52', 171, 'create', 'materialIn', 'Material In & close grn', 0, '', NULL, 1),
('1', '1', '2023-07-28 20:08:52', '2023-07-28 20:08:52', 172, 'create', 'materalOutAuto', 'Material Out using Auto Dc', 0, '', NULL, 1),
('1', '1', '2023-07-28 20:08:53', '2023-07-28 20:08:53', 173, 'create', 'materalOutManually', 'Material Out using Manually Dc', 0, '', NULL, 1),
('1', '1', '2023-07-28 20:08:54', '2023-07-28 20:08:54', 174, 'read', 'getAllDc', 'View All Dc', 0, '', NULL, 1),
('1', '1', '2023-07-28 20:08:55', '2023-07-28 20:08:55', 175, 'read', 'getDcById', 'View Dc By Id', 0, '', NULL, 1),
('1', '1', '2023-07-28 20:08:55', '2023-07-28 20:08:55', 176, 'read', 'pendingDc', 'View All pending Dc', 0, '', NULL, 1);";
npm run typeorm query "${query_insert_permissions}";

sleep 5
query_enable_UNIQUE_CHECKS="SET UNIQUE_CHECKS=1;";
npm run typeorm query "${query_enable_UNIQUE_CHECKS}";
query_enable_FOREIGN_KEY_CHECKS="SET FOREIGN_KEY_CHECKS=1;";
npm run typeorm query "${query_enable_FOREIGN_KEY_CHECKS}";