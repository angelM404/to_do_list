let tarefas = [];
let indiceEdicao = -1; //indica que não esta sendo feita nenhuma edição ao iniciar o programa
let filtroAtual = 'todas';

const tituloId = document.getElementById("titulo");
const descricaoId = document.getElementById("descricao");
const prioridadeSelect = document.getElementById("prioridade");
const adicionarEditarBtn = document.getElementById("adicionar-editar-btn");
const listaTarefas = document.getElementById("lista-tarefas");

//Função para modificar e descrever tarefas
function manipularTarefa() {
    const titulo = tituloId.value;
    const descricao = descricaoId.value;
    const prioridade = prioridadeSelect.value;

    //If para evitar que o título venha vazio
    if (titulo.trim() === "") {
        alert("O título da tarefa precisa possuir algo escrito.");
        return;
    }

    //If e else para adicionar ou editar uma tarefa
    if (indiceEdicao === -1) {
        const novaTarefa = {
            titulo: titulo,
            descricao: descricao,
            status: "pendente",
            prioridade: prioridade
        };
        tarefas.push(novaTarefa);
    } else {
        tarefas[indiceEdicao].titulo = titulo;
        tarefas[indiceEdicao].descricao = descricao;
        tarefas[indiceEdicao].prioridade = prioridade;

        //Após a edição, o indice é resetado e tudo volta ao normal, além de que botão volta a ser "Adicionar"
        indiceEdicao = -1;
        adicionarEditarBtn.innerText = "Adicionar";
    }

    //Está parte irá limpar e salvar as tarefas criadas
    renderizarTarefas();
    limparInputs();
    salvarTarefas();
}

//Caso o usuario venha a fazer alguma alteração, esta função irá salvar o que foi alterado
function concluirTarefa(index) {
    tarefas[index].status = "concluida";
    renderizarTarefas();
    salvarTarefas();
}

//Nesta função, primeiro irá ser preenchido os inputs() com os dados da tarefa que será editada e então irá alterar as opções para o nome e descrição da tarefa em questão para indicar que estamos no modo de edição
function editarTarefa(index) {
    tituloId.value = tarefas[index].titulo;
    descricaoId.value = tarefas[index].descricao;
    prioridadeSelect.value = tarefas[index].prioridade;

    indiceEdicao = index;
    adicionarEditarBtn.innerText = "Salvar";
}

//Uma função para se excluir uma tarefa
function excluirTarefa(index) {
    const confirmacao = confirm("Tem certeza que deseja excluir esta tarefa?");
    if (confirmacao) {
        tarefas.splice(index, 1);
        renderizarTarefas();
        salvarTarefas();
    }
}

//Essa função ira aplicar um filtro de status antes de renderizar. O que significa? Isso significa que teremos uma garantia de que enquanto o usuario edita uma tarefa, a lista original da tarefa não se perca, então se um usuario desistir da edição ou concluí-la, a lista podera ser ou não alterada no modelo final de acordo com o desejado.
function renderizarTarefas() {
    listaTarefas.innerHTML = "";
    
    const tarefasFiltradas = tarefas.filter(tarefa => {
        if (filtroAtual === 'todas') {
            return true;
        }
        return tarefa.status === filtroAtual;
    });

    tarefasFiltradas.forEach((tarefa) => {
        const itemLista = document.createElement("li");
        const originalIndex = tarefas.findIndex(t => t === tarefa);

        //Adiciona a classe CSS baseada no status da tarefa, o que significa que ele "muda a corzinha" e aparencia, deixando a tarefa bonita visualmente
        itemLista.classList.add(tarefa.status);

        itemLista.innerHTML = `
            <div class="tarefa-info">
                <span>${tarefa.titulo} - ${tarefa.descricao}</span>
                <span class="tarefa-prioridade">Prioridade: ${tarefa.prioridade}</span>
            </div>
            <div class="tarefa-acoes">
                <button onclick="concluirTarefa(${originalIndex})">✔️</button>
                <button onclick="editarTarefa(${originalIndex})">✏️</button>
                <button onclick="excluirTarefa(${originalIndex})">❌</button>
            </div>
        `;
        listaTarefas.appendChild(itemLista);
    });
}

//Função para filtrar as tarefas
function filtrarTarefas(status) {
    filtroAtual = status;
    renderizarTarefas();
}

//Pesistencia de dados
function salvarTarefas() {
    localStorage.setItem('tarefas', JSON.stringify(tarefas));
}

//Carregar tarefas salvas
function carregarTarefas() {
    const tarefasSalvas = localStorage.getItem('tarefas');
    if (tarefasSalvas) {
        tarefas = JSON.parse(tarefasSalvas);
    }
    renderizarTarefas();
}

//Limpa os inputs após adicionar ou editar uma tarefa
function limparInputs() {
    tituloId.value = "";
    descricaoId.value = "";
    prioridadeSelect.value = "baixa";
}

//Função para conseguirmos exportar a lista feita tanto em txt quanto em pdf
function exportarTxt() {
    let conteudo = "Lista de Tarefas\n\n";
    tarefas.forEach(tarefa => {
        conteudo += `Título: ${tarefa.titulo}\n`;
        conteudo += `Descrição: ${tarefa.descricao || "Nenhuma"}\n`;
        conteudo += `Status: ${tarefa.status}\n`;
        conteudo += `Prioridade: ${tarefa.prioridade}\n`;
        conteudo += "---\n";
    });
    const blob = new Blob([conteudo], { type: 'text/plain' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'lista_de_tarefas.txt';
    a.click();
    URL.revokeObjectURL(a.href);
}

function exportarPdf() {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();
    doc.text("Lista de Tarefas", 10, 10);
    let y = 20;
    tarefas.forEach((tarefa, index) => {
        doc.text(`Tarefa ${index + 1}:`, 10, y);
        doc.text(`- Título: ${tarefa.titulo}`, 20, y + 7);
        doc.text(`- Descrição: ${tarefa.descricao || "Nenhuma"}`, 20, y + 14);
        doc.text(`- Status: ${tarefa.status}`, 20, y + 21);
        doc.text(`- Prioridade: ${tarefa.prioridade}`, 20, y + 28);
        y += 35;
    });
    doc.save("lista_de_tarefas.pdf");
}

document.addEventListener('DOMContentLoaded', carregarTarefas);