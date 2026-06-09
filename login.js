document.getElementById('loginForm').addEventListener('submit', function(e) {
    e.preventDefault();
    
    const user = document.getElementById('username').value;
    const pass = document.getElementById('password').value;

    // Simulando base de dados de operadores
    const operadoresPermitidos = ['admin', 'escrevente1', 'escrevente2'];

    if (operadoresPermitidos.includes(user) && pass !== "") {
        // Salva sessão simples
        sessionStorage.setItem('operadorLogado', user);
        alert('Bem-vindo, ' + user);
        window.location.href = 'painel.html';
    } else {
        alert('Usuário ou senha inválidos. Tente: admin, escrevente1 ou escrevente2');
    }
});

// Função para sair e voltar ao início
window.sair = () => {
    window.location.href = 'index.html';
};