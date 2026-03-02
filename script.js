// --- 1. GLOBAL STATE (The App's Memory) ---
let actualBalanceValue = 50000.00; 
let isHidden = false;
let currentService = "";
let transactionHistory = [
    { type: 'DEPOSIT', amount: 50000, date: '01 Mar', status: 'Success' }
];

// --- 2. INITIALIZATION ---
window.onload = () => {
    updateUI(); // Load initial balance and history
};

// --- 3. BALANCE MASKING (The Eye Icon) ---
function toggleBalance() {
    const balanceDisplay = document.getElementById('balance-display');
    const eyeIcon = document.getElementById('toggle-eye');
    
    isHidden = !isHidden;
    
    if (isHidden) {
        balanceDisplay.innerText = "****.**";
        eyeIcon.className = "ph ph-eye-slash";
    } else {
        updateUI(); // This will restore the real number
        eyeIcon.className = "ph ph-eye";
    }
}

// --- 4. OPENING THE MODALS (The Triggers) ---
function openAddMoneyMenu() {
    const modal = document.getElementById('actionModal');
    const title = document.getElementById('modalTitle');
    const body = document.getElementById('modalBody');

    modal.style.display = 'flex';
    title.innerText = "Add Money";
    
    body.innerHTML = `
        <div class="method-option" onclick="handleButtonClick('bank_transfer')" style="background:#1a1a1a; padding:15px; border-radius:12px; margin-bottom:10px; cursor:pointer; border:1px solid #333;">
            <strong>Add from Bank</strong>
            <p style="font-size:12px; color:gray;">Transfer to your unique account</p>
        </div>
        <div class="method-option" onclick="handleButtonClick('card_topup')" style="background:#1a1a1a; padding:15px; border-radius:12px; cursor:pointer; border:1px solid #333;">
            <strong>Top up with Card</strong>
            <p style="font-size:12px; color:gray;">Instant funding via card</p>
        </div>
    `;
}

function handleButtonClick(service) {
    currentService = service;
    const modal = document.getElementById('actionModal');
    const title = document.getElementById('modalTitle');
    const body = document.getElementById('modalBody');

    modal.style.display = 'flex';
    body.innerHTML = ""; 

    // Logic to switch content based on the button clicked
    if (service === 'transfer') {
        title.innerText = "Send Money";
        body.innerHTML = `<input type="text" id="target" placeholder="Recipient Account">
                          <input type="number" id="userAmount" placeholder="Amount (₦)">`;
    } else if (service === 'airtime') {
        title.innerText = "Buy Airtime";
        body.innerHTML = `<input type="text" id="target" placeholder="Phone Number">
                          <input type="number" id="userAmount" placeholder="Amount (₦)">`;
    } else if (service === 'electricity') {
        title.innerText = "Pay Electricity";
        body.innerHTML = `<input type="text" id="target" placeholder="Meter Number">
                          <input type="number" id="userAmount" placeholder="Amount (₦)">`;
    } else if (service === 'tv') {
        title.innerText = "Cable TV";
        body.innerHTML = `<input type="text" id="target" placeholder="SmartCard Number">
                          <input type="number" id="userAmount" placeholder="Amount (₦)">`;
    } else if (service === 'bank_transfer') {
        title.innerText = "Bank Transfer";
        body.innerHTML = `
            <div style="border:1px dashed #007AFF; padding:15px; border-radius:10px;">
                <p style="font-size:12px;">Account Number</p>
                <h2 style="margin:5px 0;">8123456789</h2>
                <button onclick="copyAcc()" style="background:#007AFF; border:none; color:white; padding:5px 10px; border-radius:5px; font-size:10px;">Copy</button>
            </div>`;
    } else if (service === 'card_topup') {
        title.innerText = "Card Top-up";
        body.innerHTML = `<input type="number" id="userAmount" placeholder="Amount to Add">
                          <input type="text" placeholder="Card Number">`;
    }
}

