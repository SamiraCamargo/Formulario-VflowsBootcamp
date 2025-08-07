// Função para mostrar alertas
function mostrarAlerta(mensagem, tipo, tempo = 5000) {
    const alerta = $(`
        <div class="alert alert-${tipo} alert-dismissible fade show" role="alert">
            ${mensagem}
            <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
        </div>
    `);
    
    $('#areaAlertas').append(alerta);
    
    if (tempo > 0) {
        setTimeout(() => {
            alerta.alert('close');
        }, tempo);
    }
}

function validarCampoTexto(valor, minLength = 2) {
    return typeof valor === 'string' && valor.trim().length >= minLength;
}

function validarCNPJ(cnpj) {
    cnpj = cnpj.replace(/\D/g, '');
    return cnpj.length === 14 && !/(\d)\1{13}/.test(cnpj);
}

function validarNumero(numero) {
    return /^\d+$/.test(numero) && numero.length > 0;
}

// Função para validar todo o formulário
function validarFormulario() {
    let valido = true;
    
    // Razão Social
    if (!validarCampoTexto($('#razaoSocial').val())) {
        $('#razaoSocial').addClass('is-invalid');
        valido = false;
    } else {
        $('#razaoSocial').removeClass('is-invalid');
    }
    
    // Nome Fantasia
    if (!validarCampoTexto($('#nomeFantasia').val())) {
        $('#nomeFantasia').addClass('is-invalid');
        valido = false;
    } else {
        $('#nomeFantasia').removeClass('is-invalid');
    }
    
    // CNPJ
    if (!validarCNPJ($('#cnpj').val())) {
        $('#cnpj').addClass('is-invalid');
        valido = false;
    } else {
        $('#cnpj').removeClass('is-invalid');
    }
    
    // CEP (já validado na função buscarCEP)
    
    // Endereço
    if (!validarCampoTexto($('#endereco').val())) {
        $('#endereco').addClass('is-invalid');
        valido = false;
    } else {
        $('#endereco').removeClass('is-invalid');
    }
    
    // Número
    if (!validarNumero($('#numero').val())) {
        $('#numero').addClass('is-invalid');
        valido = false;
    } else {
        $('#numero').removeClass('is-invalid');
    }
    
    // Bairro
    if (!validarCampoTexto($('#bairro').val())) {
        $('#bairro').addClass('is-invalid');
        valido = false;
    } else {
        $('#bairro').removeClass('is-invalid');
    }
    
    // Cidade
    if (!validarCampoTexto($('#cidade').val())) {
        $('#cidade').addClass('is-invalid');
        valido = false;
    } else {
        $('#cidade').removeClass('is-invalid');
    }
    
    // Estado
    if (!validarCampoTexto($('#estado').val(), 2)) {
        $('#estado').addClass('is-invalid');
        valido = false;
    } else {
        $('#estado').removeClass('is-invalid');
    }
    
    // Nome do Contato
    if (!validarCampoTexto($('#nomeContato').val())) {
        $('#nomeContato').addClass('is-invalid');
        valido = false;
    } else {
        $('#nomeContato').removeClass('is-invalid');
    }
    
    return valido;
}

//Validação email e telefone
function validarEmail(email) {
    const regex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    return regex.test(email);
}

function validarTelefone(telefone) {
    const numeros = telefone.replace(/\D/g, '');
    return numeros.length >= 10 && numeros.length <= 11;
}


