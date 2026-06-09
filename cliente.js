document.getElementById('cpf').addEventListener('input', function (e) {
    let value = e.target.value.replace(/\D/g, "");
    value = value.replace(/(\d{3})(\d)/, "$1.$2");
    value = value.replace(/(\d{3})(\d)/, "$1.$2");
    value = value.replace(/(\d{3})(\d{1,2})$/, "$1-$2");
    e.target.value = value;
});

function validarCPF(cpf) {
    cpf = cpf.replace(/[^\d]+/g, '');
    if (cpf == '' || cpf.length != 11 || !!cpf.match(/(\d)\1{10}/)) return false;
    let add = 0;
    for (let i = 0; i < 9; i++) add += parseInt(cpf.charAt(i)) * (10 - i);
    let rev = 11 - (add % 11);
    if (rev == 10 || rev == 11) rev = 0;
    if (rev != parseInt(cpf.charAt(9))) return false;
    add = 0;
    for (let i = 0; i < 10; i++) add += parseInt(cpf.charAt(i)) * (11 - i);
    rev = 11 - (add % 11);
    if (rev == 10 || rev == 11) rev = 0;
    if (rev != parseInt(cpf.charAt(10))) return false;
    return true;
}

document.getElementById('clienteForm').addEventListener('submit', function(e) {
    e.preventDefault();
    
    const nome = document.getElementById('nomeCliente').value;
    const cpf = document.getElementById('cpf').value;

    if (nome.trim().length < 5) {
        alert("Por favor, insira o nome completo.");
        return;
    }

    if (!validarCPF(cpf)) {
        alert("CPF Inválido!");
        return;
    }

    // Salva temporariamente
    sessionStorage.setItem('cliente_atual', JSON.stringify({
        nome: nome,
        cpf: cpf
    }));

    window.location.href = 'consulta.html';
});

// Função para sair e limpar a sessão do cliente
window.sair = () => {
    sessionStorage.removeItem('cliente_atual');
    window.location.href = 'index.html';
};