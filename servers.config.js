module.exports = {
  apps : [
        {
                name   : "erp-customer-server",
                cwd : "./dist/apps/api/main.js",
                script: "npm",
                args: "start",
                env:{
                        NODE_ENV: "production"
        }
        }
]
}