$(document).ready(() => {
    // Máscaras para os campos
    $('#cnpj').mask('00.000.000/0000-00');
    $('#cep').mask('00000-000');
    
    // MÁSCARA DO TELEFONE PARA SER DINÂMICA:
    $('#telefone').mask('(00) 0000-00009', {
        onKeyPress: function(telefone, e, field, options) {
            const masks = ['(00) 0000-00009', '(00) 00000-00009'];
            const mask = telefone.length > 14 ? masks[1] : masks[0];
            $('#telefone').mask(mask, options);
        }
    });

    // VALIDAÇÃO EM TEMPO REAL PARA EMAIL E TELEFONE:
    $('#email').on('input', function() {
        const email = $(this).val();
        if (email.length > 0) {
            if (!validarEmail(email)) {
                $(this).addClass('is-invalid');
            } else {
                $(this).removeClass('is-invalid');
            }
        } else {
            $(this).removeClass('is-invalid');
        }
    });

    $('#telefone').on('input', function() {
        const telefone = $(this).val();
        if (telefone.length > 0) {
            if (!validarTelefone(telefone)) {
                $(this).addClass('is-invalid');
            } else {
                $(this).removeClass('is-invalid');
            }
        } else {
            $(this).removeClass('is-invalid');
        }
    });

     $('input[required]').on('input', function() {
        const $campo = $(this);
        let valido = true;
        
        if ($campo.attr('id') === 'cnpj') {
            valido = validarCNPJ($campo.val());
        } else if ($campo.attr('id') === 'numero') {
            valido = validarNumero($campo.val());
        } else if ($campo.attr('type') === 'text') {
            valido = validarCampoTexto($campo.val());
        }
        
        if (valido) {
            $campo.removeClass('is-invalid');
        } else {
            $campo.addClass('is-invalid');
        }
    });

    // Eventos
    $('#cep').on('blur', buscarCEP);
    $('#btnAdicionarProduto').on('click', adicionarProduto);
    $('#tabelaProdutos').on('click', '.delete-btn', removerProduto);
    $('#btnAdicionarAnexo').on('click', adicionarAnexo);
    $('#tabelaAnexos').on('click', '.delete-btn', removerAnexo);
    $('#tabelaAnexos').on('click', '.view-btn', visualizarAnexo);
    $('#btnLimpar').on('click', limparFormulario);
    
    // Evento submit para as validações:
   $('#formFornecedor').on('submit', function(e) {
    e.preventDefault();
    
    if (!validarFormulario()) {
        mostrarAlerta('Por favor, preencha todos os campos obrigatórios corretamente!', 'danger');
        return;
    }
    
    // Validações de produtos e anexos
    if ($('#tabelaProdutos tbody tr').length === 0) {
        mostrarAlerta('Adicione pelo menos um produto!', 'warning');
        return;
    }
    
    const anexos = JSON.parse(sessionStorage.getItem('anexos') || '[]');
    if (anexos.length === 0) {
        mostrarAlerta('Adicione pelo menos um anexo!', 'warning');
        return;
    }
    
    salvarFornecedor(e);
 });

});
// Função para buscar CEP
function buscarCEP() {
    const cep = $('#cep').val().replace(/\D/g, '');
    
    if (cep.length !== 8) return;
    
    fetch(`https://viacep.com.br/ws/${cep}/json/`)
        .then(response => response.json())
        .then(data => {
            if (!data.erro) {
                $('#endereco').val(data.logradouro);
                $('#bairro').val(data.bairro);
                $('#cidade').val(data.localidade);
                $('#estado').val(data.uf);
                $('#complemento').focus();
            } else {
                mostrarAlerta('CEP não encontrado!', 'warning');
            }
        })
        .catch(() => mostrarAlerta('Erro ao buscar CEP', 'danger'));
}

// Funções para produtos
function adicionarProduto() {
    const descricao = $('#descricaoProduto').val();
    const unidade = $('#unidadeMedida').val();
    const quantidade = parseFloat($('#quantidadeEstoque').val());
    const valorUnitario = parseFloat($('#valorUnitario').val());
    
    // Validação
    if (!descricao || !unidade || isNaN(quantidade) || isNaN(valorUnitario)) {
        mostrarAlerta('Preencha todos os campos obrigatórios do produto!', 'warning');
        return;
    }
    
    const valorTotal = quantidade * valorUnitario;
    
    // Adiciona na tabela
    const novaLinha = `
        <tr>
            <td>${descricao}</td>
            <td>${unidade}</td>
            <td>${quantidade}</td>
            <td>R$ ${valorUnitario.toFixed(2)}</td>
            <td>R$ ${valorTotal.toFixed(2)}</td>
            <td>
                <i class="fas fa-trash delete-btn action-btn" title="Remover"></i>
            </td>
        </tr>
    `;
    
    $('#tabelaProdutos tbody').append(novaLinha);
    
    // Limpa os campos
    $('#descricaoProduto, #quantidadeEstoque, #valorUnitario').val('');
    $('#unidadeMedida').val('');
}

function removerProduto() {
    $(this).closest('tr').remove();
}

// Funções para anexos
function adicionarAnexo() {
    const input = document.getElementById('anexoDocumento');
    const file = input.files[0];
    
    if (!file) {
        mostrarAlerta('Selecione um arquivo para anexar!', 'warning');
        return;
    }
    
    // Verifica se já existe na sessionStorage
    const anexos = JSON.parse(sessionStorage.getItem('anexos') || '[]');
    const existe = anexos.some(a => a.nome === file.name);
    
    if (existe) {
        mostrarAlerta('Este arquivo já foi adicionado!', 'warning');
        return;
    }
    
    const reader = new FileReader();
    
    reader.onload = function(e) {
        const anexo = {
            nome: file.name,
            tipo: file.type,
            tamanho: file.size,
            data: e.target.result.split(',')[1]
        };
        
        // Adiciona ao sessionStorage
        anexos.push(anexo);
        sessionStorage.setItem('anexos', JSON.stringify(anexos));
        
        // Adiciona na tabela
        const novaLinha = `
            <tr data-nome="${file.name}">
                <td>${file.name}</td>
                <td>${file.type || 'Não identificado'}</td>
                <td>${formatarTamanho(file.size)}</td>
                <td>
                    <i class="fas fa-eye view-btn action-btn" title="Visualizar"></i>
                    <i class="fas fa-trash delete-btn action-btn" title="Remover"></i>
                </td>
            </tr>
        `;
        
        $('#tabelaAnexos tbody').append(novaLinha);
        input.value = ''; 
        mostrarAlerta('Anexo adicionado com sucesso!', 'success');
    };
    
    reader.readAsDataURL(file);
}

