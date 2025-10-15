const API_DEV_URL = "https://easy-market-api.withvolkeno.com";
const API_PROD_URL = "https://api.easymarket.sn";
const API_STAGING_URL = "https://api.recette.dev.easymarket.sn";

type Env = "dev" | "prod" | "staging";
const DEFAULT_ENV: Env = "dev";
let env: any = process.env;
if (!["dev", "prod", "staging"].includes(env)) {
  env = DEFAULT_ENV;
}

let API_URL = API_DEV_URL;
if (env === "prod") API_URL = API_PROD_URL;
if (env === "staging") API_URL = API_STAGING_URL;

export const ENV = env;

export const ApiUrl: string = API_URL;