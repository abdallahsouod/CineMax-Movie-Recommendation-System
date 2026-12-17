USE moviedb;

-- =========================================
-- STEP 1: Load TMDB Rating Summary
-- =========================================

ALTER TABLE Movie_Rating_Summary
MODIFY COLUMN TMDB_Avg_Rating DECIMAL(4,2) NULL;

INSERT INTO Movie_Rating_Summary (
    MovieID,
    TMDB_Avg_Rating,
    TMDB_Rating_Count
)

SELECT
    m.MovieID,
    c.vote_average,
    COALESCE(c.vote_count, 0)

FROM Movies AS m

JOIN clean_movies_metadata AS c
    ON m.TMDB_ID = c.id

WHERE NOT EXISTS (
    SELECT 1
    FROM Movie_Rating_Summary AS s
    WHERE s.MovieID = m.MovieID
);


-- =========================================
-- STEP 2: Final Validation
-- =========================================

SELECT
    COUNT(*) AS Total_Movies_With_Rating_Summary,
    SUM(TMDB_Rating_Count) AS Total_TMDB_Votes,
    AVG(TMDB_Avg_Rating) AS Overall_Average_Rating

FROM Movie_Rating_Summary;


-- =========================================
-- STEP 3: Check Missing Movie References
-- =========================================

SELECT COUNT(*) AS Missing_Movies

FROM Movie_Rating_Summary AS s

LEFT JOIN Movies AS m
    ON s.MovieID = m.MovieID

WHERE m.MovieID IS NULL;


-- =========================================
-- STEP 4: Check Duplicate Movie Summaries
-- =========================================

SELECT
    MovieID,
    COUNT(*) AS Duplicate_Count

FROM Movie_Rating_Summary

GROUP BY MovieID

HAVING COUNT(*) > 1;