function formatarTamanho(bytes) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

function removerAnexo() {
    const nomeArquivo = $(this).closest('tr').data('nome');
    let anexos = JSON.parse(sessionStorage.getItem('anexos') || '[]');
    anexos = anexos.filter(a => a.nome !== nomeArquivo);
    sessionStorage.setItem('anexos', JSON.stringify(anexos));
    
    // Remove da tabela
    $(this).closest('tr').remove();
    mostrarAlerta('Anexo removido com sucesso!', 'success');
}

function visualizarAnexo() {
    const nomeArquivo = $(this).closest('tr').data('nome');
    const anexos = JSON.parse(sessionStorage.getItem('anexos') || '[]');
    const anexo = anexos.find(a => a.nome === nomeArquivo);
    
    if (!anexo) {
        mostrarAlerta('Arquivo não encontrado!', 'danger');
        return;
    }
    
    // Cria um link temporário para download
    const link = document.createElement('a');
    link.href = `data:${anexo.tipo};base64,${anexo.data}`;
    link.download = anexo.nome;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}

function limparFormulario() {
    mostrarAlerta(
        `<div class="mb-2">Tem certeza que deseja limpar todo o formulário?</div>
         <div class="d-flex justify-content-end gap-2">
             <button class="btn btn-sm btn-outline-secondary" onclick="$('.alert').alert('close')">Cancelar</button>
             <button class="btn btn-sm btn-danger" onclick="confirmarLimpeza()">Confirmar</button>
         </div>`,
        'warning',
        0 
    );
}

function confirmarLimpeza() {
    $('.alert').alert('close');
    $('#formFornecedor')[0].reset();
    $('#tabelaProdutos tbody').empty();
    $('#tabelaAnexos tbody').empty();
    sessionStorage.removeItem('anexos');
    mostrarAlerta('Formulário limpo com sucesso!', 'success');
}

function salvarFornecedor(e) {
    e.preventDefault();
    if ($('#tabelaProdutos tbody tr').length === 0) {
        mostrarAlerta('Adicione pelo menos um produto!', 'warning');
        return;
    }
    
    const anexos = JSON.parse(sessionStorage.getItem('anexos') || '[]');
    if (anexos.length === 0) {
        mostrarAlerta('Adicione pelo menos um anexo!', 'warning');
        return;
    }
    
    // Mostra o modal de loading
    const loadingModal = new bootstrap.Modal(document.getElementById('loadingModal'));
    loadingModal.show();
    
    // Simula um processamento (em um caso real, seria uma requisição AJAX)
    setTimeout(() => {
        // Formata os dados para o JSON
        const dadosFornecedor = {
            razaoSocial: $('#razaoSocial').val(),
            nomeFantasia: $('#nomeFantasia').val(),
            cnpj: $('#cnpj').val(),
            inscricaoEstadual: $('#inscricaoEstadual').val(),
            inscricaoMunicipal: $('#inscricaoMunicipal').val(),
            endereco: {
                cep: $('#cep').val(),
                logradouro: $('#endereco').val(),
                numero: $('#numero').val(),
                complemento: $('#complemento').val(),
                bairro: $('#bairro').val(),
                cidade: $('#cidade').val(),
                estado: $('#estado').val()
            },
            contato: {
                nome: $('#nomeContato').val(),
                telefone: $('#telefone').val(),
                email: $('#email').val()
            },
            produtos: [],
            anexos: anexos.map(anexo => ({
                nome: anexo.nome,
                tipo: anexo.tipo,
                tamanho: anexo.tamanho
            }))
        };
        
        // Adiciona os produtos
        $('#tabelaProdutos tbody tr').each(function() {
            const cells = $(this).find('td');
            dadosFornecedor.produtos.push({
                descricao: cells.eq(0).text(),
                unidadeMedida: cells.eq(1).text(),
                quantidade: parseFloat(cells.eq(2).text()),
                valorUnitario: parseFloat(cells.eq(3).text().replace('R$ ', '')),
                valorTotal: parseFloat(cells.eq(4).text().replace('R$ ', ''))
            });
        });
        
        // Fecha o modal
        loadingModal.hide();
        // Exibe o JSON no console e permite download
        console.log('Dados do fornecedor:', dadosFornecedor);
        // Cria um link para download do JSON
        const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(dadosFornecedor, null, 2));
        const downloadAnchor = document.createElement('a');
        downloadAnchor.setAttribute("href", dataStr);
        downloadAnchor.setAttribute("download", "dados_fornecedor.json");
        document.body.appendChild(downloadAnchor);
        downloadAnchor.click();
        document.body.removeChild(downloadAnchor);
        
        mostrarAlerta('Formulário enviado com sucesso! Verifique o console para os dados ou faça o download do JSON.', 'success');
    }, 2000);
}