// Default taxonomy CSV content - can be updated via admin interface
const DEFAULT_TAXONOMY_CSV = `
Main,Sub,SubSub
Analytics,Customer Feedback,Sentiment Analysis
Analytics,Customer Feedback,Review Aggregation
Analytics,Customer Feedback,Survey Tools
Analytics,Data Visualization,Dashboards
Analytics,Data Visualization,Charts
Analytics,Data Visualization,Reports
Analytics,Web Analytics,Traffic Analysis
Analytics,Web Analytics,Conversion Tracking
Analytics,Web Analytics,User Behavior
Collaboration,Messaging,Team Chat
Collaboration,Messaging,Video Conferencing
Collaboration,Messaging,Screen Sharing
Collaboration,Project Management,Task Management
Collaboration,Project Management,Time Tracking
Collaboration,Project Management,Resource Planning
Collaboration,Document Sharing,File Storage
Collaboration,Document Sharing,Version Control
Collaboration,Document Sharing,Real-time Editing
Marketing,Email Marketing,Newsletter Tools
Marketing,Email Marketing,Automation
Marketing,Email Marketing,Segmentation
Marketing,Social Media,Scheduling
Marketing,Social Media,Analytics
Marketing,Social Media,Management
Marketing,SEO,Keyword Research
Marketing,SEO,Rank Tracking
Marketing,SEO,Technical SEO
Marketing,Content Marketing,Blogging
Marketing,Content Marketing,Video Creation
Marketing,Content Marketing,Graphic Design
Sales,CRM,Customer Management
Sales,CRM,Lead Tracking
Sales,CRM,Sales Pipeline
Sales,Lead Generation,Forms
Sales,Lead Generation,Landing Pages
Sales,Lead Generation,Prospecting
Sales,Sales Automation,Workflow
Sales,Sales Automation,Follow-up
Sales,Sales Automation,Reporting
Development,Code Management,Version Control
Development,Code Management,Code Review
Development,Code Management,CI/CD
Development,Testing,Unit Testing
Development,Testing,Integration Testing
Development,Testing,Performance Testing
Development,Deployment,Cloud Hosting
Development,Deployment,Container Management
Development,Deployment,Monitoring
Design,UI/UX,Prototyping
Design,UI/UX,User Testing
Design,UI/UX,Design Systems
Design,Graphic Design,Logo Creation
Design,Graphic Design,Image Editing
Design,Graphic Design,Illustration
Design,Video,Video Editing
Design,Video,Animation
Design,Video,Streaming
Finance,Accounting,Bookkeeping
Finance,Accounting,Invoicing
Finance,Accounting,Expense Tracking
Finance,Payments,Payment Processing
Finance,Payments,Subscription Management
Finance,Payments,Financial Reporting
Finance,Investment,Portfolio Management
Finance,Investment,Trading
Finance,Investment,Analysis
HR,Recruitment,Job Posting
HR,Recruitment,Candidate Tracking
HR,Recruitment,Interview Scheduling
HR,Employee Management,Onboarding
HR,Employee Management,Performance
HR,Employee Management,Benefits
HR,Payroll,Salary Management
HR,Payroll,Time Tracking
HR,Payroll,Compliance
`.trim();

// In-memory taxonomy storage (can be replaced with database)
let currentTaxonomy = DEFAULT_TAXONOMY_CSV;

const TaxonomyService = {
	// Get current taxonomy
	getTaxonomy() {
		return currentTaxonomy;
	},

	// Update taxonomy
	updateTaxonomy(newTaxonomy) {
		currentTaxonomy = newTaxonomy;
		return currentTaxonomy;
	},

	// Parse taxonomy into structured format
	parseTaxonomy() {
		const lines = currentTaxonomy.split('\n').filter(line => line.trim());
		const [header, ...rows] = lines;
		const [mainCol, subCol, subSubCol] = header.split(',').map(col => col.trim());
		
		const categories = rows.map(row => {
			const [main, sub, subSub] = row.split(',').map(item => item.trim());
			return {
				mainCategory: main,
				subCategory: sub,
				subSubCategory: subSub || null
			};
		});

		return {
			categories,
			mainCategories: [...new Set(categories.map(c => c.mainCategory))],
			subCategories: [...new Set(categories.map(c => c.subCategory))],
			subSubCategories: [...new Set(categories.map(c => c.subSubCategory).filter(Boolean))]
		};
	},

	// Validate if category exists in taxonomy
	validateCategory(mainCategory, subCategory, subSubCategory = null) {
		const { categories } = this.parseTaxonomy();
		return categories.some(cat => 
			cat.mainCategory === mainCategory &&
			cat.subCategory === subCategory &&
			(cat.subSubCategory === subSubCategory || (!subSubCategory && !cat.subSubCategory))
		);
	}
};

module.exports = TaxonomyService;
