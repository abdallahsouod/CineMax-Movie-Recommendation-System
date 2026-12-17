USE moviedb;

DROP TABLE IF EXISTS clean_ratings;

CREATE TABLE clean_ratings (
    userId INT UNSIGNED NOT NULL,
    movieId INT UNSIGNED NOT NULL,
    rating DECIMAL(2,1) NOT NULL,
    `timestamp` INT UNSIGNED NOT NULL
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4;

INSERT INTO clean_ratings (
    userId,
    movieId,
    rating,
    `timestamp`
)
SELECT
    CAST(TRIM(userId) AS UNSIGNED),
    CAST(TRIM(movieId) AS UNSIGNED),
    CAST(TRIM(rating) AS DECIMAL(2,1)),
    CAST(TRIM(`timestamp`) AS UNSIGNED)
FROM raw_ratings;

-- Validation
SELECT
    (SELECT COUNT(*) FROM raw_ratings) AS raw_rows,
    (SELECT COUNT(*) FROM clean_ratings) AS clean_rows;

-- Check missing values
SELECT
    SUM(userId IS NULL) AS missing_userId,
    SUM(movieId IS NULL) AS missing_movieId,
    SUM(rating IS NULL) AS missing_rating,
    SUM(`timestamp` IS NULL) AS missing_timestamp
FROM clean_ratings;
