USE moviedb;

-- =========================================
-- 1. Users
-- =========================================

CREATE TABLE Users (
    UserID BIGINT AUTO_INCREMENT,
    Name VARCHAR(255) NOT NULL,
    Email VARCHAR(255) NOT NULL,
    PasswordHash VARCHAR(255) NOT NULL,
    Created_At DATETIME DEFAULT CURRENT_TIMESTAMP,
    DOB DATE,

    CONSTRAINT PK_Users
    PRIMARY KEY (UserID)

) ENGINE = InnoDB;


-- =========================================
-- 2. Admins
-- =========================================

CREATE TABLE Admins (
    AdminID BIGINT AUTO_INCREMENT,
    Name VARCHAR(255) NOT NULL,
    Email VARCHAR(255) NOT NULL,
    PasswordHash VARCHAR(255) NOT NULL,

    CONSTRAINT PK_Admins
    PRIMARY KEY (AdminID)

) ENGINE = InnoDB;


-- =========================================
-- 3. Directors
-- =========================================

CREATE TABLE Directors (
    DirectorID BIGINT AUTO_INCREMENT,
    Name VARCHAR(255) NOT NULL,
    DOB DATE,
    Nationality VARCHAR(100),

    CONSTRAINT PK_Directors
    PRIMARY KEY (DirectorID)

) ENGINE = InnoDB;


-- =========================================
-- 4. Actors
-- =========================================

CREATE TABLE Actors (
    ActorID BIGINT AUTO_INCREMENT,
    Name VARCHAR(255) NOT NULL,
    DOB DATE,
    Nationality VARCHAR(100),

    CONSTRAINT PK_Actors
    PRIMARY KEY (ActorID)

) ENGINE = InnoDB;


-- =========================================
-- 5. Genres
-- =========================================

CREATE TABLE Genres (
    GenreID BIGINT AUTO_INCREMENT,
    GenreName VARCHAR(100) NOT NULL,
    Description TEXT,

    CONSTRAINT PK_Genres
    PRIMARY KEY (GenreID)

) ENGINE = InnoDB;


-- =========================================
-- 6. Movies
-- =========================================

CREATE TABLE Movies (
    MovieID BIGINT AUTO_INCREMENT,
    Title VARCHAR(255) NOT NULL,
    Description TEXT,
    ReleaseDate DATE,
    Duration INT,
    Poster_URL VARCHAR(2048),
    Language VARCHAR(100),
    Country VARCHAR(100),
    DirectorID BIGINT,
    AddedBy_AdminID BIGINT,

    CONSTRAINT PK_Movies
    PRIMARY KEY (MovieID),

    CONSTRAINT FK_Movies_Director
    FOREIGN KEY (DirectorID)
    REFERENCES Directors(DirectorID)
    ON DELETE SET NULL,

    CONSTRAINT FK_Movies_Admin
    FOREIGN KEY (AddedBy_AdminID)
    REFERENCES Admins(AdminID)
    ON DELETE SET NULL

) ENGINE = InnoDB;


-- =========================================
-- 7. Ratings
-- =========================================

CREATE TABLE Ratings (
    RatingID BIGINT AUTO_INCREMENT,
    MovieID BIGINT NOT NULL,
    UserID BIGINT NOT NULL,
    RatingValue DECIMAL(3,1) NOT NULL,
    RatedAt DATETIME DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT PK_Ratings
    PRIMARY KEY (RatingID),

    CONSTRAINT FK_Ratings_Movie
    FOREIGN KEY (MovieID)
    REFERENCES Movies(MovieID)
    ON DELETE CASCADE,

    CONSTRAINT FK_Ratings_User
    FOREIGN KEY (UserID)
    REFERENCES Users(UserID)
    ON DELETE CASCADE

) ENGINE = InnoDB;


-- =========================================
-- 8. Reviews
-- =========================================

