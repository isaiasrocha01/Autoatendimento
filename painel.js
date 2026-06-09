/**
 * Lógica do Painel do Escrevente
 * Gerencia o cadastro, edição, exclusão e listagem de certidões no LocalStorage.
 */

// 1. Verificação de Segurança: Redireciona se não houver operador logado
if (!sessionStorage.getItem('operadorLogado')) {
    window.location.href = 'login.html';
}

// 2. Carregar dados do LocalStorage
let certidoes = JSON.parse(localStorage.getItem('certidoes')) || [];

/**
 * Alterna a exibição do segundo nome se o tipo for Casamento
 */
function toggleRegistrados() {
    const tipo = document.getElementById('tipo').value;
    const divReg2 = document.getElementById('divReg2');
    const labelReg1 = document.getElementById('labelReg1');
    
    if (tipo === 'Casamento') {
        divReg2.classList.remove('hidden');
        labelReg1.innerText = "Registrado 1";
    } else {
        divReg2.classList.add('hidden');
        labelReg1.innerText = "Nome do Registrado";
    }
}

/**
 * Salva ou Atualiza um registro
 */
document.getElementById('certidaoForm').addEventListener('submit', function(e) {
    e.preventDefault();
    
    const id = document.getElementById('editId').value || Date.now().toString();
    const registro = {
        id: id,
        tipo: document.getElementById('tipo').value,
        registrado1: document.getElementById('registrado1').value.trim(),
        registrado2: document.getElementById('registrado2').value.trim() || null,
        livro: document.getElementById('livro').value.trim(),
        folha: document.getElementById('folha').value.trim(),
        termo: document.getElementById('termo').value.trim(),
        status: document.getElementById('status').value,
        dataCadastro: new Date().toLocaleDateString('pt-BR')
    };

    const index = certidoes.findIndex(c => c.id === id);
    if (index > -1) {
        certidoes[index] = registro; // Atualiza existente
    } else {
        certidoes.push(registro); // Adiciona novo
    }

    localStorage.setItem('certidoes', JSON.stringify(certidoes));
    
    // Limpa formulário e atualiza interface
    this.reset();
    document.getElementById('editId').value = "";
    toggleRegistrados();
    renderTable();
    alert('Registro processado com sucesso!');
});

/**
 * Renderiza a tabela de registros cadastrados
 */
function renderTable() {
    // Atualiza a lista de certidões do LocalStorage antes de renderizar
    certidoes = JSON.parse(localStorage.getItem('certidoes')) || [];

    const tbody = document.querySelector('#certidaoTable tbody');
    const searchTerm = document.getElementById('search').value.toLowerCase();
    
    tbody.innerHTML = '';

    const filtrados = certidoes.filter(c => 
        c.registrado1.toLowerCase().includes(searchTerm) || 
        (c.registrado2 && c.registrado2.toLowerCase().includes(searchTerm))
    );

    filtrados.forEach(c => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${c.tipo}</td>
            <td>${c.registrado1} ${c.registrado2 ? '<br><small>& ' + c.registrado2 + '</small>' : ''}</td>
            <td>L:${c.livro} F:${c.folha} T:${c.termo}</td>
            <td><span style="color: ${c.status === 'Apto' ? '#28a745' : '#dc3545'}; font-weight: bold;">${c.status}</span></td>
            <td>
                <button class="btn btn-primary" style="padding: 5px 10px;" onclick="editRegistro('${c.id}')">Editar</button>
                <button class="btn btn-danger" style="padding: 5px 10px;" onclick="deleteRegistro('${c.id}')">Excluir</button>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

// Funções globais para os eventos do HTML
window.editRegistro = (id) => {
    const c = certidoes.find(item => item.id === id);
    if (!c) return;
    document.getElementById('editId').value = c.id;
    document.getElementById('tipo').value = c.tipo;
    document.getElementById('registrado1').value = c.registrado1;
    document.getElementById('registrado2').value = c.registrado2 || "";
    document.getElementById('livro').value = c.livro;
    document.getElementById('folha').value = c.folha;
    document.getElementById('termo').value = c.termo;
    document.getElementById('status').value = c.status;
    toggleRegistrados();
    window.scrollTo({ top: 0, behavior: 'smooth' });
};

window.deleteRegistro = (id) => {
    if(confirm('Deseja excluir este registro permanentemente?')) {
        certidoes = certidoes.filter(c => c.id !== id);
        localStorage.setItem('certidoes', JSON.stringify(certidoes));
        renderTable();
    }
};

window.logout = () => {
    sessionStorage.removeItem('operadorLogado');
    window.location.href = 'index.html';
};

/**
 * Alterna a visibilidade das seções do painel e atualiza o título.
 * @param {string} sectionId O ID da seção a ser exibida.
 * @param {string} title O título a ser exibido no h1.
 */
window.showSection = (sectionId, title) => {
    // Esconde todas as seções
    document.getElementById('cadastroCertidaoSection').classList.add('hidden');
    document.getElementById('pedidosCertidaoSection').classList.add('hidden');

    // Mostra a seção desejada
    document.getElementById(sectionId).classList.remove('hidden');
    document.getElementById('dashboardTitle').innerText = title;

    // Renderiza a tabela apropriada para a seção
    if (sectionId === 'pedidosCertidaoSection') {
        renderPedidosTable();
    } else if (sectionId === 'cadastroCertidaoSection') {
        renderTable(); // Renderiza a tabela de gerenciamento de certidões
    }
};

/**
 * Renderiza a tabela de histórico de pedidos de certidões.
 */
function renderPedidosTable() {
    const table = document.getElementById('pedidosTable');
    if (!table) return;

    const tbody = table.querySelector('tbody');
    tbody.innerHTML = '';

    // Busca o histórico mais recente
    let historicoConsultas = JSON.parse(localStorage.getItem('historicoConsultas'));
    if (!Array.isArray(historicoConsultas)) historicoConsultas = [];

    // Exibe do mais recente para o mais antigo
    [...historicoConsultas].reverse().forEach(pedido => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${pedido.clienteNome}</td>
            <td>${pedido.clienteCpf}</td>
            <td>${pedido.tipoCertidao}</td>
            <td>${pedido.nomeRegistrado}</td>
            <td>L:${pedido.livro} F:${pedido.folha} T:${pedido.termo}</td>
            <td>${pedido.statusConsulta}</td>
            <td>${pedido.dataConsulta}</td>
        `;
        tbody.appendChild(tr);
    });
}

// Inicialização ao carregar a página
document.addEventListener('DOMContentLoaded', () => {
    // Inicialmente, mostra a seção de Cadastro de Certidões
    window.showSection('cadastroCertidaoSection', 'Cadastro de Certidões');
});