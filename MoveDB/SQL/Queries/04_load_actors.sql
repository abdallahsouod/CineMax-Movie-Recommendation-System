USE moviedb;

ALTER TABLE actors
ADD COLUMN TMDB_Actor_ID INT NOT NULL UNIQUE
AFTER ActorID;


USE moviedb;

-- =========================================
-- STEP 1: Extract Actors from Clean Credits
-- =========================================

DROP TEMPORARY TABLE IF EXISTS temp_actors;

CREATE TEMPORARY TABLE temp_actors AS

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
),

parsed_actors AS (

    SELECT
        CAST(
            REPLACE(
                REGEXP_SUBSTR(actor_data, "'id': [0-9]+"),
                "'id': ",
                ""
            ) AS UNSIGNED
        ) AS TMDB_Actor_ID,

        CASE
            WHEN REGEXP_SUBSTR(
                actor_data, "'name': '[^']*'"
            ) IS NOT NULL
            THEN TRIM(
                BOTH CHAR(39) FROM
                REPLACE(
                    REGEXP_SUBSTR(actor_data, "'name': '[^']*'"),
                    "'name': ",
                    ""
                )
            )

            WHEN REGEXP_SUBSTR(
                actor_data, "'name': \"[^\"]*\""
            ) IS NOT NULL
            THEN TRIM(
                BOTH CHAR(34) FROM
                REPLACE(
                    REGEXP_SUBSTR(actor_data, "'name': \"[^\"]*\""),
                    "'name': ",
                    ""
                )
            )
        END AS Actor_Name

    FROM actor_occurrences
    WHERE actor_data IS NOT NULL
)

SELECT
    TMDB_Actor_ID,
    MAX(Actor_Name) AS Actor_Name

FROM parsed_actors

WHERE TMDB_Actor_ID IS NOT NULL
  AND Actor_Name IS NOT NULL
  AND Actor_Name <> ''

GROUP BY TMDB_Actor_ID;


-- =========================================
-- STEP 2: Validate Extracted Actors
-- =========================================

SELECT
    COUNT(*) AS Total_Actors,
    COUNT(DISTINCT TMDB_Actor_ID) AS Unique_Actors,
    SUM(TMDB_Actor_ID IS NULL) AS Missing_IDs,
    SUM(Actor_Name IS NULL OR Actor_Name = '') AS Missing_Names
FROM temp_actors;


-- =========================================
-- STEP 3: Load Actors into Actors Table
-- =========================================

INSERT IGNORE INTO actors (
    TMDB_Actor_ID,
    Name
)

SELECT
    TMDB_Actor_ID,
    Actor_Name

FROM temp_actors;


-- =========================================
-- STEP 4: Final Validation
-- =========================================

SELECT COUNT(*) AS Total_Loaded_Actors
FROM actors;

SELECT *
FROM actors
LIMIT 20;

