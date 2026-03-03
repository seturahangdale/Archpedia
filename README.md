# ArkPedia Backend API

Production-grade ASP.NET Core Web API (.NET 10) backend for ArkPedia - Architectural Design Library Platform.

## 🏗️ Architecture

**Clean Layered Architecture**:
- **Controllers**: HTTP request/response handling
- **Services**: Business logic layer
- **DTOs**: Data transfer objects (API contracts)
- **Validators**: FluentValidation rules
- **Middleware**: Cross-cutting concerns

## 🚀 Tech Stack

- **.NET 10** (ASP.NET Core Web API)
- **C# 12**
- **FluentValidation** - Input validation
- **Swagger/OpenAPI** - API documentation
- **CORS** - Frontend integration

## 📁 Project Structure

```
ArkPedia.Api/
├── Controllers/
│   ├── ProjectsController.cs
│   ├── PricingController.cs
│   ├── OrdersController.cs
│   ├── ContactsController.cs
│   └── Admin/
│       ├── AdminProjectsController.cs
│       ├── AdminPricingController.cs
│       ├── AdminOrdersController.cs
│       └── AdminContactsController.cs
├── Services/
│   ├── Interfaces/
│   │   ├── IProjectService.cs
│   │   ├── IPricingService.cs
│   │   ├── IOrderService.cs
│   │   └── IContactService.cs
│   └── Implementations/
│       ├── ProjectService.cs
│       ├── PricingService.cs
│       ├── OrderService.cs
│       └── ContactService.cs
├── DTOs/
│   ├── ProjectDto.cs
│   ├── PricingDto.cs
│   ├── OrderDto.cs
│   ├── ContactDto.cs
│   └── Common/
│       └── ResponseDtos.cs
├── Validators/
│   ├── ProjectCreateDtoValidator.cs
│   ├── OrderCreateDtoValidator.cs
│   └── ContactCreateDtoValidator.cs
├── Middleware/
│   └── ExceptionHandlingMiddleware.cs
├── Program.cs
└── appsettings.json
```

## 🔌 API Endpoints

### Projects
- `GET /api/projects` - Get all visible projects
- `GET /api/projects/{id}` - Get project by ID
- `POST /api/admin/projects` - Create project (admin)
- `PUT /api/admin/projects/{id}` - Update project (admin)
- `DELETE /api/admin/projects/{id}` - Delete project (admin)
- `PATCH /api/admin/projects/{id}/visibility` - Toggle visibility (admin)

### Pricing
- `GET /api/pricing` - Get all pricing plans (Basic, Professional, Enterprise)
- `GET /api/pricing/{id}` - Get pricing plan by ID
- `PUT /api/admin/pricing/{id}` - Update pricing plan (admin)

### Orders
- `POST /api/orders` - Submit order
- `GET /api/admin/orders` - Get all orders (admin)
- `GET /api/admin/orders/{id}` - Get order by ID (admin)

### Contacts
- `POST /api/contacts` - Submit contact form
- `GET /api/admin/contacts` - Get all contacts (admin)
- `GET /api/admin/contacts/{id}` - Get contact by ID (admin)

## 🏃 Running the API

### Development
```bash
cd backend/ArkPedia.Api
dotnet run
```

The API will start on:
- **HTTP**: `http://localhost:5000`
- **HTTPS**: `https://localhost:5001`
- **Swagger UI**: `http://localhost:5000` (root)

### Build
```bash
dotnet build
```

### Restore Packages
```bash
dotnet restore
```

## 🧪 Testing

### Using Swagger UI
1. Start the API: `dotnet run`
2. Open browser: `http://localhost:5000`
3. Test endpoints directly in Swagger UI

### Using curl
```bash
# Get all projects
curl http://localhost:5000/api/projects

# Get pricing plans
curl http://localhost:5000/api/pricing

# Submit order
curl -X POST http://localhost:5000/api/orders \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "phone": "+1234567890",
    "city": "Mumbai",
    "packId": "professional",
    "notes": "Looking for villa designs"
  }'
```

## 🔧 Configuration

### CORS
Frontend origin is configured in `Program.cs`:
```csharp
policy.WithOrigins("http://localhost:3000") // Next.js dev server
```

Update this for production deployment.

### appsettings.json
```json
{
  "Cors": {
    "AllowedOrigins": ["http://localhost:3000"]
  },
  "Database": {
    "ConnectionString": "TODO: Add MSSQL connection string"
  },
  "Storage": {
    "Provider": "AzureBlob",
    "ConnectionString": "TODO: Add storage connection string"
  }
}
```

## 📊 Current State

### ✅ Implemented
- Clean architecture with layered separation
- All API endpoints matching frontend contracts
- FluentValidation for input validation
- Global exception handling
- CORS configuration for frontend
- Swagger/OpenAPI documentation
- Placeholder data (in-memory, session-based)
- TODO markers for database integration

### ⏳ Pending (Phase 2)
- **Database**: MSSQL + Entity Framework Core
- **Authentication**: JWT + Role-based authorization
- **Storage**: Azure Blob Storage for file uploads
- **Email**: Notification service for orders/contacts
- **Logging**: Application Insights / Serilog

## 🗄️ Database Integration (Next Phase)

When ready to integrate MSSQL:

1. **Install EF Core**:
```bash
dotnet add package Microsoft.EntityFrameworkCore.SqlServer
dotnet add package Microsoft.EntityFrameworkCore.Tools
```

2. **Create DbContext**:
```csharp
public class ArkPediaDbContext : DbContext
{
    public DbSet<Project> Projects { get; set; }
    public DbSet<PricingPlan> PricingPlans { get; set; }
    public DbSet<Order> Orders { get; set; }
    public DbSet<Contact> Contacts { get; set; }
}
```

3. **Update Services**:
Replace placeholder data with database queries:
```csharp
// Before (placeholder)
await Task.Delay(50);
return _projects.ToList();

// After (database)
return await _context.Projects
    .Where(p => p.IsVisibleToUser)
    .ToListAsync();
```

4. **Run Migrations**:
```bash
dotnet ef migrations add InitialCreate
dotnet ef database update
```

## 🔐 Authentication (Phase 3)

Add JWT authentication:
```csharp
builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options => { /* config */ });

[Authorize(Roles = "Admin")]
public class AdminProjectsController : ControllerBase
```

## 📝 Notes

- **No Frontend Changes Required**: All API contracts match frontend expectations
- **Session-Based Storage**: Data resets on server restart (by design)
- **Production-Ready Structure**: Clean architecture ready for scaling
- **TODO Markers**: All database integration points clearly marked

## 🤝 Frontend Integration

Update frontend API URLs to point to backend:

```typescript
// lib/api/projects.ts
const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

export async function fetchProjects() {
  const response = await fetch(`${API_URL}/api/projects`);
  return response.json();
}
```

## 📚 Additional Resources

- [ASP.NET Core Documentation](https://docs.microsoft.com/en-us/aspnet/core/)
- [FluentValidation](https://docs.fluentvalidation.net/)
- [Entity Framework Core](https://docs.microsoft.com/en-us/ef/core/)
- [Swagger/OpenAPI](https://swagger.io/docs/)

---

**Version**: 1.0.0 (Phase 1 - No Database)  
**Status**: ✅ Ready for Testing  
**Next Phase**: Database Integration (MSSQL + EF Core)
