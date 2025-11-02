const BASE_URL: string = "https://api.data.belajar.id/data-portal-backend";
const BASE_URL_SATPEN: string = `${BASE_URL}/v1/master-data/satuan-pendidikan`;

interface Context {
  outputDir: string;
  logsDir: string;
}

const context: Context = {
  outputDir: "./out",
  logsDir: "./logs",
};

export { BASE_URL, BASE_URL_SATPEN, context };
export default { BASE_URL, BASE_URL_SATPEN, context };
