// array que armazena atividades
let atividades = [];

// filtro que começa a opção selecionado
let filtroAtual = "todas";

// vincular com os elementos html
const formulario = document.getElementById("formulario-atividade");
const listaAtividades = document.getElementById("lista-atividades");
const campoDescricao = document.getElementById("descricao");
const contadorDescricao = document.getElementById("contador-descricao");
const campoPesquisa = document.getElementById("pesquisa-atividades");

const botoesFiltro = document.querySelectorAll(
    "#filtros-atividades .filtro"
);

// conectar os elementos da janelinha de exclusão
const modalConfirmacao = document.getElementById("modal-confirmacao");
const botaoCancelarExclusao = document.getElementById("cancelar-exclusao");
const botaoConfirmarExclusao = document.getElementById("confirmar-exclusao");

// guardar o id da atividade para excloir kkk
let idAtividadeParaExcluir = null;

// limite de letrinhas para a desc
const limiteDescricao = 250;

// guardar as lições no localstorage da pessoinha
function salvarAtividades() {

    localStorage.setItem(
        "atividades",
        JSON.stringify(atividades)
    );

}

// puxar do localstorage as atividades
function carregarAtividades() {

    const dadosSalvos = localStorage.getItem("atividades");

    if (dadosSalvos !== null) {

        try {

            const atividadesSalvas = JSON.parse(dadosSalvos);

            if (Array.isArray(atividadesSalvas)) {

                atividades = atividadesSalvas;

            } else {

                throw new Error("Os dados armazenados não são uma lista.");

            }

        } catch (erro) {

            console.error("Erro ao recuperar atividades:", erro);

            atividades = [];

        }

    }

}

// contagem em tempo real do limite de letraaasssssss
function atualizarContadorDescricao() {

    const quantidade = campoDescricao.value.length;

    contadorDescricao.textContent =
        quantidade + "/" + limiteDescricao + " caracteres";

}

campoDescricao.addEventListener("input", atualizarContadorDescricao);

// normalização da pesquisa
function normalizarTexto(texto) {

    return texto
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase();

}

// função que trabalha a conclusão das atividades hihi
function concluirAtividade(id) {

    const atividadeSelecionada = atividades.find(function(atividade) {

        return atividade.id === id;

    });

    if (atividadeSelecionada) {

        atividadeSelecionada.status = "concluida";

        salvarAtividades();

        renderizarAtividades();

        console.log("Atividade concluída:", atividadeSelecionada);

    }

}

// coisa que abre a função de excluir a janelinha
function excluirAtividade(id) {

    // guarda o id da atividade para exclusao igual ta escrito
    idAtividadeParaExcluir = id;

    // abre a janelinha
    modalConfirmacao.hidden = false;

    modalConfirmacao.setAttribute("aria-hidden", "false");

    // quando abre a janela o botao cacnelar fica meio que no centro, foco da janela
    botaoCancelarExclusao.focus();

}

// função que fecha a janelinha
function fecharModalExclusao() {

    modalConfirmacao.hidden = true;

    modalConfirmacao.setAttribute("aria-hidden", "true");

    idAtividadeParaExcluir = null;

}

// cancela a exclusao para a atividade nao ser excluida
botaoCancelarExclusao.addEventListener("click", function() {

    fecharModalExclusao();

});

// so para nao esquecer, aqui é para confirmar a exclusão da atividade
botaoConfirmarExclusao.addEventListener("click", function() {

    // Verificar se existe uma atividade selecionada
    if (idAtividadeParaExcluir === null) {
        return;
    }

    // armazena o id antes de fechar a janelinha
    const id = idAtividadeParaExcluir;

    // remove a lição do array
    atividades = atividades.filter(function(atividade) {

        return atividade.id !== id;

    });

    // salva a lista
    salvarAtividades();

    // fecha a janelinha
    fecharModalExclusao();

    // atualiza a lista
    renderizarAtividades();

    console.log("Atividade excluída. Lista atualizada:", atividades);

});

// fecha a janelinha ao clicar fora dela
modalConfirmacao.addEventListener("click", function(event) {

    if (event.target === modalConfirmacao) {

        fecharModalExclusao();

    }

});

// permite que janela feche com o escape <----
document.addEventListener("keydown", function(event) {

    if (event.key === "Escape" && !modalConfirmacao.hidden) {

        fecharModalExclusao();

    }

});

