USE moviedb;

-- Clear raw tables before reloading
TRUNCATE TABLE raw_movies_metadata;
TRUNCATE TABLE raw_credits;
TRUNCATE TABLE raw_keywords;
TRUNCATE TABLE raw_links;
TRUNCATE TABLE raw_ratings;

SET GLOBAL local_infile = 1;

-- =========================================
-- 1. Load Movies Metadata
-- =========================================

LOAD DATA LOCAL INFILE 'C:/Users/HP/OneDrive/Desktop/moveDBProject/MoveDB/data/movies_metadata_updated_fixed.csv'
INTO TABLE raw_movies_metadata
FIELDS TERMINATED BY ','
ENCLOSED BY '"'
ESCAPED BY '"'
LINES TERMINATED BY '\n'
IGNORE 1 ROWS;


-- =========================================
-- 2. Load Credits
-- =========================================

LOAD DATA LOCAL INFILE 'C:/Users/HP/OneDrive/Desktop/moveDBProject/MoveDB/data/credits.csv'
INTO TABLE raw_credits
FIELDS TERMINATED BY ','
ENCLOSED BY '"'
ESCAPED BY '"'
LINES TERMINATED BY '\n'
IGNORE 1 ROWS;


-- =========================================
-- 3. Load Keywords
-- =========================================

LOAD DATA LOCAL INFILE 'C:/Users/HP/OneDrive/Desktop/moveDBProject/MoveDB/data/keywords.csv'
INTO TABLE raw_keywords
FIELDS TERMINATED BY ','
ENCLOSED BY '"'
ESCAPED BY '"'
LINES TERMINATED BY '\n'
IGNORE 1 ROWS;


-- =========================================
-- 4. Load Links Small
-- =========================================

LOAD DATA LOCAL INFILE 'C:/Users/HP/OneDrive/Desktop/moveDBProject/MoveDB/data/links_small.csv'
INTO TABLE raw_links
FIELDS TERMINATED BY ','
ENCLOSED BY '"'
ESCAPED BY '"'
LINES TERMINATED BY '\n'
IGNORE 1 ROWS;


-- =========================================
-- 5. Load Ratings Small
-- =========================================

LOAD DATA LOCAL INFILE 'C:/Users/HP/OneDrive/Desktop/moveDBProject/MoveDB/data/ratings_small.csv'
INTO TABLE raw_ratings
FIELDS TERMINATED BY ','
ENCLOSED BY '"'
ESCAPED BY '"'
LINES TERMINATED BY '\n'
IGNORE 1 ROWS;

