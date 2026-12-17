DESCRIBE movies;

USE moviedb;

-- Add TMDB ID
ALTER TABLE movies
ADD COLUMN TMDB_ID INT NOT NULL UNIQUE;

-- Insert movies
INSERT INTO movies (
    TMDB_ID,
    Title,
    Description,
    ReleaseDate,
    Duration,
    Poster_URL,
    Language,
    Country
)
SELECT
    id,
    title,
    overview,
    release_date,
    ROUND(runtime),
    poster_path,
    original_language,
    NULL
FROM clean_movies_metadata;

-- Verify inserted rows
SELECT COUNT(*) AS total_movies
FROM movies;
