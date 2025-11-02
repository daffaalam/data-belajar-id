import fs from "fs/promises";
import path from "path";

import logger from "./logger";
import csv from "./csv";
import { BASE_URL_SATPEN } from "./config";
import type { DetailsSchool } from "./models/detail-school";
import type { FiltersRoot } from "./models/filters";
import type { Meta as SearchMeta, SearchSchool } from "./models/search-school";

async function _fetch(
  endpoint: string,
  params: Record<string, any> = {},
  retryCount: number = 3,
): Promise<Record<string, any> | Record<string, any>[]> {
  const url = new URL(`${BASE_URL_SATPEN}/${endpoint}`);
  if (params && Object.keys(params).length > 0) {
    url.search = new URLSearchParams(params).toString();
  }

  const response = await fetch(url.toString());
  if (!response.ok) {
    if (retryCount > 0) {
      await sleep(1000);
      return _fetch(endpoint, params, retryCount - 1);
    }
    logger.error(`HTTP error! ${response.status} ${response.statusText}`);
    for (const [key, value] of response.headers.entries()) {
      logger.error(`=> ${key}: ${value}`);
    }
    throw new Error(`HTTP error! ${response.status} ${response.statusText}`);
  }
  await sleep(500);
  return (await response.json()) as Record<string, any> | Record<string, any>[];
}

const getFilters = (): Promise<FiltersRoot> => _fetch("filters") as Promise<FiltersRoot>;

const descendants360 = (params?: Record<string, any>): Promise<any> => _fetch("statistics/360/descendants", params);

const descendantsRegion = (id: string, params?: Record<string, any>): Promise<any> => _fetch(`statistics/${id}/descendants`, params);

const detailsSchool = (npsn: string): Promise<DetailsSchool> => _fetch(`details/${npsn}`) as Promise<DetailsSchool>;

const searchSchool = (
  keyword: string = "",
  params: SearchMeta & { keyword?: string; page?: string } = {},
): Promise<SearchSchool> => {
  params.keyword = keyword || "";
  const page = parseInt(params.page || "", 10);
  if (!isNaN(page) && page > 0) {
    params.limit = 20;
    params.offset = (page - 1) * params.limit;
    delete params.page;
  }
  params.limit ??= 20;
  return _fetch("search", params) as Promise<SearchSchool>;
};

async function getOrFetch(
  filePath: string,
  fetchFn: () => Promise<Record<string, any> | Record<string, any>[]>,
  fileFormat?: string,
): Promise<any> {
  const format = fileFormat?.toLowerCase();
  if (format !== "csv" && format !== "json") {
    throw new Error(`Invalid file format: ${fileFormat}. Must be "csv" or "json".`);
  }
  try {
    let data;
    if (format === "csv") {
      filePath = path.basename(filePath);
      data = await csv.readCSV(filePath);
    }
    if (format === "json") {
      if (!filePath.endsWith(".json")) filePath += ".json";
      const raw = await fs.readFile(filePath, "utf-8");
      data = JSON.parse(raw);
    }
    const isEmpty = !data || (Array.isArray(data) && data.length === 0);
    if (isEmpty) {
      logger.warn(`Loaded file is empty: ${filePath}`);
      throw new Error("EMPTY_FILE");
    } else {
      logger.info(`Loaded from cache: ${filePath}`);
    }
    return data;
  } catch (err: any) {
    if (err.code !== "ENOENT" && err.message !== "EMPTY_FILE") throw err;
    const result = await fetchFn();
    await sleep(250);
    await fs.mkdir(path.dirname(filePath), { recursive: true });
    if (format === "csv") {
      await csv.saveCSV(filePath, result as Record<string, any>[]);
    }
    if (format === "json") {
      await fs.writeFile(filePath, JSON.stringify(result), "utf8");
    }
    logger.log(`Fetched and saved to: ${filePath}`);
    return result;
  }
}

async function fetchRegionDescendants(
  regionCode: string | null,
  filePath: string,
  maxDepth: number,
  level: number = 0,
): Promise<void> {
  if (level > maxDepth) return;
  const fetchFn = regionCode ? () => descendantsRegion(regionCode, {}) : () => descendants360({});
  const region = await getOrFetch(filePath, fetchFn, "json");
  if (!region?.data) return;
  for (const item of region.data) {
    const kode = item.district.kodeWilayah;
    const nextDir = path.join(path.dirname(filePath), kode);
    const nextFile = `${nextDir}/descendants-${kode}.json`;
    await fetchRegionDescendants(kode, nextFile, maxDepth, level + 1);
  }
}

const sleep = (ms: number): Promise<void> => new Promise((resolve) => setTimeout(resolve, ms));

export {
  sleep,
  getFilters,
  descendants360,
  descendantsRegion,
  detailsSchool,
  searchSchool,
  getOrFetch,
  fetchRegionDescendants,
};
export default {
  sleep,
  getFilters,
  descendants360,
  descendantsRegion,
  detailsSchool,
  searchSchool,
  getOrFetch,
  fetchRegionDescendants,
};
