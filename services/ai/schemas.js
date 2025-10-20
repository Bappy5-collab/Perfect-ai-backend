// JSON Schemas for OpenAI structured outputs
const extractionJsonSchema = {
	name: "ProductExtraction",
	schema: {
		type: "object",
		additionalProperties: false,
		properties: {
			productInfo: {
				type: "object",
				required: ["productName", "companyName", "website", "description", "shortDescription", "keyFeatures", "launchDate", "productStatus"],
				properties: {
					productName: { type: "string" },
					companyName: { type: "string" },
					website: { type: "string" },
					description: { type: "string" },
					shortDescription: { type: "string", maxLength: 300 },
					keyFeatures: { type: "array", items: { type: "string" } },
					launchDate: { type: ["string", "null"] },
					productStatus: { type: "string", enum: ["active", "beta", "coming_soon"] }
				}
			},
			pricing: {
				type: "object",
				required: ["model", "currency", "tiers", "customPricing", "freeTrialDays"],
				properties: {
					model: { type: "string", enum: ["subscription", "one-time", "usage-based", "freemium", "custom"] },
					currency: { type: ["string", "null"], enum: ["USD", "EUR", "GBP", null] },
					tiers: {
						type: "array",
						items: {
							type: "object",
							required: ["name", "monthlyPrice", "annualPrice", "features", "userLimit", "isPopular"],
							properties: {
								name: { type: "string" },
								monthlyPrice: { type: ["number", "null"] },
								annualPrice: { type: ["number", "null"] },
								features: { type: "array", items: { type: "string" } },
								userLimit: { type: ["string", "null"] },
								isPopular: { type: "boolean" }
							}
						}
					},
					customPricing: { type: "boolean" },
					freeTrialDays: { type: ["number", "null"] }
				}
			},
			integration: {
				type: "object",
				required: ["hasAPI", "apiType", "authMethods", "webhooksAvailable", "documentationUrl", "sandboxAvailable"],
				properties: {
					hasAPI: { type: "boolean" },
					apiType: { type: ["string", "null"], enum: ["REST", "GraphQL", "SOAP", null] },
					authMethods: { type: "array", items: { type: "string", enum: ["oauth2", "api-key", "jwt"] } },
					webhooksAvailable: { type: "boolean" },
					documentationUrl: { type: ["string", "null"] },
					sandboxAvailable: { type: "boolean" }
				}
			},
			marketing: {
				type: "object",
				required: ["tagline", "targetAudience", "testimonials", "awards", "metrics"],
				properties: {
					tagline: { type: ["string", "null"] },
					targetAudience: { type: ["string", "null"] },
					testimonials: {
						type: "array",
						items: {
							type: "object",
							required: ["quote", "author", "company", "rating"],
							properties: {
								quote: { type: "string" },
								author: { type: ["string", "null"] },
								company: { type: ["string", "null"] },
								rating: { type: ["number", "null"] }
							}
						}
					},
					awards: { type: "array", items: { type: "string" } },
					metrics: {
						type: "object",
						required: ["userCount", "yearEstablished", "teamSize"],
						properties: {
							userCount: { type: ["string", "null"] },
							yearEstablished: { type: ["number", "null"] },
							teamSize: { type: ["string", "null"] }
						}
					}
				}
			},
			compliance: {
				type: "object",
				required: ["gdprCompliant", "soc2Certified", "isoStandards", "hipaaCompliant", "dataResidency"],
				properties: {
					gdprCompliant: { type: "boolean" },
					soc2Certified: { type: "boolean" },
					isoStandards: { type: "array", items: { type: "string" } },
					hipaaCompliant: { type: "boolean" },
					dataResidency: { type: "array", items: { type: "string" } }
				}
			},
			support: {
				type: "object",
				required: ["email", "phone", "liveChatAvailable", "supportHours", "slaAvailable"],
				properties: {
					email: { type: ["string", "null"] },
					phone: { type: ["string", "null"] },
					liveChatAvailable: { type: "boolean" },
					supportHours: { type: ["string", "null"] },
					slaAvailable: { type: "boolean" }
				}
			},
			policies: {
				type: "object",
				required: ["refundDays", "refundConditions", "freeTrialDays", "termsUrl", "privacyUrl"],
				properties: {
					refundDays: { type: ["number", "null"] },
					refundConditions: { type: ["string", "null"] },
					freeTrialDays: { type: ["number", "null"] },
					termsUrl: { type: ["string", "null"] },
					privacyUrl: { type: ["string", "null"] }
				}
			},
			extractionMetadata: {
				type: "object",
				required: ["confidence", "dataCompleteness", "missingFields", "extractionNotes", "disclaimer"],
				properties: {
					confidence: { type: "number", minimum: 0, maximum: 1 },
					dataCompleteness: { type: "number", minimum: 0, maximum: 1 },
					missingFields: { type: "array", items: { type: "string" } },
					extractionNotes: { type: "string" },
					disclaimer: { type: "string" }
				}
			}
		},
		required: ["productInfo", "pricing", "integration", "marketing", "compliance", "support", "policies", "extractionMetadata"]
	}
};

