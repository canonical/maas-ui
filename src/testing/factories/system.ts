import { define } from "cooky-cutter";

import type {
  SystemInfoResponse,
  TlsCertificateResponse,
} from "@/app/apiclient";

export const systemTlsCertificate = define<TlsCertificateResponse>({
  cn: "maas.example.com",
  certificate:
    "-----BEGIN CERTIFICATE-----\nMIIC...\n-----END CERTIFICATE-----\n",
  expiration: "2027-05-04T12:30:15+00:00",
  fingerprint:
    "A1:B2:C3:D4:E5:F6:A1:B2:C3:D4:E5:F6:A1:B2:C3:D4:E5:F6:A1:B2:C3:D4:E5:F6:A1:B2:C3:D4:E5:F6:A1:B2",
});

export const systemInfo = define<SystemInfoResponse>({
  fips_active: false,
  hardening_active: false,
  version: "3.8",
  maas_url: "http://localhost:5240/MAAS",
  vault_enabled: false,
});
