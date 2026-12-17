-- =============================================================================
-- 03_cleaning/02_clean_credits.sql
-- =============================================================================

USE moviedb;

DROP TABLE IF EXISTS clean_credits;

CREATE TABLE clean_credits (
    `cast` MEDIUMTEXT,
    crew MEDIUMTEXT,
    id INT NOT NULL,
    PRIMARY KEY (id)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4;

-- Insert unique movie IDs
-- Duplicate IDs will be ignored automatically

INSERT IGNORE INTO clean_credits (`cast`, crew, id)
SELECT
    `cast`,
    crew,
    CAST(TRIM(id) AS UNSIGNED)
FROM raw_credits
WHERE id IS NOT NULL
  AND TRIM(id) <> ''
  AND TRIM(id) REGEXP '^[0-9]+$';

-- Validation
SELECT
    (SELECT COUNT(*) FROM raw_credits) AS raw_rows,
    (SELECT COUNT(*) FROM clean_credits) AS clean_rows;
