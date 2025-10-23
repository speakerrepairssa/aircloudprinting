#!/usr/bin/env node

import { Command } from 'commander';
import chalk from 'chalk';
import inquirer from 'inquirer';
import { PrintClient } from './client/PrintClient';
import { AuthManager } from './auth/AuthManager';
import { config } from './config/config';
import * as fs from 'fs';
import * as path from 'path';

const program = new Command();

program
  .name('webcloudprint-client')
  .description('WebCloudPrint Client - Connect your printers to the cloud')
  .version('1.0.0');

program
  .command('login')
  .description('Login to your WebCloudPrint account')
  .action(async () => {
    console.log(chalk.blue('🔐 WebCloudPrint Login'));
    console.log('Please login to your WebCloudPrint account\n');

    const answers = await inquirer.prompt([
      {
        type: 'input',
        name: 'email',
        message: 'Email address:',
        validate: (input) => input.includes('@') || 'Please enter a valid email address'
      },
      {
        type: 'password',
        name: 'password',
        message: 'Password:',
        mask: '*'
      }
    ]);

    try {
      const authManager = new AuthManager();
      await authManager.login(answers.email, answers.password);
      console.log(chalk.green('✅ Successfully logged in!'));
    } catch (error: any) {
      console.error(chalk.red('❌ Login failed:', error.message));
      process.exit(1);
    }
  });

program
  .command('start')
  .description('Start the printer client daemon')
  .option('-d, --daemon', 'Run as daemon')
  .action(async (options) => {
    console.log(chalk.blue('🖨️  Starting WebCloudPrint Client...'));
    
    try {
      const authManager = new AuthManager();
      const isAuthenticated = await authManager.isAuthenticated();
      
      if (!isAuthenticated) {
        console.error(chalk.red('❌ Not authenticated. Please run "webcloudprint-client login" first.'));
        process.exit(1);
      }

      const client = new PrintClient();
      await client.start();

      if (options.daemon) {
        console.log(chalk.green('✅ Client started as daemon'));
      } else {
        console.log(chalk.green('✅ Client started. Press Ctrl+C to stop.'));
        
        process.on('SIGINT', async () => {
          console.log(chalk.yellow('\n🛑 Shutting down...'));
          await client.stop();
          process.exit(0);
        });
      }
    } catch (error: any) {
      console.error(chalk.red('❌ Failed to start client:', error.message));
      process.exit(1);
    }
  });

program
  .command('status')
  .description('Show client status')
  .action(async () => {
    console.log(chalk.blue('📊 WebCloudPrint Client Status\n'));
    
    try {
      const client = new PrintClient();
      const status = await client.getStatus();
      
      console.log(`Status: ${status.connected ? chalk.green('Connected') : chalk.red('Disconnected')}`);
      console.log(`Printers: ${status.printers.length} found`);
      console.log(`Active Jobs: ${status.activeJobs}`);
      console.log(`Uptime: ${status.uptime}`);
      
      if (status.printers.length > 0) {
        console.log('\nPrinters:');
        status.printers.forEach((printer: any) => {
          console.log(`  • ${printer.name} (${printer.status})`);
        });
      }
    } catch (error: any) {
      console.error(chalk.red('❌ Failed to get status:', error.message));
    }
  });

program
  .command('list-printers')
  .description('List available printers')
  .action(async () => {
    console.log(chalk.blue('🖨️  Available Printers\n'));
    
    try {
      const client = new PrintClient();
      const printers = await client.listLocalPrinters();
      
      if (printers.length === 0) {
        console.log(chalk.yellow('No printers found on this system.'));
        return;
      }

      printers.forEach((printer, index) => {
        console.log(`${index + 1}. ${printer.name}`);
        console.log(`   Status: ${printer.status}`);
        console.log(`   Description: ${printer.description || 'N/A'}`);
        console.log();
      });
    } catch (error: any) {
      console.error(chalk.red('❌ Failed to list printers:', error.message));
    }
  });

program
  .command('config')
  .description('Configure client settings')
  .action(async () => {
    console.log(chalk.blue('⚙️  Client Configuration\n'));
    
    const answers = await inquirer.prompt([
      {
        type: 'confirm',
        name: 'autoStart',
        message: 'Start client automatically on system boot?',
        default: config.autoStart
      },
      {
        type: 'number',
        name: 'heartbeatInterval',
        message: 'Heartbeat interval (seconds):',
        default: config.heartbeatInterval / 1000,
        validate: (input) => input > 0 || 'Must be greater than 0'
      },
      {
        type: 'confirm',
        name: 'notifications',
        message: 'Enable desktop notifications?',
        default: config.notifications
      }
    ]);

    // Save configuration
    const configPath = path.join(process.cwd(), 'config.json');
    const newConfig = {
      ...config,
      autoStart: answers.autoStart,
      heartbeatInterval: answers.heartbeatInterval * 1000,
      notifications: answers.notifications
    };

    fs.writeFileSync(configPath, JSON.stringify(newConfig, null, 2));
    console.log(chalk.green('✅ Configuration saved!'));
  });

program
  .command('logout')
  .description('Logout from WebCloudPrint')
  .action(async () => {
    try {
      const authManager = new AuthManager();
      await authManager.logout();
      console.log(chalk.green('✅ Successfully logged out!'));
    } catch (error: any) {
      console.error(chalk.red('❌ Logout failed:', error.message));
    }
  });

// Show help if no command is provided
if (process.argv.length <= 2) {
  program.outputHelp();
}

program.parse(process.argv);