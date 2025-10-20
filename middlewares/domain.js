const { sendResponseMsg, sendResponse } = require('@utils/common');
const url = require('url');
const checkSubdomain = (req, res, next) => {
	const { DEVMODE } = process.env;
	// console.log('req.headers.origin', req.headers.origin)

	//=== not needed in this phase
	// const origin = req.headers.origin;
	// if (!origin) {
	// 	// return next();
	// 	return sendResponseMsg(res, 'Unauthorized API usage', false, 400);
	// }
	// const parsedUrl = url.parse(origin);
	// const hostname = parsedUrl.hostname;

	// console.log('parsedUrl :>> ', parsedUrl);
	// console.log('hostname :>> ', hostname);
	// if (!hostname || !hostname.includes('perfectai')) {
	// 	return sendResponseMsg(res, 'Unauthorized API usage', false, 400);
	// }
	// const hostnameSplit = hostname.split('.');

	// // console.log('hostnameSplit', hostnameSplit)
	// const periodCount = hostnameSplit.length;

	// // console.log('periodCount', periodCount)
	// if (periodCount < 2) {
	// 	return sendResponseMsg(res, 'Unauthorized API usage', false, 400);
	// }
	// const subdomain = hostnameSplit[0] === 'www' ? hostnameSplit[1] : hostnameSplit[0];
	// req.subdomain = subdomain;
	// req.hostname = hostname;
	// req.origin = origin;
	//=== end

	// mitigating www next()
	// console.log('\n')
	// console.log('hostnameSplit', hostnameSplit)
	// console.log('subdomain', subdomain)
	// console.log('\n')
	// if(subdomain == 'www'){
	//     return next();
	// }
	// console.log('subdomain', subdomain);
	// console.log('hostname', hostname);

	// console.log('req.headers', inspect(req.headers, { depth: 6, colors: true }))

	// Set req.debug to true if the subdomain is dev, qa, or uat
	// if (['dev', 'qa', 'uat'].includes(hostname)) {
	// 	req.debug = true;
	// } else {
	// 	req.debug = false;
	// }
	if (DEVMODE) {
		req.debug = true;
	}

	// req.debug = hostnameSplit.some((part) => ['dev', 'qa', 'uat'].includes(part));
	// console.log('req.debug :>>', req.debug)
	next();
};

module.exports = {
	checkSubdomain,
};
