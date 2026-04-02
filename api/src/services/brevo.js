const fetch = require("node-fetch");

const { BREVO_KEY } = require("../config");

const api = async (path, options = {}) => {
  try {
    if (!BREVO_KEY) {
      console.log("NO SENDINBLUE KEY");
      console.log(options);
      return console.log("Mail was not sent.");
    }

    const res = await fetch(`https://api.sendinblue.com/v3${path}`, {
      ...options,
      retries: 3,
      retryDelay: 1000,
      retryOn: [502, 503, 504],
      headers: { "api-key": BREVO_KEY, "Content-Type": "application/json", ...(options.headers || {}) },
    });
    const contentType = res.headers.raw()["content-type"];
    if (contentType && contentType.length && contentType[0].includes("application/json")) return await res.json();
    return true;
  } catch (e) {
    console.log("Erreur in sendinblue api", e);
  }
};

module.exports = { api };

