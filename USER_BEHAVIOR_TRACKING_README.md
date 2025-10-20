# User Behavior Tracking & Recommendation System

A comprehensive user behavior tracking and personalized recommendation system built for Next.js applications with DynamoDB backend.

## 🚀 Features

### User Behavior Tracking
- **Automatic Tracking**: Page views, scroll depth, click interactions, time on page
- **Manual Tracking**: Custom events, product interactions, category views
- **Session Management**: Track user sessions and activity patterns
- **Real-time Analytics**: Live user behavior data and insights

### Recommendation Engine
- **Collaborative Filtering**: Based on user behavior patterns and preferences
- **Product Recommendations**: Personalized product suggestions
- **Category Recommendations**: Suggested categories based on user interests
- **Popular Items**: Fallback recommendations when no user data exists
- **Confidence Scoring**: Recommendation quality and relevance scores

### Analytics & Insights
- **User Analytics**: Top categories, products, and behavior patterns
- **Popular Content**: Most viewed products and categories across all users
- **Recommendation Analytics**: Performance metrics and effectiveness tracking

## 📊 Database Schema

### User Behavior Table (`user_behavior`)
```javascript
{
  id: "uuid",
  userId: "user123",
  sessionId: "session_456",
  eventType: "view|click|like|search|purchase|share|download",
  entityType: "product|category|article|page",
  entityId: "entity_id",
  timestamp: "2024-01-01T00:00:00.000Z",
  metadata: {
    pageTitle: "Product Page",
    pageUrl: "https://example.com/product/123",
    duration: 30,
    scrollDepth: 75,
    searchQuery: "AI tools"
  },
  ipAddress: "192.168.1.1",
  userAgent: "Mozilla/5.0...",
  referrer: "https://google.com",
  pageUrl: "https://example.com/product/123",
  duration: 30,
  value: 99.99
}
```

### User Recommendations Table (`user_recommendations`)
```javascript
{
  id: "uuid",
  userId: "user123",
  recommendationType: "products|categories|articles",
  recommendations: [
    {
      entityId: "product_123",
      score: 0.85,
      reason: "Based on your interest in this category"
    }
  ],
  algorithm: "collaborative_filtering",
  confidence: 0.82,
  generatedAt: "2024-01-01T00:00:00.000Z",
  expiresAt: "2024-01-02T00:00:00.000Z",
  metadata: {
    totalBehaviors: 150,
    categoryPreferences: ["AI", "Analytics"],
    platformPreferences: ["Web", "Mobile"]
  }
}
```

## 🛠️ Setup

### 1. Install Dependencies

Add these to your `package.json`:

```json
{
  "dependencies": {
    "@aws-sdk/client-dynamodb": "^3.859.0",
    "@aws-sdk/lib-dynamodb": "^3.859.0"
  }
}
```

### 2. Create Database Tables

```bash
# Run the setup script
node scripts/setup-user-tracking.js
```

### 3. Environment Variables

Add to your `.env` file:

```env
# AWS DynamoDB Configuration
AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=your_access_key
AWS_SECRET_ACCESS_KEY=your_secret_key

# Optional: Recommendation settings
RECOMMENDATION_CACHE_TTL=86400  # 24 hours
RECOMMENDATION_BATCH_SIZE=100
```

## 📡 API Endpoints

### User Behavior Tracking

#### Track Behavior
```http
POST /api/user-behavior/track
Authorization: Bearer <token>
Content-Type: application/json

{
  "userId": "user123",
  "eventType": "view",
  "entityType": "product",
  "entityId": "product_456",
  "metadata": {
    "pageTitle": "AI Product",
    "duration": 30
  }
}
```

#### Track Page View
```http
POST /api/user-behavior/page-view
Authorization: Bearer <token>
Content-Type: application/json

{
  "userId": "user123",
  "pageUrl": "https://example.com/product/123",
  "pageTitle": "Product Page",
  "duration": 45
}
```

#### Track Product Interaction
```http
POST /api/user-behavior/product-interaction
Authorization: Bearer <token>
Content-Type: application/json

{
  "userId": "user123",
  "productId": "product_456",
  "eventType": "click",
  "metadata": {
    "action": "add_to_cart"
  }
}
```

#### Get User Behavior History
```http
GET /api/user-behavior/history/user123?limit=50&hours=24
Authorization: Bearer <token>
```

#### Get User Top Categories
```http
GET /api/user-behavior/top-categories/user123?limit=10
Authorization: Bearer <token>
```

#### Get User Top Products
```http
GET /api/user-behavior/top-products/user123?limit=10
Authorization: Bearer <token>
```

#### Get Popular Entities
```http
GET /api/user-behavior/popular/products?limit=20
Authorization: Bearer <token>
```

### Recommendations

