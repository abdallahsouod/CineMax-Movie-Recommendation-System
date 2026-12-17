USE Moviedb;

-- =========================================
-- STEP 1: Add TMDB Genre ID
-- Run this ALTER statement only once.
-- =========================================

ALTER TABLE Genres
ADD COLUMN TMDB_Genre_ID INT NOT NULL UNIQUE
AFTER GenreID;


-- =========================================
-- STEP 2: Extract and Load Genres
-- =========================================

INSERT INTO Genres (
    TMDB_Genre_ID,
    GenreName,
    Description
)

SELECT
    x.TMDB_Genre_ID,
    MAX(x.GenreName),
    NULL

FROM (
    SELECT
        jt.genre_id AS TMDB_Genre_ID,
        jt.genre_name AS GenreName

    FROM clean_movies_metadata AS cm

    JOIN movies AS m
        ON m.TMDB_ID = cm.id

    CROSS JOIN JSON_TABLE(
        cm.genres,
        '$[*]' COLUMNS (
            genre_id INT PATH '$.id',
            genre_name VARCHAR(100) PATH '$.name'
        )
    ) AS jt

    WHERE cm.genres IS NOT NULL
      AND cm.genres <> '[]'

) AS x

GROUP BY x.TMDB_Genre_ID

HAVING x.TMDB_Genre_ID IS NOT NULL;


-- =========================================
-- STEP 3: Final Validation
-- =========================================

SELECT
    COUNT(*) AS Total_Genres,
    COUNT(DISTINCT TMDB_Genre_ID) AS Unique_TMDB_Genres,
    COUNT(DISTINCT GenreName) AS Unique_Genre_Names

FROM Genres;


-- Display Loaded Genres

SELECT *
FROM Genres
ORDER BY GenreID;