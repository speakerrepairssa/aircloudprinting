// Quick fix for sign-in button
// Copy this code and paste it into the browser console when the app opens

console.log('🔧 Applying sign-in button fix...');

// Override the handleLogin function
window.handleLogin = async function() {
    console.log('🔐 Sign in button clicked');
    
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    
    if (!email || !password) {
        console.error('❌ Email or password is empty');
        return;
    }
    
    try {
        console.log('🔄 Attempting to sign in with:', email);
        
        // Get Firebase auth from global scope
        const auth = window.firebaseAuth || firebase.auth();
        const result = await auth.signInWithEmailAndPassword(email, password);
        
        console.log('✅ Sign in successful:', result.user.email);
        
        // Hide login form and show dashboard
        document.getElementById('loginForm').classList.add('hidden');
        document.getElementById('dashboard').classList.remove('hidden');
        
    } catch (error) {
        console.error('❌ Sign in failed:', error.message);
        
        // Show error message
        const errorDiv = document.createElement('div');
        errorDiv.style.color = 'red';
        errorDiv.style.padding = '10px';
        errorDiv.textContent = 'Sign in failed: ' + error.message;
        document.getElementById('loginForm').appendChild(errorDiv);
        
        setTimeout(() => errorDiv.remove(), 5000);
    }
};

console.log('✅ Sign-in fix applied. Try clicking the sign-in button now.');