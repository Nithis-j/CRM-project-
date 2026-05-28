// Robust Mock Backend using localStorage
// This simulates the Spring Boot backend since JAVA_HOME is missing on your system.

const state = {
    token: localStorage.getItem('token') || null,
    user: JSON.parse(localStorage.getItem('user')) || null,
    accounts: JSON.parse(localStorage.getItem('accounts')) || [],
    transactions: JSON.parse(localStorage.getItem('transactions')) || []
};

// Initial sample data if empty
if (state.accounts.length === 0 && state.user) {
    state.accounts = [
        { id: 'acc1', accountNumber: '1000293845', accountType: 'CHECKING', balance: 5430.50 },
        { id: 'acc2', accountNumber: '2000839210', accountType: 'SAVINGS', balance: 12050.00 }
    ];
    state.transactions = [
        { id: 'tx1', type: 'DEPOSIT', amount: 1500.00, date: new Date().toISOString(), accId: 'acc1' }
    ];
    saveState();
}

function saveState() {
    localStorage.setItem('accounts', JSON.stringify(state.accounts));
    localStorage.setItem('transactions', JSON.stringify(state.transactions));
}

document.addEventListener('DOMContentLoaded', () => {
    if (state.token && state.user) showDashboard();
});

function switchAuthTab(tab) {
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.auth-form').forEach(f => f.classList.remove('active'));
    
    if (tab === 'login') {
        document.querySelector('.tab-btn:nth-child(1)').classList.add('active');
        document.getElementById('login-form').classList.add('active');
    } else {
        document.querySelector('.tab-btn:nth-child(2)').classList.add('active');
        document.getElementById('register-form').classList.add('active');
    }
}

function showToast(msg, isError = false) {
    const toast = document.getElementById('toast');
    toast.textContent = msg;
    toast.style.borderColor = isError ? 'var(--danger)' : 'var(--primary-color)';
    toast.classList.remove('hidden');
    setTimeout(() => toast.classList.add('hidden'), 3500);
}

// ----------------- Auth Simulation ----------------- //

document.getElementById('login-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const user = document.getElementById('login-username').value;
    
    // Simulate successful login
    state.token = "mock_jwt_token_" + Date.now();
    state.user = { username: user };
    localStorage.setItem('token', state.token);
    localStorage.setItem('user', JSON.stringify(state.user));
    
    showToast("Login successful!");
    setTimeout(() => showDashboard(), 300);
});

document.getElementById('register-form').addEventListener('submit', (e) => {
    e.preventDefault();
    showToast('Registration successful! Please login.');
    e.target.reset();
    switchAuthTab('login');
});

function logout() {
    state.token = null; state.user = null;
    localStorage.removeItem('token'); localStorage.removeItem('user');
    
    document.getElementById('dashboard-section').classList.add('hidden');
    document.getElementById('auth-section').classList.remove('hidden');
}

// ----------------- Dashboard & Actions Simulation ----------------- //

function showDashboard() {
    document.getElementById('auth-section').classList.add('hidden');
    document.getElementById('dashboard-section').classList.remove('hidden');
    document.getElementById('user-greeting').textContent = `Welcome, ${state.user.username}`;
    updateDashboardUI();
}

function updateDashboardUI() {
    // Totals
    const total = state.accounts.reduce((sum, acc) => sum + acc.balance, 0);
    document.getElementById('total-balance').textContent = `$${total.toLocaleString('en-US', {minimumFractionDigits: 2})}`;

    // Accounts
    document.getElementById('accounts-list').innerHTML = state.accounts.map(acc => `
        <div class="list-item">
            <div>
                <div class="item-title">${acc.accountType}</div>
                <div class="item-subtitle">****${acc.accountNumber.slice(-4)}</div>
            </div>
            <div class="item-amount amount-pos">$${acc.balance.toLocaleString('en-US', {minimumFractionDigits: 2})}</div>
        </div>
    `).join('');

    // Transactions
    const txnsHtml = state.transactions.sort((a,b) => new Date(b.date) - new Date(a.date)).map(tx => {
        let isPos = true;
        let displayAmt = tx.amount;
        if(tx.type === 'WITHDRAWAL') { isPos = false; displayAmt = Math.abs(tx.amount); }
        if(tx.type === 'TRANSFER_OUT') { isPos = false; displayAmt = Math.abs(tx.amount); }
        if(tx.type === 'TRANSFER_IN') { isPos = true; }

        return `
        <div class="list-item">
            <div>
                <div class="item-title">${tx.type.replace('_', ' ')}</div>
                <div class="item-subtitle">${new Date(tx.date).toLocaleDateString()}</div>
            </div>
            <div class="item-amount ${isPos ? 'amount-pos' : 'amount-neg'}">
                ${isPos ? '+' : '-'}$${displayAmt.toLocaleString('en-US', {minimumFractionDigits: 2})}
            </div>
        </div>`;
    }).join('');
    document.getElementById('transactions-list').innerHTML = txnsHtml || '<p style="color:#94a3b8">No recent transactions</p>';
}