#### Get Product Recommendations
```http
GET /api/recommendations/products/user123?limit=10&includeDetails=true
Authorization: Bearer <token>
```

#### Get Category Recommendations
```http
GET /api/recommendations/categories/user123?limit=5&includeDetails=true
Authorization: Bearer <token>
```

#### Get All Recommendations
```http
GET /api/recommendations/user123?productLimit=10&categoryLimit=5&includeDetails=true
Authorization: Bearer <token>
```

#### Get Popular Products
```http
GET /api/recommendations/popular/products?limit=10&includeDetails=true
Authorization: Bearer <token>
```

#### Get Popular Categories
```http
GET /api/recommendations/popular/categories?limit=5&includeDetails=true
Authorization: Bearer <token>
```

#### Regenerate Recommendations
```http
POST /api/recommendations/regenerate/user123
Authorization: Bearer <token>
Content-Type: application/json

{
  "types": ["products", "categories"]
}
```

#### Get Analytics
```http
GET /api/recommendations/analytics?days=7
Authorization: Bearer <token>
```

## 🎨 Frontend Integration

### 1. Install React Components

Copy the frontend components to your Next.js project:

```bash
# Copy components
cp frontend-components/UserBehaviorTracker.js src/components/
cp frontend-components/RecommendationDisplay.js src/components/
cp frontend-components/recommendations.css src/styles/
```

### 2. Basic Usage

#### App-level Tracking (pages/_app.js)
```jsx
import UserBehaviorTracker from '../components/UserBehaviorTracker';

export default function MyApp({ Component, pageProps }) {
  const userId = getUserId(); // Your user ID logic

  return (
    <>
      <UserBehaviorTracker 
        userId={userId}
        enableAutoTracking={true}
        enablePageViewTracking={true}
        enableScrollTracking={true}
        enableClickTracking={true}
        debug={process.env.NODE_ENV === 'development'}
      />
      <Component {...pageProps} />
    </>
  );
}
```

#### Display Recommendations
```jsx
import RecommendationDisplay from '../components/RecommendationDisplay';
import '../styles/recommendations.css';

export default function HomePage() {
  const userId = getUserId(); // Your user ID logic

  return (
    <div>
      <h1>Welcome to Our Store</h1>
      
      {/* Product Recommendations */}
      <RecommendationDisplay 
        userId={userId}
        type="products"
        limit={6}
        includeDetails={true}
        onRecommendationClick={(rec) => {
          console.log('Clicked recommendation:', rec);
          // Handle click
        }}
      />
      
      {/* Category Recommendations */}
      <RecommendationDisplay 
        userId={userId}
        type="categories"
        limit={4}
        includeDetails={true}
      />
    </div>
  );
}
```

#### Manual Tracking
```jsx
import { useBehaviorTracking } from '../components/UserBehaviorTracker';

export default function ProductPage({ product }) {
  const { trackBehavior } = useBehaviorTracking();

  const handleProductView = () => {
    trackBehavior('view', 'product', product.id, {
      productName: product.name,
      category: product.category
    });
  };

  const handleAddToCart = () => {
    trackBehavior('click', 'product', product.id, {
      action: 'add_to_cart',
      productName: product.name,
      price: product.price
    });
  };

  useEffect(() => {
    handleProductView();
  }, [product.id]);

  return (
    <div>
      <h1>{product.name}</h1>
      <button onClick={handleAddToCart}>
        Add to Cart
      </button>
    </div>
  );
}
```

#### Track Specific Elements
```jsx
export default function ProductCard({ product }) {
  return (
    <div 
      className="product-card"
      data-track={`product:${product.id}`}
      onClick={() => {
        // This will be automatically tracked
      }}
    >
      <h3>{product.name}</h3>
      <p>{product.description}</p>
    </div>
  );
}
```

### 3. Advanced Usage

#### Custom Hook for Recommendations
```jsx
import { useRecommendations } from '../components/RecommendationDisplay';

export default function CustomRecommendations({ userId }) {
  const { data, loading, error, refetch } = useRecommendations(
    userId, 
    'products', 
    { limit: 8, includeDetails: true }
  );

  if (loading) return <div>Loading...</div>;
  if (error) return <div>Error: {error}</div>;

  return (
    <div>
      <h2>For You</h2>
      {data?.recommendations?.map(rec => (
        <div key={rec.entityId}>
          <h3>{rec.product?.name}</h3>
          <p>Match: {Math.round(rec.score * 100)}%</p>
        </div>
      ))}
    </div>
  );
}
```

#### Higher-Order Component
```jsx
import { withBehaviorTracking } from '../components/UserBehaviorTracker';

function ProductList({ products, trackBehavior }) {
  return (
    <div>
      {products.map(product => (
        <div 
          key={product.id}
          onClick={() => trackBehavior('click', 'product', product.id)}
        >
          {product.name}
        </div>
      ))}
    </div>
  );
}

export default withBehaviorTracking(ProductList);
```

