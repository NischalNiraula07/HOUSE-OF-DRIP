module.exports = {
  apps: [
    {
      // Backend API Server
      name: 'hod-backend',
      script: './backend/server.js',
      args: '',
      instances: 4,
      exec_mode: 'cluster',
      watch: false,
      max_memory_restart: '1G',
      merge_logs: true,
      
      // Logging
      out_file: './logs/backend/out.log',
      error_file: './logs/backend/error.log',
      log_file: './logs/backend/combined.log',
      time_format: 'YYYY-MM-DD HH:mm:ss Z',
      
      // Environment
      env: {
        NODE_ENV: 'production',
        PORT: 5001
      },
      
      // Restart policies
      max_restarts: 10,
      min_uptime: '10s',
      
      // Graceful shutdown
      listen_timeout: 3000,
      kill_timeout: 5000,
      
      // Health check
      health_check: {
        endpoint: 'http://localhost:5001/api/health',
        timeout: 5000,
        interval: 30000
      }
    },
    
    {
      // Frontend Server (using serve)
      name: 'hod-frontend',
      script: 'serve',
      args: '-s dist -l 3000',
      instances: 2,
      exec_mode: 'cluster',
      watch: false,
      max_memory_restart: '512M',
      merge_logs: true,
      
      // Logging
      out_file: './logs/frontend/out.log',
      error_file: './logs/frontend/error.log',
      log_file: './logs/frontend/combined.log',
      time_format: 'YYYY-MM-DD HH:mm:ss Z',
      
      // Environment
      env: {
        NODE_ENV: 'production',
        PORT: 3000
      },
      
      // Restart policies
      max_restarts: 10,
      min_uptime: '10s',
      
      // Graceful shutdown
      listen_timeout: 3000,
      kill_timeout: 5000,
      
      // Health check
      health_check: {
        endpoint: 'http://localhost:3000/',
        timeout: 5000,
        interval: 30000
      }
    },
    
    {
      // Worker for background jobs (optional)
      name: 'hod-worker',
      script: './backend/workers/index.js',
      args: '',
      instances: 1,
      exec_mode: 'fork',
      watch: false,
      max_memory_restart: '500M',
      merge_logs: true,
      
      // Logging
      out_file: './logs/worker/out.log',
      error_file: './logs/worker/error.log',
      log_file: './logs/worker/combined.log',
      time_format: 'YYYY-MM-DD HH:mm:ss Z',
      
      // Environment
      env: {
        NODE_ENV: 'production',
        WORKER_ENABLED: true
      },
      
      // Restart policies
      max_restarts: 10,
      min_uptime: '10s'
    }
  ],
  
  // Global configuration
  deploy: {
    production: {
      user: 'node',
      host: 'production.server.com',
      ref: 'origin/main',
      repo: 'git@github.com:user/hod-website.git',
      path: '/var/www/hod-website',
      'post-deploy': 'npm install && npm run build && pm2 reload ecosystem.config.js --env production'
    },
    staging: {
      user: 'node',
      host: 'staging.server.com',
      ref: 'origin/develop',
      repo: 'git@github.com:user/hod-website.git',
      path: '/var/www/hod-website-staging',
      'post-deploy': 'npm install && npm run build && pm2 reload ecosystem.config.js --env staging'
    }
  }
};
