USE moviedb;

-- =========================================
-- STEP 1: Extract Movie-Actor Relationships
-- =========================================

DROP TEMPORARY TABLE IF EXISTS temp_movie_actors;

CREATE TEMPORARY TABLE temp_movie_actors AS

WITH RECURSIVE actor_occurrences AS (

    SELECT
        c.id AS TMDB_ID,
        c.`cast`,
        1 AS occurrence,
        REGEXP_SUBSTR(
            c.`cast`,
            "\\{[^}]*'cast_id': [^}]*\\}",
            1, 1
        ) AS actor_data

    FROM clean_credits AS c
    JOIN movies AS m
        ON m.TMDB_ID = c.id

    WHERE c.`cast` LIKE '%cast_id%'

    UNION ALL

    SELECT
        TMDB_ID,
        `cast`,
        occurrence + 1,
        REGEXP_SUBSTR(
            `cast`,
            "\\{[^}]*'cast_id': [^}]*\\}",
            1, occurrence + 1
        )

    FROM actor_occurrences
    WHERE actor_data IS NOT NULL
)

SELECT DISTINCT
    m.MovieID,
    a.ActorID

FROM actor_occurrences AS x

JOIN movies AS m
    ON m.TMDB_ID = x.TMDB_ID

JOIN actors AS a
    ON a.TMDB_Actor_ID =
       CAST(
           REPLACE(
               REGEXP_SUBSTR(x.actor_data, "'id': [0-9]+"),
               "'id': ",
               ""
           ) AS UNSIGNED
       )

WHERE x.actor_data IS NOT NULL;


-- =========================================
-- STEP 2: Check Missing Actors
-- =========================================

WITH RECURSIVE actor_occurrences AS (

    SELECT
        c.id AS TMDB_ID,
        c.`cast`,
        1 AS occurrence,
        REGEXP_SUBSTR(
            c.`cast`,
            "\\{[^}]*'cast_id': [^}]*\\}",
            1, 1
        ) AS actor_data

    FROM clean_credits AS c
    JOIN movies AS m
        ON m.TMDB_ID = c.id

    WHERE c.`cast` LIKE '%cast_id%'

    UNION ALL

    SELECT
        TMDB_ID,
        `cast`,
        occurrence + 1,
        REGEXP_SUBSTR(
            `cast`,
            "\\{[^}]*'cast_id': [^}]*\\}",
            1, occurrence + 1
        )

    FROM actor_occurrences
    WHERE actor_data IS NOT NULL
)

SELECT DISTINCT
    x.TMDB_ID,
    REGEXP_SUBSTR(
        x.actor_data,
        "'id': [0-9]+"
    ) AS TMDB_Actor_ID

FROM actor_occurrences AS x

LEFT JOIN actors AS a
    ON a.TMDB_Actor_ID =
       CAST(
           REPLACE(
               REGEXP_SUBSTR(x.actor_data, "'id': [0-9]+"),
               "'id': ",
               ""
           ) AS UNSIGNED
       )

WHERE x.actor_data IS NOT NULL
  AND a.ActorID IS NULL;


-- =========================================
-- STEP 3: Load Relationships
-- =========================================

INSERT INTO Movie_Actors (
    MovieID,
    ActorID
)

SELECT
    t.MovieID,
    t.ActorID

FROM temp_movie_actors AS t

WHERE NOT EXISTS (
    SELECT 1
    FROM Movie_Actors AS ma
    WHERE ma.MovieID = t.MovieID
      AND ma.ActorID = t.ActorID
);


-- =========================================
-- STEP 4: Validate Loaded Relationships
-- =========================================

SELECT
    COUNT(*) AS Total_Relationships,
    COUNT(DISTINCT MovieID) AS Movies_With_Actors,
    COUNT(DISTINCT ActorID) AS Actors_Linked

FROM Movie_Actors;


-- =========================================
-- STEP 5: Check Duplicate Relationships
-- =========================================

SELECT
    MovieID,
    ActorID,
    COUNT(*) AS Duplicate_Count

FROM Movie_Actors

GROUP BY MovieID, ActorID

HAVING COUNT(*) > 1;
