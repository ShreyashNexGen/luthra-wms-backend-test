#!/bin/bash
set -o allexport; source .env; set +o allexport
#chmod u+x ./scripts/db-seed.sh
#npm run db:seed
npm run build
echo $CLIENT_NAME;
pm2 stop "erp-${CLIENT_NAME}-server"
#pm2 delete "erp-${CLIENT_NAME}-server"
#pm2 start servers.config.js
pm2 start dist/apps/api/main.js --name "erp-${CLIENT_NAME}-server"
