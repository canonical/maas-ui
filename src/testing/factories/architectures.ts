import { Factory } from "fishery";

import type { ArchitecturesListResponse } from "@/app/apiclient";

export const architecturesFactory = Factory.define<ArchitecturesListResponse>(
  () => ({
    items: ["amd64/generic", "arm64/generic"],
  })
);
