#!/bin/bash
set -o allexport; source .env; set +o allexport
clientid=$CLIENT_ID
db_name=$DB_DATABASE;

query_disable_ONLY_FULL_GROUP_BY="SET GLOBAL sql_mode=(SELECT REPLACE(@@sql_mode,'ONLY_FULL_GROUP_BY',''));";
npm run typeorm query "${query_disable_ONLY_FULL_GROUP_BY}";