// renderiza atividades
function renderizarAtividades() {

    // limpa a lista 
    listaAtividades.innerHTML = "";

    // verifica se tem atividade cadastra
    if (atividades.length === 0) {

        const mensagem = document.createElement("p");

        mensagem.id = "mensagem-vazia";

        mensagem.textContent = "Nenhuma atividade cadastrada.";

        listaAtividades.appendChild(mensagem);

        return;

    }

    // captura o termo para poder realizar a pesquisa
    const termoPesquisa = normalizarTexto(
        campoPesquisa.value.trim()
    );

    // aplica o filtro na pesquisa
    const atividadesFiltradas = atividades.filter(function(atividade) {

        // olha o status da atividade
        const correspondeStatus =
            filtroAtual === "todas" ||
            (filtroAtual === "pendentes" && atividade.status === "pendente") ||
            (filtroAtual === "concluidas" && atividade.status === "concluida");

        // pesquisa pelo nome da lição
        const nomeAtividade = normalizarTexto(atividade.nome);

        // pesquisa pela matéria
        const nomeDisciplina = normalizarTexto(atividade.disciplina);

        const correspondePesquisa =
            nomeAtividade.includes(termoPesquisa) ||
            nomeDisciplina.includes(termoPesquisa);

        return correspondeStatus && correspondePesquisa;

    });

    // verifica se a pesquisa gerou resultados legais
    if (atividadesFiltradas.length === 0) {

        const mensagem = document.createElement("p");

        mensagem.id = "mensagem-vazia";

        if (campoPesquisa.value.trim() !== "") {

            mensagem.textContent = "Nenhuma atividade encontrada.";

        } else if (filtroAtual === "pendentes") {

            mensagem.textContent = "Nenhuma atividade pendente.";

        } else if (filtroAtual === "concluidas") {

            mensagem.textContent = "Nenhuma atividade concluída.";

        } else {

            mensagem.textContent = "Nenhuma atividade encontrada.";

        }

        listaAtividades.appendChild(mensagem);

        return;

    }

    // percorrer as atividades filtradas
    atividadesFiltradas.forEach(function(atividade) {

        // cria o cartão que exibe a atividade criada
        const cartao = document.createElement("div");

        cartao.classList.add("atividade-item");

        // cria o titulo da atividade
        const titulo = document.createElement("h3");

        titulo.textContent = atividade.nome;

        // cria a area da disciplina
        const disciplina = document.createElement("p");

        disciplina.textContent = "Disciplina: " + atividade.disciplina;

        // formatação da data para o cartão da atividade
        const partesData = atividade.dataEntrega.split("-");

        const dataFormatada =
            partesData[2] + "/" +
            partesData[1] + "/" +
            partesData[0];

        const data = document.createElement("p");

        data.textContent = "Data de entrega: " + dataFormatada;

        // gera a descrição
        const descricao = document.createElement("p");

        descricao.classList.add(
            "atividade-descricao",
            "descricao-recolhida"
        );

        descricao.textContent = "Descrição: " + atividade.descricao;

        // gera o status da atividade cadastrada
        const status = document.createElement("span");

        status.classList.add(
            "atividade-status",
            "atividade-status--" + atividade.status
        );

        status.textContent = atividade.status === "pendente"
            ? "Pendente"
            : "Concluída";

        // cabeçalho do cartão
        const cabecalhoCartao = document.createElement("div");

        cabecalhoCartao.classList.add("atividade-cabecalho");

        cabecalhoCartao.appendChild(titulo);

        cabecalhoCartao.appendChild(status);

        cartao.appendChild(cabecalhoCartao);

        // gerar disciplina e data
        cartao.appendChild(disciplina);

        cartao.appendChild(data);

        // aqui a variavel armazena o botao de expansao de descrição
        let botaoDescricao = null;

        // analisa se tem descrição
        if (atividade.descricao !== "") {

            cartao.appendChild(descricao);

            // Criar botão de expansão
            botaoDescricao = document.createElement("button");

            botaoDescricao.type = "button";

            botaoDescricao.classList.add("botao-descricao");

            botaoDescricao.textContent = "Ver descrição completa";

            botaoDescricao.hidden = true;

            botaoDescricao.setAttribute("aria-expanded", "false");

            // controla expansao do botao de descrição
            botaoDescricao.addEventListener("click", function() {

                const estaExpandida =
                    descricao.classList.contains("descricao-expandida");

                if (estaExpandida) {

                    descricao.classList.remove("descricao-expandida");

                    descricao.classList.add("descricao-recolhida");

                    botaoDescricao.textContent = "Ver descrição completa";

                } else {

                    descricao.classList.remove("descricao-recolhida");

                    descricao.classList.add("descricao-expandida");

                    botaoDescricao.textContent = "Recolher descrição";

                }

                botaoDescricao.setAttribute(
                    "aria-expanded",
                    String(!estaExpandida)
                );

            });

            cartao.appendChild(botaoDescricao);

        }

        // criar area dos botões de ação
        const acoes = document.createElement("div");

        acoes.classList.add("atividade-acoes");

        // botao que concluir a atividade
        if (atividade.status === "pendente") {

            const botaoConcluir = document.createElement("button");

            botaoConcluir.type = "button";

            botaoConcluir.classList.add("botao-concluir");

            botaoConcluir.textContent = "Marcar como concluída";

            botaoConcluir.addEventListener("click", function() {

                concluirAtividade(atividade.id);

            });

            acoes.appendChild(botaoConcluir);

        }

        // botao que exclui a atividade
        const botaoExcluir = document.createElement("button");

        botaoExcluir.type = "button";

        botaoExcluir.classList.add("botao-excluir");

        botaoExcluir.textContent = "Excluir atividade";

        botaoExcluir.addEventListener("click", function() {

            excluirAtividade(atividade.id);

        });

        acoes.appendChild(botaoExcluir);

        // adiciona os botoes de ação (excluir e concluir ao cartao)
        cartao.appendChild(acoes);

        // insere cartao na pagina
        listaAtividades.appendChild(cartao);

        // verificar se a descrição precisa de expansão
        if (botaoDescricao !== null) {

            const precisaExpandir =
                descricao.scrollHeight > descricao.clientHeight + 1;

            if (precisaExpandir) {

                botaoDescricao.hidden = false;

            } else {

                descricao.classList.remove("descricao-recolhida");

                botaoDescricao.remove();

            }

        }

    });

}

