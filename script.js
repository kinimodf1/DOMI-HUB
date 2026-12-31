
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
const dashboardGrid = document.querySelector(".dashboard-grid");

/* ==================================
   PŘEPÍNÁNÍ VZHLEDU
================================== */

const themeToggle = document.getElementById("themeToggle");
const themeToggleIcon = themeToggle?.querySelector(".theme-toggle-icon");
const themeToggleLabel = themeToggle?.querySelector(".theme-toggle-label");
const themeMeta = document.querySelector('meta[name="theme-color"]');

function applyTheme(theme) {
    const selectedTheme = theme === "dark" ? "dark" : "light";
    document.documentElement.dataset.theme = selectedTheme;

    if (themeToggle) {
        const isDark = selectedTheme === "dark";
        themeToggle.setAttribute("aria-pressed", String(isDark));
        themeToggle.setAttribute(
            "aria-label",
            isDark ? "Přepnout na světlý režim" : "Přepnout na tmavý režim"
        );
    }

    if (themeToggleIcon) {
        themeToggleIcon.textContent = selectedTheme === "dark" ? "☀" : "☾";
    }

    if (themeToggleLabel) {
        themeToggleLabel.textContent = selectedTheme === "dark"
            ? "Světlý režim"
            : "Tmavý režim";
    }

    if (themeMeta) {
        themeMeta.setAttribute(
            "content",
            selectedTheme === "dark" ? "#17191d" : "#f3f1ec"
        );
    }
}

let savedTheme = "light";
try {
    savedTheme = localStorage.getItem("domiHubTheme") === "dark" ? "dark" : "light";
} catch {
    savedTheme = "light";
}

applyTheme(savedTheme);

themeToggle?.addEventListener("click", () => {
    const nextTheme = document.documentElement.dataset.theme === "dark"
        ? "light"
        : "dark";

    applyTheme(nextTheme);

    try {
        localStorage.setItem("domiHubTheme", nextTheme);
    } catch {
        showToast("Volbu vzhledu se nepodařilo uložit.", "warning");
    }
});

let expandedSection = null;

/* ==================================
   NOTIFIKACE
================================== */

function showToast(message, type = "info") {
    let container = document.getElementById("domiToastContainer");

    if (!container) {
        container = document.createElement("div");
        container.id = "domiToastContainer";

        Object.assign(container.style, {
            position: "fixed",
            top: "20px",
            right: "20px",
            zIndex: "99999",
            display: "flex",
            flexDirection: "column",
            gap: "10px",
            width: "min(360px, calc(100vw - 40px))",
            pointerEvents: "none"
        });

        document.body.appendChild(container);
    }

    const colors = {
        success: "#35c98b",
        error: "#ff6464",
        warning: "#ffb84d",
        info: "#659cff"
    };

    const icons = {
        success: "✓",
        error: "✕",
        warning: "⚠",
        info: "ℹ"
    };

    const toast = document.createElement("div");

    toast.setAttribute("role", "status");

    Object.assign(toast.style, {
        background: "#171c28",
        color: "#ffffff",
        border: `1px solid ${colors[type] || colors.info}`,
        borderLeft: `4px solid ${colors[type] || colors.info}`,
        borderRadius: "12px",
        padding: "15px 18px",
        boxShadow: "0 10px 35px rgba(0,0,0,0.35)",
        fontFamily: "Inter, Arial, sans-serif",
        fontSize: "14px",
        lineHeight: "1.5",
        opacity: "0",
        transform: "translateY(-10px)",
        transition: "opacity 0.25s ease, transform 0.25s ease",
        pointerEvents: "auto"
    });

    const icon = document.createElement("strong");
    icon.textContent = `${icons[type] || icons.info}  `;

    const text = document.createElement("span");
    text.textContent = message;

    toast.append(icon, text);
    container.appendChild(toast);

    requestAnimationFrame(() => {
        toast.style.opacity = "1";
        toast.style.transform = "translateY(0)";
    });

    setTimeout(() => {
        toast.style.opacity = "0";
        toast.style.transform = "translateY(-10px)";
        setTimeout(() => toast.remove(), 300);
    }, 3500);
}

/* ==================================
   ULOŽENÁ DATA
================================== */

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

/* ==================================
   FILMOVÉ ŽÁNRY
================================== */

