const { sendResponse, sendResponseMsg } = require('../utils/common');
const { adminsService } = require('../services');
const { HttpError } = require('../utils/errors');

/**
 * Create a new admin
 */
const createAdmin = async (req, res, next) => {
	try {
		const { email, password, name, role = 'admin', isEnabled = true } = req.body;

		// Validate required fields
		if (!email || !password || !name) {
			throw new HttpError('Email, password, and name are required', 400);
		}

		// Check if admin with this email already exists
		const existingAdmin = await adminsService.findOneByEmail(email);
		if (existingAdmin) {
			throw new HttpError('Admin with this email already exists', 409);
		}

		// Create new admin
		const adminData = {
			email,
			password,
			name,
			role,
			isEnabled
		};

		const newAdmin = await adminsService.createOne(adminData);

		// Remove password from response
		const { password: _, ...adminResponse } = newAdmin;

		return sendResponse(res, {
			message: 'Admin created successfully',
			admin: adminResponse
		}, true, 201);
	} catch (error) {
		console.error('Create admin error:', error.stack);
		return next(error);
	}
};

/**
 * Get admin by ID
 */
const getAdminById = async (req, res, next) => {
	try {
		const { id } = req.params;

		if (!id) {
			throw new HttpError('Admin ID is required', 400);
		}

		const admin = await adminsService.findOneById(id);
		if (!admin) {
			throw new HttpError('Admin not found', 404);
		}

		// Remove password from response
		const { password: _, ...adminResponse } = admin;

		return sendResponse(res, {
			admin: adminResponse
		});
	} catch (error) {
		console.error('Get admin by ID error:', error.stack);
		return next(error);
	}
};

/**
 * Get all admins with pagination
 */
const getAllAdmins = async (req, res, next) => {
	try {
		const { page = 1, limit = 10, role, isEnabled, search } = req.query;

		const paginationOptions = {
			page: parseInt(page),
			limit: parseInt(limit)
		};

		const filterOptions = {};
		if (role) filterOptions.role = role;
		if (isEnabled !== undefined) filterOptions.isEnabled = isEnabled === 'true';
		if (search) filterOptions.search = search;

		const result = await adminsService.findAllWithPagination(paginationOptions, filterOptions);

		// Remove passwords from response
		const adminsWithoutPasswords = result.admins.map(admin => {
			const { password: _, ...adminWithoutPassword } = admin;
			return adminWithoutPassword;
		});

		return sendResponse(res, {
			admins: adminsWithoutPasswords,
			pagination: result.pagination
		});
	} catch (error) {
		console.error('Get all admins error:', error.stack);
		return next(error);
	}
};

/**
 * Update admin by ID
 */
const updateAdmin = async (req, res, next) => {
	try {
		const { id } = req.params;
		const { email, password, name, role, isEnabled } = req.body;

		if (!id) {
			throw new HttpError('Admin ID is required', 400);
		}

		// Check if admin exists
		const existingAdmin = await adminsService.findOneById(id);
		if (!existingAdmin) {
			throw new HttpError('Admin not found', 404);
		}

		// Check if email is being changed and if it's already taken
		if (email && email !== existingAdmin.email) {
			const emailExists = await adminsService.findOneByEmail(email);
			if (emailExists) {
				throw new HttpError('Email is already taken by another admin', 409);
			}
		}

		// Prepare update data
		const updateData = {};
		if (email !== undefined) updateData.email = email;
		if (password !== undefined) updateData.password = password;
		if (name !== undefined) updateData.name = name;
		if (role !== undefined) updateData.role = role;
		if (isEnabled !== undefined) updateData.isEnabled = isEnabled;

		// Update admin
		const updatedAdmin = await adminsService.updateOne(id, updateData);

		// Remove password from response
		const { password: _, ...adminResponse } = updatedAdmin;

		return sendResponse(res, {
			message: 'Admin updated successfully',
			admin: adminResponse
		});
	} catch (error) {
		console.error('Update admin error:', error.stack);
		return next(error);
	}
};

