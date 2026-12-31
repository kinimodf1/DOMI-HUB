
const sections = {
    football: {
        title: "⚽ Fotbal",
        description: "Kompletní přehled světového fotbalu.",
        features: [
            "🌍 Fotbalové novinky",
            "🏆 Fotbalové soutěže",
            "📊 Ligové tabulky",
            "⚽ Zápasy a výsledky",
            "👟 Hráči a statistiky",
            "🔄 Přestupy",
            "⭐ Moje oblíbené kluby"
        ]
    },
    movies: {
        title: "🎬 Filmy a seriály",
        description: "Filmový a seriálový svět.",
        features: [
            "🎬 Oblíbené filmy",
            "📺 Oblíbené seriály",
            "🍿 Watchlist"
        ]
    },
    cars: {
        title: "🚗 Auta",
        description: "Všechno ze světa automobilů.",
        features: [
            "🚘 Značky a modely",
            "⭐ Moje vysněná auta",
            "📰 Automobilové novinky"
        ]
    },
    gaming: {
        title: "🎮 Gaming",
        description: "Moje herní knihovna.",
        features: [
            "🎮 Moje hry",
            "▶️ Rozehrané hry",
            "🏆 Dokončené hry"
        ]
    },
    music: {
        title: "🎵 Hudba",
        description: "Moje hudební centrum.",
        features: [
            "🎤 Oblíbení interpreti",
            "💿 Oblíbená alba",
            "🎧 Oblíbené skladby"
        ]
    },
    books: {
        title: "📚 Knihovna",
        description: "Moje osobní knihovna.",
        features: [
            "✅ Přečtené knihy",
            "📖 Rozečtené knihy",
            "📚 Chci přečíst"
        ]
    },
    notes: {
        title: "📝 Poznámky",
        description: "Prostor pro moje nápady a organizaci.",
        features: [
            "📝 Moje poznámky",
            "☑️ Seznamy úkolů",
            "💡 Moje nápady"
        ]
    }
};

const content = document.getElementById("content");
const dashboard = document.querySelector(".dashboard");

let movieData;

try {
    movieData = JSON.parse(localStorage.getItem("domiHubMovies")) || {
        films: [],
        series: [],
        watchlist: []
    };
} catch {
    movieData = {
        films: [],
        series: [],
        watchlist: []
    };
}

function saveMovieData() {
    localStorage.setItem("domiHubMovies", JSON.stringify(movieData));
}

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[character]);
}

function showDashboard() {
    content.hidden = true;
    dashboard.hidden = false;
}

function showSection(section) {
    content.innerHTML = `
        <button id="backButton">← Zpět na hlavní stránku</button>
        <h2>${section.title}</h2>
        <p>${section.description}</p>

        <div class="features">
            ${section.features.map((feature, index) => `
                <button class="card feature-button" data-feature="${index}">
                    ${feature}
                </button>
            `).join("")}
        </div>
    `;

    dashboard.hidden = true;
    content.hidden = false;

    document.getElementById("backButton")
        .addEventListener("click", showDashboard);

    document.querySelectorAll(".feature-button").forEach(button => {
        button.addEventListener("click", () => {
            const index = Number(button.dataset.feature);

            if (section === sections.movies) {
                showMovieLibrary(index);
            } else {
                showFeature(section, index);
            }
        });
    });
}

function showFeature(section, index) {
    content.innerHTML = `
        <button id="backButton">← Zpět do sekce</button>
        <h2>${section.features[index]}</h2>
        <p>Tahle část DOMI HUBu je připravená na další vývoj.</p>
    `;

    document.getElementById("backButton")
        .addEventListener("click", () => showSection(section));
}

function showMovieLibrary(index) {
    const types = ["films", "series", "watchlist"];

    const titles = [
        "🎬 Oblíbené filmy",
        "📺 Oblíbené seriály",
        "🍿 Watchlist"
    ];

    const type = types[index];

    content.innerHTML = `
        <button id="backButton">← Zpět do filmové sekce</button>

        <h2>${titles[index]}</h2>

        <div class="movie-form">
            <input
                id="movieTitle"
                type="text"
                placeholder="Název filmu nebo seriálu"
            >

            ${type !== "watchlist" ? `
                <input
                    id="movieRating"
                    type="number"
                    min="1"
                    max="10"
                    placeholder="Hodnocení 1–10"
                >
            ` : ""}

            <button id="addMovie" class="card">
                + Přidat položku
            </button>
        </div>

        <div id="movieList"></div>
    `;

    document.getElementById("backButton")
        .addEventListener("click", () => showSection(sections.movies));

    renderMovieList(type);

    document.getElementById("addMovie").addEventListener("click", () => {
        const titleInput = document.getElementById("movieTitle");
        const title = titleInput.value.trim();

        if (!title) {
            alert("Nejdřív napiš název.");
            return;
        }

        const item = { title };

        if (type !== "watchlist") {
            const rating = Number(
                document.getElementById("movieRating").value
            );

            if (!Number.isInteger(rating) || rating < 1 || rating > 10) {
                alert("Zadej hodnocení od 1 do 10.");
                return;
            }

            item.rating = rating;
        }

        movieData[type].push(item);
        saveMovieData();
        renderMovieList(type);

        titleInput.value = "";

        const ratingInput = document.getElementById("movieRating");

        if (ratingInput) {
            ratingInput.value = "";
        }
    });
}

function renderMovieList(type) {
    const list = document.getElementById("movieList");

    if (!list) return;

    const items = movieData[type];

    if (items.length === 0) {
        list.innerHTML = "<p>Zatím tu nic nemáš. Přidej první položku!</p>";
        return;
    }

    list.innerHTML = items.map((item, index) => `
        <div class="card movie-item">
            <strong>${escapeHTML(item.title)}</strong>

            ${item.rating ? `
                <p>Hodnocení: ${item.rating}/10</p>
            ` : ""}

            <button class="delete-movie" data-index="${index}">
                Smazat
            </button>
        </div>
    `).join("");

    list.querySelectorAll(".delete-movie").forEach(button => {
        button.addEventListener("click", () => {
            const index = Number(button.dataset.index);

            movieData[type].splice(index, 1);

            saveMovieData();
            renderMovieList(type);
        });
    });
}

document.querySelectorAll(".dashboard .card").forEach(button => {
    button.addEventListener("click", () => {
        const section = sections[button.dataset.section];

        if (section) {
            showSection(section);
        }
    });
});
