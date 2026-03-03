using System.Data;
using Dapper;
using Microsoft.Data.SqlClient;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Logging;

namespace ArkPedia.Api.Services.Implementations;

public class DatabaseInitializer
{
    private readonly IConfiguration _configuration;
    private readonly ILogger<DatabaseInitializer> _logger;
    private readonly string _connectionString;

    public DatabaseInitializer(IConfiguration configuration, ILogger<DatabaseInitializer> logger)
    {
        _configuration = configuration;
        _logger = logger;
        _connectionString = _configuration.GetConnectionString("DefaultConnection") 
                            ?? throw new InvalidOperationException("DefaultConnection not found");
    }

    public void Initialize()
    {
        Console.WriteLine("🔧 DatabaseInitializer.Initialize() STARTED");
        _logger.LogInformation("🔧 DatabaseInitializer.Initialize() STARTED");
        
        try
        {
            EnsureDatabaseExists();
            EnsureTablesExist();
            SeedData();
            
            Console.WriteLine("✅ DatabaseInitializer.Initialize() COMPLETED SUCCESSFULLY");
            _logger.LogInformation("✅ DatabaseInitializer.Initialize() COMPLETED SUCCESSFULLY");
        }
        catch (Exception ex)
        {
            Console.WriteLine($"❌ CRITICAL: DatabaseInitializer FAILED: {ex.Message}");
            if (ex.InnerException != null) Console.WriteLine($"   Inner Exception: {ex.InnerException.Message}");
            _logger.LogCritical(ex, "CRITICAL: Database initialization failed. The application will not function correctly.");
            throw;
        }
    }

    private void EnsureDatabaseExists()
    {
        Console.WriteLine("🔍 Checking if database exists...");
        var updatedConnString = new SqlConnectionStringBuilder(_connectionString);
        var databaseName = updatedConnString.InitialCatalog;
        
        // Connect to master to check/create DB
        updatedConnString.InitialCatalog = "master";
        
        using var connection = new SqlConnection(updatedConnString.ConnectionString);
        connection.Open();

        var checkDbQuery = "SELECT COUNT(*) FROM sys.databases WHERE name = @name";
        using var command = connection.CreateCommand();
        command.CommandText = checkDbQuery;
        command.Parameters.AddWithValue("@name", databaseName);
        
        var result = (int)command.ExecuteScalar();

        if (result == 0)
        {
            Console.WriteLine($"📦 Database {databaseName} does not exist. Creating...");
            _logger.LogInformation("Database {DatabaseName} does not exist. Creating...", databaseName);
            command.CommandText = $"CREATE DATABASE [{databaseName}]";
            command.Parameters.Clear();
            command.ExecuteNonQuery();
            Console.WriteLine($"✅ Database {databaseName} created successfully.");
            _logger.LogInformation("Database {DatabaseName} created successfully.", databaseName);
        }
        else
        {
            Console.WriteLine($"✅ Database {databaseName} already exists.");
            _logger.LogInformation("Database {DatabaseName} already exists.", databaseName);
        }

        // Ensure current Windows user has access to the database
        try
        {
            var currentUser = System.Security.Principal.WindowsIdentity.GetCurrent().Name;
            Console.WriteLine($"🔐 Ensuring database access for user: {currentUser}");
            
            var grantAccessSql = $@"
                USE [{databaseName}];
                IF NOT EXISTS (SELECT * FROM sys.database_principals WHERE name = '{currentUser}')
                BEGIN
                    CREATE USER [{currentUser}] FOR LOGIN [{currentUser}];
                    ALTER ROLE db_owner ADD MEMBER [{currentUser}];
                END";
            
            command.CommandText = grantAccessSql;
            command.Parameters.Clear();
            command.ExecuteNonQuery();
            Console.WriteLine($"✅ Database access granted for {currentUser}");
        }
        catch (Exception ex)
        {
            Console.WriteLine($"⚠️ Could not auto-grant DB access (may already exist): {ex.Message}");
        }
    }