CREATE TABLE Reviews (
    ReviewID BIGINT AUTO_INCREMENT,
    MovieID BIGINT NOT NULL,
    UserID BIGINT NOT NULL,
    ReviewText TEXT,
    ReviewAt DATETIME DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT PK_Reviews
    PRIMARY KEY (ReviewID),

    CONSTRAINT FK_Reviews_Movie
    FOREIGN KEY (MovieID)
    REFERENCES Movies(MovieID)
    ON DELETE CASCADE,

    CONSTRAINT FK_Reviews_User
    FOREIGN KEY (UserID)
    REFERENCES Users(UserID)
    ON DELETE CASCADE

) ENGINE = InnoDB;


-- =========================================
-- 9. User_Movie_Lists
-- =========================================

CREATE TABLE User_Movie_Lists (
    UserID BIGINT NOT NULL,
    MovieID BIGINT NOT NULL,
    ListType VARCHAR(100) NOT NULL,
    Added_At DATETIME DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT PK_User_Movie_Lists
    PRIMARY KEY (UserID, MovieID, ListType),

    CONSTRAINT FK_UML_User
    FOREIGN KEY (UserID)
    REFERENCES Users(UserID)
    ON DELETE CASCADE,

    CONSTRAINT FK_UML_Movie
    FOREIGN KEY (MovieID)
    REFERENCES Movies(MovieID)
    ON DELETE CASCADE

) ENGINE = InnoDB;


-- =========================================
-- 10. Movie_Genres
-- =========================================

CREATE TABLE Movie_Genres (
    MovieID BIGINT NOT NULL,
    GenreID BIGINT NOT NULL,

    CONSTRAINT PK_Movie_Genres
    PRIMARY KEY (MovieID, GenreID),

    CONSTRAINT FK_MG_Movie
    FOREIGN KEY (MovieID)
    REFERENCES Movies(MovieID)
    ON DELETE CASCADE,

    CONSTRAINT FK_MG_Genre
    FOREIGN KEY (GenreID)
    REFERENCES Genres(GenreID)
    ON DELETE CASCADE

) ENGINE = InnoDB;


-- =========================================
-- 11. Movie_Actors
-- =========================================

CREATE TABLE Movie_Actors (
    MovieID BIGINT NOT NULL,
    ActorID BIGINT NOT NULL,

    CONSTRAINT PK_Movie_Actors
    PRIMARY KEY (MovieID, ActorID),

    CONSTRAINT FK_MA_Movie
    FOREIGN KEY (MovieID)
    REFERENCES Movies(MovieID)
    ON DELETE CASCADE,

    CONSTRAINT FK_MA_Actor
    FOREIGN KEY (ActorID)
    REFERENCES Actors(ActorID)
    ON DELETE CASCADE

) ENGINE = InnoDB;



-- =========================================
-- 12. Movie_Rating_Summary 
-- =========================================

CREATE TABLE Movie_Rating_Summary (
    MovieID BIGINT NOT NULL,
    TMDB_Avg_Rating DECIMAL(3,2) NULL,
    TMDB_Rating_Count INT NOT NULL DEFAULT 0,
    User_Avg_Rating DECIMAL(3,2) NULL,
    User_Rating_Count INT NOT NULL DEFAULT 0,

    PRIMARY KEY (MovieID),

    CONSTRAINT FK_RatingSummary_Movies
        FOREIGN KEY (MovieID)
        REFERENCES Movies(MovieID)
        ON DELETE CASCADE,

    CONSTRAINT CK_TMDB_Rating
        CHECK (
            TMDB_Avg_Rating IS NULL
            OR TMDB_Avg_Rating BETWEEN 0 AND 10
        ),

    CONSTRAINT CK_User_Avg_Rating
        CHECK (
            User_Avg_Rating IS NULL
            OR User_Avg_Rating BETWEEN 0 AND 10
        )
);

-- =========================================
-- MOVIE_DIRECTORS TABLE
-- =========================================

CREATE TABLE Movie_Directors (
    MovieID BIGINT NOT NULL,
    DirectorID BIGINT NOT NULL,

    PRIMARY KEY (MovieID, DirectorID),

    CONSTRAINT FK_MovieDirectors_Movies
    FOREIGN KEY (MovieID)
    REFERENCES Movies(MovieID)
    ON DELETE CASCADE,

    CONSTRAINT FK_MovieDirectors_Directors
    FOREIGN KEY (DirectorID)
    REFERENCES Directors(DirectorID)
    ON DELETE CASCADE
);