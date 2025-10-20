import { useEffect, useRef, useState } from 'react';

/**
 * User Behavior Tracker Component for Next.js
 * 
 * This component automatically tracks user behavior and sends it to your API
 * Usage: <UserBehaviorTracker userId="user123" />
 */
export default function UserBehaviorTracker({ 
	userId, 
	apiBaseUrl = '/api',
	enableAutoTracking = true,
	enablePageViewTracking = true,
	enableScrollTracking = true,
	enableClickTracking = true,
	debug = false
}) {
	const [sessionId] = useState(() => `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`);
	const [isTracking, setIsTracking] = useState(false);
	const [lastActivity, setLastActivity] = useState(Date.now());
	const pageViewSent = useRef(false);
	const scrollDepth = useRef(0);
	const maxScrollDepth = useRef(0);
	const startTime = useRef(Date.now());

	// Track behavior function
	const trackBehavior = async (eventType, entityType, entityId, metadata = {}) => {
		if (!userId || !isTracking) return;

		try {
			const behaviorData = {
				userId,
				sessionId,
				eventType,
				entityType,
				entityId,
				metadata: {
					...metadata,
					url: window.location.href,
					title: document.title,
					referrer: document.referrer,
					userAgent: navigator.userAgent,
					timestamp: new Date().toISOString()
				}
			};

			if (debug) {
				console.log('Tracking behavior:', behaviorData);
			}

			await fetch(`${apiBaseUrl}/user-behavior/track`, {
				method: 'POST',
				headers: {
					'Content-Type': 'application/json',
					'Authorization': `Bearer ${localStorage.getItem('authToken')}` // Adjust based on your auth
				},
				body: JSON.stringify(behaviorData)
			});

		} catch (error) {
			if (debug) {
				console.error('Error tracking behavior:', error);
			}
		}
	};

	// Track page view
	const trackPageView = () => {
		if (!enablePageViewTracking || pageViewSent.current) return;
		
		pageViewSent.current = true;
		trackBehavior('view', 'page', `page_${window.location.pathname}`, {
			pageTitle: document.title,
			pageUrl: window.location.href,
			referrer: document.referrer
		});
	};

	// Track scroll depth
	const trackScrollDepth = () => {
		if (!enableScrollTracking) return;

		const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
		const docHeight = document.documentElement.scrollHeight - window.innerHeight;
		const currentScrollDepth = Math.round((scrollTop / docHeight) * 100);

		if (currentScrollDepth > maxScrollDepth.current) {
			maxScrollDepth.current = currentScrollDepth;
			
			// Track significant scroll milestones
			if (currentScrollDepth >= 25 && scrollDepth.current < 25) {
				trackBehavior('scroll', 'page', `page_${window.location.pathname}`, {
					scrollDepth: 25,
					pageTitle: document.title
				});
			} else if (currentScrollDepth >= 50 && scrollDepth.current < 50) {
				trackBehavior('scroll', 'page', `page_${window.location.pathname}`, {
					scrollDepth: 50,
					pageTitle: document.title
				});
			} else if (currentScrollDepth >= 75 && scrollDepth.current < 75) {
				trackBehavior('scroll', 'page', `page_${window.location.pathname}`, {
					scrollDepth: 75,
					pageTitle: document.title
				});
			} else if (currentScrollDepth >= 90 && scrollDepth.current < 90) {
				trackBehavior('scroll', 'page', `page_${window.location.pathname}`, {
					scrollDepth: 90,
					pageTitle: document.title
				});
			}
		}

		scrollDepth.current = currentScrollDepth;
	};

	// Track clicks on specific elements
	const trackClicks = (event) => {
		if (!enableClickTracking) return;

		const target = event.target;
		const element = target.closest('[data-track]');
		
		if (element) {
			const trackData = element.dataset.track;
			const [entityType, entityId] = trackData.split(':');
			
			if (entityType && entityId) {
				trackBehavior('click', entityType, entityId, {
					elementTag: target.tagName,
					elementText: target.textContent?.substring(0, 100),
					elementClass: target.className,
					elementId: target.id
				});
			}
		}
	};

	// Track time on page
	const trackTimeOnPage = () => {
		const timeSpent = Math.round((Date.now() - startTime.current) / 1000);
		
		if (timeSpent > 0) {
			trackBehavior('time', 'page', `page_${window.location.pathname}`, {
				timeSpent,
				maxScrollDepth: maxScrollDepth.current,
				pageTitle: document.title
			});
		}
	};

	// Initialize tracking
	useEffect(() => {
		if (!userId || !enableAutoTracking) return;

		setIsTracking(true);
		startTime.current = Date.now();

		// Track initial page view
		trackPageView();

		// Add event listeners
		window.addEventListener('scroll', trackScrollDepth, { passive: true });
		document.addEventListener('click', trackClicks);
		
		// Track time on page before leaving
		window.addEventListener('beforeunload', trackTimeOnPage);

		// Track activity
		const updateActivity = () => {
			setLastActivity(Date.now());
		};

		window.addEventListener('mousemove', updateActivity, { passive: true });
		window.addEventListener('keypress', updateActivity, { passive: true });
		window.addEventListener('click', updateActivity, { passive: true });

		// Cleanup
		return () => {
			window.removeEventListener('scroll', trackScrollDepth);
			document.removeEventListener('click', trackClicks);
			window.removeEventListener('beforeunload', trackTimeOnPage);
			window.removeEventListener('mousemove', updateActivity);
			window.removeEventListener('keypress', updateActivity);
			window.removeEventListener('click', updateActivity);
			
			// Track final time on page
			trackTimeOnPage();
		};
	}, [userId, enableAutoTracking]);

	// Track page changes (for SPA)
	useEffect(() => {
		if (!isTracking) return;

		// Reset tracking for new page
		pageViewSent.current = false;
		scrollDepth.current = 0;
		maxScrollDepth.current = 0;
		startTime.current = Date.now();

		// Track new page view
		trackPageView();
	}, [window.location.pathname]);

	// This component doesn't render anything
	return null;
}

/**
 * Hook for manual behavior tracking
 */
export function useBehaviorTracking(apiBaseUrl = '/api') {
	const trackBehavior = async (eventType, entityType, entityId, metadata = {}) => {
		const userId = localStorage.getItem('userId'); // Adjust based on your auth
		if (!userId) return;

		try {
			const behaviorData = {
				userId,
				sessionId: `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
				eventType,
				entityType,
				entityId,
				metadata: {
					...metadata,
					url: window.location.href,
					title: document.title,
					timestamp: new Date().toISOString()
				}
			};

			await fetch(`${apiBaseUrl}/user-behavior/track`, {
				method: 'POST',
				headers: {
					'Content-Type': 'application/json',
					'Authorization': `Bearer ${localStorage.getItem('authToken')}`
				},
				body: JSON.stringify(behaviorData)
			});

		} catch (error) {
			console.error('Error tracking behavior:', error);
		}
	};

	return { trackBehavior };
}

/**
 * Higher-order component for tracking specific interactions
 */
export function withBehaviorTracking(WrappedComponent, trackingConfig = {}) {
	return function TrackedComponent(props) {
		const { trackBehavior } = useBehaviorTracking(trackingConfig.apiBaseUrl);

		const handleTrack = (eventType, entityType, entityId, metadata) => {
			trackBehavior(eventType, entityType, entityId, metadata);
		};

		return <WrappedComponent {...props} trackBehavior={handleTrack} />;
	};
}


