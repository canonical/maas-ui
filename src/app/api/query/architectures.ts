import { useWebsocketAwareQuery } from "./base";

import { queryOptionsWithHeaders } from "@/app/api/utils";
import type {
  ListArchitecturesData,
  ListArchitecturesErrors,
  ListArchitecturesResponses,
  Options,
} from "@/app/apiclient";
import { listArchitectures } from "@/app/apiclient";
import { listArchitecturesQueryKey } from "@/app/apiclient/@tanstack/react-query.gen";

export const useArchitectures = (options?: Options<ListArchitecturesData>) => {
  return useWebsocketAwareQuery(
    queryOptionsWithHeaders<
      ListArchitecturesResponses,
      ListArchitecturesErrors,
      ListArchitecturesData
    >(options, listArchitectures, listArchitecturesQueryKey(options))
  );
};
