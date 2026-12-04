#!/bin/bash
set -o allexport; source .env; set +o allexport
# clientid=$CLIENT_ID
db_name=$DB_DATABASE;

query_disable_UNIQUE_CHECKS="SET UNIQUE_CHECKS=0;";
npm run typeorm query "${query_disable_UNIQUE_CHECKS}";
query_disable_FOREIGN_KEY_CHECKS="SET FOREIGN_KEY_CHECKS=0;";
npm run typeorm query "${query_disable_FOREIGN_KEY_CHECKS}";
sleep 5


query_insert_activity_group_permission="INSERT INTO activity_group_permission (controllerName, actionName, serviceName, displayName, activity_group_id, id) VALUES
('SoController', 'read', 'checkReservation', 'Check Reservation', 7, 60),
('GrnController', 'delete', 'deletePendingGrn', 'Delete PendingGrn', 10, 61),
('DcController', 'delete', 'deleteDi', 'Delete Di', 12, 62),
('PoController', 'read', 'poRecentPurchase', 'Po Recent Purchase', 6, 63),
('PoController', 'read', 'poPendingPurchase', 'Po Pending Purchase', 6, 64),
('SoController', 'read', 'soRecentPurchase', 'So Recent Purchase', 7, 65),
('SoController', 'read', 'soPendingPurchase', 'So Pending Purchase', 7, 66);"
npm run typeorm query "${query_insert_activity_group_permission}";



sleep 5
query_enable_UNIQUE_CHECKS="SET UNIQUE_CHECKS=1;";
npm run typeorm query "${query_enable_UNIQUE_CHECKS}";
query_enable_FOREIGN_KEY_CHECKS="SET FOREIGN_KEY_CHECKS=1;";
npm run typeorm query "${query_enable_FOREIGN_KEY_CHECKS}";