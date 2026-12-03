
const API_URL = "https://rickandmortyapi.com/api/character";

const characterContainer = document.getElementById("characterContainer");
const loading = document.getElementById("loading");
const error = document.getElementById("error");
const searchInput = document.getElementById("searchInput");
const statusFilter = document.getElementById("statusFilter");
const searchButton = document.getElementById("searchButton");
const loadMoreButton = document.getElementById("loadMoreButton");
const resultCount = document.getElementById("resultCount");

let currentPage = 1;
let currentSearch = "";
let currentStatus = "";
let totalCharacters = 0;
let isLoading = false;

// Fetch characters from API
async function fetchCharacters(reset = false) {

    if (isLoading) return;

    if (reset) {
        currentPage = 1;
        characterContainer.innerHTML = "";
        resultCount.textContent = "";
    }

    isLoading = true;
    loading.style.display = "block";
    error.textContent = "";
    loadMoreButton.disabled = true;

    const params = new URLSearchParams({
        page: currentPage
    });

    if (currentSearch) {
        params.append("name", currentSearch);
    }

    if (currentStatus) {
        params.append("status", currentStatus);
    }

    try {

        const response = await fetch(`${API_URL}/?${params}`);

        if (!response.ok) {
            throw new Error(
                response.status === 404
                    ? "No characters found. Try another search."
                    : `API Error: ${response.status}`
            );
        }

        const data = await response.json();

        totalCharacters = data.info.count;

        displayCharacters(data.results);

        resultCount.textContent =
            `Showing ${characterContainer.children.length} of ${totalCharacters} matching characters`;

        currentPage++;

        loadMoreButton.style.display =
            data.info.next ? "inline-block" : "none";

    } catch (err) {

        if (reset || characterContainer.children.length === 0) {
            characterContainer.innerHTML =
                `<p class="empty">${err.message}</p>`;
        }

        error.textContent = err.message;

        loadMoreButton.style.display = "none";

    } finally {

        loading.style.display = "none";
        loadMoreButton.disabled = false;
        isLoading = false;

    }
}

// Display character cards
function displayCharacters(characters) {

    characters.forEach(character => {

        const card = document.createElement("article");
        card.className = "character-card";

        const statusClass = character.status.toLowerCase();

        const image = document.createElement("img");
        image.src = character.image;
        image.alt = character.name;
        image.loading = "lazy";

        const content = document.createElement("div");
        content.className = "card-content";

        const heading = document.createElement("h2");
        heading.textContent = character.name;

        const status = document.createElement("span");
        status.className = `status ${statusClass}`;
        status.textContent = character.status;

        const species = document.createElement("p");
        species.textContent = `Species: ${character.species}`;

        const gender = document.createElement("p");
        gender.textContent = `Gender: ${character.gender}`;

        const origin = document.createElement("p");
        origin.textContent = `Origin: ${character.origin.name}`;

        const location = document.createElement("p");
        location.textContent = `Location: ${character.location.name}`;

        content.append(
            heading,
            status,
            species,
            gender,
            origin,
            location
        );

        card.append(image, content);
        characterContainer.appendChild(card);

    });
}

// Search button
searchButton.addEventListener("click", () => {

    currentSearch = searchInput.value.trim();
    currentStatus = statusFilter.value;

    fetchCharacters(true);

});

// Search when pressing Enter
searchInput.addEventListener("keydown", (event) => {

    if (event.key === "Enter") {
        searchButton.click();
    }

});

// Filter by status
statusFilter.addEventListener("change", () => {

    currentSearch = searchInput.value.trim();
    currentStatus = statusFilter.value;

    fetchCharacters(true);

});

// Load more characters
loadMoreButton.addEventListener("click", () => {

    fetchCharacters();

});

// Initial API call
fetchCharacters(true);
