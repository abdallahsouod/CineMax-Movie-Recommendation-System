USE moviedb;

-- =========================================
-- UNIQUE CONSTRAINTS
-- =========================================

ALTER TABLE Users
ADD CONSTRAINT UC_Users_Email
UNIQUE (Email);


ALTER TABLE Admins
ADD CONSTRAINT UC_Admins_Email
UNIQUE (Email);


ALTER TABLE Genres
ADD CONSTRAINT UC_Genres_Name
UNIQUE (GenreName);


ALTER TABLE Ratings
ADD CONSTRAINT UC_Ratings_User_Movie
UNIQUE (MovieID, UserID);


-- =========================================
-- CHECK CONSTRAINTS
-- =========================================

ALTER TABLE Movies
ADD CONSTRAINT CK_Movies_Duration
CHECK (Duration IS NULL OR Duration > 0);


ALTER TABLE Ratings
ADD CONSTRAINT CK_Ratings_Value
CHECK (RatingValue BETWEEN 0 AND 10);


ALTER TABLE User_Movie_Lists
ADD CONSTRAINT CK_ListType
CHECK (
    ListType IN ('Watchlist', 'Favorites', 'Watched')
);


-- =========================================
-- INDEXES
-- =========================================

CREATE INDEX IDX_Movies_Title
ON Movies(Title);


CREATE INDEX IDX_Movies_ReleaseDate
ON Movies(ReleaseDate);


CREATE INDEX IDX_Actors_Name
ON Actors(Name);


CREATE INDEX IDX_Directors_Name
ON Directors(Name);


