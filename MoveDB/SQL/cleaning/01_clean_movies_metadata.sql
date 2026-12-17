SELECT
    COUNT(*) AS total_rows,
    COUNT(DISTINCT id) AS unique_ids,
    SUM(id IS NULL OR TRIM(id) = '') AS empty_ids,
    SUM(title IS NULL OR TRIM(title) = '') AS missing_titles
FROM raw_movies_metadata;

SELECT COUNT(*) AS invalid_ids
FROM raw_movies_metadata
WHERE TRIM(id) NOT REGEXP '^[0-9]+$'
   OR id IS NULL;
   
   
   SELECT id, COUNT(*) AS occurrences
FROM raw_movies_metadata
GROUP BY id
HAVING COUNT(*) > 1
ORDER BY occurrences DESC;

SELECT COUNT(*) AS duplicate_groups
FROM (
    SELECT *
    FROM raw_movies_metadata
    GROUP BY
        adult, belongs_to_collection, budget, genres, homepage,
        id, imdb_id, original_language, original_title, overview,
        popularity, poster_path, production_companies,
        production_countries, release_date, revenue, runtime,
        spoken_languages, status, tagline, title, video,
        vote_average, vote_count
    HAVING COUNT(*) > 1
) AS duplicates;


SELECT
    SUM(budget IS NOT NULL AND TRIM(budget) <> ''
        AND TRIM(budget) NOT REGEXP '^[0-9]+$') AS invalid_budget,

    SUM(revenue IS NOT NULL AND TRIM(revenue) <> ''
        AND TRIM(revenue) NOT REGEXP '^[0-9]+$') AS invalid_revenue,

    SUM(runtime IS NOT NULL AND TRIM(runtime) <> ''
        AND TRIM(runtime) NOT REGEXP '^[0-9]+([.][0-9]+)?$') AS invalid_runtime,

    SUM(vote_average IS NOT NULL AND TRIM(vote_average) <> ''
        AND TRIM(vote_average) NOT REGEXP '^[0-9]+([.][0-9]+)?$') AS invalid_vote_average,

    SUM(vote_count IS NOT NULL AND TRIM(vote_count) <> ''
        AND TRIM(vote_count) NOT REGEXP '^[0-9]+$') AS invalid_vote_count
FROM raw_movies_metadata;


SELECT release_date
FROM raw_movies_metadata
WHERE release_date IS NOT NULL
  AND TRIM(release_date) <> ''
  AND STR_TO_DATE(TRIM(release_date), '%Y-%m-%d') IS NULL
LIMIT 20;


SELECT adult, COUNT(*)
FROM raw_movies_metadata
GROUP BY adult;

SELECT video, COUNT(*)
FROM raw_movies_metadata
GROUP BY video;



-- =============================================================================
-- 03_cleaning/01_clean_movies_metadata.sql
-- Cleans raw_movies_metadata -> clean_movies_metadata
-- =============================================================================

USE moviedb;

SET SQL_SAFE_UPDATES = 0;

-- 1. Numeric validation pattern
SET @re_num =
    _utf8mb4'^[+-]?([0-9]+[.]?[0-9]*|[.][0-9]+)([eE][+-]?[0-9]+)?$'
    COLLATE utf8mb4_0900_ai_ci;


-- 2. Drop old clean table
DROP TABLE IF EXISTS clean_movies_metadata;


