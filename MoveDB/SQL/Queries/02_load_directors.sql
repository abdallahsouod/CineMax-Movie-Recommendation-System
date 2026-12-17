USE Moviedb;

DESCRIBE directors;

ALTER TABLE directors
ADD COLUMN TMDB_Director_ID INT NOT NULL UNIQUE
AFTER DirectorID;

USE moviedb;

-- Step 1: Extract directors from credits
DROP TEMPORARY TABLE IF EXISTS temp_directors;

CREATE TEMPORARY TABLE temp_directors AS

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
    parsed.TMDB_Director_ID,
    parsed.Director_Name

FROM (
    SELECT
        CAST(
            REPLACE(
                REGEXP_SUBSTR(director_data, "'id': [0-9]+"),
                "'id': ",
                ""
            ) AS UNSIGNED
        ) AS TMDB_Director_ID,

        CASE
            WHEN REGEXP_SUBSTR(
                director_data, "'name': '[^']*'"
            ) IS NOT NULL
            THEN TRIM(
                BOTH CHAR(39) FROM
                REPLACE(
                    REGEXP_SUBSTR(director_data, "'name': '[^']*'"),
                    "'name': ",
                    ""
                )
            )

            WHEN REGEXP_SUBSTR(
                director_data, "'name': \"[^\"]*\""
            ) IS NOT NULL
            THEN TRIM(
                BOTH CHAR(34) FROM
                REPLACE(
                    REGEXP_SUBSTR(director_data, "'name': \"[^\"]*\""),
                    "'name': ",
                    ""
                )
            )
        END AS Director_Name

    FROM director_occurrences
    WHERE director_data IS NOT NULL

) AS parsed

WHERE parsed.TMDB_Director_ID IS NOT NULL
  AND parsed.Director_Name IS NOT NULL
  AND parsed.Director_Name <> '';


-- Step 2: Validate extracted directors
SELECT
    COUNT(*) AS total_directors,
    COUNT(DISTINCT TMDB_Director_ID) AS unique_directors,
    SUM(TMDB_Director_ID IS NULL) AS missing_ids,
    SUM(Director_Name IS NULL OR Director_Name = '') AS missing_names
FROM temp_directors;


-- Step 3: Load directors
INSERT IGNORE INTO directors (
    TMDB_Director_ID,
    Name
)
SELECT
    TMDB_Director_ID,
    Director_Name
FROM temp_directors;


-- Step 4: Final validation
SELECT COUNT(*) AS total_loaded_directors
FROM directors;

SELECT *
FROM directors
LIMIT 20;
