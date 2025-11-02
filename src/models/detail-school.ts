export interface DetailsSchool {
  readonly satuanPendidikan: SatuanPendidikan;
  readonly meta: Meta;
}

export interface Meta {
  readonly lastUpdatedAt: Date;
}

export interface SatuanPendidikan {
  readonly satuanPendidikanId: string;
  readonly npsn: string;
  readonly nama: string;
  readonly kodeBentukPendidikan: number;
  readonly bentukPendidikan: string;
  readonly bentukPendidikanGroup: string;
  readonly jalurPendidikan: string;
  readonly jenjangPendidikan: string;
  readonly programPendidikan: string;
  readonly kementerianPembina: string;
  readonly kodeStatusSatuanPendidikan: number;
  readonly statusSatuanPendidikan: string;
  readonly yayasanId: string;
  readonly namaYayasan: string;
  readonly npyp: string;
  readonly alamatJalan: string;
  readonly rt: number;
  readonly rw: number;
  readonly namaDusun: string;
  readonly kodeWilayah: string;
  readonly kodeKabupaten: string;
  readonly kodeKabupatenDagri: string;
  readonly kodeKecamatan: string;
  readonly kodeKecamatanDagri: string;
  readonly skPendirianSekolah: string;
  readonly tanggalSkPendirian: Date;
  readonly skIzinOperasional: string;
  readonly tanggalSkIzinOperasional: Date;
  readonly akreditasi: string;
  readonly luasTanahMilik: number;
  readonly sumberListrik: string;
  readonly aksesInternet: string;
  readonly nomorFax: string;
  readonly nomorTelepon: string;
  readonly email: string;
  readonly website: string;
  readonly lintang: number;
  readonly bujur: number;
  readonly namaDesa: string;
  readonly namaDesaDagri: string;
  readonly namaKecamatan: string;
  readonly namaKecamatanDagri: string;
  readonly namaKabupaten: string;
  readonly namaKabupatenDagri: string;
  readonly namaProvinsi: string;
  readonly namaProvinsiDagri: string;
  readonly namaNegara: string;
  readonly jenisPendidikan: string;
  readonly kodeProvinsi: string;
  readonly kodeProvinsiDagri: string;
}
