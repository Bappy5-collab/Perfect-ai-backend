const model = require('@models/sellers');

const createOne = async ({ email, name, status, isVerified }) => {
	return await new model({ email, name, status, isVerified }).save();
}; 

const findOneByField = async field => {
	return await model.findOne(field);
};

const findOneById = async id => {
	return await model.findById(id);
};

const findOneByEmail = async email => {
	return await findOneByField({ email });
};

module.exports = {
	createOne,
	findOneByField,
	findOneById,
	findOneByEmail,
};
