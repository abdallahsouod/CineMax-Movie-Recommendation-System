USE moviedb;

DROP TABLE IF EXISTS clean_links;

CREATE TABLE clean_links (
    movieId INT NOT NULL,
    imdbId VARCHAR(20) NOT NULL,
    tmdbId INT NULL,
    PRIMARY KEY (movieId)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4;

INSERT INTO clean_links (movieId, imdbId, tmdbId)
SELECT
    CAST(TRIM(movieId) AS UNSIGNED),
    TRIM(imdbId),
    CASE
        WHEN TRIM(tmdbId) REGEXP '^[0-9]+$'
        THEN CAST(TRIM(tmdbId) AS UNSIGNED)
        ELSE NULL
    END
FROM raw_links
WHERE TRIM(movieId) REGEXP '^[0-9]+$'
  AND TRIM(imdbId) REGEXP '^[0-9]+$';

SELECT
    (SELECT COUNT(*) FROM raw_links) AS raw_rows,
    (SELECT COUNT(*) FROM clean_links) AS clean_rows,
    (SELECT COUNT(*) FROM clean_links WHERE tmdbId IS NULL) AS missing_tmdb;