const genres = {
    28: "Akční",
    12: "Dobrodružný",
    16: "Animovaný",
    35: "Komedie",
    80: "Krimi",
    99: "Dokumentární",
    18: "Drama",
    10751: "Rodinný",
    14: "Fantasy",
    36: "Historický",
    27: "Horor",
    10402: "Hudební",
    9648: "Mysteriózní",
    10749: "Romantický",
    878: "Sci-fi",
    53: "Thriller",
    10752: "Válečný",
    37: "Western",
    10759: "Akční a dobrodružný",
    10765: "Sci-fi a fantasy",
    10766: "Mýdlová opera",
    10767: "Talk show",
    10768: "Válečný a politický"
};

/* ==================================
   HLAVNÍ NAVIGACE
================================== */

function showDashboard() {
    content.hidden = true;
    dashboard.hidden = false;
}

function expandSection(sectionKey) {
    const section = sections[sectionKey];

    if (!section) return;

    expandedSection = sectionKey;

    const oldMenu = document.getElementById("expandedMenu");

    if (oldMenu) {
        oldMenu.remove();
    }

    const card = dashboardGrid.querySelector(
        `[data-section="${sectionKey}"]`
    );

    if (!card) return;

    const menu = document.createElement("div");
    menu.id = "expandedMenu";
    menu.className = "expanded-menu";

    menu.innerHTML = `
        <div class="expanded-menu-heading">
            <div>
                <span class="eyebrow">EXPLORE SECTION</span>
                <h3>${escapeHTML(section.title)}</h3>
                <p>${escapeHTML(section.description)}</p>
            </div>

            <button class="close-menu" type="button" aria-label="Zavřít">
                ✕
            </button>
        </div>

        <div class="expanded-menu-grid">
            ${section.features.map((feature, index) => `
                <button
                    class="expanded-feature"
                    type="button"
                    data-feature="${index}"
                >
                    <span>${escapeHTML(feature)}</span>
                    <span class="feature-arrow">↗</span>
                </button>
            `).join("")}
        </div>
    `;

    card.insertAdjacentElement("afterend", menu);

    menu.querySelector(".close-menu").addEventListener("click", () => {
        menu.remove();
        expandedSection = null;
    });

    menu.querySelectorAll(".expanded-feature").forEach(button => {
        button.addEventListener("click", () => {
            openFeaturePage(
                sectionKey,
                Number(button.dataset.feature)
            );
        });
    });
}

function toggleSection(sectionKey) {
    if (expandedSection === sectionKey) {
        const menu = document.getElementById("expandedMenu");

        if (menu) menu.remove();

        expandedSection = null;
        return;
    }

    expandSection(sectionKey);
}

function openFeaturePage(sectionKey, index) {
    const section = sections[sectionKey];

    if (!section) return;

    if (sectionKey === "movies") {
        showMovieLibrary(index);
        return;
    }

    const feature = section.features[index];

    content.innerHTML = `
        <button id="backButton">← Zpět do sekce</button>

        <div class="feature-page-heading">
            <span class="eyebrow">DOMI HUB / ${escapeHTML(section.title)}</span>
            <h2>${escapeHTML(feature)}</h2>
            <p>
                Tato část DOMI HUBu je připravena na další vývoj.
                Její funkce postupně doplníme.
            </p>
        </div>

        <div class="feature-placeholder">
            <span>✦</span>
            <h3>Nová funkce se připravuje</h3>
            <p>Brzy zde najdeš vlastní obsah a nástroje.</p>
        </div>
    `;

    dashboard.hidden = true;
    content.hidden = false;

    document.getElementById("backButton").addEventListener("click", () => {
        showDashboard();
        expandSection(sectionKey);
    });
}

/* ==================================
   FILMOVÁ KNIHOVNA
================================== */