/**
 * Delete admin by ID
 */
const deleteAdmin = async (req, res, next) => {
	try {
		const { id } = req.params;

		if (!id) {
			throw new HttpError('Admin ID is required', 400);
		}

		// Check if admin exists
		const existingAdmin = await adminsService.findOneById(id);
		if (!existingAdmin) {
			throw new HttpError('Admin not found', 404);
		}

		// Prevent deletion of super admin (if needed)
		if (existingAdmin.role === 'super_admin') {
			throw new HttpError('Cannot delete super admin', 403);
		}

		// Delete admin
		await adminsService.deleteOne(id);

		return sendResponse(res, {
			message: 'Admin deleted successfully'
		});
	} catch (error) {
		console.error('Delete admin error:', error.stack);
		return next(error);
	}
};

/**
 * Toggle admin status (enable/disable)
 */
const toggleAdminStatus = async (req, res, next) => {
	try {
		const { id } = req.params;
		const { isEnabled } = req.body;

		if (!id) {
			throw new HttpError('Admin ID is required', 400);
		}

		if (typeof isEnabled !== 'boolean') {
			throw new HttpError('isEnabled must be a boolean value', 400);
		}

		// Check if admin exists
		const existingAdmin = await adminsService.findOneById(id);
		if (!existingAdmin) {
			throw new HttpError('Admin not found', 404);
		}

		// Prevent disabling super admin
		if (existingAdmin.role === 'super_admin' && !isEnabled) {
			throw new HttpError('Cannot disable super admin', 403);
		}

		// Update admin status
		const updatedAdmin = await adminsService.updateOne(id, { isEnabled });

		// Remove password from response
		const { password: _, ...adminResponse } = updatedAdmin;

		return sendResponse(res, {
			message: `Admin ${isEnabled ? 'enabled' : 'disabled'} successfully`,
			admin: adminResponse
		});
	} catch (error) {
		console.error('Toggle admin status error:', error.stack);
		return next(error);
	}
};

/**
 * Get admin profile (current logged-in admin)
 */
const getAdminProfile = async (req, res, next) => {
	try {
		const adminId = req.user.id; // Assuming user info is attached by auth middleware

		const admin = await adminsService.findOneById(adminId);
		if (!admin) {
			throw new HttpError('Admin not found', 404);
		}

		// Remove password from response
		const { password: _, ...adminResponse } = admin;

		return sendResponse(res, {
			admin: adminResponse
		});
	} catch (error) {
		console.error('Get admin profile error:', error.stack);
		return next(error);
	}
};

/**
 * Update admin profile (current logged-in admin)
 */
const updateAdminProfile = async (req, res, next) => {
	try {
		const adminId = req.user.id; // Assuming user info is attached by auth middleware
		const { email, name, password } = req.body;

		// Check if admin exists
		const existingAdmin = await adminsService.findOneById(adminId);
		if (!existingAdmin) {
			throw new HttpError('Admin not found', 404);
		}

		// Check if email is being changed and if it's already taken
		if (email && email !== existingAdmin.email) {
			const emailExists = await adminsService.findOneByEmail(email);
			if (emailExists) {
				throw new HttpError('Email is already taken by another admin', 409);
			}
		}

		// Prepare update data
		const updateData = {};
		if (email !== undefined) updateData.email = email;
		if (name !== undefined) updateData.name = name;
		if (password !== undefined) updateData.password = password;

		// Update admin
		const updatedAdmin = await adminsService.updateOne(adminId, updateData);

		// Remove password from response
		const { password: _, ...adminResponse } = updatedAdmin;

		return sendResponse(res, {
			message: 'Profile updated successfully',
			admin: adminResponse
		});
	} catch (error) {
		console.error('Update admin profile error:', error.stack);
		return next(error);
	}
};

module.exports = {
	createAdmin,
	getAdminById,
	getAllAdmins,
	updateAdmin,
	deleteAdmin,
	toggleAdminStatus,
	getAdminProfile,
	updateAdminProfile
};