// cadastrar atividades
formulario.addEventListener("submit", function(event) {

    // impede que ao carregar a página exclua a atividade
    event.preventDefault();

    // captura as informações da atividade
    const nome = document.getElementById("nome-atividade").value.trim();

    const disciplina = document.getElementById("disciplina").value.trim();

    const dataEntrega = document.getElementById("data-entrega").value;

    const descricao = campoDescricao.value.trim();

    // impede que a pessoa cadastre vazio
    if (nome === "" || disciplina === "") {

    alert("Preencha o nome da atividade e a disciplina.");

    return;

}

    // avalia se a descrição segue o limite, se nao avisa
    if (descricao.length > limiteDescricao) {

        alert("A descrição não pode ultrapassar 250 caracteres.");

        return;

    }

    // objeto da nova atividade
    const novaAtividade = {

        id: Date.now(),
        nome: nome,
        disciplina: disciplina,
        dataEntrega: dataEntrega,
        descricao: descricao,
        status: "pendente"

    };

    // adiciona a array
    atividades.push(novaAtividade);

    // salva no local storage
    salvarAtividades();

    // atualiza a lista
    renderizarAtividades();

    // exibe as informações no console
    console.log("Atividade cadastrada:", novaAtividade);

    console.log("Lista de atividades:", atividades);

    // limpa o formulario de cadastro
    formulario.reset();

    atualizarContadorDescricao();

});

//configurar os filtros
botoesFiltro.forEach(function(botao) {

    // marca o filtro que está selecionado
    botao.classList.toggle(
        "ativo",
        botao.dataset.filtro === filtroAtual
    );

    // identificar o clique no filtro respectivo, tipo: todas, pendentes, concluidas
    botao.addEventListener("click", function() {

        filtroAtual = botao.dataset.filtro;

        // atualiza o destaque do filtroos
        botoesFiltro.forEach(function(outroBotao) {

            outroBotao.classList.toggle(
                "ativo",
                outroBotao.dataset.filtro === filtroAtual
            );

        });

        // atualiza a seleção
        renderizarAtividades();

    });

});

// configurar pesquisa
campoPesquisa.addEventListener("input", function() {

    renderizarAtividades();

});

// inicializar a aplicação
carregarAtividades();

// começa o contadorzinho que vai ditar se a descrição está grande ou pequena
atualizarContadorDescricao();

// mostra a atividade
renderizarAtividades();