function showMovieLibrary(index) {
    const types = ["films", "series", "watchlist"];

    const titles = [
        "🎬 Oblíbené filmy",
        "📺 Oblíbené seriály",
        "🍿 Watchlist"
    ];

    const type = types[index];

    if (!type) return;

    content.innerHTML = `
        <button id="backButton">← Zpět do filmové sekce</button>

        <h2>${titles[index]}</h2>

        <div class="movie-form">
            <input
                id="movieTitle"
                type="text"
                placeholder="Začni psát název filmu nebo seriálu..."
                autocomplete="off"
            >
        </div>

        <div id="searchResults"></div>
        <div id="selectedMovie"></div>

        <h3 style="margin-top:30px;">Moje knihovna</h3>

        <div class="movie-form" style="flex-wrap:wrap;">
            <input
                id="librarySearch"
                type="text"
                placeholder="Hledat v knihovně..."
            >

            <select id="genreFilter">
                <option value="">Všechny žánry</option>
                ${Object.entries(genres).map(([id, name]) => `
                    <option value="${id}">${name}</option>
                `).join("")}
            </select>

            <input
                id="yearFilter"
                type="number"
                placeholder="Rok vydání"
                min="1900"
                max="2100"
            >

            <select id="sortMovies">
                <option value="newest">Nejnovější přidané</option>
                <option value="oldest">Nejstarší přidané</option>
                <option value="title">Název A–Z</option>
                <option value="rating">Nejvyšší hodnocení</option>
                <option value="year">Nejnovější rok vydání</option>
            </select>
        </div>

        <p id="movieCount"></p>
        <div id="movieList" class="movie-catalog"></div>
    `;

    dashboard.hidden = true;
    content.hidden = false;

    document.getElementById("backButton").addEventListener("click", () => {
        showDashboard();
        expandSection("movies");
    });

    const searchInput = document.getElementById("movieTitle");
    const results = document.getElementById("searchResults");

    let searchTimer = null;
    let searchRequestId = 0;

    /* AUTOMATICKÉ VYHLEDÁVÁNÍ */

    function scheduleMovieSearch() {
        clearTimeout(searchTimer);

        const query = searchInput.value.trim();
        const requestId = ++searchRequestId;

        if (!query) {
            results.innerHTML = "";
            return;
        }

        results.innerHTML = "<p>Vyhledávám...</p>";

        searchTimer = setTimeout(() => {
            searchMovies(query, requestId);
        }, 400);
    }

    async function searchMovies(query, requestId) {
        if (!query) return;

        results.innerHTML = "<p>Vyhledávám v TMDB...</p>";

        try {
            const response = await fetch(
                `/api/search?query=${encodeURIComponent(query)}`
            );

            if (!response.ok) {
                throw new Error("Vyhledávání se nezdařilo.");
            }

            const data = await response.json();

            if (
                requestId !== searchRequestId ||
                query !== searchInput.value.trim()
            ) {
                return;
            }

            const found = (data.results || []).filter(item => {
                if (
                    item.media_type !== "movie" &&
                    item.media_type !== "tv"
                ) {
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

            results.innerHTML = `
                <h3>Výsledky vyhledávání</h3>

                <div class="movie-catalog">
                    ${found.slice(0, 12).map((item, i) => {
                        const title = item.title || item.name || "Bez názvu";
                        const date = item.release_date || item.first_air_date || "";

                        const poster = item.poster_path
                            ? `https://image.tmdb.org/t/p/w342${item.poster_path}`
                            : "";

                        return `
                            <button
                                class="card catalog-card search-result"
                                data-index="${i}"
                                style="text-align:left;"
                            >
                                ${poster
                                    ? `<img src="${poster}" alt="">`
                                    : ""
                                }

                                <strong>${escapeHTML(title)}</strong>
                                <span>${escapeHTML(date.slice(0, 4) || "Rok neznámý")}</span>
                                <span>${item.media_type === "movie" ? "Film" : "Seriál"}</span>
                            </button>
                        `;
                    }).join("")}
                </div>
            `;

            results.querySelectorAll(".search-result").forEach(button => {
                button.addEventListener("click", () => {
                    selectMovie(found[Number(button.dataset.index)]);
                });
            });

        } catch {
            if (requestId !== searchRequestId) return;

            results.innerHTML = `
                <p>Nepodařilo se vyhledávat. Zkontroluj připojení nebo API.</p>
            `;

            showToast("Vyhledávání se nezdařilo.", "error");
        }
    }

    searchInput.addEventListener("input", scheduleMovieSearch);

    searchInput.addEventListener("keydown", event => {
        if (event.key === "Enter") {
            event.preventDefault();
            clearTimeout(searchTimer);

            const query = searchInput.value.trim();
            const requestId = ++searchRequestId;

            if (query) {
                searchMovies(query, requestId);
            }
        }
    });

    /* VÝBĚR FILMU */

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
                    ? `<img src="${poster}" alt="${escapeHTML(title)}">`
                    : ""
                }

                <h3>${escapeHTML(title)}</h3>
                <p>${escapeHTML(date.slice(0, 4) || "Rok neznámý")}</p>
                <p>⭐ ${Number(item.vote_average || 0).toFixed(1)}/10 na TMDB</p>
                <p>${escapeHTML(item.overview || "Popis není k dispozici.")}</p>

                ${type !== "watchlist" ? `
                    <input
                        id="movieRating"
                        type="number"
                        min="1"
                        max="10"
                        placeholder="Tvoje hodnocení 1–10"
                    >
                ` : ""}

                <button id="confirmMovie" class="card">
                    + Přidat do knihovny
                </button>
            </div>
        `;

        document.getElementById("confirmMovie").addEventListener("click", () => {
            const ratingInput = document.getElementById("movieRating");
            let rating;

            if (type !== "watchlist") {
                rating = Number(ratingInput.value);

                if (
                    !Number.isInteger(rating) ||
                    rating < 1 ||
                    rating > 10
                ) {
                    showToast("Zadej hodnocení od 1 do 10.", "warning");
                    return;
                }
            }

            const exists = movieData[type].some(saved =>
                saved.tmdbId === item.id
            );

            if (exists) {
                showToast("Tento titul už v knihovně máš.", "warning");
                return;
            }

            movieData[type].push({
                tmdbId: item.id,
                mediaType: item.media_type,
                title,
                posterPath: item.poster_path,
                releaseDate: date,
                overview: item.overview || "",
                rating,
                voteAverage: item.vote_average || 0,
                genreIds: item.genre_ids || []
            });

            saveMovieData();
            renderMovieList(type);

            selected.innerHTML = "";
            results.innerHTML = "";
            searchInput.value = "";

            showToast("Titul byl úspěšně přidán do knihovny!", "success");
        });
    }

    /* FILTRY A ŘAZENÍ */

    document.getElementById("librarySearch")
        .addEventListener("input", () => renderMovieList(type));

    document.getElementById("genreFilter")
        .addEventListener("change", () => renderMovieList(type));

    document.getElementById("yearFilter")
        .addEventListener("input", () => renderMovieList(type));

    document.getElementById("sortMovies")
        .addEventListener("change", () => renderMovieList(type));

    renderMovieList(type);
}

/* ==================================
   DETAIL FILMU
================================== */

function showMovieDetails(item, type) {
    const poster = item.posterPath
        ? `https://image.tmdb.org/t/p/w500${item.posterPath}`
        : "";

    const year = (item.releaseDate || "").slice(0, 4);

    const genreNames = (item.genreIds || [])
        .map(id => genres[id])
        .filter(Boolean);

    content.innerHTML = `
        <button id="detailBack">← Zpět do knihovny</button>

        <div class="card selected-movie" style="margin-top:20px;">

            ${poster
                ? `<img src="${poster}" alt="${escapeHTML(item.title)}">`
                : ""
            }

            <h2>${escapeHTML(item.title)}</h2>
            <p>${escapeHTML(year || "Rok neznámý")}</p>
            <p>${item.mediaType === "movie" ? "🎬 Film" : "📺 Seriál"}</p>

            ${genreNames.length
                ? `<p>Žánry: ${genreNames.map(escapeHTML).join(", ")}</p>`
                : ""
            }

            ${item.voteAverage
                ? `<p>⭐ Hodnocení TMDB: ${Number(item.voteAverage).toFixed(1)}/10</p>`
                : ""
            }

            ${item.rating
                ? `<p>⭐ Tvoje hodnocení: ${item.rating}/10</p>`
                : ""
            }

            <p style="line-height:1.7;margin-top:15px;">
                ${escapeHTML(item.overview || "Popis není k dispozici.")}
            </p>

            <button id="removeMovie" class="card" style="margin-top:20px;">
                🗑️ Odebrat z knihovny
            </button>
        </div>
    `;

    document.getElementById("detailBack").addEventListener("click", () => {
        const sectionIndex = type === "films" ? 0 : type === "series" ? 1 : 2;
        showMovieLibrary(sectionIndex);
    });

    document.getElementById("removeMovie").addEventListener("click", () => {
        const position = movieData[type].findIndex(saved =>
            saved.tmdbId === item.tmdbId
        );

        if (position !== -1) {
            movieData[type].splice(position, 1);
            saveMovieData();
        }

        showToast("Titul byl odebrán z knihovny.", "success");

        const sectionIndex = type === "films" ? 0 : type === "series" ? 1 : 2;
        showMovieLibrary(sectionIndex);
    });
}

/* ==================================
   VYKRESLENÍ FILMOVÉ KNIHOVNY
================================== */

function renderMovieList(type) {
    const list = document.getElementById("movieList");

    if (!list) return;

    const search = document.getElementById("librarySearch")
        ?.value.trim().toLowerCase() || "";

    const genre = document.getElementById("genreFilter")?.value || "";
    const year = document.getElementById("yearFilter")?.value || "";
    const sort = document.getElementById("sortMovies")?.value || "newest";

    let items = movieData[type].map((item, index) => ({
        ...item,
        originalIndex: index
    }));

    items = items.filter(item => {
        const matchesSearch = item.title.toLowerCase().includes(search);

        const matchesGenre =
            !genre || (item.genreIds || []).includes(Number(genre));

        const matchesYear =
            !year || (item.releaseDate || "").startsWith(year);

        return matchesSearch && matchesGenre && matchesYear;
    });

    if (sort === "title") {
        items.sort((a, b) => a.title.localeCompare(b.title));
    } else if (sort === "rating") {
        items.sort((a, b) => (b.rating || 0) - (a.rating || 0));
    } else if (sort === "year") {
        items.sort((a, b) =>
            (b.releaseDate || "").localeCompare(a.releaseDate || "")
        );
    } else if (sort === "oldest") {
        items.reverse();
    }

    document.getElementById("movieCount").textContent =
        `Zobrazeno ${items.length} z ${movieData[type].length} titulů`;

    if (items.length === 0) {
        list.innerHTML = `
            <p style="margin-top:20px;">
                ${movieData[type].length === 0
                    ? "Zatím tu nic nemáš. Přidej první film nebo seriál!"
                    : "Žádné tituly neodpovídají zvoleným filtrům."
                }
            </p>
        `;

        return;
    }

    list.innerHTML = items.map(item => {
        const poster = item.posterPath
            ? `https://image.tmdb.org/t/p/w342${item.posterPath}`
            : "";

        const year = (item.releaseDate || "").slice(0, 4);

        const genreNames = (item.genreIds || [])
            .map(id => genres[id])
            .filter(Boolean);

        return `
            <div class="card catalog-card">

                <button
                    class="open-movie"
                    data-index="${item.originalIndex}"
                    style="display:block;width:100%;border:0;background:none;color:inherit;text-align:left;cursor:pointer;"
                >

                    ${poster
                        ? `<img src="${poster}" alt="${escapeHTML(item.title)}">`
                        : `<div style="height:220px;display:grid;place-items:center;">🎬</div>`
                    }

                    <strong style="display:block;margin-top:10px;">
                        ${escapeHTML(item.title)}
                    </strong>

                    <span>${escapeHTML(year || "Rok neznámý")}</span>

                    ${item.rating
                        ? `<span style="display:block;">⭐ ${item.rating}/10</span>`
                        : ""
                    }

                    ${genreNames.length
                        ? `<span style="display:block;margin-top:5px;">${escapeHTML(genreNames.slice(0, 2).join(" • "))}</span>`
                        : ""
                    }

                </button>

                <button
                    class="delete-movie"
                    data-index="${item.originalIndex}"
                    style="margin:10px;"
                >
                    🗑️ Odebrat
                </button>
            </div>
        `;
    }).join("");

    list.querySelectorAll(".open-movie").forEach(button => {
        button.addEventListener("click", () => {
            const item = movieData[type][Number(button.dataset.index)];
            showMovieDetails(item, type);
        });
    });

    list.querySelectorAll(".delete-movie").forEach(button => {
        button.addEventListener("click", () => {
            const index = Number(button.dataset.index);

            movieData[type].splice(index, 1);

            saveMovieData();
            renderMovieList(type);

            showToast("Titul byl odebrán z knihovny.", "success");
        });
    });
}

/* ==================================
   SPUŠTĚNÍ NAVIGACE
================================== */

dashboardGrid.querySelectorAll(".area-card").forEach(button => {
    button.addEventListener("click", () => {
        toggleSection(button.dataset.section);
    });
});
