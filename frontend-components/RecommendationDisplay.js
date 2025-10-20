import { useEffect, useState } from 'react';

/**
 * Recommendation Display Component for Next.js
 * 
 * This component fetches and displays personalized recommendations
 * Usage: <RecommendationDisplay userId="user123" type="products" />
 */
export default function RecommendationDisplay({ 
	userId, 
	type = 'products', // 'products', 'categories', or 'all'
	limit = 10,
	includeDetails = true,
	apiBaseUrl = '/api',
	showLoading = true,
	showError = true,
	className = '',
	onRecommendationClick = null
}) {
	const [recommendations, setRecommendations] = useState([]);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState(null);
	const [lastUpdated, setLastUpdated] = useState(null);

	// Fetch recommendations
	const fetchRecommendations = async () => {
		if (!userId) return;

		setLoading(true);
		setError(null);

		try {
			let endpoint;
			let params = new URLSearchParams({
				limit: limit.toString(),
				includeDetails: includeDetails.toString()
			});

			if (type === 'all') {
				endpoint = `${apiBaseUrl}/recommendations/${userId}?${params}`;
			} else {
				endpoint = `${apiBaseUrl}/recommendations/${type}/${userId}?${params}`;
			}

			const response = await fetch(endpoint, {
				headers: {
					'Authorization': `Bearer ${localStorage.getItem('authToken')}` // Adjust based on your auth
				}
			});

			if (!response.ok) {
				throw new Error(`Failed to fetch recommendations: ${response.statusText}`);
			}

			const data = await response.json();
			
			if (data.success) {
				if (type === 'all') {
					setRecommendations(data.data);
				} else {
					setRecommendations(data.data.recommendations || []);
				}
				setLastUpdated(new Date());
			} else {
				throw new Error(data.message || 'Failed to fetch recommendations');
			}

		} catch (err) {
			console.error('Error fetching recommendations:', err);
			setError(err.message);
		} finally {
			setLoading(false);
		}
	};

	// Load recommendations on mount and when dependencies change
	useEffect(() => {
		fetchRecommendations();
	}, [userId, type, limit, includeDetails]);

	// Handle recommendation click
	const handleRecommendationClick = (recommendation) => {
		if (onRecommendationClick) {
			onRecommendationClick(recommendation);
		} else {
			// Default behavior - navigate to the entity
			const entityType = recommendation.entityType || type;
			const entityId = recommendation.entityId;
			
			if (entityType === 'product') {
				window.location.href = `/products/${entityId}`;
			} else if (entityType === 'category') {
				window.location.href = `/categories/${entityId}`;
			} else if (entityType === 'article') {
				window.location.href = `/articles/${entityId}`;
			}
		}
	};

	// Render loading state
	if (loading && showLoading) {
		return (
			<div className={`recommendation-loading ${className}`}>
				<div className="loading-spinner">
					<div className="spinner"></div>
					<p>Loading recommendations...</p>
				</div>
			</div>
		);
	}

	// Render error state
	if (error && showError) {
		return (
			<div className={`recommendation-error ${className}`}>
				<div className="error-message">
					<p>❌ {error}</p>
					<button onClick={fetchRecommendations} className="retry-button">
						Try Again
					</button>
				</div>
			</div>
		);
	}

	// Render empty state
	if (!recommendations || recommendations.length === 0) {
		return (
			<div className={`recommendation-empty ${className}`}>
				<p>No recommendations available at the moment.</p>
				<button onClick={fetchRecommendations} className="refresh-button">
					Refresh
				</button>
			</div>
		);
	}

	// Render recommendations
	const renderRecommendation = (recommendation, index) => {
		const entity = recommendation.product || recommendation.category || recommendation.article;
		const entityType = recommendation.entityType || type;
		
		return (
			<div 
				key={recommendation.entityId || index}
				className="recommendation-item"
				onClick={() => handleRecommendationClick(recommendation)}
			>
				<div className="recommendation-content">
					{entity && (
						<>
							{entity.image && (
								<div className="recommendation-image">
									<img src={entity.image} alt={entity.name} />
								</div>
							)}
							<div className="recommendation-info">
								<h3 className="recommendation-title">{entity.name}</h3>
								{entity.description && (
									<p className="recommendation-description">
										{entity.description.substring(0, 150)}...
									</p>
								)}
								{recommendation.reason && (
									<p className="recommendation-reason">
										💡 {recommendation.reason}
									</p>
								)}
								{recommendation.score && (
									<div className="recommendation-score">
										<div className="score-bar">
											<div 
												className="score-fill" 
												style={{ width: `${recommendation.score * 100}%` }}
											></div>
										</div>
										<span className="score-text">
											{Math.round(recommendation.score * 100)}% match
										</span>
									</div>
								)}
							</div>
						</>
					)}
				</div>
			</div>
		);
	};

	// Render based on type
	if (type === 'all') {
		return (
			<div className={`recommendation-display ${className}`}>
				<div className="recommendation-header">
					<h2>Personalized Recommendations</h2>
					{lastUpdated && (
						<p className="last-updated">
							Last updated: {lastUpdated.toLocaleTimeString()}
						</p>
					)}
				</div>
				
				{recommendations.products && (
					<div className="recommendation-section">
						<h3>Recommended Products</h3>
						<div className="recommendation-grid">
							{recommendations.products.recommendations?.map(renderRecommendation)}
						</div>
					</div>
				)}
				
				{recommendations.categories && (
					<div className="recommendation-section">
						<h3>Recommended Categories</h3>
						<div className="recommendation-grid">
							{recommendations.categories.recommendations?.map(renderRecommendation)}
						</div>
					</div>
				)}
			</div>
		);
	}

	return (
		<div className={`recommendation-display ${className}`}>
			<div className="recommendation-header">
				<h2>
					Recommended {type.charAt(0).toUpperCase() + type.slice(1)}
				</h2>
				{lastUpdated && (
					<p className="last-updated">
						Last updated: {lastUpdated.toLocaleTimeString()}
					</p>
				)}
			</div>
			
			<div className="recommendation-grid">
				{recommendations.map(renderRecommendation)}
			</div>
		</div>
	);
}

