USE moviedb;

-- =========================================
-- 1. Raw Movies Metadata
-- Source: movies_metadata_updated_fixed.csv
-- =========================================

CREATE TABLE IF NOT EXISTS raw_movies_metadata (
    adult VARCHAR(20),
    belongs_to_collection LONGTEXT,
    budget VARCHAR(100),
    genres LONGTEXT,
    homepage TEXT,
    id VARCHAR(100),
    imdb_id VARCHAR(100),
    original_language VARCHAR(50),
    original_title TEXT,
    overview LONGTEXT,
    popularity VARCHAR(100),
    poster_path TEXT,
    production_companies LONGTEXT,
    production_countries LONGTEXT,
    release_date VARCHAR(100),
    revenue VARCHAR(100),
    runtime VARCHAR(100),
    spoken_languages LONGTEXT,
    status VARCHAR(100),
    tagline TEXT,
    title TEXT,
    video VARCHAR(20),
    vote_average VARCHAR(100),
    vote_count VARCHAR(100)
);

-- =========================================
-- 2. Raw Credits
-- Source: credits.csv
-- =========================================

CREATE TABLE IF NOT EXISTS raw_credits (
    cast LONGTEXT,
    crew LONGTEXT,
    id VARCHAR(100)
);

-- =========================================
-- 3. Raw Keywords
-- Source: keywords.csv
-- =========================================

CREATE TABLE IF NOT EXISTS raw_keywords (
    id VARCHAR(100),
    keywords LONGTEXT
);

-- =========================================
-- 4. Raw Links
-- Source: links_small.csv
-- =========================================

CREATE TABLE IF NOT EXISTS raw_links (
    movieId VARCHAR(100),
    imdbId VARCHAR(100),
    tmdbId VARCHAR(100)
);

-- =========================================
-- 5. Raw Ratings
-- Source: ratings_small.csv
-- =========================================

CREATE TABLE IF NOT EXISTS raw_ratings (
    userId VARCHAR(100),
    movieId VARCHAR(100),
    rating VARCHAR(100),
    timestamp VARCHAR(100)
);