# Contributing to Saylo

## Development Setup

### Prerequisites

- Node.js 20+
- PostgreSQL 14+
- Redis 7+
- iOS/Android development environment for mobile

### Initial Setup

1. **Clone and Install**
   ```bash
   git clone <repository>
   cd Saylo
   
   # Backend
   cd backend
   npm install
   
   # Mobile
   cd ../mobile
   npm install
   ```

2. **Start Local Services**
   ```bash
   # From project root
   docker-compose up -d
   ```

3. **Set Up Backend Database**
   ```bash
   cd backend
   cp .env.example .env
   # Edit .env with your values
   
   npm run prisma:generate
   npm run prisma:migrate
   ```

4. **Start Development Servers**
   ```bash
   # Terminal 1 - Backend
   cd backend
   npm run dev
   
   # Terminal 2 - Mobile
   cd mobile
   npm start
   ```

## Code Style

### Backend (TypeScript)

- Use TypeScript strict mode
- Prefer async/await over callbacks
- Use Prisma for all database operations
- Always log errors with context
- Write descriptive error messages

Example:
```typescript
export async function getUserTier(userId: string): Promise<SubscriptionTier> {
  try {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: { subscription: true },
    });
    
    if (!user) {
      logger.warn('User not found', { userId });
      return 'free';
    }
    
    // Business logic...
  } catch (error) {
    logger.error('Error fetching user tier', { userId, error });
    throw error;
  }
}
```

### Mobile (React Native)

- Use functional components with hooks
- Keep components small and focused
- Use TypeScript for type safety
- Handle loading and error states
- Provide user feedback for all actions

Example:
```typescript
export default function MainScreen() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const handleSubmit = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const result = await apiCall();
      // Handle success
    } catch (err) {
      setError('Something went wrong');
    } finally {
      setLoading(false);
    }
  };
  
  return (
    <View>
      {loading && <ActivityIndicator />}
      {error && <Text>{error}</Text>}
      {/* UI */}
    </View>
  );
}
```

## Testing

### Backend Tests

```bash
cd backend
npm test
```

Write tests for:
- API endpoints
- Service functions
- Middleware logic
- Rate limiting
- Authentication

### Mobile Tests

```bash
cd mobile
npm test
```

Test:
- Component rendering
- User interactions
- API integration
- Navigation flows

## Git Workflow

1. **Branch Naming**
   - Feature: `feature/description`
   - Fix: `fix/description`
   - Chore: `chore/description`

2. **Commit Messages**
   ```
   feat: add tone level parameter to generation
   fix: resolve rate limiting edge case
   chore: update dependencies
   ```

3. **Pull Request Process**
   - Create feature branch
   - Make changes
   - Write/update tests
   - Push and create PR
   - Request review
   - Address feedback
   - Merge after approval

## Database Migrations

When changing the database schema:

```bash
cd backend

# Create migration
npx prisma migrate dev --name description_of_change

# Generate Prisma client
npm run prisma:generate
```

Always:
- Test migrations locally first
- Write reversible migrations when possible
- Document breaking changes

## API Changes

When adding/changing API endpoints:

1. Update the route handler
2. Update validation schemas
3. Update TypeScript types
4. Update README.md API docs
5. Test with Postman/Insomnia
6. Update mobile service if needed

## Adding New Features

### Backend Feature

1. Create service in `src/services/`
2. Add routes in `src/routes/`
3. Add middleware if needed
4. Update Prisma schema if needed
5. Write tests
6. Update API documentation

### Mobile Feature

1. Create screen in `src/screens/`
2. Add navigation
3. Create service functions
4. Update context if needed
5. Test on iOS and Android
6. Handle edge cases

## Environment Variables

Never commit:
- API keys
- Secrets
- Passwords
- Private keys

Always:
- Use `.env.example` for templates
- Document new variables
- Use secure generation for secrets

## Performance Guidelines

### Backend

- Use database indexes for queries
- Cache frequently accessed data in Redis
- Limit response payload sizes
- Use pagination for lists
- Optimize database queries

### Mobile

- Minimize API calls
- Cache data locally when appropriate
- Optimize images
- Use lazy loading
- Debounce user inputs

## Security Checklist

- [ ] Validate all user inputs
- [ ] Use parameterized queries (Prisma handles this)
- [ ] Sanitize error messages (no stack traces to users)
- [ ] Verify webhook signatures
- [ ] Rate limit all endpoints
- [ ] Use HTTPS in production
- [ ] Keep dependencies updated
- [ ] Review code for security issues

## Documentation

Update documentation when you:
- Add new API endpoints
- Change environment variables
- Add new features
- Change deployment process
- Update dependencies

## Questions?

If you have questions about:
- Architecture decisions - Check ARCHITECTURE.md
- Deployment - Check DEPLOYMENT.md
- General setup - Check README.md

## Code Review Guidelines

When reviewing code, check for:
- Functionality - Does it work as intended?
- Tests - Are there adequate tests?
- Security - Any security concerns?
- Performance - Any performance issues?
- Style - Follows project conventions?
- Documentation - Is it documented?

## Release Process

1. Update version numbers
2. Update CHANGELOG.md
3. Create git tag
4. Deploy to staging
5. Test thoroughly
6. Deploy to production
7. Monitor for issues

## Getting Help

- Check existing documentation
- Search closed issues
- Ask in team chat
- Create an issue if needed

Thank you for contributing to Saylo!