## 🔧 Configuration

### Recommendation Algorithm Settings

The recommendation engine uses collaborative filtering with the following scoring:

- **Category Similarity**: 40% weight for main category matches
- **Subcategory Similarity**: 30% weight for subcategory matches  
- **Sub-subcategory Similarity**: 20% weight for sub-subcategory matches
- **Platform Similarity**: 10% weight for platform preferences
- **Audience Similarity**: 10% weight for target audience matches
- **Language Similarity**: 5% weight for language preferences

### Tracking Settings

```jsx
<UserBehaviorTracker 
  userId={userId}
  enableAutoTracking={true}        // Enable automatic tracking
  enablePageViewTracking={true}    // Track page views
  enableScrollTracking={true}      // Track scroll depth
  enableClickTracking={true}       // Track clicks on data-track elements
  debug={false}                    // Enable debug logging
/>
```

## 📈 Analytics & Monitoring

### Key Metrics to Track

1. **User Engagement**
   - Page views per session
   - Time on page
   - Scroll depth
   - Click-through rates

2. **Recommendation Performance**
   - Click-through rate on recommendations
   - Conversion rate from recommendations
   - Recommendation accuracy scores

3. **Popular Content**
   - Most viewed products/categories
   - Trending content
   - User behavior patterns

### Monitoring Dashboard

Create a simple monitoring dashboard:

```jsx
export default function AnalyticsDashboard() {
  const [analytics, setAnalytics] = useState(null);

  useEffect(() => {
    fetch('/api/recommendations/analytics')
      .then(res => res.json())
      .then(data => setAnalytics(data.data));
  }, []);

  return (
    <div>
      <h1>Analytics Dashboard</h1>
      {analytics && (
        <div>
          <p>Active Users: {analytics.activeUsers}</p>
          <p>Recommendations Generated: {analytics.totalRecommendationsGenerated}</p>
          {/* Add more metrics */}
        </div>
      )}
    </div>
  );
}
```

## 🚀 Performance Optimization

### 1. Caching
- Recommendations are cached for 24 hours by default
- Use Redis for additional caching if needed

### 2. Batch Processing
- Behavior tracking is processed in batches
- Recommendations are generated asynchronously

### 3. Database Optimization
- Use DynamoDB Global Secondary Indexes for efficient queries
- Implement pagination for large datasets

### 4. Frontend Optimization
- Lazy load recommendation components
- Use React.memo for expensive components
- Implement virtual scrolling for large lists

## 🔒 Privacy & Security

### Data Privacy
- All tracking is opt-in
- Users can disable tracking
- No personally identifiable information is stored without consent

### Security
- All API endpoints require authentication
- Input validation and sanitization
- Rate limiting on tracking endpoints

### GDPR Compliance
- Data retention policies
- User data export/deletion capabilities
- Clear privacy notices

## 🐛 Troubleshooting

### Common Issues

1. **Recommendations not showing**
   - Check if user has sufficient behavior data
   - Verify database tables are created
   - Check API authentication

2. **Tracking not working**
   - Verify userId is provided
   - Check browser console for errors
   - Ensure API endpoints are accessible

3. **Performance issues**
   - Check DynamoDB throttling
   - Monitor API response times
   - Consider implementing caching

### Debug Mode

Enable debug mode to see tracking data:

```jsx
<UserBehaviorTracker 
  userId={userId}
  debug={true}
/>
```

## 📚 Examples

### E-commerce Product Recommendations
```jsx
// Product page with recommendations
export default function ProductPage({ product }) {
  return (
    <div>
      <ProductDetails product={product} />
      
      <RecommendationDisplay 
        userId={getUserId()}
        type="products"
        limit={4}
        includeDetails={true}
        className="related-products"
      />
    </div>
  );
}
```

### Category-based Navigation
```jsx
// Category page with recommendations
export default function CategoryPage({ category }) {
  return (
    <div>
      <CategoryHeader category={category} />
      
      <RecommendationDisplay 
        userId={getUserId()}
        type="categories"
        limit={6}
        includeDetails={true}
        className="suggested-categories"
      />
    </div>
  );
}
```

### Homepage with Mixed Recommendations
```jsx
// Homepage with all recommendations
export default function HomePage() {
  return (
    <div>
      <HeroSection />
      
      <RecommendationDisplay 
        userId={getUserId()}
        type="all"
        productLimit={8}
        categoryLimit={4}
        includeDetails={true}
      />
    </div>
  );
}
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🆘 Support

For support and questions:
- Create an issue in the repository
- Check the troubleshooting section
- Review the API documentation

---

**Happy Tracking! 🎯**


