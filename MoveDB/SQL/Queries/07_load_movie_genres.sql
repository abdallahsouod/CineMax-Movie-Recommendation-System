USE Moviedb;

-- =========================================
-- STEP 1: Extract Movie-Genre Relationships
-- =========================================

DROP TEMPORARY TABLE IF EXISTS temp_movie_genres;

CREATE TEMPORARY TABLE temp_movie_genres AS

SELECT DISTINCT
    m.MovieID,
    g.GenreID

FROM clean_movies_metadata AS cm

JOIN movies AS m
    ON m.TMDB_ID = cm.id

CROSS JOIN JSON_TABLE(
    cm.genres,
    '$[*]' COLUMNS (
        TMDB_Genre_ID INT PATH '$.id'
    )
) AS jt

JOIN Genres AS g
    ON g.TMDB_Genre_ID = jt.TMDB_Genre_ID

WHERE cm.genres IS NOT NULL
  AND cm.genres <> '[]';


-- =========================================
-- STEP 2: Load Relationships
-- =========================================

INSERT INTO Movie_Genres (MovieID, GenreID)

SELECT
    t.MovieID,
    t.GenreID

FROM temp_movie_genres AS t

WHERE NOT EXISTS (
    SELECT 1
    FROM Movie_Genres AS mg
    WHERE mg.MovieID = t.MovieID
      AND mg.GenreID = t.GenreID
);


-- =========================================
-- STEP 3: Final Validation
-- =========================================

SELECT
    COUNT(*) AS Total_Relationships,
    COUNT(DISTINCT MovieID) AS Movies_With_Genres,
    COUNT(DISTINCT GenreID) AS Genres_Used

FROM Movie_Genres;


-- =========================================
-- STEP 4: Check Duplicate Relationships
-- =========================================

SELECT
    MovieID,
    GenreID,
    COUNT(*) AS Duplicate_Count

FROM Movie_Genres

GROUP BY MovieID, GenreID

HAVING COUNT(*) > 1;


-- =========================================
-- STEP 5: Check Missing Genre References
-- =========================================

SELECT COUNT(*) AS Missing_Genres

FROM Movie_Genres AS mg

LEFT JOIN Genres AS g
    ON mg.GenreID = g.GenreID

WHERE g.GenreID IS NULL;