// --- 5. THE CORE TRANSACTION LOGIC (Processing) ---
function startLoading() {
    const amountInput = document.getElementById('userAmount');
    if (!amountInput || amountInput.value <= 0) {
        if(currentService !== 'bank_transfer') {
            alert("Please enter a valid amount");
            return;
        } else {
            closeModal(); return;
        }
    }

    const amt = parseFloat(amountInput.value);

    // Show "Processing" Pop-up
    Swal.fire({
        title: 'Authorizing...',
        text: `Processing ${currentService}`,
        background: '#121212', color: '#fff',
        allowOutsideClick: false,
        didOpen: () => { Swal.showLoading(); }
    });

    // Simulate 2 second bank delay
    setTimeout(() => {
        completeTransaction(amt, currentService);
    }, 2000);
}

function completeTransaction(amt, type) {
    // 1. Deduct or Add to Balance
    if (type === 'card_topup' || type === 'deposit') {
        actualBalanceValue += amt;
    } else {
        actualBalanceValue -= amt;
    }

    // 2. Add to History Array
    const newTx = {
        type: type.toUpperCase(),
        amount: amt,
        date: new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }),
        status: 'Success'
    };
    transactionHistory.unshift(newTx);

    // 3. Close & Refresh
    closeModal();
    updateUI();

    // 4. Final Success Pop-up
    Swal.fire({
        icon: 'success',
        title: 'Success!',
        text: `Transaction of ₦${amt.toLocaleString()} completed.`,
        background: '#121212', color: '#fff', confirmButtonColor: '#007AFF'
    });
}

// --- 6. UI REFRESH ENGINE ---
function updateUI() {
    // Update Balance Display
    const balanceDisplay = document.getElementById('balance-display');
    if (!isHidden) {
        balanceDisplay.innerText = `₦${actualBalanceValue.toLocaleString(undefined, {minimumFractionDigits: 2})}`;
    }

    // Update Transaction History Rows
    const historyList = document.getElementById('transaction-list');
    if (historyList) {
        historyList.innerHTML = transactionHistory.map(tx => `
            <div class="transaction-item" style="display:flex; justify-content:space-between; align-items:center; padding:15px; background:#121212; border-radius:15px; margin-bottom:10px; border:1px solid #222;">
                <div>
                    <h4 style="margin:0; color:white;">${tx.type.replace('_', ' ')}</h4>
                    <p style="margin:5px 0 0; font-size:12px; color:gray;">${tx.date} • ${tx.status}</p>
                </div>
                <div style="font-weight:bold; color: ${tx.type.includes('TOPUP') || tx.type === 'DEPOSIT' ? '#007AFF' : 'white'};">
                    ${tx.type.includes('TOPUP') || tx.type === 'DEPOSIT' ? '+' : '-'}₦${tx.amount.toLocaleString()}
                </div>
            </div>
        `).join('');
    }
}

// Helpers
function closeModal() { document.getElementById('actionModal').style.display = 'none'; }
function copyAcc() { navigator.clipboard.writeText("8123456789"); alert("Copied!"); }

// --- THEME TOGGLE LOGIC ---

function toggleTheme() {
    const htmlElement = document.documentElement;
    const themeIcon = document.getElementById('theme-icon');
    
    // Check if currently light or dark
    const isLight = htmlElement.getAttribute('data-theme') === 'light';
    
    if (isLight) {
        // Switch to Dark
        htmlElement.removeAttribute('data-theme');
        themeIcon.className = "ph ph-moon";
        localStorage.setItem('theme', 'dark');
    } else {
        // Switch to Light
        htmlElement.setAttribute('data-theme', 'light');
        themeIcon.className = "ph ph-sun";
        localStorage.setItem('theme', 'light');
    }
}

// --- ADD THIS TO YOUR window.onload ---
// This makes sure the app remembers your choice when you refresh
window.onload = () => {
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'light') {
        document.documentElement.setAttribute('data-theme', 'light');
        document.getElementById('theme-icon').className = "ph ph-sun";
    }
    
    updateUI(); // Your existing function to load balance/history
};



