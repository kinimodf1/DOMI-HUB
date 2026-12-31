
export default async function handler(req, res) {
    const { query } = req.query;

    if (!query || !query.trim()) {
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
        const response = await fetch(
            `https://api.themoviedb.org/3/search/multi?query=${encodeURIComponent(query)}&language=cs-CZ`,
            {
                headers: {
                    Authorization: `Bearer ${apiKey}`,
                    accept: "application/json"
                }
            }
        );

        if (!response.ok) {
            return res.status(response.status).json({
                error: "Vyhledávání TMDB se nezdařilo."
            });
        }

        const data = await response.json();

        return res.status(200).json(data);

    } catch (error) {
        return res.status(500).json({
            error: "Chyba při komunikaci s TMDB."
        });
    }
}