const categorizationJsonSchema = {
	name: "ProductCategory",
	schema: {
		type: "object",
		additionalProperties: false,
		required: ["mainCategory", "subCategory", "subSubCategory", "confidence", "reasoning", "alternativeCategories"],
		properties: {
			mainCategory: { type: "string" },
			subCategory: { type: "string" },
			subSubCategory: { type: ["string", "null"] },
			confidence: { type: "number", minimum: 0, maximum: 1 },
			reasoning: { type: "string" },
			alternativeCategories: {
				type: "array",
				items: {
					type: "object",
					required: ["mainCategory", "subCategory", "subSubCategory", "confidence"],
					properties: {
						mainCategory: { type: "string" },
						subCategory: { type: "string" },
						subSubCategory: { type: ["string", "null"] },
						confidence: { type: "number", minimum: 0, maximum: 1 }
					}
				}
			}
		}
	}
};

const imageOutputJsonSchema = {
	name: "GeneratedImages",
	schema: {
		type: "object",
		additionalProperties: false,
		required: ["mainBanner", "thumbnail", "generatedAt"],
		properties: {
			mainBanner: {
				type: "object",
				required: ["url", "size", "purpose"],
				properties: {
					url: { type: "string" },
					size: { type: "string", enum: ["1792x1024"] },
					purpose: { type: "string", enum: ["marketplace_listing"] },
					source: { type: "string", enum: ["web_scraping", "ai_generated"] },
					scrapedAt: { type: "string", format: "date-time" },
					generatedAt: { type: "string", format: "date-time" },
					note: { type: "string" },
					error: { type: "string" }
				}
			},
			thumbnail: {
				type: "object",
				required: ["url", "size", "purpose"],
				properties: {
					url: { type: "string" },
					size: { type: "string", enum: ["1024x1024"] },
					purpose: { type: "string", enum: ["app_icon"] },
					source: { type: "string", enum: ["web_scraping", "ai_generated"] },
					scrapedAt: { type: "string", format: "date-time" },
					generatedAt: { type: "string", format: "date-time" },
					note: { type: "string" },
					error: { type: "string" }
				}
			},
			generatedAt: { type: "string", format: "date-time" },
			source: { type: "string", enum: ["web_scraping", "ai_generated", "mixed"] },
			allImages: {
				type: "array",
				items: {
					type: "object",
					properties: {
						url: { type: "string" },
						alt: { type: "string" },
						width: { type: ["number", "null"] },
						height: { type: ["number", "null"] },
						class: { type: "string" },
						priority: { type: "number", minimum: 0, maximum: 1 }
					}
				}
			}
		}
	}
};

module.exports = {
	extractionJsonSchema,
	categorizationJsonSchema,
	imageOutputJsonSchema
};
