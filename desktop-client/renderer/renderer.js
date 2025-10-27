// WebCloudPrint Desktop Client - Renderer Script

class WebCloudPrintRenderer {
    constructor() {
        this.currentUser = null;
        this.printers = [];
        this.init();
    }

    async init() {
        // Set platform info
        document.getElementById('platformInfo').textContent = 
            `Electron ${window.electronAPI.version} on ${window.electronAPI.platform}`;

        // Check if user is already logged in
        try {
            this.currentUser = await window.electronAPI.getUser();
            if (this.currentUser) {
                this.showDashboard();
                this.loadPrinters();
            }
        } catch (error) {
            console.error('Failed to get user:', error);
        }

        this.setupEventListeners();
    }

    setupEventListeners() {
        // Login form
        document.getElementById('loginBtn').addEventListener('click', () => this.handleLogin());
        document.getElementById('email').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.handleLogin();
        });
        document.getElementById('password').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.handleLogin();
        });

        // Dashboard actions
        document.getElementById('refreshBtn').addEventListener('click', () => this.loadPrinters());
        document.getElementById('testPrintBtn').addEventListener('click', () => this.handleTestPrint());
        document.getElementById('logoutBtn').addEventListener('click', () => this.handleLogout());

        // External links
        document.getElementById('openWebApp').addEventListener('click', (e) => {
            e.preventDefault();
            window.electronAPI.openExternal('https://aicloudprinting.web.app');
        });
    }

    async handleLogin() {
        console.log('🔐 Starting login process...');
        const email = document.getElementById('email').value.trim();
        const password = document.getElementById('password').value.trim();
        const loginBtn = document.getElementById('loginBtn');
        const errorDiv = document.getElementById('errorMessage');

        console.log('📧 Email:', email);
        console.log('🔑 Password length:', password.length);

        if (!email || !password) {
            console.warn('❌ Missing email or password');
            this.showError('Please enter both email and password');
            return;
        }

        // Check if electronAPI is available
        if (!window.electronAPI || !window.electronAPI.login) {
            console.error('❌ electronAPI.login is not available');
            this.showError('Application error: Unable to connect to authentication service');
            return;
        }

        // Show loading state
        loginBtn.disabled = true;
        loginBtn.textContent = 'Signing In...';
        errorDiv.style.display = 'none';

        try {
            console.log('📡 Calling electronAPI.login...');
            const result = await window.electronAPI.login(email, password);
            console.log('📩 Login result:', result);
            
            if (result.success) {
                console.log('✅ Login successful');
                this.currentUser = result.user;
                this.showSuccess('Successfully signed in!');
                setTimeout(() => {
                    this.showDashboard();
                    this.loadPrinters();
                }, 1000);
            } else {
                console.error('❌ Login failed:', result.error);
                this.showError(result.error || 'Login failed');
            }
        } catch (error) {
            console.error('💥 Login exception:', error);
            this.showError('Connection error. Please try again.');
        } finally {
            loginBtn.disabled = false;
            loginBtn.textContent = 'Sign In';
        }
    }

    async handleLogout() {
        const logoutBtn = document.getElementById('logoutBtn');
        
        logoutBtn.disabled = true;
        logoutBtn.textContent = 'Signing Out...';

        try {
            await window.electronAPI.logout();
            this.currentUser = null;
            this.showLoginForm();
            
            // Clear form
            document.getElementById('email').value = '';
            document.getElementById('password').value = '';
        } catch (error) {
            console.error('Logout error:', error);
        } finally {
            logoutBtn.disabled = false;
            logoutBtn.textContent = 'Sign Out';
        }
    }

    async loadPrinters() {
        const printerListDiv = document.getElementById('printerList');
        printerListDiv.innerHTML = '<div class="loading">Loading printers...</div>';

        try {
            this.printers = await window.electronAPI.listPrinters();
            const status = await window.electronAPI.getPrinterStatus();

            // Update status display
            document.getElementById('onlinePrinters').textContent = status.online;
            document.getElementById('totalPrinters').textContent = status.total;

            // Update printer list
            if (this.printers.length === 0) {
                printerListDiv.innerHTML = `
                    <div style="padding: 20px; text-align: center; color: #666;">
                        No printers found. Please ensure printers are installed and accessible.
                    </div>
                `;
            } else {
                printerListDiv.innerHTML = this.printers.map(printer => `
                    <div class="printer-item">
                        <div>
                            <div class="printer-name">
                                ${printer.name} ${printer.isDefault ? '(Default)' : ''}
                            </div>
                            ${printer.description ? `<div style="font-size: 12px; color: #666;">${printer.description}</div>` : ''}
                        </div>
                        <span class="printer-status ${printer.status}">${printer.status}</span>
                    </div>
                `).join('');
            }
        } catch (error) {
            console.error('Failed to load printers:', error);
            printerListDiv.innerHTML = `
                <div style="padding: 20px; text-align: center; color: #c62828;">
                    Failed to load printers. Please try again.
                </div>
            `;
        }
    }

    async handleTestPrint() {
        const testBtn = document.getElementById('testPrintBtn');
        
        if (this.printers.length === 0) {
            this.showError('No printers available for testing');
            return;
        }

        // Use default printer or first available
        const printer = this.printers.find(p => p.isDefault) || this.printers[0];
        
        testBtn.disabled = true;
        testBtn.textContent = 'Printing...';

        try {
            const result = await window.electronAPI.testPrinter(printer.name);
            
            if (result.success) {
                this.showSuccess(`Test page sent to ${printer.name}`);
            } else {
                this.showError(`Print failed: ${result.error}`);
            }
        } catch (error) {
            this.showError('Failed to print test page');
            console.error('Test print error:', error);
        } finally {
            testBtn.disabled = false;
            testBtn.textContent = 'Test Print';
        }
    }

    showLoginForm() {
        document.getElementById('loginForm').style.display = 'block';
        document.getElementById('dashboard').style.display = 'none';
        document.getElementById('errorMessage').style.display = 'none';
        document.getElementById('successMessage').style.display = 'none';
    }

    showDashboard() {
        document.getElementById('loginForm').style.display = 'none';
        document.getElementById('dashboard').style.display = 'block';
        document.getElementById('errorMessage').style.display = 'none';
        document.getElementById('successMessage').style.display = 'none';
    }

    showError(message) {
        const errorDiv = document.getElementById('errorMessage');
        errorDiv.textContent = message;
        errorDiv.style.display = 'block';
        
        // Auto-hide after 5 seconds
        setTimeout(() => {
            errorDiv.style.display = 'none';
        }, 5000);
    }

    showSuccess(message) {
        const successDiv = document.getElementById('successMessage');
        successDiv.textContent = message;
        successDiv.style.display = 'block';
        
        // Auto-hide after 3 seconds
        setTimeout(() => {
            successDiv.style.display = 'none';
        }, 3000);
    }
}

// Initialize the app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new WebCloudPrintRenderer();
});