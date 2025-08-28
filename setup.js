#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const colors = {
    reset: '\x1b[0m',
    bright: '\x1b[1m',
    dim: '\x1b[2m',
    red: '\x1b[31m',
    green: '\x1b[32m',
    yellow: '\x1b[33m',
    blue: '\x1b[34m',
    magenta: '\x1b[35m',
    cyan: '\x1b[36m',
    white: '\x1b[37m'
};

const log = {
    info: (msg) => console.log(`${colors.cyan}ℹ️  ${msg}${colors.reset}`),
    success: (msg) => console.log(`${colors.green}✅ ${msg}${colors.reset}`),
    warning: (msg) => console.log(`${colors.yellow}⚠️  ${msg}${colors.reset}`),
    error: (msg) => console.log(`${colors.red}❌ ${msg}${colors.reset}`),
    step: (msg) => console.log(`${colors.magenta}📋 ${msg}${colors.reset}`)
};

console.log(`${colors.bright}${colors.cyan}
╔══════════════════════════════════════════════════════════════╗
║                    🎓 StudySphere Setup                      ║
║              AI-Powered Student Companion                    ║
╚══════════════════════════════════════════════════════════════╝
${colors.reset}`);

async function setup() {
    try {
        // Check Node.js version
        log.step('Checking Node.js version...');
        const nodeVersion = process.version;
        const majorVersion = parseInt(nodeVersion.slice(1).split('.')[0]);
        if (majorVersion < 16) {
            log.error(`Node.js v16+ required. Current: ${nodeVersion}`);
            process.exit(1);
        }
        log.success(`Node.js ${nodeVersion} detected`);

        // Check if MongoDB is running
        log.step('Checking MongoDB connection...');
        try {
            execSync('mongo --version', { stdio: 'ignore' });
            log.success('MongoDB CLI available');
        } catch (error) {
            log.warning('MongoDB CLI not found. Ensure MongoDB is running on your system');
        }

        // Install backend dependencies
        log.step('Installing backend dependencies...');
        execSync('npm install', { cwd: path.join(__dirname, 'backend'), stdio: 'inherit' });
        log.success('Backend dependencies installed');

        // Install frontend dependencies
        log.step('Installing frontend dependencies...');
        execSync('npm install', { cwd: path.join(__dirname, 'frontend'), stdio: 'inherit' });
        log.success('Frontend dependencies installed');

        // Create .env file if it doesn't exist
        log.step('Setting up environment variables...');
        const envPath = path.join(__dirname, 'backend', '.env');
        if (!fs.existsSync(envPath)) {
            const envContent = `# StudySphere Environment Variables

# Database
MONGODB_URI=mongodb://localhost:27017/studybuddy-ai

# Authentication
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production

# Cloudinary (for image uploads)
CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-api-key
CLOUDINARY_API_SECRET=your-api-secret

# Server
PORT=5000

# AI Configuration
OPENAI_API_KEY=your-openai-api-key
`;
            fs.writeFileSync(envPath, envContent);
            log.success('Created .env file in backend directory');
            log.warning('Please update the .env file with your actual configuration');
        } else {
            log.info('.env file already exists');
        }

        // Create uploads directory
        log.step('Creating necessary directories...');
        const uploadsDir = path.join(__dirname, 'backend', 'uploads');
        if (!fs.existsSync(uploadsDir)) {
            fs.mkdirSync(uploadsDir, { recursive: true });
            log.success('Created uploads directory');
        }

        // Check if MongoDB is accessible
        log.step('Testing MongoDB connection...');
        try {
            const mongoose = require('mongoose');
            await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/studybuddy-ai');
            await mongoose.connection.close();
            log.success('MongoDB connection successful');
        } catch (error) {
            log.warning('MongoDB connection failed. Ensure MongoDB is running');
            log.info('To start MongoDB locally: mongod --dbpath /path/to/data');
        }

        // Display next steps
        console.log(`\n${colors.bright}${colors.green}
╔══════════════════════════════════════════════════════════════╗
║                    Setup Complete! 🎉                        ║
╚══════════════════════════════════════════════════════════════╝
${colors.reset}`);

        console.log(`${colors.bright}Next Steps:${colors.reset}`);
        console.log(`${colors.cyan}1.${colors.reset} Update ${colors.yellow}backend/.env${colors.reset} with your configuration`);
        console.log(`${colors.cyan}2.${colors.reset} Start MongoDB: ${colors.yellow}mongod${colors.reset}`);
        console.log(`${colors.cyan}3.${colors.reset} Start backend: ${colors.yellow}cd backend && npm start${colors.reset}`);
        console.log(`${colors.cyan}4.${colors.reset} Start frontend: ${colors.yellow}cd frontend && npm run dev${colors.reset}`);
        console.log(`${colors.cyan}5.${colors.reset} Open browser: ${colors.yellow}http://localhost:5173${colors.reset}`);

        console.log(`\n${colors.bright}Available Commands:${colors.reset}`);
        console.log(`${colors.cyan}npm run dev${colors.reset} - Start frontend development server`);
        console.log(`${colors.cyan}npm start${colors.reset} - Start backend server`);
        console.log(`${colors.cyan}npm run build${colors.reset} - Build for production`);

    } catch (error) {
        log.error(`Setup failed: ${error.message}`);
        process.exit(1);
    }
}

// Run setup
setup().catch(console.error);
