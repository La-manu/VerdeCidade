function fazerLogin() {
  const usuario = document.getElementById("user").value;
  const senha = document.getElementById("pass").value;

  if (usuario === "admin" && senha === "1234") {
    // SUCESSO: Redireciona para a página home
    window.location.href = "inicio.html";
  } else {
    alert("Usuário ou senha incorreto!");
    // ERRO: Mostra mensagem e treme a tela
    errorMsg.innerText = "Usuário ou senha incorretos!";
    errorMsg.style.display = "block";

    // Adiciona classe de tremer (certifique-se de ter o @keyframes shake no CSS)
    container.classList.add("shake");

    // Remove a classe depois de 500ms
    setTimeout(() => {
      container.classList.remove("shake");
    }, 500);
  }
}

// Array para armazenar os plantios (inicia vazio ou com o que estiver no LocalStorage)
let estoquePlantios = JSON.parse(localStorage.getItem('estoque')) || [];
// Configuração de dias para colheita
const ciclos = { "folhasos": 45, "temperos": 60, "raizes": 90 };

function cadastrar() {
    const nome = document.getElementById('nome').value;
    const tipo = document.getElementById('tipo').value; 
    const area = document.getElementById('area').value;
    const dataP = document.getElementById('data-plantio').value;

    if (!nome || !dataP) {
        alert("Preencha o nome e a data de plantio!");
        return;
    }

    // Calcula a data de colheita futura
    const dataPlantioObj = new Date(dataP + 'T12:00:00');
    const diasParaColher = ciclos[tipo] || 30;
    const dataColheitaObj = new Date(dataPlantioObj);
    dataColheitaObj.setDate(dataPlantioObj.getDate() + diasParaColher);

    const novoItem = {
        id: Date.now(),
        nome, tipo, area, dataP,
        dataColheita: dataColheitaObj.getTime() // Salva como número
    };

    const estoque = JSON.parse(localStorage.getItem('estoquePlantios') || '[]');
    estoque.push(novoItem);
    localStorage.setItem('estoquePlantios', JSON.stringify(estoque));

    window.location.href = "painel.html"; 
}

function exibirNoPainel() {
    const container = document.getElementById('lista-plantios');
    if (!container) return;

    const estoque = JSON.parse(localStorage.getItem('estoquePlantios') || '[]');
    
    if (estoque.length === 0) {
        container.innerHTML = "<p style='grid-column: 1/-1; text-align: center;'>Nenhum plantio cadastrado.</p>";
        return;
    }

    container.innerHTML = estoque.map(item => {
        const hoje = new Date();
        hoje.setHours(0, 0, 0, 0);

        // Garante que a data de colheita seja válida
        const colheita = new Date(item.dataColheita);
        colheita.setHours(0, 0, 0, 0);

        const diff = colheita.getTime() - hoje.getTime();
        let diasFaltando = Math.ceil(diff / (1000 * 60 * 60 * 24));

        // Se o cálculo falhar (NaN), definimos como 0 para não quebrar a tela
        if (isNaN(diasFaltando)) diasFaltando = 0;

        const taPronto = diasFaltando <= 0;
        const classeStatus = taPronto ? "card-pronto" : "";

        return `
        <div class="card ${classeStatus}">
            <div class="card-header">
                <h3>${item.nome}</h3>
                <span class="tag">${item.tipo}</span>
            </div>
            <div class="card-body">
                <p><strong>Área do canteiro:</strong> ${item.area} m²</p>
                <p><strong>Plantio:</strong> ${item.dataP ? item.dataP.split('-').reverse().join('/') : '---'}</p>
                <p><strong>Status:</strong> ${taPronto ? "PRONTO PARA COLHER! ✅" : `Faltam ${diasFaltando} dias`}</p>
            </div>
            <button class="btn-excluir" onclick="remover(${item.id})">Excluir</button>
        </div>`;
    }).join('');
}

function remover(id) {
    let estoque = JSON.parse(localStorage.getItem('estoquePlantios') || '[]');
    estoque = estoque.filter(item => item.id !== id);
    localStorage.setItem('estoquePlantios', JSON.stringify(estoque));
    exibirNoPainel();
}