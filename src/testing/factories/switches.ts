import { Factory } from "fishery";
import {
  adjectives,
  animals,
  uniqueNamesGenerator,
} from "unique-names-generator";

import type { SwitchResponse } from "@/app/apiclient";

export const switchFactory = Factory.define<SwitchResponse>(({ sequence }) => {
  const name = uniqueNamesGenerator({
    dictionaries: [adjectives, animals],
    separator: "-",
    style: "lowerCase",
    seed: sequence,
  });

  return {
    id: sequence,
    name,
    mac_address: `00:00:00:00:00:${sequence}`,
    management_mac: `02:00:00:00:00:${sequence.toString(16).padStart(2, "0")}`,
    status: "Ready",
    target_image: "switch-os-1.0",
    ztp_enabled: sequence % 2 !== 0,
  };
});
