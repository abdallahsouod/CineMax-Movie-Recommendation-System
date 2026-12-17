USE moviedb;

-- =========================================
-- STEP 1: Extract Movie-Director Relationships
-- =========================================

DROP TEMPORARY TABLE IF EXISTS temp_movie_directors;

CREATE TEMPORARY TABLE temp_movie_directors AS

WITH RECURSIVE director_occurrences AS (

    SELECT
        c.id AS TMDB_ID,
        c.crew,
        1 AS occurrence,
        REGEXP_SUBSTR(
            c.crew,
            "\\{[^}]*'job': 'Director'[^}]*\\}",
            1, 1
        ) AS director_data

    FROM clean_credits AS c
    JOIN movies AS m
        ON m.TMDB_ID = c.id

    WHERE c.crew LIKE '%Director%'

    UNION ALL

    SELECT
        TMDB_ID,
        crew,
        occurrence + 1,
        REGEXP_SUBSTR(
            crew,
            "\\{[^}]*'job': 'Director'[^}]*\\}",
            1, occurrence + 1
        )

    FROM director_occurrences
    WHERE director_data IS NOT NULL
)

SELECT DISTINCT
    m.MovieID,
    d.DirectorID

FROM director_occurrences AS x

JOIN movies AS m
    ON m.TMDB_ID = x.TMDB_ID

JOIN directors AS d
    ON d.TMDB_Director_ID =
       CAST(
           REPLACE(
               REGEXP_SUBSTR(x.director_data, "'id': [0-9]+"),
               "'id': ",
               ""
           ) AS UNSIGNED
       )

WHERE x.director_data IS NOT NULL;


-- =========================================
-- STEP 2: Check Missing Directors
-- =========================================

WITH RECURSIVE director_occurrences AS (

    SELECT
        c.id AS TMDB_ID,
        c.crew,
        1 AS occurrence,
        REGEXP_SUBSTR(
            c.crew,
            "\\{[^}]*'job': 'Director'[^}]*\\}",
            1, 1
        ) AS director_data

    FROM clean_credits AS c
    JOIN movies AS m
        ON m.TMDB_ID = c.id

    WHERE c.crew LIKE '%Director%'

    UNION ALL

    SELECT
        TMDB_ID,
        crew,
        occurrence + 1,
        REGEXP_SUBSTR(
            crew,
            "\\{[^}]*'job': 'Director'[^}]*\\}",
            1, occurrence + 1
        )

    FROM director_occurrences
    WHERE director_data IS NOT NULL
)

SELECT DISTINCT
    x.TMDB_ID,
    REGEXP_SUBSTR(
        x.director_data,
        "'id': [0-9]+"
    ) AS TMDB_Director_ID

FROM director_occurrences AS x

LEFT JOIN directors AS d
    ON d.TMDB_Director_ID =
       CAST(
           REPLACE(
               REGEXP_SUBSTR(x.director_data, "'id': [0-9]+"),
               "'id': ",
               ""
           ) AS UNSIGNED
       )

WHERE x.director_data IS NOT NULL
  AND d.DirectorID IS NULL;


-- =========================================
-- STEP 3: Load Relationships
-- =========================================

INSERT INTO Movie_Directors (
    MovieID,
    DirectorID
)

SELECT
    t.MovieID,
    t.DirectorID

FROM temp_movie_directors AS t

WHERE NOT EXISTS (
    SELECT 1
    FROM Movie_Directors AS md
    WHERE md.MovieID = t.MovieID
      AND md.DirectorID = t.DirectorID
);


-- =========================================
-- STEP 4: Validate Loaded Relationships
-- =========================================

SELECT
    COUNT(*) AS Total_Relationships,
    COUNT(DISTINCT MovieID) AS Movies_With_Directors,
    COUNT(DISTINCT DirectorID) AS Directors_Linked

FROM Movie_Directors;


-- =========================================
-- STEP 5: Check Duplicate Relationships
-- =========================================

SELECT
    MovieID,
    DirectorID,
    COUNT(*) AS Duplicate_Count

FROM Movie_Directors

GROUP BY MovieID, DirectorID

HAVING COUNT(*) > 1;
