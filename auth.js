let isLoginMode = true;

// 1. Toggle UI between Login and Signup
function toggleAuth() {
    isLoginMode = !isLoginMode;
    
    const title = document.getElementById('title');
    const nameField = document.getElementById('name-field');
    const submitBtn = document.getElementById('submit-btn');
    const toggleText = document.getElementById('toggle-text');

    if (isLoginMode) {
        title.innerText = "Welcome Back";
        nameField.style.display = "none";
        submitBtn.innerText = "Login";
        toggleText.innerHTML = 'New here? <span onclick="toggleAuth()">Create Account</span>';
    } else {
        title.innerText = "Join Boutique";
        nameField.style.display = "block";
        submitBtn.innerText = "Create Account";
        toggleText.innerHTML = 'Have an account? <span onclick="toggleAuth()">Login</span>';
    }
}

// 2. Handle API calls to your Node.js server
async function handleAuth() {
    const phone = document.getElementById('phone').value;
    const pin = document.getElementById('pin').value;
    const fullname = document.getElementById('fullname').value;

    const endpoint = isLoginMode ? '/api/login' : '/api/signup';
    const bodyData = isLoginMode ? { phone, pin } : { full_name: fullname, phone, pin };

    try {
        const response = await fetch(`http://localhost:3000${endpoint}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(bodyData)
        });

        const result = await response.json();

        if (result.success) {
            localStorage.setItem('bankUser', JSON.stringify(result.user));
            Swal.fire('Success', 'Vault Unlocked!', 'success').then(() => {
                window.location.href = 'index.html';
            });
        } else {
            Swal.fire('Error', result.message, 'error');
        }
    } catch (err) {
        Swal.fire('Offline', 'Start your Node server in Terminal!', 'error');
    }
}