/**
 * Hook for fetching recommendations
 */
export function useRecommendations(userId, type = 'products', options = {}) {
	const [data, setData] = useState(null);
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState(null);

	const fetchRecommendations = async () => {
		if (!userId) return;

		setLoading(true);
		setError(null);

		try {
			const params = new URLSearchParams({
				limit: (options.limit || 10).toString(),
				includeDetails: (options.includeDetails !== false).toString()
			});

			const endpoint = type === 'all' 
				? `/api/recommendations/${userId}?${params}`
				: `/api/recommendations/${type}/${userId}?${params}`;

			const response = await fetch(endpoint, {
				headers: {
					'Authorization': `Bearer ${localStorage.getItem('authToken')}`
				}
			});

			if (!response.ok) {
				throw new Error(`Failed to fetch recommendations: ${response.statusText}`);
			}

			const result = await response.json();
			
			if (result.success) {
				setData(result.data);
			} else {
				throw new Error(result.message || 'Failed to fetch recommendations');
			}

		} catch (err) {
			setError(err.message);
		} finally {
			setLoading(false);
		}
	};

	useEffect(() => {
		fetchRecommendations();
	}, [userId, type, options.limit, options.includeDetails]);

	return {
		data,
		loading,
		error,
		refetch: fetchRecommendations
	};
}

/**
 * Popular Items Component (fallback when no user data)
 */
export function PopularItems({ type = 'products', limit = 10, className = '' }) {
	const [items, setItems] = useState([]);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState(null);

	useEffect(() => {
		const fetchPopular = async () => {
			try {
				const params = new URLSearchParams({
					limit: limit.toString(),
					includeDetails: 'true'
				});

				const response = await fetch(`/api/recommendations/popular/${type}?${params}`, {
					headers: {
						'Authorization': `Bearer ${localStorage.getItem('authToken')}`
					}
				});

				if (!response.ok) {
					throw new Error(`Failed to fetch popular ${type}`);
				}

				const data = await response.json();
				
				if (data.success) {
					setItems(data.data.recommendations || []);
				} else {
					throw new Error(data.message);
				}

			} catch (err) {
				setError(err.message);
			} finally {
				setLoading(false);
			}
		};

		fetchPopular();
	}, [type, limit]);

	if (loading) {
		return <div className={`popular-loading ${className}`}>Loading popular {type}...</div>;
	}

	if (error) {
		return <div className={`popular-error ${className}`}>Error: {error}</div>;
	}

	return (
		<div className={`popular-items ${className}`}>
			<h2>Popular {type.charAt(0).toUpperCase() + type.slice(1)}</h2>
			<div className="recommendation-grid">
				{items.map((item, index) => (
					<div key={item.entityId || index} className="recommendation-item">
						<div className="recommendation-content">
							{item.product && (
								<>
									{item.product.image && (
										<div className="recommendation-image">
											<img src={item.product.image} alt={item.product.name} />
										</div>
									)}
									<div className="recommendation-info">
										<h3>{item.product.name}</h3>
										<p>{item.product.description?.substring(0, 150)}...</p>
									</div>
								</>
							)}
							{item.category && (
								<div className="recommendation-info">
									<h3>{item.category.name}</h3>
									<p>{item.category.description?.substring(0, 150)}...</p>
								</div>
							)}
						</div>
					</div>
				))}
			</div>
		</div>
	);
}


