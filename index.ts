import fs from "fs/promises";
import path from "path";

import logger from "./src/logger";
import csv from "./src/csv";
import { getDate, padValue } from "./src/utils";
import { getOrFetch, getFilters, fetchRegionDescendants, searchSchool, sleep, detailsSchool } from "./src/api";
import type { SatuanPendidikan } from "./src/models/detail-school";
import type { School, SearchSchool } from "./src/models/search-school";
import { context } from "./src/config";

async function main() {
  context.logsDir = path.join(__dirname, "logs");
  context.outputDir = path.join(__dirname, "out");

  const now = getDate();

  // TODO: Get Filters
  await getOrFetch(path.join(context.outputDir, "filters"), getFilters, "json");

  // TODO: Get Region Descendants
  await fetchRegionDescendants(null, path.join(context.outputDir, "descendants-0"), 3);

  // TODO: Config for Search & Details
  const batch = "01";
  const params = {
    keyword: "JAWA BARAT",
    eduPath: "formal",
    eduForm: "dikmen",
    eduUnit: "2",
  };
  const ranDir = path.join(
    context.outputDir,
    "search",
    (params.keyword || "_").replaceAll(" ", "-").toUpperCase(),
    `${params.eduForm}-${params.eduUnit}`,
    `${now.shortYear}${now.month}${now.day}`,
    batch,
  );
  await fs.mkdir(ranDir, { recursive: true });
  const baseFileName = [
    (params.keyword || "").replaceAll(" ", "_").toLowerCase(),
    params.eduForm,
    params.eduUnit,
    `${now.shortYear}${now.month}${now.day}`,
    `${now.hours}${now.minutes}`,
    batch,
  ].join("-");
  const searchpath = path.join(ranDir, `search-${baseFileName}.json`);
  const detailPath = path.join(ranDir, `details-${baseFileName}.json`);

  // TODO: Search School(s)
  const searchResults: School[] = [];
  let searchPage = 1;
  while (true) {
    const search: SearchSchool = await searchSchool(params.keyword, {
      // page: searchPage.toString(),
      jalurPendidikan: params.eduPath,
      bentukPendidikan: params.eduForm,
      statusSatuanPendidikan: params.eduUnit,
    });
    const { sortBy, sortDir, kodeKecamatan, ...othersMeta } = search.meta;
    logger.info("\n" + JSON.stringify({ ...othersMeta, searchPage, length: search.data.length }, null, 2));
    const searchPath = path.join(ranDir, `${padValue(searchPage, 3)}.json`);
    await fs.writeFile(searchPath, JSON.stringify(search), "utf8");
    searchResults.push(...search.data);
    if (search.data.length < (search.meta.limit ?? 20)) break;
    searchPage++;
    await sleep(250);
  }
  await fs.writeFile(searchpath, JSON.stringify(searchResults), "utf8");

  // TODO: Detail School(s)
  const searchFile = await fs.readFile(searchpath, "utf8");
  const schools = JSON.parse(searchFile) as School[];
  const detailResults = [];
  for (const sch of schools) {
    const detail = await detailsSchool(sch.npsn);
    detailResults.push(detail.satuanPendidikan);
    const { npsn, nama, bentukPendidikan, namaKabupaten } = detail.satuanPendidikan;
    logger.info(
      `[${detailResults.length}/${schools.length}]\n` +
      JSON.stringify({ npsn, nama, bentukPendidikan, namaKabupaten }, null, 2),
    );
    await sleep(250);
  }
  await fs.writeFile(detailPath, JSON.stringify(detailResults), "utf8");

  // TODO: Search & Details JSON to CSV
  const rawFile = await fs.readFile(detailPath, "utf8");
  const rawJson = JSON.parse(rawFile) as SatuanPendidikan[];
  await csv.saveCSV(`${ranDir}/${baseFileName}`, rawJson);
}

await main();