-- 3. Create clean table
CREATE TABLE clean_movies_metadata (
    adult                 TINYINT(1)    NULL,
    belongs_to_collection TEXT          NULL,
    budget                BIGINT        NULL,
    genres                TEXT          NULL,
    homepage              TEXT          NULL,
    id                    INT           NOT NULL,
    imdb_id               VARCHAR(20)   NULL,
    original_language     VARCHAR(20)   NULL,
    original_title        VARCHAR(500)  NULL,
    overview              TEXT          NULL,
    popularity            DOUBLE        NULL,
    poster_path           VARCHAR(255)  NULL,
    production_companies  TEXT          NULL,
    production_countries  TEXT          NULL,
    release_date          DATE          NULL,
    revenue               BIGINT        NULL,
    runtime               DECIMAL(8,2)  NULL,
    spoken_languages      TEXT          NULL,
    status                VARCHAR(50)   NULL,
    tagline               TEXT          NULL,
    title                 VARCHAR(500)  NULL,
    vote_average          DECIMAL(4,2)  NULL,
    vote_count            INT           NULL,

    PRIMARY KEY (id)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4;


-- 4. Start transaction
START TRANSACTION;


-- 5. Clean and transform raw data
INSERT INTO clean_movies_metadata (
    adult,
    belongs_to_collection,
    budget,
    genres,
    homepage,
    id,
    imdb_id,
    original_language,
    original_title,
    overview,
    popularity,
    poster_path,
    production_companies,
    production_countries,
    release_date,
    revenue,
    runtime,
    spoken_languages,
    status,
    tagline,
    title,
    vote_average,
    vote_count
)

SELECT

    -- Adult
    CASE
        WHEN BINARY LOWER(TRIM(adult)) = BINARY 'true' THEN 1
        WHEN BINARY LOWER(TRIM(adult)) = BINARY 'false' THEN 0
        ELSE NULL
    END,

    -- Collection
    NULLIF(TRIM(belongs_to_collection), ''),

    -- Budget: convert zero to NULL
    CASE
        WHEN TRIM(budget) COLLATE utf8mb4_0900_ai_ci REGEXP @re_num
             AND CAST(TRIM(budget) AS DECIMAL(20,2)) <> 0
        THEN CAST(TRIM(budget) AS SIGNED)
        ELSE NULL
    END,

    -- Genres
    NULLIF(TRIM(genres), ''),

    -- Homepage
    NULLIF(TRIM(homepage), ''),

    -- Movie ID
    CAST(TRIM(id) AS UNSIGNED),

    -- IMDb ID
    NULLIF(TRIM(imdb_id), ''),

    -- Original language
    NULLIF(TRIM(original_language), ''),

    -- Original title
    NULLIF(TRIM(original_title), ''),

    -- Overview
    NULLIF(TRIM(overview), ''),

    -- Popularity
    CASE
        WHEN TRIM(popularity) COLLATE utf8mb4_0900_ai_ci REGEXP @re_num
        THEN CAST(TRIM(popularity) AS DOUBLE)
        ELSE NULL
    END,

    -- Poster path
    NULLIF(TRIM(poster_path), ''),

    -- Production companies
    NULLIF(TRIM(production_companies), ''),

    -- Production countries
    NULLIF(TRIM(production_countries), ''),

    -- Release date: handle empty values
    STR_TO_DATE(
        NULLIF(TRIM(release_date), ''),
        '%Y-%m-%d'
    ),

    -- Revenue: convert zero to NULL
    CASE
        WHEN TRIM(revenue) COLLATE utf8mb4_0900_ai_ci REGEXP @re_num
             AND CAST(TRIM(revenue) AS DECIMAL(20,2)) <> 0
        THEN CAST(TRIM(revenue) AS SIGNED)
        ELSE NULL
    END,

    -- Runtime: convert zero to NULL
    CASE
        WHEN TRIM(runtime) COLLATE utf8mb4_0900_ai_ci REGEXP @re_num
             AND CAST(TRIM(runtime) AS DECIMAL(20,2)) <> 0
        THEN CAST(TRIM(runtime) AS DECIMAL(8,2))
        ELSE NULL
    END,

    -- Spoken languages
    NULLIF(TRIM(spoken_languages), ''),

    -- Status
    NULLIF(TRIM(status), ''),

    -- Tagline
    NULLIF(TRIM(tagline), ''),

    -- Title
    NULLIF(TRIM(title), ''),

    -- Vote average
    CASE
        WHEN TRIM(vote_average) COLLATE utf8mb4_0900_ai_ci REGEXP @re_num
        THEN CAST(TRIM(vote_average) AS DECIMAL(4,2))
        ELSE NULL
    END,

    -- Vote count
    CASE
        WHEN TRIM(vote_count) COLLATE utf8mb4_0900_ai_ci REGEXP @re_num
        THEN CAST(TRIM(vote_count) AS SIGNED)
        ELSE NULL
    END

FROM raw_movies_metadata;


-- 6. Commit transaction
COMMIT;


-- 7. Final validation

-- Compare raw and clean row counts
SELECT
    (SELECT COUNT(*) FROM raw_movies_metadata) AS raw_rows,
    (SELECT COUNT(*) FROM clean_movies_metadata) AS clean_rows;


-- Check important NULL values
SELECT
    SUM(budget IS NULL) AS null_budget,
    SUM(revenue IS NULL) AS null_revenue,
    SUM(runtime IS NULL) AS null_runtime,
    SUM(title IS NULL) AS null_titles,
    SUM(release_date IS NULL) AS null_release_dates
FROM clean_movies_metadata;


-- Check duplicate IDs
SELECT
    id,
    COUNT(*) AS duplicate_count
FROM clean_movies_metadata
GROUP BY id
HAVING COUNT(*) > 1;


-- Check final table structure
DESCRIBE clean_movies_metadata;
