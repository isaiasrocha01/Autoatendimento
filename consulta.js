/**
 * Lógica da página de consulta de certidão para o cliente.
 * Gerencia a busca, simulação de pagamento e geração de PDF.
 */

// Verifica se os dados do cliente (Nome/CPF) estão presentes na sessão
const clienteJson = sessionStorage.getItem('cliente_atual');
if (!clienteJson) {
    window.location.href = 'cliente.html';
}
const cliente = JSON.parse(clienteJson);

// Armazena o registro encontrado globalmente para uso na geração do PDF
let registroEncontrado = null;

/**
 * Função auxiliar para normalizar strings: remove acentos, espaços extras e converte para minúsculas.
 */
const normalizar = (str) => {
    if (str === null || str === undefined) return "";
    return str.toString().trim().toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "");
};

// Lógica de submissão do formulário de consulta
document.getElementById('consultaForm').addEventListener('submit', function(e) {
    e.preventDefault();
    
    // Captura valores dos campos
    const tipo = document.getElementById('conTipo').value;
    const nomeBusca = normalizar(document.getElementById('conNome').value);
    const livroBusca = normalizar(document.getElementById('conLivro').value);
    const folhaBusca = normalizar(document.getElementById('conFolha').value);
    const termoBusca = normalizar(document.getElementById('conTermo').value);

    // Prepara os dados para o histórico de consultas
    const consultaHistorico = {
        clienteNome: cliente.nome,
        clienteCpf: cliente.cpf,
        tipoCertidao: tipo,
        nomeRegistrado: document.getElementById('conNome').value, 
        livro: document.getElementById('conLivro').value,
        folha: document.getElementById('conFolha').value,
        termo: document.getElementById('conTermo').value,
        statusConsulta: "", // Será definido abaixo
        dataConsulta: new Date().toLocaleString('pt-BR')
    };

    const certidoes = JSON.parse(localStorage.getItem('certidoes')) || [];

    // Tenta localizar o registro exato comparando tipo, nomes e localização cartorial
    registroEncontrado = certidoes.find(c => 
        normalizar(c.tipo) === normalizar(tipo) && 
        (normalizar(c.registrado1) === nomeBusca || (c.registrado2 && normalizar(c.registrado2) === nomeBusca)) &&
        normalizar(c.livro) === livroBusca &&
        normalizar(c.folha) === folhaBusca &&
        normalizar(c.termo) === termoBusca
    );

    // Alterna visibilidade das áreas de busca e resultado
    document.getElementById('searchArea').classList.add('hidden');
    document.getElementById('resultadoArea').classList.remove('hidden');
    
    const statusMsg = document.getElementById('statusMsg');

    if (!registroEncontrado) {
        statusMsg.innerText = "Registro não encontrado.";
        statusMsg.className = "result-box result-inapto";
        consultaHistorico.statusConsulta = "Não Encontrado";
    } else if (registroEncontrado.status === 'Inapto') {
        statusMsg.innerText = "Direcione-se ao guichê para a solicitação.";
        statusMsg.className = "result-box result-inapto";
        consultaHistorico.statusConsulta = "Encontrado Inapto";
    } else {
        // Registro encontrado e apto para emissão
        statusMsg.innerText = "Certidão apta para emissão.";
        statusMsg.className = "result-box result-apto";
        document.getElementById('pagamentoArea').classList.remove('hidden');
        
        consultaHistorico.statusConsulta = "Encontrado Apto";
    }

    // Salva o histórico (Tente salvar antes de rodar bibliotecas externas como QRCode)
    try {
        let historicoConsultas = JSON.parse(localStorage.getItem('historicoConsultas'));
        if (!Array.isArray(historicoConsultas)) historicoConsultas = [];
        historicoConsultas.push(consultaHistorico);
        localStorage.setItem('historicoConsultas', JSON.stringify(historicoConsultas));
    } catch (err) {
        console.error("Erro ao salvar histórico:", err);
    }

    // Se estiver apto, gera o QR Code
    if (registroEncontrado && registroEncontrado.status === 'Apto') {
        const qrcodeContainer = document.getElementById("qrcode");
        if (qrcodeContainer) {
            qrcodeContainer.innerHTML = "";
            new QRCode(qrcodeContainer, {
                text: "00020126360014BR.GOV.BCB.PIX011412345678000195520400005303986540550.005802BR5913CARTORIO DIGITAL6008BRASILIA62070503***6304E2CA",
                width: 150,
                height: 150
            });
        }
    }
});

// Lógica do botão de pagamento e contador regressivo de 10 segundos
document.getElementById('btnPagar').addEventListener('click', function() {
    document.getElementById('pagamentoArea').classList.add('hidden');
    document.getElementById('timerArea').classList.remove('hidden');
    
    let segundos = 10;
    const timerMsg = document.getElementById('timerMsg');
    
    const interval = setInterval(() => {
        segundos--;
        timerMsg.innerText = `Seu documento será liberado em ${segundos} segundos`;
        
        if (segundos <= 0) {
            clearInterval(interval);
            gerarCertidaoPDF(); // Inicia a geração do PDF após o timer
        }
    }, 1000);
});

/**
 * Função principal para geração do PDF da certidão utilizando jsPDF
 */
async function gerarCertidaoPDF() {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();
    
    const dataEmissao = new Date().toLocaleString('pt-BR');
    const protocolo = "PROT-" + Date.now();

    // Estilização do PDF
    doc.setFontSize(22);
    doc.setTextColor(0, 74, 153);
    doc.text("CERTIDÃO DIGITAL", 105, 20, { align: "center" });
    doc.setFontSize(12);
    doc.setTextColor(0, 0, 0);
    doc.text(`Protocolo: ${protocolo} | Data: ${dataEmissao}`, 20, 40);
    doc.line(20, 45, 190, 45);
    doc.text(`Tipo: ${registroEncontrado.tipo}`, 20, 60);
    doc.text(`Registrado(s): ${registroEncontrado.registrado1}${registroEncontrado.registrado2 ? ' e ' + registroEncontrado.registrado2 : ''}`, 20, 70);
    doc.text(`Livro: ${registroEncontrado.livro} | Folha: ${registroEncontrado.folha} | Termo: ${registroEncontrado.termo}`, 20, 80);
    doc.text("Autenticado via Cartório Digital Online", 105, 280, { align: "center" });

    // Abre o PDF em nova aba para impressão
    window.open(doc.output('bloburl'), '_blank');
    window.print(); // Executa impressão da página atual conforme requisito
}

// Função para sair e limpar a sessão do cliente
window.sair = () => {
    sessionStorage.removeItem('cliente_atual');
    window.location.href = 'index.html';
};