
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
    movieData = JSON.parse(localStorage.getItem("domiHubMovies")) || {};
} catch {
    movieData = {};
}

movieData.films ??= [];
movieData.series ??= [];
movieData.watchlist ??= [];

function saveMovieData() {
    localStorage.setItem("domiHubMovies", JSON.stringify(movieData));
}

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => ({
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
                placeholder="Vyhledej film nebo seriál..."
            >

            <button id="searchMovie" class="card">
                🔎 Vyhledat
            </button>
        </div>

        <div id="searchResults"></div>
        <div id="selectedMovie"></div>
        <div id="movieList"></div>
    `;

    document.getElementById("backButton")
        .addEventListener("click", () => showSection(sections.movies));

    renderMovieList(type);

    const searchInput = document.getElementById("movieTitle");
    const searchButton = document.getElementById("searchMovie");

    async function searchMovies() {
        const query = searchInput.value.trim();
        const results = document.getElementById("searchResults");

        if (!query) {
            alert("Nejdřív napiš název filmu nebo seriálu.");
            return;
        }

        results.innerHTML = "<p>Vyhledávám v TMDB...</p>";

        try {
            const response = await fetch(
                `/api/search?query=${encodeURIComponent(query)}`
            );

            if (!response.ok) {
                throw new Error("Vyhledávání se nezdařilo.");
            }

            const data = await response.json();

            const found = (data.results || []).filter(item => {
                if (item.media_type !== "movie" &&
                    item.media_type !== "tv") {
                    return false;
                }

                if (type === "films") return item.media_type === "movie";
                if (type === "series") return item.media_type === "tv";

                return true;
            });

            if (found.length === 0) {
                results.innerHTML = "<p>Nic jsme nenašli.</p>";
                return;
            }

            results.innerHTML = found.slice(0, 12).map((item, index) => {
                const title = item.title || item.name || "Bez názvu";
                const date = item.release_date || item.first_air_date || "";
                const year = date ? date.slice(0, 4) : "Rok neznámý";

                const poster = item.poster_path
                    ? `https://image.tmdb.org/t/p/w342${item.poster_path}`
                    : "";

                return `
                    <button class="card search-result" data-index="${index}">
                        ${poster
                            ? `<img src="${poster}" alt="" style="width:80px;border-radius:8px;">`
                            : ""
                        }
                        <strong>${escapeHTML(title)}</strong>
                        <span>${escapeHTML(year)}</span>
                        <span>${item.media_type === "movie" ? "Film" : "Seriál"}</span>
                    </button>
                `;
            }).join("");

            results.querySelectorAll(".search-result").forEach(button => {
                button.addEventListener("click", () => {
                    const item = found[Number(button.dataset.index)];
                    selectMovie(item);
                });
            });

        } catch {
            results.innerHTML = `
                <p>Nepodařilo se vyhledávat. Zkontroluj připojení nebo API.</p>
            `;
        }
    }

    searchButton.addEventListener("click", searchMovies);

    searchInput.addEventListener("keydown", event => {
        if (event.key === "Enter") {
            searchMovies();
        }
    });

    function selectMovie(item) {
        const title = item.title || item.name || "Bez názvu";
        const date = item.release_date || item.first_air_date || "";

        const poster = item.poster_path
            ? `https://image.tmdb.org/t/p/w500${item.poster_path}`
            : "";

        const selected = document.getElementById("selectedMovie");

        selected.innerHTML = `
            <div class="card selected-movie">
                ${poster
                    ? `<img src="${poster}" alt="${escapeHTML(title)}" style="width:150px;border-radius:10px;">`
                    : ""
                }

                <h3>${escapeHTML(title)}</h3>
                <p>${escapeHTML(date.slice(0, 4))}</p>
                <p>${escapeHTML(item.overview || "Popis není k dispozici.")}</p>

                ${type !== "watchlist" ? `
                    <input
                        id="movieRating"
                        type="number"
                        min="1"
                        max="10"
                        placeholder="Hodnocení 1–10"
                    >
                ` : ""}

                <button id="confirmMovie" class="card">
                    + Přidat do knihovny
                </button>
            </div>
        `;

        document.getElementById("confirmMovie")
            .addEventListener("click", () => {
                const ratingInput = document.getElementById("movieRating");
                let rating;

                if (type !== "watchlist") {
                    rating = Number(ratingInput.value);

                    if (!Number.isInteger(rating) || rating < 1 || rating > 10) {
                        alert("Zadej hodnocení od 1 do 10.");
                        return;
                    }
                }

                const exists = movieData[type].some(saved =>
                    saved.tmdbId === item.id
                );

                if (exists) {
                    alert("Tento titul už v knihovně máš.");
                    return;
                }

                const newItem = {
                    tmdbId: item.id,
                    mediaType: item.media_type,
                    title,
                    posterPath: item.poster_path,
                    releaseDate: date,
                    overview: item.overview || "",
                    rating
                };

                movieData[type].push(newItem);

                saveMovieData();
                renderMovieList(type);

                selected.innerHTML = "";
                document.getElementById("searchResults").innerHTML = "";
                searchInput.value = "";

                alert("Titul byl úspěšně přidán!");
            });
    }
}

function renderMovieList(type) {
    const list = document.getElementById("movieList");

    if (!list) return;

    const items = movieData[type];

    if (items.length === 0) {
        list.innerHTML = "<p>Zatím tu nic nemáš. Přidej první položku!</p>";
        return;
    }

    list.innerHTML = items.map((item, index) => {
        const poster = item.posterPath
            ? `https://image.tmdb.org/t/p/w342${item.posterPath}`
            : "";

        return `
            <div class="card movie-item">
                ${poster
                    ? `<img src="${poster}" alt="${escapeHTML(item.title)}" style="width:110px;border-radius:8px;">`
                    : ""
                }

                <div>
                    <strong>${escapeHTML(item.title)}</strong>

                    <p>${escapeHTML((item.releaseDate || "").slice(0, 4))}</p>

                    ${item.rating
                        ? `<p>⭐ ${item.rating}/10</p>`
                        : ""
                    }

                    <p>${escapeHTML(item.overview || "")}</p>

                    <button class="delete-movie" data-index="${index}">
                        🗑️ Odebrat
                    </button>
                </div>
            </div>
        `;
    }).join("");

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