    private void EnsureTablesExist()
    {
        using var connection = new SqlConnection(_connectionString);
        connection.Open();

        var tableScripts = new Dictionary<string, string>
        {
            { "Projects", @"
                IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'Projects')
                BEGIN
                    CREATE TABLE Projects (
                        Id NVARCHAR(450) PRIMARY KEY,
                        Title NVARCHAR(200) NOT NULL,
                        Category NVARCHAR(100) NOT NULL,
                        Subcategory NVARCHAR(100) NOT NULL,
                        Description NVARCHAR(MAX),
                        PlotSize NVARCHAR(100),
                        Floors INT,
                        Facing NVARCHAR(50),
                        Style NVARCHAR(50),
                        MainImage NVARCHAR(MAX),
                        FloorPlanImages NVARCHAR(MAX), 
                        Elevation3DImages NVARCHAR(MAX),
                        FloorPlan3DImages NVARCHAR(MAX),
                        InteriorImages NVARCHAR(MAX),
                        SiteViewImages NVARCHAR(MAX),
                        IsFeatured BIT DEFAULT 0,
                        IsTrending BIT DEFAULT 0,
                        IsLoved BIT DEFAULT 0,
                        IsInterior BIT DEFAULT 0,
                        IsVisibleToUser BIT DEFAULT 1,
                        Code NVARCHAR(50),
                        CreatedAt DATETIME DEFAULT GETUTCDATE()
                    )
                END" 
            },
            { "Pricing", @"
                IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'Pricing')
                BEGIN
                    CREATE TABLE Pricing (
                        Id NVARCHAR(450) PRIMARY KEY,
                        Name NVARCHAR(100) NOT NULL,
                        Price DECIMAL(18,2) NOT NULL,
                        Designs INT DEFAULT 0,
                        Description NVARCHAR(MAX),
                        Features NVARCHAR(MAX), -- Comma separated string
                        IsPopular BIT DEFAULT 0,
                        CtaLabel NVARCHAR(50) DEFAULT 'Place Order',
                        CreatedAt DATETIME DEFAULT GETUTCDATE()
                    )
                END" 
            },
            { "Orders", @"
                IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'Orders')
                BEGIN
                    CREATE TABLE Orders (
                        Id NVARCHAR(450) PRIMARY KEY,
                        Name NVARCHAR(100) NOT NULL,
                        Phone NVARCHAR(20) NOT NULL,
                        Email NVARCHAR(100) NOT NULL,
                        City NVARCHAR(100),
                        PackId NVARCHAR(100),
                        PackName NVARCHAR(100),
                        Notes NVARCHAR(MAX),
                        Status NVARCHAR(50) DEFAULT 'Pending',
                        CreatedAt DATETIME DEFAULT GETUTCDATE()
                    )
                END" 
            },
            { "Contacts", @"
                IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'Contacts')
                BEGIN
                    CREATE TABLE Contacts (
                        Id NVARCHAR(450) PRIMARY KEY,
                        Name NVARCHAR(100) NOT NULL,
                        Email NVARCHAR(100) NOT NULL,
                        Phone NVARCHAR(20),
                        Message NVARCHAR(MAX),
                        Status NVARCHAR(20) DEFAULT 'New',
                        IsDeleted BIT DEFAULT 0,
                        CreatedAt DATETIME DEFAULT GETUTCDATE()
                    )
                END
                
                -- Add Status column if it doesn't exist (for existing databases)
                IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID('Contacts') AND name = 'Status')
                BEGIN
                    ALTER TABLE Contacts ADD Status NVARCHAR(20) NOT NULL DEFAULT 'New'
                END
                
                -- Add IsDeleted column if it doesn't exist (for existing databases)
                IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID('Contacts') AND name = 'IsDeleted')
                BEGIN
                    ALTER TABLE Contacts ADD IsDeleted BIT NOT NULL DEFAULT 0
                END

                -- Add PlotSize column if it doesn't exist
                IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID('Contacts') AND name = 'PlotSize')
                BEGIN
                    ALTER TABLE Contacts ADD PlotSize NVARCHAR(100) NULL
                END

                -- Add Requirement column if it doesn't exist
                IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID('Contacts') AND name = 'Requirement')
                BEGIN
                    ALTER TABLE Contacts ADD Requirement NVARCHAR(MAX) NULL
                END
                
                -- Add ImagePath column to Projects if it doesn't exist
                IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID('Projects') AND name = 'ImagePath')
                BEGIN
                    ALTER TABLE Projects ADD ImagePath NVARCHAR(500) NULL
                    -- Set existing MainImage URLs to NULL (admin will re-upload images)
                    UPDATE Projects SET MainImage = NULL WHERE MainImage IS NOT NULL
                END
                
                -- Add File columns to Projects if they don't exist
                IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID('Projects') AND name = 'CadFile')
                BEGIN
                    ALTER TABLE Projects ADD CadFile NVARCHAR(500) NULL
                END
                IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID('Projects') AND name = 'MaxFile')
                BEGIN
                    ALTER TABLE Projects ADD MaxFile NVARCHAR(500) NULL
                END
                IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID('Projects') AND name = 'ElevationFile')
                BEGIN
                    ALTER TABLE Projects ADD ElevationFile NVARCHAR(500) NULL
                END
                
                -- Add SampleFile column for downloadable samples
                IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID('Projects') AND name = 'SampleFile')
                BEGIN
                    ALTER TABLE Projects ADD SampleFile NVARCHAR(500) NULL
                END" 
            },
            { "AdminUsers", @"
                IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'AdminUsers')
                BEGIN
                    CREATE TABLE AdminUsers (
                        Id NVARCHAR(450) PRIMARY KEY,
                        Username NVARCHAR(100) NOT NULL UNIQUE,
                        Email NVARCHAR(200) NOT NULL UNIQUE,
                        PasswordHash NVARCHAR(500) NOT NULL,
                        Role NVARCHAR(50) NOT NULL DEFAULT 'Admin',
                        CreatedAt DATETIME DEFAULT GETUTCDATE()
                    )
                END
                
                -- Add Email column if it doesn't exist (for existing databases)
                IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID('AdminUsers') AND name = 'Email')
                BEGIN
                    -- Temporarily allow null to avoid breaking existing data, or set a default
                    ALTER TABLE AdminUsers ADD Email NVARCHAR(200) NULL;
                    
                    -- Use EXEC to run these in a separate context to avoid ""Invalid column name"" errors during parsing
                    EXEC sp_executesql N'UPDATE AdminUsers SET Email = Username + ''@arkpedia.com'' WHERE Email IS NULL';
                    EXEC sp_executesql N'ALTER TABLE AdminUsers ALTER COLUMN Email NVARCHAR(200) NOT NULL';
                    EXEC sp_executesql N'ALTER TABLE AdminUsers ADD CONSTRAINT UQ_AdminUsers_Email UNIQUE (Email)';
                END" 
            },
            { "Categories", @"
                IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'Categories')
                BEGIN
                    CREATE TABLE Categories (
                        Id NVARCHAR(450) PRIMARY KEY,
                        Name NVARCHAR(100) NOT NULL,
                        Slug NVARCHAR(100) NOT NULL UNIQUE,
                        Description NVARCHAR(MAX),
                        ImagePath NVARCHAR(MAX),
                        IsVisibleHome BIT NOT NULL DEFAULT 1,
                        CreatedAt DATETIME DEFAULT GETUTCDATE()
                    )
                END
                
                -- Add IsVisibleHome if it doesn't exist
                IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID('Categories') AND name = 'IsVisibleHome')
                BEGIN
                    ALTER TABLE Categories ADD IsVisibleHome BIT NOT NULL DEFAULT 1
                END"
            },
            { "Subcategories", @"
                IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'Subcategories')
                BEGIN
                    CREATE TABLE Subcategories (
                        Id NVARCHAR(450) PRIMARY KEY,
                        CategoryId NVARCHAR(450) NOT NULL,
                        Name NVARCHAR(100) NOT NULL,
                        Slug NVARCHAR(100) NOT NULL,
                        CreatedAt DATETIME DEFAULT GETUTCDATE(),
                        CONSTRAINT FK_Subcategories_Categories FOREIGN KEY (CategoryId) REFERENCES Categories(Id) ON DELETE CASCADE
                    )
                END"
            },
            { "SiteSettings", @"
                IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'SiteSettings')
                BEGIN
                    CREATE TABLE SiteSettings (
                        Id NVARCHAR(450) PRIMARY KEY,
                        SiteName NVARCHAR(100) NOT NULL,
                        SiteLogo NVARCHAR(MAX),
                        ContactEmail NVARCHAR(100),
                        ContactPhone NVARCHAR(20),
                        Address NVARCHAR(MAX),
                        FacebookUrl NVARCHAR(MAX),
                        InstagramUrl NVARCHAR(MAX),
                        TwitterUrl NVARCHAR(MAX),
                        LinkedinUrl NVARCHAR(MAX),
                        FooterText NVARCHAR(MAX),
                        FeaturedProjectsLimit INT DEFAULT 4,
                        HomeCategoriesLimit INT DEFAULT 4,
                        UpdatedAt DATETIME DEFAULT GETUTCDATE()
                    )
                END
                
                -- Add FeaturedProjectsLimit if it doesn't exist
                IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID('SiteSettings') AND name = 'FeaturedProjectsLimit')
                BEGIN
                    ALTER TABLE SiteSettings ADD FeaturedProjectsLimit INT NOT NULL DEFAULT 4
                END
                
                -- Add HomeCategoriesLimit if it doesn't exist
                IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID('SiteSettings') AND name = 'HomeCategoriesLimit')
                BEGIN
                    ALTER TABLE SiteSettings ADD HomeCategoriesLimit INT NOT NULL DEFAULT 4
                END"
            },
            { "HeroSlides", @"
                IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'HeroSlides')
                BEGIN
                    CREATE TABLE HeroSlides (
                        Id NVARCHAR(450) PRIMARY KEY,
                        Title NVARCHAR(200) NOT NULL,
                        Subtitle NVARCHAR(MAX),
                        ImagePath NVARCHAR(MAX) NOT NULL,
                        ButtonText NVARCHAR(50),
                        ButtonLink NVARCHAR(200),
                        DisplayOrder INT DEFAULT 0,
                        IsActive BIT DEFAULT 1,
                        CreatedAt DATETIME DEFAULT GETUTCDATE()
                    )
                END"
            }
        };

        foreach (var script in tableScripts)
        {
            using var command = connection.CreateCommand();
            command.CommandText = script.Value;
            command.ExecuteNonQuery();
            Console.WriteLine($"✅ Table {script.Key} verified/created.");
            _logger.LogInformation("Table {TableName} verified/created.", script.Key);
        }

        // Add Performance Indexes
        var indexScripts = new[] {
            "IF NOT EXISTS (SELECT * FROM sys.indexes WHERE name = 'IX_Projects_Category' AND object_id = OBJECT_ID('Projects')) CREATE INDEX IX_Projects_Category ON Projects(Category)",
            "IF NOT EXISTS (SELECT * FROM sys.indexes WHERE name = 'IX_Projects_Featured' AND object_id = OBJECT_ID('Projects')) CREATE INDEX IX_Projects_Featured ON Projects(IsFeatured) WHERE IsFeatured = 1",
            "IF NOT EXISTS (SELECT * FROM sys.indexes WHERE name = 'IX_Projects_Created' AND object_id = OBJECT_ID('Projects')) CREATE INDEX IX_Projects_Created ON Projects(CreatedAt DESC)",
            "IF NOT EXISTS (SELECT * FROM sys.indexes WHERE name = 'IX_Contacts_Email' AND object_id = OBJECT_ID('Contacts')) CREATE INDEX IX_Contacts_Email ON Contacts(Email)",
            "IF NOT EXISTS (SELECT * FROM sys.indexes WHERE name = 'IX_Contacts_Created' AND object_id = OBJECT_ID('Contacts')) CREATE INDEX IX_Contacts_Created ON Contacts(CreatedAt DESC)"
        };

        foreach (var indexSql in indexScripts)
        {
            using var cmd = connection.CreateCommand();
            cmd.CommandText = indexSql;
            cmd.ExecuteNonQuery();
        }
        Console.WriteLine("🚀 Performance indexes verified.");
    }

    private void SeedData()
    {
        using var connection = new SqlConnection(_connectionString);
        connection.Open();

        // 🔍 Log Connection Details for Debugging
        var dbInfo = connection.QueryFirst<(string Server, string Db)>("SELECT @@SERVERNAME, DB_NAME()");
        Console.WriteLine($"🛢️ SEEDER CONNECTED TO: {dbInfo.Server} | DATABASE: {dbInfo.Db}");

        // Seed Admin User (Force ensure 'admin' exists)
        Console.WriteLine("🌱 Ensuring Default Admin User...");
        var passwordHash = BCrypt.Net.BCrypt.HashPassword("Admin@123");
        
        var upsertAdmin = @"
            IF EXISTS (SELECT 1 FROM AdminUsers WHERE Username = 'admin')
            BEGIN
                UPDATE AdminUsers SET PasswordHash = @PasswordHash, Role = 'Admin' WHERE Username = 'admin'
            END
            ELSE
            BEGIN
                INSERT INTO AdminUsers (Id, Username, Email, PasswordHash, Role, CreatedAt)
                VALUES (NEWID(), 'admin', 'jaipurdesignstudiojds@gmail.com', @PasswordHash, 'Admin', GETUTCDATE())
            END";
        
        connection.Execute(upsertAdmin, new { PasswordHash = passwordHash });
        Console.WriteLine("✅ Default admin user ensured (username: admin, password: Admin@123)");

        // Final Verification
        var adminExists = connection.ExecuteScalar<int>("SELECT COUNT(*) FROM AdminUsers WHERE Username = 'admin'") > 0;
        
        if (!adminExists)
        {
            throw new Exception("DATABASE_ERROR: Admin user seeding failed.");
        }

        Console.WriteLine("✅ Database initialization complete. Standard admin verified.");
        _logger.LogInformation("Database initialization complete. Standard admin verified.");

        // Seeding of dummy data disabled per user request
        // SeedHeroSlides(connection);
        // SeedSiteSettings(connection);
    }

    private void SeedHeroSlides(SqlConnection connection)
    {
        var count = connection.ExecuteScalar<int>("SELECT COUNT(*) FROM HeroSlides");
        if (count == 0)
        {
            Console.WriteLine("🌱 Seeding Hero Slides...");
            var slides = new[]
            {
                new { 
                    Id = Guid.NewGuid().ToString(), 
                    Title = "Elevate Your Architectural Vision", 
                    Subtitle = "India's most exclusive library of real building projects. Get editable CAD files, 3D elevations, and structural drawings instantly.",
                    ImagePath = "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=1920&q=80",
                    ButtonText = "Browse Designs",
                    ButtonLink = "/explore",
                    DisplayOrder = 1
                },
                new { 
                    Id = Guid.NewGuid().ToString(), 
                    Title = "Premium 3D Elevations", 
                    Subtitle = "Visualize your dream projects with high-resolution 3D renders and detailed structural plans.",
                    ImagePath = "https://images.unsplash.com/photo-1600596542815-e32c215962bc?w=1920&q=80",
                    ButtonText = "Explore Collection",
                    ButtonLink = "/explore",
                    DisplayOrder = 2
                }
            };

            const string sql = @"
                INSERT INTO HeroSlides (Id, Title, Subtitle, ImagePath, ButtonText, ButtonLink, DisplayOrder)
                VALUES (@Id, @Title, @Subtitle, @ImagePath, @ButtonText, @ButtonLink, @DisplayOrder)";

            foreach (var slide in slides)
            {
                connection.Execute(sql, slide);
            }
            Console.WriteLine("✅ Hero slides seeded.");
        }
    }

    private void SeedSiteSettings(SqlConnection connection)
    {
        var checkSettings = "SELECT COUNT(*) FROM SiteSettings";
        using var cmdCheck = connection.CreateCommand();
        cmdCheck.CommandText = checkSettings;
        var settingsCount = (int)cmdCheck.ExecuteScalar();

        if (settingsCount == 0)
        {
            Console.WriteLine("🌱 Seeding Site Settings...");
            _logger.LogInformation("Seeding Site Settings...");

            var insertSettings = @"
                INSERT INTO SiteSettings (
                    Id, SiteName, SiteLogo, ContactEmail, ContactPhone, Address, 
                    FacebookUrl, InstagramUrl, TwitterUrl, LinkedinUrl, 
                    MetaTitle, MetaDescription, FooterText, FeaturedProjectsLimit, HomeCategoriesLimit
                ) VALUES (
                    @Id, @SiteName, @SiteLogo, @ContactEmail, @ContactPhone, @Address, 
                    @FacebookUrl, @InstagramUrl, @TwitterUrl, @LinkedinUrl, 
                    @MetaTitle, @MetaDescription, @FooterText, @FeaturedProjectsLimit, @HomeCategoriesLimit
                )";

            connection.Execute(insertSettings, new {
                Id = "global",
                SiteName = "ArkPedia",
                SiteLogo = "/logo.png",
                ContactEmail = "jaipurdesignstudiojds@gmail.com",
                ContactPhone = "+91 98765 43210",
                Address = "Architecture Hub, BKC, Mumbai, Maharashtra 400051",
                FacebookUrl = "https://facebook.com/arkpedia",
                InstagramUrl = "https://instagram.com/arkpedia",
                TwitterUrl = "https://twitter.com/arkpedia",
                LinkedinUrl = "https://linkedin.com/company/arkpedia",
                MetaTitle = "ArkPedia - Premium Architectural Design Library",
                MetaDescription = "Access thousands of professional architectural designs, 3D models, and construction drawings.",
                FooterText = "Build your dream home with professional architectural precision.",
                FeaturedProjectsLimit = 4,
                HomeCategoriesLimit = 15
            });
            Console.WriteLine("✅ Site settings seeded successfully.");
        }
        else
        {
            // Force Update HomeCategoriesLimit to 15 to ensure all 15 show up
            connection.Execute("UPDATE SiteSettings SET HomeCategoriesLimit = 15 WHERE Id = 'global'");
            Console.WriteLine("🔄 Site settings forced update: HomeCategoriesLimit = 15");
        }
    }
}
