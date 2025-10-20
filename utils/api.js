const https = require('https');
const fetch = require('node-fetch');
const { HttpError } = require('@utils/errors');

/**
 * Logs all HTTPS requests by overriding https.request
 */
function RequestLogger() {
	const https = require('https');
	const original = https.request;
	https.request = function (options, callback) {
		// let protocol = options.protocol == '443' ? 'https:': 'http:'
		let protocol = options?.protocol ?? options?.agent?.protocol ?? '';
		// let protocol = options.protocol ?? options.agent.protocol
		let hostname = options.hostname ?? options.host;

		let date = new Date(),
			month = (date.getMonth() + 1).toString().padStart(2, '0'), // Months are 0-based, add 1 to get the correct month
			day = date.getDate().toString().padStart(2, '0'), // Get the day of the month and pad with zero if necessary
			nDate = `${date.getFullYear()}-${month}-${day} `;

		let hours = date.getHours().toString().padStart(2, '0'),
			minutes = date.getMinutes().toString().padStart(2, '0'),
			seconds = date.getSeconds().toString().padStart(2, '0'),
			nTime = `${hours}:${minutes}:${seconds}`;

		// console.log(`${new Date().toISOString()}`.cyanBright, `${options.method}`.yellowBright, `${protocol}//${hostname}${options.path}`.underline.magenta);
		// console.log(`${nDate}${nTime}`.cyanBright, `${options.method}`.yellowBright, `${protocol}//${hostname}${options.path}`.underline.magenta);

		console.log(
      global.chalk.cyanBright(`${nDate}${nTime}`) +
        ' ' +
        global.chalk.yellowBright(`${options.method}`) +
        ' ' +
        global.chalk.underline.magenta(`${protocol}//${hostname}${options.path}`)
    );
		// console.log('options', options);
		return original(options, callback);
	};
}

/**
 * Performs a GET request
 * @param {string} url - The API endpoint
 * @param {Object} [headers={}] - Optional headers
 * @returns {Promise<Object>} - The parsed JSON response
 */
const get = async (url, headers = {}) => {
  try {
    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        ...headers,
      },
    });

		if (response.status != 200) {
			if (response.status >= 400) {
				if (response.status == 404) throw new HttpError(`Error ${response.status} - URL: ${url} not found\nStack Trace: ${new Error().stack}`, 404);
				else throw new HttpError(`Request Failed with code: ${response.status}\nStack Trace: ${new Error().stack}`, response.status);
			} else if (response.status >= 500) throw new HttpError(`Requested API crashed with code ${response.status}\nStack Trace: ${new Error().stack}`, response.status);
		}


    if (!response.ok) {
      throw new HttpError(`GET request failed: ${response.statusText} \nStack Trace: ${new Error().stack}`, response.status);
    }

    return await response.json();
  } catch (error) {
    console.error(`Error in GET ${url}:`, error);
    throw error;
  }
};

/**
 * Performs a POST request
 * @param {string} url - The API endpoint
 * @param {Object} data - The payload to send
 * @param {Object} [headers={}] - Optional headers
 * @returns {Promise<Object>} - The parsed JSON response
 */
const post = async (url, data, headers = {}) => {
  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...headers,
      },
      body: JSON.stringify(data),
    });

		if (response.status != 200) {
			if (response.status >= 400) {
				if (response.status == 404) throw new HttpError(`Error ${response.status} - URL: ${url} not found\nStack Trace: ${new Error().stack}`, 404);
				else throw new HttpError(`Request Failed with code: ${response.status}\nStack Trace: ${new Error().stack}`, response.status);
			} else if (response.status >= 500) throw new HttpError(`Requested API crashed with code ${response.status}\nStack Trace: ${new Error().stack}`, response.status);
		}


    if (!response.ok) {
      throw new HttpError(`POST request failed: ${response.statusText} \nStack Trace: ${new Error().stack}`, response.status);
    }


    return await response.json();
  } catch (error) {
    console.error(`Error in POST ${url}:`, error);
    throw error;
  }
};

module.exports = { get, post, RequestLogger };
