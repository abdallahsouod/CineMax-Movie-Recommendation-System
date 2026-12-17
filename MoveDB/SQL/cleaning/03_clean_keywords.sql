-- =============================================================================
-- 03_cleaning/03_clean_keywords.sql
-- =============================================================================

USE moviedb;

DROP TABLE IF EXISTS clean_keywords;

CREATE TABLE clean_keywords (
    id INT NOT NULL,
    keywords MEDIUMTEXT,
    PRIMARY KEY (id)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4;

-- Insert unique movie IDs
INSERT IGNORE INTO clean_keywords (id, keywords)
SELECT
    CAST(TRIM(id) AS UNSIGNED),
    keywords
FROM raw_keywords
WHERE id IS NOT NULL
  AND TRIM(id) <> ''
  AND TRIM(id) REGEXP '^[0-9]+$';

-- Validation
SELECT
    (SELECT COUNT(*) FROM raw_keywords) AS raw_rows,
    (SELECT COUNT(*) FROM clean_keywords) AS clean_rows;
