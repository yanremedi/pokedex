// Configuração da API
const API_URL = 'https://pokeapi.co/api/v2/pokemon/';
const MAX_POKEMON = 1025; // Número máximo de Pokémon na API (pode variar)

// Estado da aplicação
let currentPokemon = {
    id: 1,
    name: '',
    image: '',
    types: []
};

// Elementos do DOM
const pokemonInput = document.getElementById('pokemonInput');
const searchBtn = document.getElementById('searchBtn');
const prevBtn = document.getElementById('prevBtn');
const nextBtn = document.getElementById('nextBtn');
const pokemonImage = document.getElementById('pokemonImage');
const pokemonName = document.getElementById('pokemonName');
const pokemonNumber = document.getElementById('pokemonNumber');
const pokemonType1 = document.getElementById('pokemonType1');
const pokemonType2 = document.getElementById('pokemonType2');
const errorMessage = document.getElementById('errorMessage');

// Event listeners
searchBtn.addEventListener('click', searchPokemon);
pokemonInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') searchPokemon();
});
prevBtn.addEventListener('click', previousPokemon);
nextBtn.addEventListener('click', nextPokemon);

// Inicializar com o primeiro Pokémon
window.addEventListener('load', () => {
    fetchPokemon(1);
});

/**
 * Buscar Pokémon por nome ou número
 */
async function searchPokemon() {
    const searchTerm = pokemonInput.value.trim().toLowerCase();
    
    if (!searchTerm) {
        showError('Por favor, digite um nome ou número de Pokémon.');
        return;
    }

    try {
        await fetchPokemon(searchTerm);
        pokemonInput.value = ''; // Limpar o campo de entrada
    } catch (error) {
        showError('Pokémon não encontrado.');
        console.error('Erro ao buscar Pokémon:', error);
    }
}

/**
 * Ir para o Pokémon anterior
 */
async function previousPokemon() {
    if (currentPokemon.id > 1) {
        try {
            await fetchPokemon(currentPokemon.id - 1);
            pokemonInput.value = ''; // Limpar o campo de entrada
        } catch (error) {
            console.error('Erro ao carregar Pokémon anterior:', error);
        }
    }
}

/**
 * Ir para o próximo Pokémon
 */
async function nextPokemon() {
    if (currentPokemon.id < MAX_POKEMON) {
        try {
            await fetchPokemon(currentPokemon.id + 1);
            pokemonInput.value = ''; // Limpar o campo de entrada
        } catch (error) {
            console.error('Erro ao carregar próximo Pokémon:', error);
        }
    }
}

/**
 * Buscar dados do Pokémon na API
 * @param {string|number} identifier - Nome ou ID do Pokémon
 */
async function fetchPokemon(identifier) {
    try {
        clearError(); // Limpar mensagens de erro anteriores
        
        const response = await fetch(`${API_URL}${identifier}`);
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();
        
        // Atualizar estado com os dados recebidos
        currentPokemon = {
            id: data.id,
            name: data.name,
            image: data.sprites.other['official-artwork'].front_default || 
                   data.sprites.front_default ||
                   'https://raw.githubusercontent.com/PokeAPI/sprites/master/pokemon/other/official-artwork/1.png',
            types: data.types.map(type => type.type.name)
        };

        // Atualizar a interface
        updateUI();
        updateNavigationButtons();

    } catch (error) {
        console.error('Erro ao buscar Pokémon:', error);
        throw error; // Re-lançar o erro para ser tratado no catch do chamador
    }
}

/**
 * Atualizar a interface com os dados do Pokémon
 */
function updateUI() {
    // Atualizar imagem
    pokemonImage.src = currentPokemon.image;
    pokemonImage.alt = currentPokemon.name;

    // Atualizar nome
    pokemonName.textContent = currentPokemon.name;

    // Atualizar número
    pokemonNumber.textContent = `#${String(currentPokemon.id).padStart(3, '0')}`;

    // Atualizar tipos
    updateTypes();

    // Log para debug
    console.log(`Pokémon carregado: ${currentPokemon.name} (#${currentPokemon.id})`);
}

/**
 * Atualizar os tipos do Pokémon
 */
function updateTypes() {
    // Limpar os tipos anteriores
    pokemonType1.textContent = '';
    pokemonType1.className = 'type-badge';
    pokemonType2.textContent = '';
    pokemonType2.className = 'type-badge';

    // Adicionar novo(s) tipo(s)
    if (currentPokemon.types.length > 0) {
        pokemonType1.textContent = currentPokemon.types[0];
        pokemonType1.classList.add(`type-${currentPokemon.types[0]}`);
    }

    if (currentPokemon.types.length > 1) {
        pokemonType2.textContent = currentPokemon.types[1];
        pokemonType2.classList.add(`type-${currentPokemon.types[1]}`);
    }
}

/**
 * Atualizar o estado dos botões de navegação
 */
function updateNavigationButtons() {
    // Desabilitar botão "Anterior" se for o primeiro Pokémon
    prevBtn.disabled = currentPokemon.id <= 1;

    // Desabilitar botão "Próximo" se for o último Pokémon
    nextBtn.disabled = currentPokemon.id >= MAX_POKEMON;
}

/**
 * Exibir mensagem de erro
 * @param {string} message - Mensagem de erro
 */
function showError(message) {
    errorMessage.textContent = message;
    errorMessage.classList.add('show');
}

/**
 * Limpar mensagem de erro
 */
function clearError() {
    errorMessage.textContent = '';
    errorMessage.classList.remove('show');
}