// ----------------- Modals ----------------- //

function populateAccountSelects() {
    const options = state.accounts.map(acc => 
        `<option value="${acc.id}">${acc.accountType} - *${acc.accountNumber.slice(-4)} ($${acc.balance.toFixed(2)})</option>`
    ).join('');
    
    ['deposit-account', 'withdraw-account', 'transfer-from'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.innerHTML = options;
    });
}

function openModal(id) {
    if(id !== 'new-account-modal') populateAccountSelects();
    document.getElementById(id).classList.remove('hidden');
}
function closeModal(id) { document.getElementById(id).classList.add('hidden'); }

// ----------------- Logic ----------------- //

window.handleNewAccount = function(e) {
    e.preventDefault();
    const type = document.getElementById('new-account-type').value;
    const initial = parseFloat(document.getElementById('new-account-deposit').value) || 0;
    
    const newAcc = {
        id: 'acc' + Date.now(),
        accountType: type,
        accountNumber: Math.random().toString().slice(2, 12),
        balance: initial
    };
    state.accounts.push(newAcc);
    
    if (initial > 0) {
        state.transactions.push({ id: 'tx'+Date.now(), type: 'DEPOSIT', amount: initial, date: new Date().toISOString(), accId: newAcc.id });
    }
    
    saveState();
    closeModal('new-account-modal');
    e.target.reset();
    showToast(`Created ${type} account successfully`);
    updateDashboardUI();
};

window.handleDeposit = function(e) {
    e.preventDefault();
    const accId = document.getElementById('deposit-account').value;
    const amt = parseFloat(document.getElementById('deposit-amount').value);
    
    const acc = state.accounts.find(a => a.id === accId);
    acc.balance += amt;
    
    state.transactions.push({ id: 'tx'+Date.now(), type: 'DEPOSIT', amount: amt, date: new Date().toISOString(), accId });
    saveState();
    
    closeModal('deposit-modal');
    e.target.reset();
    showToast(`Deposited $${amt}`);
    updateDashboardUI();
};

window.handleWithdraw = function(e) {
    e.preventDefault();
    const accId = document.getElementById('withdraw-account').value;
    const amt = parseFloat(document.getElementById('withdraw-amount').value);
    
    const acc = state.accounts.find(a => a.id === accId);
    if (acc.balance < amt) return showToast("Insufficient funds!", true);
    
    acc.balance -= amt;
    state.transactions.push({ id: 'tx'+Date.now(), type: 'WITHDRAWAL', amount: -amt, date: new Date().toISOString(), accId });
    saveState();
    
    closeModal('withdraw-modal');
    e.target.reset();
    showToast(`Withdrew $${amt}`);
    updateDashboardUI();
};

window.handleTransfer = function(e) {
    e.preventDefault();
    const fromId = document.getElementById('transfer-from').value;
    const toNum = document.getElementById('transfer-to').value;
    const amt = parseFloat(document.getElementById('transfer-amount').value);
    
    const src = state.accounts.find(a => a.id === fromId);
    if (src.balance < amt) return showToast("Insufficient funds!", true);
    
    src.balance -= amt;
    state.transactions.push({ id: 'tx'+Date.now(), type: 'TRANSFER_OUT', amount: -amt, date: new Date().toISOString(), accId: src.id });
    
    // Check if target is internal
    const dest = state.accounts.find(a => a.accountNumber === toNum);
    if (dest) {
        dest.balance += amt;
        state.transactions.push({ id: 'tx'+Date.now()+1, type: 'TRANSFER_IN', amount: amt, date: new Date().toISOString(), accId: dest.id });
    }
    
    saveState();
    closeModal('transfer-modal');
    e.target.reset();
    showToast(`Transferred $${amt} to *${toNum.slice(-4)}`);
    updateDashboardUI();
};
