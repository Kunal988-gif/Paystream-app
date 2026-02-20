// --- APP STATE ---
let walletBalance = 5000; // Starting Balance
let transactions = [
    { id: 1, type: 'credit', title: 'Initial Deposit', amount: 5000, date: new Date().toLocaleString() }
];
let savedCards = [
    { last4: '4242', type: 'Visa' }
];

// --- INITIALIZATION ---
window.onload = () => {
    updateDashboard();
    renderCards();
};

// --- NAVIGATION & ENTRY ---
function enterApp() {
    const landing = document.getElementById('landing-page');
    const app = document.getElementById('main-app');
    
    landing.style.opacity = '0';
    setTimeout(() => {
        landing.style.display = 'none';
        app.style.display = 'flex';
    }, 800);
}

function switchTab(tabId, event) {
    document.querySelectorAll('.tab-content').forEach(tab => tab.classList.remove('active'));
    document.querySelectorAll('.nav-btn').forEach(btn => btn.classList.remove('active'));

    document.getElementById(tabId).classList.add('active');
    event.currentTarget.classList.add('active');
    
    // Clear status messages when switching tabs
    document.querySelectorAll('.status-msg').forEach(msg => msg.innerText = '');
}

// --- CORE FUNCTIONS ---

function updateDashboard() {
    // Update Balance
    document.getElementById('display-balance').innerText = `₹${walletBalance.toLocaleString()}`;
    
    // Render Transaction History
    const list = document.getElementById('transaction-list');
    list.innerHTML = '';
    
    transactions.forEach(txn => {
        const li = document.createElement('li');
        const isCredit = txn.type === 'credit';
        const sign = isCredit ? '+' : '-';
        const colorClass = isCredit ? 'text-green' : 'text-red';
        
        li.innerHTML = `
            <div class="txn-details">
                <strong>${txn.title}</strong>
                <span class="txn-date">${txn.date}</span>
            </div>
            <div class="${colorClass}">
                ${sign} ₹${txn.amount.toLocaleString()}
            </div>
        `;
        list.appendChild(li);
    });
}

// Send Money Logic
function processTransfer() {
    const recipient = document.getElementById('send-recipient').value;
    const amount = parseFloat(document.getElementById('send-amount').value);
    const status = document.getElementById('transfer-status');

    if (!recipient || isNaN(amount) || amount <= 0) {
        status.innerText = "Please enter a valid recipient and amount.";
        status.className = "status-msg text-red";
        return;
    }

    if (amount > walletBalance) {
        status.innerText = "Insufficient wallet balance.";
        status.className = "status-msg text-red";
        return;
    }

    // Process Deduction
    walletBalance -= amount;
    transactions.unshift({ 
        id: Date.now(), 
        type: 'debit', 
        title: `Sent to ${recipient}`, 
        amount: amount, 
        date: new Date().toLocaleString() 
    });

    // Reset UI
    document.getElementById('send-recipient').value = '';
    document.getElementById('send-amount').value = '';
    status.innerText = `Transfer of ₹${amount} successful!`;
    status.className = "status-msg text-green";
    
    updateDashboard();
}

// Add Money Logic
function addMoneyToWallet() {
    const amount = parseFloat(document.getElementById('topup-amount').value);
    const status = document.getElementById('topup-status');

    if (isNaN(amount) || amount <= 0) {
        status.innerText = "Enter a valid amount to add.";
        status.className = "status-msg text-red";
        return;
    }

    // Process Addition
    walletBalance += amount;
    transactions.unshift({ 
        id: Date.now(), 
        type: 'credit', 
        title: 'Wallet Top-up via Card', 
        amount: amount, 
        date: new Date().toLocaleString() 
    });

    document.getElementById('topup-amount').value = '';
    status.innerText = `₹${amount} added securely to your wallet.`;
    status.className = "status-msg text-green";
    
    updateDashboard();
}

// --- CARD MANAGEMENT ---
function renderCards() {
    const container = document.getElementById('cards-list');
    container.innerHTML = '';
    savedCards.forEach(card => {
        const div = document.createElement('div');
        div.className = 'saved-card';
        div.innerHTML = `💳 **** **** **** ${card.last4} (${card.type})`;
        container.appendChild(div);
    });
}

function openCardModal() {
    document.getElementById('card-modal').style.display = 'flex';
}

function closeCardModal() {
    document.getElementById('card-modal').style.display = 'none';
    document.getElementById('card-number').value = '';
    document.getElementById('card-exp').value = '';
    document.getElementById('card-cvv').value = '';
    document.getElementById('card-modal-status').innerText = '';
}

function saveNewCard() {
    const cardNum = document.getElementById('card-number').value;
    const status = document.getElementById('card-modal-status');

    if (cardNum.length < 15) {
        status.innerText = "Please enter a valid card number.";
        status.className = "status-msg text-red";
        return;
    }

    const last4 = cardNum.slice(-4);
    // Simple logic to guess card type
    const type = cardNum.startsWith('4') ? 'Visa' : 'MasterCard';

    savedCards.push({ last4: last4, type: type });
    renderCards();
    closeCardModal();
}