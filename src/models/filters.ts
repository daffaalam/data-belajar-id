export interface FiltersRoot {
  readonly filters: Filters;
}

export interface Filters {
  readonly jalurPendidikan: JalurPendidikan[];
  readonly bentukPendidikanSuperGroup: BentukPendidikanSuperGroup[];
  readonly statusSatuanPendidikan: JalurPendidikan[];
  readonly jenisPendidikan: JalurPendidikan[];
  readonly sortBy: JalurPendidikan[];
}

export interface BentukPendidikanSuperGroup {
  readonly id: string;
  readonly displayName: string;
  readonly bentukPendidikan: JalurPendidikan[];
}

export interface JalurPendidikan {
  readonly id: string;
  readonly displayName: string;
}
