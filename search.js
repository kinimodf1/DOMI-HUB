
export default async function handler(req, res) {
    const query = typeof req.query.query === "string"
        ? req.query.query.trim()
        : "";

    if (!query) {
        return res.status(400).json({
            error: "Chybí název filmu nebo seriálu."
        });
    }

    const apiKey = process.env.TMDB_API_KEY;

    if (!apiKey) {
        return res.status(500).json({
            error: "TMDB API klíč není nastavený."
        });
    }

    try {
        const url = `https://api.themoviedb.org/3/search/multi?api_key=${encodeURIComponent(apiKey)}&query=${encodeURIComponent(query)}&language=cs-CZ`;

        const response = await fetch(url);

        if (!response.ok) {
            return res.status(response.status).json({
                error: "Vyhledávání TMDB se nezdařilo."
            });
        }

        const data = await response.json();

        return res.status(200).json(data);

    } catch {
        return res.status(500).json({
            error: "Chyba při komunikaci s TMDB."
        });
    }
}
