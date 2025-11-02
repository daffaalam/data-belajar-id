export interface SearchSchool {
  readonly data: School[];
  readonly meta: Meta;
}

export interface School {
  readonly satuanPendidikanId: string;
  readonly npsn: string;
  readonly nama: string;
  readonly bentukPendidikan: string;
  readonly bentukPendidikanGroup: string;
  readonly jenisPendidikan: string;
  readonly alamatJalan: string;
  readonly namaDesa: string;
  readonly namaDesaDagri: string;
  readonly statusSatuanPendidikan: string;
}

export interface Meta {
  limit?: number;
  offset?: number;
  readonly total?: number;
  jalurPendidikan?: string;
  bentukPendidikan?: string;
  statusSatuanPendidikan?: string;
  jenisPendidikan?: string;
  kodeKecamatan?: string;
  sortBy?: string;
  sortDir?: string;
}
